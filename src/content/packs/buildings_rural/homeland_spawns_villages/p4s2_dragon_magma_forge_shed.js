/**
 * @file src/content/packs/buildings_rural/homeland_spawns_villages/p4s2_dragon_magma_forge_shed.js
 * Phase 4 (Wave P4B17) Building Upgrade:
 * `c6_homeland_dragon_magma_forge_shed` (熔火锻铁棚 / Cinder-Vent Blacksmith Forge Shed).
 *
 * Dragonkin Volcanic Homeland Heavy Forge Pavilion (`VS = 0.08m`, grounded at `minY = 0`):
 * - Grounded volcanic basalt plinth (`minY = 0`) with wide `+Z` basalt entry steps,
 *   flanking dragon-rune brazier pillars (`emissive_rune` 3x3x3), and semi-open front iron colonnade.
 * - Twin tall stepped basalt-and-obsidian smelting chimneys (`10.24m` height) on the East & West
 *   shoulders with crimson-iron reinforcing bands, brass collars, hollow open flues, and glowing
 *   volcanic slag vent slits.
 * - Steep forged-iron & obsidian-spined gable roof with crimson dragon-wing eave brackets and an
 *   elevated ridge heat-vent clerestory monitor illuminated from below by the magma hearth.
 * - Walkable single-story interior (`1F 0.40m`) featuring a central obsidian-rimmed magma crucible
 *   forge (`emissive_glow` molten core >= 4x3x4 + twin magma side channels), heavy dragon-scale
 *   iron anvil on charred ironwood block, dry-carved quenching stone trough (`waterLayout` v2) fed
 *   by a dragon-head cooling spout, weapon/shield racks, and rear ore-ingot storage alcove.
 * - 10 recessed iron-lattice glazed windows (`glassPanes`), 4 crimson-and-gold dragonkin banners
 *   (`clothParts`), and 4 separable kinetic submeshes (local pivot centered, zero double offset):
 *   `forge_rear_door` (`actuator` + `rotate`), `magma_bellows_arm` (`oscillate`),
 *   `forge_hoist_gear` (`gear`), and `dragon_forge_sign` (`oscillate`).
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

export const entryId = 'c6_homeland_dragon_magma_forge_shed';

const OLD_VS = 0.08;
const VS = 0.0625;
const SCALE = OLD_VS / VS; // 1.28x native fine grid scale
const GRID_W = 148;
const GRID_H = 144;
const GRID_D = 128;
const FINE_W = Math.round(GRID_W * SCALE); // 189
const FINE_H = Math.round(GRID_H * SCALE); // 184
const FINE_D = Math.round(GRID_D * SCALE); // 164

// Grounded occupied footprint envelope: X = 12..135 (9.92m), Z = 12..115 (8.32m)
const ENV_X0 = 12;
const ENV_X1 = 135;
const ENV_Z0 = 12;
const ENV_Z1 = 115;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 74.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 64.0

const GRADE = 0;
const FLOOR1 = 5; // 0.40m walkable basalt forge floor
const PLATE = 62; // 4.96m wall plate / eaves

const CX = 74;
const CZ = 64;
const WALL_X0 = 24;
const WALL_X1 = 123;
const WALL_Z0 = 20;
const WALL_Z1 = 103;

// Interior front-west quenching stone trough (`waterLayout` v2, dry cavity in voxel grid)
const TROUGH = Object.freeze({
  x0: 36,
  x1: 48,
  z0: 78,
  z1: 86,
  bottomVox: 7,
  rimVox: 13,
});

// Kinetic submesh anchor coordinates (voxel space)
const REAR_DOOR_NODE = 'forge_rear_door';
const REAR_DOOR_GX = 67;
const REAR_DOOR_GY = FLOOR1 + 1; // 6 -> 0.48m
const REAR_DOOR_GZ = WALL_Z0 + 1; // 21

const BELLOWS_NODE = 'magma_bellows_arm';
const BELLOWS_GX = 89;
const BELLOWS_GY = FLOOR1 + 10; // 15 -> 1.20m
const BELLOWS_GZ = 51;

const HOIST_GEAR_NODE = 'forge_hoist_gear';
const HOIST_GEAR_GX = CX;
const HOIST_GEAR_GY = 44; // 12v tall -> 44..56, centered at 50
const HOIST_GEAR_GZ = 52;

const SIGN_NODE = 'dragon_forge_sign';
const SIGN_GX = 54;
const SIGN_GY = 28; // 11v tall -> 28..39, hung from bracket at Y=39
const SIGN_GZ = 107;

const PAL = Object.freeze({
  basaltDeep: 0x2b2d34,
  basaltMid: 0x42454e,
  basaltLight: 0x5c606c,
  basaltFloor: 0x353840,
  obsidianDark: 0x1c1824,
  obsidianEdge: 0x312a40,
  ironDark: 0x25282e,
  ironMid: 0x464d57,
  ironBright: 0x6b7480,
  crimsonIron: 0x8c2820,
  crimsonDark: 0x611a14,
  dragonGold: 0xc9933a,
  brassDark: 0x936824,
  oakCharred: 0x4a3122,
  oakDark: 0x332117,
  leatherWarm: 0x73452c,
  magmaCore: 0xff771c,
  magmaBright: 0xffb338,
  runeEmber: 0xff521c,
  glassTint: 0xd6bfa8,
  bannerRed: 0x99241e,
  bannerGold: 0xc99432,
});

function toLocalX(gx) {
  return +((gx - OCC_MID_X) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - OCC_MID_Z) * OLD_VS).toFixed(4);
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

// =============================================================================
// TOP-LEVEL STATIC METADATA EXPORTS (ZERO build() CALL AT MODULE LOAD)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  shortName: 'dragon_magma_forge_shed',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([WALL_X0, WALL_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
});

export const facadePlan = Object.freeze({
  a: WALL_X0,
  b: WALL_X1,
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
    x: toLocalX(CX),
    y: toLocalY(FLOOR1),
    z: toLocalZ(WALL_Z1),
    widthMeters: +(28 * VS).toFixed(4),
    heightMeters: +(34 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'front_magma_forging_bay',
      name: '前敞玄武岩熔火锻造工区',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WALL_X0 + 4),
        maxX: toLocalX(WALL_X1 - 4),
        minZ: toLocalZ(56),
        maxZ: toLocalZ(WALL_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'rear_ore_ingot_alcove',
      name: '后侧焦岩矿锭与重锤储藏区',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(WALL_X0 + 4),
        maxX: toLocalX(WALL_X1 - 4),
        minZ: toLocalZ(WALL_Z0 + 4),
        maxZ: toLocalZ(55),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});



export const kineticParts = Object.freeze([
  Object.freeze({
    node: REAR_DOOR_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)]),
  }),
  Object.freeze({
    node: BELLOWS_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.18,
    speed: 1.6,
    pivot: Object.freeze([toLocalX(BELLOWS_GX), toLocalY(BELLOWS_GY), toLocalZ(BELLOWS_GZ)]),
  }),
  Object.freeze({
    node: HOIST_GEAR_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.52,
    pivot: Object.freeze([toLocalX(HOIST_GEAR_GX), toLocalY(HOIST_GEAR_GY + 6), toLocalZ(HOIST_GEAR_GZ)]),
  }),
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.08,
    speed: 1.3,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'homeland_dragon_magma_forge_shed',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_forge_portal',
      label: '焦岩熔火锻棚主拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(94) }) }),
    }),
    Object.freeze({
      id: 'sock_rear_service_door',
      label: '后侧矿料补给铁木门',
      part: REAR_DOOR_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(28) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(REAR_DOOR_GX + 7), y: toLocalY(FLOOR1 + 12), z: toLocalZ(REAR_DOOR_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(15) }) }),
    }),
    Object.freeze({
      id: 'sock_dragon_anvil_station',
      label: '龙鳞重锤锻造铁砧',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1 + 10), z: toLocalZ(75) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(86) }) }),
    }),
    Object.freeze({
      id: 'sock_magma_bellows_lever',
      label: '熔岩坩埚鼓风压杆',
      part: BELLOWS_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(96), y: toLocalY(FLOOR1), z: toLocalZ(58) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(BELLOWS_GX), y: toLocalY(BELLOWS_GY), z: toLocalZ(BELLOWS_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(98), y: toLocalY(FLOOR1), z: toLocalZ(60) }) }),
    }),
    Object.freeze({
      id: 'sock_quench_trough_water',
      label: '玄武岩龙首淬火水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1), z: toLocalZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(TROUGH.rimVox), z: toLocalZ(82) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: toLocalY(FLOOR1), z: toLocalZ(82) }) }),
    }),
    Object.freeze({
      id: 'sock_ore_ingot_rack',
      label: '黑铁矿锭与鳞盾备料箱',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(44), y: toLocalY(FLOOR1), z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(36), y: toLocalY(FLOOR1 + 7), z: toLocalZ(34) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(40) }) }),
    }),
    Object.freeze({
      id: 'sock_dragon_forge_sign',
      label: '熔火锻铁棚铁艺徽牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1), z: toLocalZ(112) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(32), z: toLocalZ(SIGN_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_main_forge_portal',
      kind: 'door',
      socket: 'sock_main_forge_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 16), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_rear_service_door',
      kind: 'control',
      socket: 'sock_rear_service_door',
      node: REAR_DOOR_NODE,
      at: Object.freeze([toLocalX(REAR_DOOR_GX + 7), toLocalY(FLOOR1 + 12), toLocalZ(REAR_DOOR_GZ)]),
    }),
    Object.freeze({
      id: 'station_dragon_anvil_forge',
      kind: 'station',
      domain: 'smithy',
      socket: 'sock_dragon_anvil_station',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 10), toLocalZ(75)]),
    }),
    Object.freeze({
      id: 'control_magma_bellows',
      kind: 'control',
      socket: 'sock_magma_bellows_lever',
      node: BELLOWS_NODE,
      at: Object.freeze([toLocalX(BELLOWS_GX), toLocalY(BELLOWS_GY), toLocalZ(BELLOWS_GZ)]),
    }),
    Object.freeze({
      id: 'water_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough_water',
      at: Object.freeze([toLocalX(42), toLocalY(TROUGH.rimVox - 1), toLocalZ(82)]),
    }),
    Object.freeze({
      id: 'storage_ore_ingot_rack',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['ore', 'ingot', 'weapon', 'tool']),
      socket: 'sock_ore_ingot_rack',
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 7), toLocalZ(34)]),
    }),
    Object.freeze({
      id: 'text_dragon_forge_sign',
      kind: 'text',
      socket: 'sock_dragon_forge_sign',
      at: Object.freeze([toLocalX(54), toLocalY(32), toLocalZ(SIGN_GZ)]),
    }),
  ]),
});

// =============================================================================
// INTERNAL GEOMETRY HELPERS
// =============================================================================

function makeMats() {
  return {
    basaltDeep: paint('ashlar', PAL.basaltDeep, { grain: 0.10, mortar: 0.07 }),
    basaltMid: paint('ashlar', PAL.basaltMid, { grain: 0.11, mortar: 0.08 }),
    basaltLight: paint('ashlar', PAL.basaltLight, { grain: 0.10, mortar: 0.07 }),
    basaltFloor: paint('ashlar', PAL.basaltFloor, { grain: 0.10, mortar: 0.07 }),
    obsidianDark: paint('ashlar', PAL.obsidianDark, { grain: 0.09, mortar: 0.06 }),
    obsidianEdge: paint('ashlar', PAL.obsidianEdge, { grain: 0.09, mortar: 0.06 }),
    ironDark: paint('metal', PAL.ironDark, { grain: 0.08 }),
    ironMid: paint('metal', PAL.ironMid, { grain: 0.08 }),
    ironBright: paint('metal', PAL.ironBright, { grain: 0.08 }),
    crimsonIron: paint('metal', PAL.crimsonIron, { grain: 0.09 }),
    crimsonDark: paint('metal', PAL.crimsonDark, { grain: 0.09 }),
    dragonGold: paint('metal', PAL.dragonGold, { grain: 0.08 }),
    brassDark: paint('metal', PAL.brassDark, { grain: 0.08 }),
    oakCharred: paint('timber', PAL.oakCharred, { grain: 0.10 }),
    oakDark: paint('timber', PAL.oakDark, { grain: 0.09 }),
    leatherWarm: paint('timber', PAL.leatherWarm, { grain: 0.09 }),
    magmaCore: paint('glaze', PAL.magmaCore, { grain: 0.08 }),
    magmaBright: paint('glaze', PAL.magmaBright, { grain: 0.08 }),
    runeEmber: paint('glaze', PAL.runeEmber, { grain: 0.08 }),
  };
}

function addIronLatticeWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 3, plane + outDir * 2);
    const zMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.basaltLight, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.ironDark, 'metal');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir, mats.obsidianDark, 'ashlar');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir, mats.obsidianDark, 'ashlar');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.dragonGold, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.dragonGold, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassTint,
      opacity: 0.44,
    }));
  } else {
    const xMin = Math.min(plane - 3, plane + outDir * 2);
    const xMax = Math.max(plane - 3, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.basaltLight, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.ironDark, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.obsidianDark, 'ashlar');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.obsidianDark, 'ashlar');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.dragonGold, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.dragonGold, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassTint,
      opacity: 0.44,
    }));
  }
}

function buildRuneBrazierPillar(g, cx, cz, mats) {
  g.box(cx - 3, 0, cz - 3, cx + 3, 5, cz + 3, mats.basaltDeep, 'ashlar');
  g.box(cx - 2, 6, cz - 2, cx + 2, 16, cz + 2, mats.obsidianDark, 'ashlar');
  g.box(cx - 3, 15, cz - 3, cx + 3, 17, cz + 3, mats.dragonGold, 'metal');
  g.box(cx - 2, 18, cz - 2, cx - 2, 22, cz - 2, mats.ironDark, 'metal');
  g.box(cx + 2, 18, cz - 2, cx + 2, 22, cz - 2, mats.ironDark, 'metal');
  g.box(cx - 2, 18, cz + 2, cx - 2, 22, cz + 2, mats.ironDark, 'metal');
  g.box(cx + 2, 18, cz + 2, cx + 2, 22, cz + 2, mats.ironDark, 'metal');
  g.box(cx - 1, 18, cz - 1, cx + 1, 20, cz + 1, mats.runeEmber, 'emissive_rune');
  g.box(cx - 3, 22, cz - 3, cx + 3, 23, cz + 3, mats.crimsonIron, 'metal');
  g.box(cx - 1, 24, cz - 1, cx + 1, 25, cz + 1, mats.dragonGold, 'metal');
}

function buildSmeltingChimney(g, x0, x1, isEast, mats) {
  const z0 = 44;
  const z1 = 66;
  const midX = Math.floor((x0 + x1) * 0.5);
  const midZ = Math.floor((z0 + z1) * 0.5);

  g.box(x0, 0, z0, x1, 34, z1, mats.basaltDeep, 'ashlar');
  for (const by of [6, 16, 26]) {
    g.box(x0, by, z0, x1, by + 1, z1, mats.basaltLight, 'ashlar');
  }
  g.box(x0 + 1, 35, z0 + 1, x1 - 1, 56, z1 - 1, mats.obsidianDark, 'ashlar');
  g.box(x0, 35, z0, x1, 37, z1, mats.crimsonIron, 'metal');
  g.box(x0, 54, z0, x1, 56, z1, mats.dragonGold, 'metal');

  const sx0 = x0 + 2;
  const sx1 = x1 - 2;
  const sz0 = z0 + 3;
  const sz1 = z1 - 3;
  g.box(sx0, 57, sz0, sx1, 126, sz1, mats.basaltMid, 'ashlar');
  for (const bandY of [70, 86, 102, 118, 125]) {
    g.box(sx0 - 1, bandY, sz0 - 1, sx1 + 1, bandY + 2, sz1 + 1, bandY === 125 ? mats.dragonGold : mats.crimsonIron, 'metal');
  }
  for (const cx of [sx0, sx1]) {
    for (const cz of [sz0, sz1]) {
      g.box(cx, 127, cz, cx, 130, cz, mats.obsidianDark, 'ashlar');
    }
  }
  g.clearBox(midX - 2, 92, midZ - 3, midX + 2, 132, midZ + 3);

  const ventX = isEast ? x1 - 1 : x0;
  g.box(ventX, 18, midZ - 2, ventX + 1, 23, midZ + 2, mats.magmaCore, 'emissive_glow');
  g.box(isEast ? x1 : x0, 17, midZ - 3, isEast ? x1 : x0, 17, midZ + 3, mats.ironDark, 'metal');
  g.box(isEast ? x1 : x0, 24, midZ - 3, isEast ? x1 : x0, 24, midZ + 3, mats.ironDark, 'metal');
  g.box(isEast ? x1 : x0, 18, midZ, isEast ? x1 : x0, 23, midZ, mats.ironDark, 'metal');

  g.box(midX - 4, 52, z1 - 1, midX + 4, 53, z1 + 2, mats.ironDark, 'metal');
}

function buildForgeShedGrid(paneRecords) {
  const fg = new VoxelCraftGrid(FINE_W, FINE_H, FINE_D, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED VOLCANIC BASALT PLINTH & ENTRY STEPS (100% solid to Y = 0)
  // ---------------------------------------------------------------------------
  g.box(WALL_X0 - 4, 0, WALL_Z0 - 2, WALL_X1 + 4, FLOOR1, WALL_Z1 + 2, mats.basaltDeep, 'ashlar');
  g.box(WALL_X0 - 4, 2, WALL_Z0 - 2, WALL_X1 + 4, 3, WALL_Z1 + 2, mats.basaltMid, 'ashlar');
  g.box(WALL_X0 - 3, FLOOR1, WALL_Z0 - 1, WALL_X1 + 3, FLOOR1, WALL_Z1 + 1, mats.basaltFloor, 'ashlar');

  g.box(56, 0, 104, 91, 4, 106, mats.basaltLight, 'ashlar');
  g.box(56, 0, 107, 91, 3, 109, mats.basaltMid, 'ashlar');
  g.box(56, 0, 110, 91, 2, 112, mats.basaltLight, 'ashlar');
  g.box(56, 0, 113, 91, 1, 115, mats.basaltMid, 'ashlar');
  g.box(54, 0, 104, 55, 6, 113, mats.obsidianDark, 'ashlar');
  g.box(92, 0, 104, 93, 6, 113, mats.obsidianDark, 'ashlar');

  // Rear -Z basalt buttresses grounded down to Y = 0 (touching ENV_Z0 = 12)
  for (const bx of [26, 56, 91, 121]) {
    g.box(bx - 2, 0, ENV_Z0, bx + 2, 18, WALL_Z0 - 1, mats.basaltDeep, 'ashlar');
    g.box(bx - 2, 19, ENV_Z0 + 2, bx + 2, 42, WALL_Z0 - 1, mats.basaltMid, 'ashlar');
    g.box(bx - 1, 43, ENV_Z0 + 4, bx + 1, PLATE - 2, WALL_Z0 - 1, mats.obsidianDark, 'ashlar');
    g.box(bx - 2, 18, ENV_Z0, bx + 2, 19, ENV_Z0 + 2, mats.dragonGold, 'metal');
  }
  g.box(65, 0, 16, 82, 4, 19, mats.basaltMid, 'ashlar');
  g.box(65, 0, 13, 82, 2, 15, mats.basaltLight, 'ashlar');

  // ---------------------------------------------------------------------------
  // 2. MAIN FORGE PAVILION WALLS, PIERS & SEMI-OPEN +Z COLONNADE
  // ---------------------------------------------------------------------------
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + 3, mats.basaltMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + 3, PLATE, WALL_Z1, mats.basaltMid, 'ashlar');
  g.box(WALL_X1 - 3, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.basaltMid, 'ashlar');

  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - 3, WALL_X1, FLOOR1 + 13, WALL_Z1, mats.basaltMid, 'ashlar');
  g.box(WALL_X0, 41, WALL_Z1 - 3, WALL_X1, PLATE, WALL_Z1, mats.basaltMid, 'ashlar');

  for (const [by, col, mat] of [
    [FLOOR1 + 13, mats.obsidianDark, 'ashlar'],
    [40, mats.ironDark, 'metal'],
    [42, mats.dragonGold, 'metal'],
    [PLATE - 3, mats.crimsonIron, 'metal'],
    [PLATE, mats.ironDark, 'metal'],
  ]) {
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 1, WALL_Z0 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z1 - 1, WALL_X1 + 1, by + 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X0 + 1, by + 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X1 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + 1, WALL_Z1 + 1, col, mat);
  }

  for (const px of [WALL_X0 + 2, 56, 91, WALL_X1 - 2]) {
    g.box(px - 2, FLOOR1 + 1, WALL_Z1 - 3, px + 2, PLATE, WALL_Z1 + 1, mats.obsidianDark, 'ashlar');
    g.box(px - 3, FLOOR1 + 1, WALL_Z1 - 2, px + 3, FLOOR1 + 6, WALL_Z1 + 2, mats.basaltDeep, 'ashlar');
    g.box(px - 2, 38, WALL_Z1 - 2, px + 2, 41, WALL_Z1 + 2, mats.dragonGold, 'metal');
    g.box(px - 1, PLATE - 7, WALL_Z1 + 1, px + 1, PLATE - 1, WALL_Z1 + 4, mats.crimsonIron, 'metal');
    g.box(px - 1, PLATE - 7, WALL_Z0 - 4, px + 1, PLATE - 1, WALL_Z0 - 1, mats.crimsonIron, 'metal');
  }

  for (const [bx0, bx1] of [[WALL_X0 + 6, 52], [95, WALL_X1 - 6]]) {
    g.box(bx0, FLOOR1 + 14, WALL_Z1 - 2, bx1, FLOOR1 + 15, WALL_Z1, mats.ironDark, 'metal');
    for (let bx = bx0 + 2; bx <= bx1 - 2; bx += 5) {
      g.box(bx, FLOOR1 + 16, WALL_Z1 - 1, bx, 39, WALL_Z1 - 1, mats.ironMid, 'metal');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. +Z MONUMENTAL FORGE PORTAL & -Z SERVICE DOOR ARCH
  // ---------------------------------------------------------------------------
  for (let dx = -14; dx <= 13; dx += 1) {
    const h = 24 + Math.floor(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.72);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z1 - 4, CX + dx, FLOOR1 + h, WALL_Z1 + 3);
  }
  for (let dx = -16; dx <= 15; dx += 1) {
    const rOut = 16;
    const rIn = 13.5;
    for (let dy = 0; dy <= 16; dy += 1) {
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist >= rIn && dist <= rOut) {
        const gy = FLOOR1 + 24 + Math.round(dy * 0.72);
        const isKey = Math.abs(dx) <= 2 && dy >= 13;
        g.box(
          CX + dx,
          gy,
          WALL_Z1 - 1,
          CX + dx,
          gy,
          WALL_Z1 + 2,
          isKey ? mats.dragonGold : (Math.abs(dx) % 4 === 0 ? mats.basaltLight : mats.obsidianDark),
          isKey ? 'metal' : 'ashlar'
        );
      }
    }
  }
  for (let i = 0; i < 8; i += 1) {
    const hy = FLOOR1 + 37 + Math.floor(i * 0.75);
    g.box(CX - 5 - i, hy, WALL_Z1 + 1, CX - 4 - i, hy + 1, WALL_Z1 + 3, mats.dragonGold, 'metal');
    g.box(CX + 4 + i, hy, WALL_Z1 + 1, CX + 5 + i, hy + 1, WALL_Z1 + 3, mats.dragonGold, 'metal');
  }
  g.box(CX - 3, FLOOR1 + 36, WALL_Z1 + 1, CX + 3, FLOOR1 + 42, WALL_Z1 + 3, mats.crimsonIron, 'metal');
  g.box(CX - 1, FLOOR1 + 38, WALL_Z1 + 3, CX + 1, FLOOR1 + 40, WALL_Z1 + 3, mats.dragonGold, 'metal');

  g.clearBox(67, FLOOR1 + 1, WALL_Z0 - 2, 81, FLOOR1 + 26, WALL_Z0 + 5);
  g.box(65, FLOOR1 + 1, WALL_Z0 - 1, 66, FLOOR1 + 27, WALL_Z0 + 2, mats.obsidianDark, 'ashlar');
  g.box(82, FLOOR1 + 1, WALL_Z0 - 1, 83, FLOOR1 + 27, WALL_Z0 + 2, mats.obsidianDark, 'ashlar');
  g.box(65, FLOOR1 + 27, WALL_Z0 - 2, 83, FLOOR1 + 29, WALL_Z0 + 2, mats.ironDark, 'metal');
  g.box(CX - 1, FLOOR1 + 27, WALL_Z0 - 2, CX + 1, FLOOR1 + 29, WALL_Z0 - 2, mats.dragonGold, 'metal');

  // ---------------------------------------------------------------------------
  // 4. TWIN SYMMETRIC BASALT SMELTING CHIMNEYS (EAST & WEST SHOULDERS)
  // ---------------------------------------------------------------------------
  buildSmeltingChimney(g, ENV_X0, 27, false, mats);
  buildSmeltingChimney(g, 120, ENV_X1, true, mats);

  // ---------------------------------------------------------------------------
  // 5. RECESSED IRON-LATTICE GLAZED WINDOWS (10 glassPanes)
  // ---------------------------------------------------------------------------
  for (const wx of [40, 107]) {
    addIronLatticeWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wx,
      y0: 45,
      halfW: 5,
      height: 11,
    });
  }
  for (const wx of [42, 105]) {
    addIronLatticeWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wx,
      y0: 20,
      halfW: 5,
      height: 14,
    });
    addIronLatticeWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wx,
      y0: 45,
      halfW: 5,
      height: 11,
    });
  }
  for (const wz of [31, 82]) {
    addIronLatticeWindow(g, paneRecords, mats, {
      face: 'left',
      plane: WALL_X0,
      centerU: wz,
      y0: 22,
      halfW: 5,
      height: 15,
    });
    addIronLatticeWindow(g, paneRecords, mats, {
      face: 'right',
      plane: WALL_X1,
      centerU: wz,
      y0: 22,
      halfW: 5,
      height: 15,
    });
  }

  // ---------------------------------------------------------------------------
  // 6. FORGED-IRON & OBSIDIAN-SPINED GABLE ROOF + CLERESTORY HEAT-VENT MONITOR
  // ---------------------------------------------------------------------------
  const roofBaseY = PLATE + 1;
  const roofHalfSpan = 46;
  const roofPeakSteps = 20;
  for (let step = 0; step < roofPeakSteps; step += 1) {
    const gy0 = roofBaseY + step * 2;
    const gy1 = gy0 + 1;
    const span = Math.max(4, roofHalfSpan - Math.round(step * 2.15));
    const zMin = Math.max(ENV_Z0 + 1, CZ - span);
    const zMax = Math.min(ENV_Z1 - 2, CZ + span);
    const isBand = step % 3 === 0;
    const roofCol = step >= roofPeakSteps - 2 ? mats.obsidianDark : (isBand ? mats.ironDark : mats.ironMid);
    g.box(WALL_X0 - 4, gy0, zMin, WALL_X1 + 4, gy1, zMax, roofCol, 'metal');
    if (span > 8 && step < roofPeakSteps - 3) {
      g.clearBox(WALL_X0 + 4, gy0, zMin + 4, WALL_X1 - 4, gy1, zMax - 4);
    }
    if (span > 5) {
      g.box(WALL_X0, gy0, zMin + 3, WALL_X0 + 3, gy1, zMax - 3, mats.basaltMid, 'ashlar');
      g.box(WALL_X1 - 3, gy0, zMin + 3, WALL_X1, gy1, zMax - 3, mats.basaltMid, 'ashlar');
    }
  }
  for (let step = 0; step < roofPeakSteps; step += 1) {
    const gy0 = roofBaseY + step * 2;
    const span = Math.max(4, roofHalfSpan - Math.round(step * 2.15));
    const zMin = Math.max(ENV_Z0 + 1, CZ - span);
    const zMax = Math.min(ENV_Z1 - 2, CZ + span);
    g.box(WALL_X0 - 5, gy0, zMin, WALL_X0 - 4, gy0 + 1, zMin + 2, mats.crimsonIron, 'metal');
    g.box(WALL_X0 - 5, gy0, zMax - 2, WALL_X0 - 4, gy0 + 1, zMax, mats.crimsonIron, 'metal');
    g.box(WALL_X1 + 4, gy0, zMin, WALL_X1 + 5, gy0 + 1, zMin + 2, mats.crimsonIron, 'metal');
    g.box(WALL_X1 + 4, gy0, zMax - 2, WALL_X1 + 5, gy0 + 1, zMax, mats.crimsonIron, 'metal');
  }

  g.box(46, 101, 57, 101, 108, 71, mats.ironDark, 'metal');
  g.box(50, 103, 57, 97, 106, 71, mats.magmaCore, 'emissive_glow');
  for (let lx = 52; lx <= 96; lx += 5) {
    g.box(lx, 102, 57, lx + 1, 107, 57, mats.ironDark, 'metal');
    g.box(lx, 102, 71, lx + 1, 107, 71, mats.ironDark, 'metal');
  }
  g.box(44, 109, 55, 103, 110, 73, mats.obsidianDark, 'ashlar');
  g.box(47, 111, 58, 100, 112, 70, mats.crimsonIron, 'metal');
  g.box(46, 113, 62, 101, 114, 66, mats.dragonGold, 'metal');
  for (const fx of [48, 74, 99]) {
    g.box(fx - 1, 112, 63, fx + 1, 119, 65, mats.dragonGold, 'metal');
  }

  // ---------------------------------------------------------------------------
  // 7. INTERIOR FORGE WORKBAY: MAGMA CRUCIBLE, ANVIL, TROUGH, GANTRY & RACKS
  // ---------------------------------------------------------------------------
  g.box(WALL_X0 + 3, 56, 51, WALL_X1 - 3, 59, 54, mats.ironDark, 'metal');
  g.box(CX - 2, 50, 51, CX + 2, 56, 53, mats.ironMid, 'metal');
  g.box(CX - 1, 49, 50, CX + 1, 51, 54, mats.dragonGold, 'metal');

  g.box(64, FLOOR1 + 1, 40, 83, FLOOR1 + 11, 54, mats.obsidianDark, 'ashlar');
  g.box(63, FLOOR1 + 11, 39, 84, FLOOR1 + 13, 55, mats.basaltLight, 'ashlar');
  g.box(68, FLOOR1 + 10, 43, 79, FLOOR1 + 13, 50, mats.magmaCore, 'emissive_glow');
  g.box(71, FLOOR1 + 12, 45, 76, FLOOR1 + 14, 48, mats.magmaBright, 'emissive_glow');

  g.box(30, FLOOR1, 48, 63, FLOOR1 + 1, 51, mats.magmaCore, 'emissive_glow');
  g.box(84, FLOOR1, 48, 117, FLOOR1 + 1, 51, mats.magmaCore, 'emissive_glow');
  for (let gx = 34; gx <= 60; gx += 6) {
    g.box(gx, FLOOR1 + 1, 48, gx + 1, FLOOR1 + 1, 51, mats.ironDark, 'metal');
  }
  for (let gx = 87; gx <= 113; gx += 6) {
    g.box(gx, FLOOR1 + 1, 48, gx + 1, FLOOR1 + 1, 51, mats.ironDark, 'metal');
  }

  g.box(66, 32, 42, 81, 35, 52, mats.ironDark, 'metal');
  g.box(69, 36, 44, 78, 41, 50, mats.crimsonDark, 'metal');
  g.box(65, 31, 41, 82, 32, 53, mats.dragonGold, 'metal');
  // Forged-iron flue stack rising from exhaust hood to roof truss & ridge heat-vent monitor
  g.box(71, 42, 45, 76, 101, 49, mats.ironDark, 'metal');
  g.box(70, 56, 45, 77, 58, 52, mats.ironMid, 'metal');

  g.box(86, FLOOR1 + 1, 47, 93, FLOOR1 + 9, 55, mats.oakCharred, 'timber');
  g.box(88, FLOOR1 + 10, 50, 90, FLOOR1 + 13, 52, mats.ironDark, 'metal');

  g.box(71, FLOOR1 + 1, 74, 76, FLOOR1 + 6, 77, mats.oakCharred, 'timber');
  g.box(70, FLOOR1 + 7, 74, 77, FLOOR1 + 8, 77, mats.ironDark, 'metal');
  g.box(69, FLOOR1 + 9, 73, 78, FLOOR1 + 11, 78, mats.ironBright, 'metal');
  g.box(67, FLOOR1 + 10, 75, 68, FLOOR1 + 11, 76, mats.ironBright, 'metal');
  g.box(79, FLOOR1 + 10, 75, 80, FLOOR1 + 11, 76, mats.dragonGold, 'metal');

  // Interior Front-West Quenching Stone Trough (DRY cavity for waterLayout v2)
  g.box(TROUGH.x0 - 2, FLOOR1 + 1, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, mats.basaltDeep, 'ashlar');
  g.box(TROUGH.x0 - 2, TROUGH.rimVox, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, mats.basaltLight, 'ashlar');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox + 1, TROUGH.z0, TROUGH.x1, TROUGH.rimVox, TROUGH.z1);
  g.box(TROUGH.x0, FLOOR1 + 1, TROUGH.z0, TROUGH.x1, TROUGH.bottomVox, TROUGH.z1, mats.obsidianDark, 'ashlar');
  g.box(WALL_X0 + 3, FLOOR1 + 1, 80, 32, 18, 84, mats.basaltMid, 'ashlar');
  g.box(31, 15, 81, 35, 17, 83, mats.brassDark, 'metal');
  g.box(34, 15, 81, 36, 16, 83, mats.dragonGold, 'metal');

  g.box(108, FLOOR1 + 1, 72, 117, FLOOR1 + 9, 88, mats.oakCharred, 'timber');
  g.box(107, FLOOR1 + 10, 71, 118, FLOOR1 + 11, 89, mats.ironDark, 'metal');
  g.box(113, FLOOR1 + 12, 75, 115, FLOOR1 + 19, 80, mats.crimsonIron, 'metal');
  g.box(113, FLOOR1 + 15, 77, 114, FLOOR1 + 16, 78, mats.dragonGold, 'metal');

  g.box(31, FLOOR1 + 1, 26, 44, FLOOR1 + 8, 35, mats.oakDark, 'timber');
  g.box(32, FLOOR1 + 9, 27, 43, FLOOR1 + 10, 34, mats.ironBright, 'metal');
  g.box(103, FLOOR1 + 1, 26, 116, FLOOR1 + 8, 35, mats.obsidianDark, 'ashlar');
  g.box(105, FLOOR1 + 9, 28, 114, FLOOR1 + 11, 33, mats.magmaCore, 'emissive_glow');

  // ---------------------------------------------------------------------------
  // 8. EXTERIOR DRAGON-RUNE BRAZIER PILLARS, BANNER BARS & SIGN BRACKET
  // ---------------------------------------------------------------------------
  buildRuneBrazierPillar(g, 50, 110, mats);
  buildRuneBrazierPillar(g, 97, 110, mats);

  for (const bx of [56, 91]) {
    g.box(bx - 4, 50, WALL_Z1 + 1, bx + 4, 51, WALL_Z1 + 3, mats.ironDark, 'metal');
  }

  g.box(53, 39, WALL_Z1 + 1, 55, 41, SIGN_GZ + 1, mats.ironDark, 'metal');
  g.box(53, 36, WALL_Z1 + 1, 55, 38, WALL_Z1 + 3, mats.dragonGold, 'metal');

  // ---------------------------------------------------------------------------
  // 9. NATIVE 6.25CM ARCHITECTURAL RELIEF & VOLCANIC BASALT DETAILING
  // ---------------------------------------------------------------------------
  const fWallX0 = Math.round(WALL_X0 * SCALE); // 31
  const fWallX1 = Math.round((WALL_X1 + 1) * SCALE) - 1; // 158
  const fWallZ0 = Math.round(WALL_Z0 * SCALE); // 26
  const fWallZ1 = Math.round((WALL_Z1 + 1) * SCALE) - 1; // 132
  const fCX = Math.round(CX * SCALE); // 95
  const fCZ = Math.round(CZ * SCALE); // 82
  const fFloor1 = Math.round(FLOOR1 * SCALE); // 6
  const fPlate = Math.round(PLATE * SCALE); // 79

  const tuffQuoin = paint('ashlar', 0x6e5a52);
  const forgedCopper = paint('metal', 0xb87442);
  const slagBronze = paint('metal', 0x7c6a4a);

  const frontFrame = wallFrame(fg, 'front', fWallZ1);
  steppedPier(frontFrame, { center: fWallX0 + 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: tuffQuoin, trim: forgedCopper });
  steppedPier(frontFrame, { center: fWallX1 - 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: tuffQuoin, trim: forgedCopper });
  archRing(frontFrame, { center: fCX, spring: 52, radius: 14, thickness: 3, depth: 3, stone: tuffQuoin, joint: mats.crimsonIron, key: 'ashlar' });

  const rearFrame = wallFrame(fg, 'rear', fWallZ0);
  steppedPier(rearFrame, { center: fWallX0 + 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: tuffQuoin, trim: forgedCopper });
  steppedPier(rearFrame, { center: fWallX1 - 4, base: fFloor1, spring: fPlate - 4, half: 3, stone: tuffQuoin, trim: forgedCopper });
  archRing(rearFrame, { center: fCX, spring: 40, radius: 11, thickness: 3, depth: 3, stone: tuffQuoin, joint: mats.crimsonIron, key: 'ashlar' });

  const westFrame = wallFrame(fg, 'left', fWallX0);
  steppedPier(westFrame, { center: fWallZ0 + 10, base: fFloor1, spring: fPlate - 4, half: 2, stone: tuffQuoin, trim: slagBronze });
  steppedPier(westFrame, { center: fWallZ1 - 10, base: fFloor1, spring: fPlate - 4, half: 2, stone: tuffQuoin, trim: slagBronze });
  archRing(westFrame, { center: fCZ, spring: 46, radius: 9, thickness: 2, depth: 2, stone: tuffQuoin, joint: mats.crimsonIron, key: 'ashlar' });

  const eastFrame = wallFrame(fg, 'right', fWallX1);
  steppedPier(eastFrame, { center: fWallZ0 + 10, base: fFloor1, spring: fPlate - 4, half: 2, stone: tuffQuoin, trim: slagBronze });
  steppedPier(eastFrame, { center: fWallZ1 - 10, base: fFloor1, spring: fPlate - 4, half: 2, stone: tuffQuoin, trim: slagBronze });
  archRing(eastFrame, { center: fCZ, spring: 46, radius: 9, thickness: 2, depth: 2, stone: tuffQuoin, joint: mats.crimsonIron, key: 'ashlar' });

  // Fine 6.25cm forged-copper & volcanic tuff eave dentil blocks & stringcourse along all 4 cornices
  for (let fx = fWallX0 + 4; fx <= fWallX1 - 4; fx += 7) {
    fg.box(fx, fPlate - 2, fWallZ1 + 1, fx + 2, fPlate, fWallZ1 + 2, forgedCopper, 'metal');
    fg.box(fx, fPlate - 2, fWallZ0 - 2, fx + 2, fPlate, fWallZ0 - 1, forgedCopper, 'metal');
  }
  for (let fz = fWallZ0 + 4; fz <= fWallZ1 - 4; fz += 7) {
    fg.box(fWallX0 - 2, fPlate - 2, fz, fWallX0 - 1, fPlate, fz + 2, slagBronze, 'metal');
    fg.box(fWallX1 + 1, fPlate - 2, fz, fWallX1 + 2, fPlate, fz + 2, slagBronze, 'metal');
  }

  return fg;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRearDoorSubGrid() {
  const fsg = new VoxelCraftGrid(Math.round(15 * SCALE), Math.round(25 * SCALE), Math.round(4 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  const oakDark = paint('timber', PAL.oakDark);
  const ironDark = paint('metal', PAL.ironDark);
  const crimsonIron = paint('metal', PAL.crimsonIron);
  const dragonGold = paint('metal', PAL.dragonGold);

  sg.box(0, 0, 1, 14, 24, 2, oakDark, 'timber');
  for (const y of [2, 11, 20]) {
    sg.box(0, y, 0, 14, y + 1, 3, ironDark, 'metal');
  }
  sg.box(0, 0, 0, 1, 24, 3, crimsonIron, 'metal');
  sg.box(13, 0, 0, 14, 24, 3, crimsonIron, 'metal');
  sg.box(10, 11, 0, 11, 13, 3, dragonGold, 'metal');
  return fsg;
}

function buildBellowsArmSubGrid() {
  const fsg = new VoxelCraftGrid(Math.round(12 * SCALE), Math.round(6 * SCALE), Math.round(6 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  const oakCharred = paint('timber', PAL.oakCharred);
  const leatherWarm = paint('timber', PAL.leatherWarm);
  const ironDark = paint('metal', PAL.ironDark);
  const dragonGold = paint('metal', PAL.dragonGold);

  sg.box(0, 2, 2, 11, 3, 3, ironDark, 'metal');
  sg.box(1, 0, 1, 6, 5, 4, leatherWarm, 'timber');
  sg.box(1, 0, 1, 6, 0, 4, oakCharred, 'timber');
  sg.box(1, 5, 1, 6, 5, 4, oakCharred, 'timber');
  sg.box(10, 1, 2, 11, 4, 3, dragonGold, 'metal');
  return fsg;
}

function buildHoistGearSubGrid() {
  const fsg = new VoxelCraftGrid(Math.round(12 * SCALE), Math.round(12 * SCALE), Math.round(4 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  const ironDark = paint('metal', PAL.ironDark);
  const ironMid = paint('metal', PAL.ironMid);
  const dragonGold = paint('metal', PAL.dragonGold);
  const brassDark = paint('metal', PAL.brassDark);
  const c = 5.5;

  for (let x = 0; x < 12; x += 1) {
    for (let y = 0; y < 12; y += 1) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (r <= 1.8) {
        sg.box(x, y, 0, x, y, 3, ironDark, 'metal');
      } else if (r >= 3.2 && r <= 4.7) {
        sg.box(x, y, 1, x, y, 2, dragonGold, 'metal');
      } else if (r > 4.7 && r <= 5.9 && (Math.abs(dx) < 1.2 || Math.abs(dy) < 1.2 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.2)) {
        sg.box(x, y, 1, x, y, 2, brassDark, 'metal');
      } else if (r < 3.2 && (Math.abs(dx) < 1.0 || Math.abs(dy) < 1.0)) {
        sg.box(x, y, 1, x, y, 2, ironMid, 'metal');
      }
    }
  }
  return fsg;
}

function buildForgeSignSubGrid() {
  const fsg = new VoxelCraftGrid(Math.round(12 * SCALE), Math.round(11 * SCALE), Math.round(4 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  const ironDark = paint('metal', PAL.ironDark);
  const crimsonIron = paint('metal', PAL.crimsonIron);
  const dragonGold = paint('metal', PAL.dragonGold);

  sg.box(2, 9, 1, 3, 10, 2, ironDark, 'metal');
  sg.box(8, 9, 1, 9, 10, 2, ironDark, 'metal');
  sg.box(1, 0, 1, 10, 8, 2, ironDark, 'metal');
  sg.box(2, 1, 1, 9, 7, 2, crimsonIron, 'metal');
  sg.box(3, 2, 1, 8, 3, 2, dragonGold, 'metal');
  sg.box(4, 4, 1, 7, 6, 2, dragonGold, 'metal');
  return fsg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.56, metalness: 0.48, groundOffsetY: 0, lodLevel }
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
    id: "dragon_quench_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 359,
    spillRimY: 1.04,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "dragon_quench_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -2.52,
          y: 1.04,
          z: 1.48,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.288,
      }),
      Object.freeze({
        id: "dragon_quench_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -2.52,
          y: 1.19,
          z: 1.27,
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
    id: "dragon_quench_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -2.52,
      y: 1.29,
      z: 1.48,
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
  const g = buildForgeShedGrid(paneRecords);

  const rearDoorGrid = buildRearDoorSubGrid();
  const bellowsGrid = buildBellowsArmSubGrid();
  const hoistGearGrid = buildHoistGearSubGrid();
  const signGrid = buildForgeSignSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(rearDoorGrid, REAR_DOOR_NODE);
  ctx?.inspectGrid?.(bellowsGrid, BELLOWS_NODE);
  ctx?.inspectGrid?.(hoistGearGrid, HOIST_GEAR_NODE);
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(56), toLocalY(40), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.72, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(91), toLocalY(40), toLocalZ(WALL_Z1 + 3.2)]),
      size: Object.freeze([0.72, 1.68]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerRed,
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(19.5), toLocalY(42), toLocalZ(68.2)]),
      size: Object.freeze([0.68, 1.60]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 1.7,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(127.5), toLocalY(42), toLocalZ(68.2)]),
      size: Object.freeze([0.68, 1.60]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 2.5,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.28,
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
    REAR_DOOR_NODE,
    rearDoorGrid,
    [toLocalX(REAR_DOOR_GX + 7.5), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    [toLocalX(REAR_DOOR_GX), toLocalY(REAR_DOOR_GY), toLocalZ(REAR_DOOR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    BELLOWS_NODE,
    bellowsGrid,
    [toLocalX(BELLOWS_GX), toLocalY(BELLOWS_GY), toLocalZ(BELLOWS_GZ)],
    [toLocalX(BELLOWS_GX), toLocalY(BELLOWS_GY), toLocalZ(BELLOWS_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    HOIST_GEAR_NODE,
    hoistGearGrid,
    [toLocalX(HOIST_GEAR_GX), toLocalY(HOIST_GEAR_GY), toLocalZ(HOIST_GEAR_GZ)],
    [toLocalX(HOIST_GEAR_GX), toLocalY(HOIST_GEAR_GY + 6), toLocalZ(HOIST_GEAR_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SIGN_NODE,
    signGrid,
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY), toLocalZ(SIGN_GZ)],
    [toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)],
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,10.5,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3.35,"floorY":0,"ceiling":8.925}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
