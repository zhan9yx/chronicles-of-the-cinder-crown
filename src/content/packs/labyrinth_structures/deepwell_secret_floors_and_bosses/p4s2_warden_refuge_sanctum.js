/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_warden_refuge_sanctum.js
 * Phase 4 (Wave P4B32 Seat neon02) -> Variant B Unified 0.0625m Upgrade:
 * `c9_dws_enc_warden_refuge_sanctum` (守望者避难龛 / Sunken-Warden Sealed Refuge Sanctum).
 *
 * Deepwell Secret-Floor Twin-Tower Fortified Stone Refuge Sanctum (`VS = 0.0625m`, grounded at
 * `minY = 0`, Kingdom of Morningstar / Sunken-Crown Remnant Wardens):
 * - Grounded two-tier basalt & dressed-limestone fortress plinth (`minY = 0`) with wide `+Z`
 *   ceremonial stone steps, flanking ward-flame braziers (`emissive_glow`), and rear heavy
 *   masonry buttresses spanning the full occupied envelope (`X=18..181`, `Z=20..163`).
 * - Fortified two-story sanctum hall (`1F 0.50m` Refuge Infirmary & Sacred-Flame Altar,
 *   `2F 3.0625m` Warden Tactical Council Chamber) flanked by twin front corner fortress towers
 *   with quoined shafts, crenelated patrol parapets, ward-rune beacon slits (`emissive_rune`),
 *   and steep deep-blue slate pyramidal spire caps.
 * - Steep deep-blue slate main roof with eaves rafter tails, crowned by a central glazed
 *   star-crown daylight dome lantern (`10.125m` peak) housing a warm-gold dome core.
 * - Front `+Z` ward-rune arched refuge portal with `ArchitecturalRelief` stepped piers and
 *   voussoir arch ring (zero glass in doorway, glowing violet-cyan exorcism ward runes),
 *   east front dry-carved limestone purification font fed by a gilded wall spout (`waterLayout`
 *   v2, zero baked water voxels), 12 recessed iron-mullioned arched lancet windows (`glassPanes`),
 *   8 Morningstar blue-and-gold sanctum banners (`clothParts`), 6 `atomicSpec` v1 ports, and
 *   4 separable kinetic submeshes (`warden_rear_iron_gate`, `morningstar_ward_seal`,
 *   `sanctum_spire_beacon`, `warden_edict_plaque`).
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

export const entryId = 'c9_dws_enc_warden_refuge_sanctum';

const VS = 0.0625;
const GRID_W = 200;
const GRID_H = 216;
const GRID_D = 186;

// Grounded occupied footprint envelope: X = 18..181 (10.25m), Z = 20..163 (9.00m)
const ENV_X0 = 18;
const ENV_X1 = 181;
const ENV_Z0 = 20;
const ENV_Z1 = 163;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 100.0
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 92.0

const CX = 100;
const MID_Z = 82;

const GRADE = 0;
const FLOOR1 = 8;   // 0.50m 1F infirmary & altar hall
const FLOOR2 = 49;  // 3.0625m 2F council chamber
const PLATE = 105;  // 6.5625m main roof plate

// Main sanctum hall walls
const WALL_X0 = 36;
const WALL_X1 = 163;
const WALL_Z0 = 31;
const WALL_Z1 = 133;

// East front terrace dry-carved limestone sanctuary purification font (ZERO water voxels)
const BASIN = Object.freeze({
  x0: 128,
  x1: 148,
  z0: 138,
  z1: 154,
  inX0: 132,
  inX1: 144,
  inZ0: 142,
  inZ1: 150,
  bottomVox: 8,
  rimVox: 15,
});

// Kinetic submesh grid anchors
const GATE_NODE = 'warden_rear_iron_gate';
const GATE_GX = 91;
const GATE_GY = FLOOR1 + 1; // 9
const GATE_GZ = WALL_Z0 + 1; // 32

const SEAL_NODE = 'morningstar_ward_seal';
const SEAL_GX = CX;
const SEAL_GY = 56;
const SEAL_GZ = WALL_Z1 + 4; // 137

const SPIRE_NODE = 'sanctum_spire_beacon';
const SPIRE_GX = CX;
const SPIRE_GY = 161;
const SPIRE_GZ = MID_Z;

const PLAQUE_NODE = 'warden_edict_plaque';
const PLAQUE_GX = 69;
const PLAQUE_GY = 29;
const PLAQUE_GZ = WALL_Z1 + 6; // 139

const toLocalX = (gx) => +((gx - OCC_MID_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - OCC_MID_Z) * VS).toFixed(4);

// Palette grounded in canonical Sunken-Warden Basalt, Limestone, Slate-Blue & Morningstar Gold
const PAL = Object.freeze({
  basaltDeep: 0x242930,
  basaltDark: 0x2d3238,
  basaltMid: 0x414852,
  basaltLight: 0x545d69,
  limestoneDark: 0x7a8085,
  limestoneMid: 0xa4abb0,
  limestoneLight: 0xcbd1d6,
  limestoneWarm: 0xd8dcd8,
  limestoneIvory: 0xe3e7ea,
  slateBlueDeep: 0x1a2738,
  slateBlueDark: 0x22334a,
  slateBlueMid: 0x314a6b,
  slateBlueLight: 0x46668f,
  ironDark: 0x24282e,
  ironMid: 0x3c434d,
  bronzeDark: 0x6b5228,
  bronzeWarm: 0x997434,
  gildedGold: 0xd4a843,
  timberDark: 0x4f3824,
  timberMid: 0x64472d,
  timberWarm: 0x7a5738,
  linenCot: 0xdad5c5,
  wardRuneViolet: 0x8f7aff,
  wardRuneCyan: 0x78d8ff,
  sacredFlame: 0xffb84d,
  lampWarmGold: 0xffd27a,
  glassBlue: 0x8cb8e0,
  bannerBlue: 0x24477a,
  bannerGold: 0xd9ae48,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (REQUIRED FOR ATOMIC SPEC V1 & CHANNEL CONTRACTS)
// =============================================================================

export const facadePlan = Object.freeze({
  a: WALL_X0,
  b: WALL_X1,
  c: WALL_Z0,
  d: WALL_Z1,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
  frontFace: '+Z',
  stories: 2,
});

export const interiorMeta = Object.freeze({
  walkable: true,
  entryFace: '+Z',
  floorLevels: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2)]),
  clearHeightMeters: +((FLOOR2 - FLOOR1 - 2) * VS).toFixed(4),
  rooms: Object.freeze([
    Object.freeze({
      id: 'warden_refuge_infirmary_hall',
      label: '守望者避难医护圣厅',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X0 + 5), toLocalY(FLOOR1), toLocalZ(WALL_Z0 + 5)]),
        max: Object.freeze([toLocalX(WALL_X1 - 5), toLocalY(FLOOR2 - 2), toLocalZ(WALL_Z1 - 5)]),
      }),
    }),
    Object.freeze({
      id: 'warden_tactical_council_chamber',
      label: '守望者战术议事厅',
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X0 + 5), toLocalY(FLOOR2), toLocalZ(WALL_Z0 + 5)]),
        max: Object.freeze([toLocalX(WALL_X1 - 5), toLocalY(PLATE - 2), toLocalZ(WALL_Z1 - 5)]),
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
    amplitude: 1.48,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
  Object.freeze({
    node: SEAL_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 0.42,
    pivot: Object.freeze([toLocalX(SEAL_GX), toLocalY(SEAL_GY + 9), toLocalZ(SEAL_GZ)]),
  }),
  Object.freeze({
    node: SPIRE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.38,
    pivot: Object.freeze([toLocalX(SPIRE_GX), toLocalY(SPIRE_GY), toLocalZ(SPIRE_GZ)]),
  }),
  Object.freeze({
    node: PLAQUE_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.07,
    speed: 1.2,
    pivot: Object.freeze([toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY + 14), toLocalZ(PLAQUE_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_warden_refuge_sanctum',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_sanctum_main_portal',
      label: '守望者避难圣所主门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(156) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(120) }) }),
    }),
    Object.freeze({
      id: 'sock_warden_rear_iron_gate',
      label: '后侧防魔铁栅门',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(41) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 9), y: toLocalY(FLOOR1 + 15), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(23) }) }),
    }),
    Object.freeze({
      id: 'sock_sacred_flame_altar',
      label: '圣火祭坛休整台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(77) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1 + 13), z: toLocalZ(64) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(82) }) }),
    }),
    Object.freeze({
      id: 'sock_sanctum_purification_font',
      label: '东阶圣所净水洗礼池',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: toLocalY(FLOOR1), z: toLocalZ(157) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: toLocalY(BASIN.rimVox), z: toLocalZ(BASIN.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: toLocalY(FLOOR1), z: toLocalZ(160) }) }),
    }),
    Object.freeze({
      id: 'sock_warden_armory_chest',
      label: '守望军团战备补给箱',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: toLocalY(FLOOR1), z: toLocalZ(61) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: toLocalY(FLOOR1 + 9), z: toLocalZ(56) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(67), y: toLocalY(FLOOR1), z: toLocalZ(61) }) }),
    }),
    Object.freeze({
      id: 'sock_warden_edict_plaque',
      label: '守望者避难铭牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(FLOOR1), z: toLocalZ(151) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(36), z: toLocalZ(PLAQUE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(PLAQUE_GX), y: toLocalY(FLOOR1), z: toLocalZ(154) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_sanctum_main_portal',
      kind: 'door',
      socket: 'sock_sanctum_main_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 20), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_warden_rear_iron_gate',
      kind: 'control',
      socket: 'sock_warden_rear_iron_gate',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX + 9), toLocalY(FLOOR1 + 15), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'station_sacred_flame_altar',
      kind: 'station',
      domain: 'rest',
      socket: 'sock_sacred_flame_altar',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + 13), toLocalZ(64)]),
    }),
    Object.freeze({
      id: 'water_sanctum_purification_font',
      kind: 'water',
      socket: 'sock_sanctum_purification_font',
      at: Object.freeze([toLocalX(138), toLocalY(BASIN.rimVox - 1), toLocalZ(146)]),
    }),
    Object.freeze({
      id: 'storage_warden_armory_chest',
      kind: 'storage',
      slots: 12,
      accepts: Object.freeze(['weapon', 'armor', 'potion', 'supply']),
      socket: 'sock_warden_armory_chest',
      at: Object.freeze([toLocalX(51), toLocalY(FLOOR1 + 9), toLocalZ(56)]),
    }),
    Object.freeze({
      id: 'text_warden_edict_plaque',
      kind: 'text',
      socket: 'sock_warden_edict_plaque',
      at: Object.freeze([toLocalX(PLAQUE_GX), toLocalY(36), toLocalZ(PLAQUE_GZ)]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'warden_refuge_sanctum',
  name: '守望者避难龛',
  nameEn: 'Sunken-Warden Sealed Refuge Sanctum',
  category: 'building',
  polityId: 'kingdom_morningstar',
  subterraneanFactionId: 'sunken_crown_remnant_wardens',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([WALL_X0, WALL_X1, WALL_Z0, WALL_Z1]),
  minY: 0,
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// =============================================================================
// MATERIAL & WINDOW HELPERS
// =============================================================================

function makeMats() {
  return {
    basaltDeep: paint('ashlar', PAL.basaltDeep),
    basaltDark: paint('ashlar', PAL.basaltDark),
    basaltMid: paint('ashlar', PAL.basaltMid),
    basaltLight: paint('ashlar', PAL.basaltLight),
    limestoneDark: paint('ashlar', PAL.limestoneDark),
    limestoneMid: paint('ashlar', PAL.limestoneMid),
    limestoneLight: paint('ashlar', PAL.limestoneLight),
    limestoneWarm: paint('ashlar', PAL.limestoneWarm),
    limestoneIvory: paint('plaster', PAL.limestoneIvory),
    slateBlueDeep: paint('tile', PAL.slateBlueDeep),
    slateBlueDark: paint('tile', PAL.slateBlueDark),
    slateBlueMid: paint('tile', PAL.slateBlueMid),
    slateBlueLight: paint('tile', PAL.slateBlueLight),
    ironDark: paint('metal', PAL.ironDark),
    ironMid: paint('metal', PAL.ironMid),
    bronzeDark: paint('metal', PAL.bronzeDark),
    bronzeWarm: paint('metal', PAL.bronzeWarm),
    gildedGold: paint('metal', PAL.gildedGold),
    timberDark: paint('timber', PAL.timberDark),
    timberMid: paint('timber', PAL.timberMid),
    timberWarm: paint('timber', PAL.timberWarm),
    linenCot: paint('plaster', PAL.linenCot),
    wardRuneViolet: PAL.wardRuneViolet,
    wardRuneCyan: PAL.wardRuneCyan,
    sacredFlame: PAL.sacredFlame,
    lampWarmGold: PAL.lampWarmGold,
  };
}

function addLancetWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - 4, plane + outDir * 3);
    const zMax = Math.max(plane - 4, plane + outDir * 3);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    // Projecting stepped sill & hood moulding
    g.box(centerU - halfW - 3, y0 - 2, plane - 1, centerU + halfW + 3, y0 - 1, plane + outDir * 3, mats.limestoneIvory, 'ashlar');
    g.box(centerU - halfW - 2, y0 - 3, plane, centerU + halfW + 2, y0 - 3, plane + outDir * 2, mats.limestoneDark, 'ashlar');
    g.box(centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * 3, mats.limestoneIvory, 'ashlar');
    g.box(centerU - 2, y1 + 2, plane, centerU + 2, y1 + 4, plane + outDir * 3, mats.bronzeWarm, 'metal');
    // Moulded stone jambs
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, mats.limestoneDark, 'ashlar');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, mats.limestoneDark, 'ashlar');
    // Recessed iron mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.ironDark, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.ironDark, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassBlue,
      opacity: 0.46,
    }));
  } else {
    const xMin = Math.min(plane - 4, plane + outDir * 3);
    const xMax = Math.max(plane - 4, plane + outDir * 3);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 3, plane + outDir * 3, y0 - 1, centerU + halfW + 3, mats.limestoneIvory, 'ashlar');
    g.box(plane, y0 - 3, centerU - halfW - 2, plane + outDir * 2, y0 - 3, centerU + halfW + 2, mats.limestoneDark, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * 3, y1 + 3, centerU + halfW + 3, mats.limestoneIvory, 'ashlar');
    g.box(plane, y1 + 2, centerU - 2, plane + outDir * 3, y1 + 4, centerU + 2, mats.bronzeWarm, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, mats.limestoneDark, 'ashlar');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, mats.limestoneDark, 'ashlar');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.ironDark, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.ironDark, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassBlue,
      opacity: 0.46,
    }));
  }
}

// =============================================================================
// MAIN STATIC VOXEL GRID BUILDER
// =============================================================================

function buildSanctumGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED TWO-TIER BASALT & LIMESTONE FORTRESS PLINTH (Y = 0..8)
  // ---------------------------------------------------------------------------
  g.box(ENV_X0, 0, WALL_Z0 - 3, ENV_X1, 4, WALL_Z1 + 20, mats.basaltDark, 'ashlar');
  g.box(ENV_X0 + 2, 5, WALL_Z0, ENV_X1 - 2, FLOOR1, WALL_Z1 + 18, mats.basaltMid, 'ashlar');
  // Chamfered plinth bevel trim
  g.box(ENV_X0 + 1, 4, WALL_Z0 - 2, ENV_X1 - 1, 4, WALL_Z0 - 1, mats.basaltLight, 'ashlar');
  g.box(ENV_X0 + 1, 4, WALL_Z1 + 18, ENV_X1 - 1, 4, WALL_Z1 + 19, mats.basaltLight, 'ashlar');
  // Interior 1F dressed stone floor slab with patterned border
  g.box(WALL_X0, FLOOR1, WALL_Z0, WALL_X1, FLOOR1, WALL_Z1, mats.limestoneLight, 'ashlar');
  g.box(WALL_X0 + 8, FLOOR1, WALL_Z0 + 8, WALL_X1 - 8, FLOOR1, WALL_Z1 - 8, mats.limestoneWarm, 'ashlar');

  // Wide +Z ceremonial entry stairs touching ENV_Z1 = 163
  g.box(77, 0, 151, 122, 6, 155, mats.limestoneMid, 'ashlar');
  g.box(79, 0, 156, 120, 4, 159, mats.limestoneLight, 'ashlar');
  g.box(82, 0, 160, 117, 2, ENV_Z1, mats.limestoneMid, 'ashlar');
  // Flanking stair cheek walls + twin front sacred ward-flame braziers
  for (const bx of [72, 127]) {
    g.box(bx - 4, 0, 141, bx + 4, 15, 159, mats.basaltMid, 'ashlar');
    g.box(bx - 5, 14, 140, bx + 5, 15, 160, mats.limestoneIvory, 'ashlar');
    g.box(bx - 3, 16, 148, bx + 3, 20, 154, mats.ironDark, 'metal');
    g.box(bx - 2, 17, 149, bx + 2, 19, 153, mats.bronzeWarm, 'metal');
    g.box(bx - 1, 21, 150, bx + 1, 24, 152, mats.sacredFlame, 'emissive_glow');
  }

  // Rear -Z terrace, postern steps & heavy buttresses touching ENV_Z0 = 20
  g.box(WALL_X0, 0, ENV_Z0, WALL_X1, FLOOR1, WALL_Z0 - 1, mats.basaltMid, 'ashlar');
  g.box(87, 0, ENV_Z0, 111, 4, 27, mats.limestoneMid, 'ashlar');
  for (const rx of [44, 77, 122, 155]) {
    g.box(rx - 4, 0, ENV_Z0, rx + 4, 41, WALL_Z0 - 1, mats.basaltMid, 'ashlar');
    g.box(rx - 5, 40, ENV_Z0, rx + 5, 42, WALL_Z0, mats.limestoneIvory, 'ashlar');
    g.box(rx - 3, 43, ENV_Z0 + 3, rx + 3, 69, WALL_Z0 - 1, mats.limestoneDark, 'ashlar');
    g.box(rx - 4, 69, ENV_Z0 + 2, rx + 4, 71, WALL_Z0, mats.limestoneIvory, 'ashlar');
  }

  // East front terrace dry-carved limestone sanctuary purification font (ZERO water voxels)
  g.box(BASIN.x0, 0, BASIN.z0, BASIN.x1, BASIN.rimVox, BASIN.z1, mats.limestoneMid, 'ashlar');
  g.box(BASIN.x0 - 1, BASIN.rimVox, BASIN.z0 - 1, BASIN.x1 + 1, BASIN.rimVox + 1, BASIN.z1 + 1, mats.limestoneIvory, 'ashlar');
  g.clearBox(BASIN.inX0, BASIN.bottomVox + 1, BASIN.inZ0, BASIN.inX1, BASIN.rimVox + 2, BASIN.inZ1);
  // Gilded wall spout anchored cleanly to front sanctum wall
  g.box(135, 22, WALL_Z1 - 1, 141, 26, 141, mats.gildedGold, 'metal');
  g.box(137, 20, 138, 139, 24, 141, mats.bronzeDark, 'metal');

  // ---------------------------------------------------------------------------
  // 2. DOUBLE-STORY FORTIFIED SANCTUM WALLS (Y = 9..PLATE)
  // ---------------------------------------------------------------------------
  // Lower basalt ashlar course (Y = 9..31)
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, 31, WALL_Z0 + 5, mats.basaltMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - 5, WALL_X1, 31, WALL_Z1, mats.basaltMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + 5, 31, WALL_Z1, mats.basaltMid, 'ashlar');
  g.box(WALL_X1 - 5, FLOOR1 + 1, WALL_Z0, WALL_X1, 31, WALL_Z1, mats.basaltMid, 'ashlar');

  // Upper dressed limestone fortress walls (Y = 32..PLATE)
  g.box(WALL_X0, 32, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + 5, mats.limestoneLight, 'ashlar');
  g.box(WALL_X0, 32, WALL_Z1 - 5, WALL_X1, PLATE, WALL_Z1, mats.limestoneLight, 'ashlar');
  g.box(WALL_X0, 32, WALL_Z0, WALL_X0 + 5, PLATE, WALL_Z1, mats.limestoneLight, 'ashlar');
  g.box(WALL_X1 - 5, 32, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.limestoneLight, 'ashlar');

  // Horizontal stringcourses & corbel frieze around all 4 facades
  for (const [cy, col] of [
    [31, mats.limestoneIvory],
    [FLOOR2, mats.limestoneDark],
    [PLATE - 3, mats.limestoneIvory],
  ]) {
    g.box(WALL_X0 - 2, cy, WALL_Z0 - 2, WALL_X1 + 2, cy + 2, WALL_Z0 + 1, col, 'ashlar');
    g.box(WALL_X0 - 2, cy, WALL_Z1 - 1, WALL_X1 + 2, cy + 2, WALL_Z1 + 2, col, 'ashlar');
    g.box(WALL_X0 - 2, cy, WALL_Z0 - 2, WALL_X0 + 1, cy + 2, WALL_Z1 + 2, col, 'ashlar');
    g.box(WALL_X1 - 1, cy, WALL_Z0 - 2, WALL_X1 + 2, cy + 2, WALL_Z1 + 2, col, 'ashlar');
  }
  // Eaves corbel dentils along front & rear cornice
  for (let dx = WALL_X0 + 4; dx <= WALL_X1 - 4; dx += 6) {
    g.box(dx, PLATE - 5, WALL_Z1 + 1, dx + 2, PLATE - 4, WALL_Z1 + 2, mats.limestoneMid, 'ashlar');
    g.box(dx, PLATE - 5, WALL_Z0 - 2, dx + 2, PLATE - 4, WALL_Z0 - 1, mats.limestoneMid, 'ashlar');
  }

  // Side masonry buttresses on West & East walls
  for (const bz of [49, 82]) {
    g.box(WALL_X0 - 5, 0, bz - 4, WALL_X0 - 1, 72, bz + 4, mats.basaltMid, 'ashlar');
    g.box(WALL_X0 - 6, 70, bz - 5, WALL_X0 - 1, 72, bz + 5, mats.limestoneIvory, 'ashlar');
    g.box(WALL_X1 + 1, 0, bz - 4, WALL_X1 + 5, 72, bz + 4, mats.basaltMid, 'ashlar');
    g.box(WALL_X1 + 1, 70, bz - 5, WALL_X1 + 6, 72, bz + 5, mats.limestoneIvory, 'ashlar');
  }

  // 2F interior timber floor slab with stairwell opening along East & North bay
  g.box(WALL_X0 + 5, FLOOR2 - 1, WALL_Z0 + 5, WALL_X1 - 5, FLOOR2, WALL_Z1 - 5, mats.timberDark, 'timber');
  g.clearBox(140, FLOOR2 - 1, 41, 156, PLATE - 3, 102);
  g.clearBox(99, FLOOR2 - 1, 41, 156, PLATE - 3, 58);

  // ---------------------------------------------------------------------------
  // 3. ARCHITECTURAL RELIEF PILASTERS & PORTAL ARCHES (6.25cm PRECISION)
  // ---------------------------------------------------------------------------
  const frontStamp = wallFrame(g, 'front', WALL_Z1);
  steppedPier(frontStamp, { center: 80, base: FLOOR1 + 1, spring: FLOOR1 + 42, half: 3, stone: mats.limestoneIvory, trim: mats.basaltDark });
  steppedPier(frontStamp, { center: 119, base: FLOOR1 + 1, spring: FLOOR1 + 42, half: 3, stone: mats.limestoneIvory, trim: mats.basaltDark });
  archRing(frontStamp, { center: CX, spring: FLOOR1 + 31, radius: 17, thickness: 3, depth: 4, stone: mats.limestoneIvory, joint: mats.bronzeWarm, key: 'ashlar' });
  steppedPier(frontStamp, { center: 54, base: FLOOR2 + 1, spring: PLATE - 4, half: 2, stone: mats.limestoneMid, trim: mats.limestoneIvory });
  steppedPier(frontStamp, { center: 145, base: FLOOR2 + 1, spring: PLATE - 4, half: 2, stone: mats.limestoneMid, trim: mats.limestoneIvory });

  const rearStamp = wallFrame(g, 'rear', WALL_Z0);
  archRing(rearStamp, { center: CX, spring: FLOOR1 + 24, radius: 10, thickness: 2, depth: 3, stone: mats.limestoneIvory, joint: mats.basaltDark, key: 'ashlar' });
  steppedPier(rearStamp, { center: 86, base: FLOOR1 + 1, spring: FLOOR1 + 34, half: 2, stone: mats.basaltLight, trim: mats.limestoneIvory });
  steppedPier(rearStamp, { center: 113, base: FLOOR1 + 1, spring: FLOOR1 + 34, half: 2, stone: mats.basaltLight, trim: mats.limestoneIvory });

  const leftStamp = wallFrame(g, 'left', WALL_X0);
  const rightStamp = wallFrame(g, 'right', WALL_X1);
  for (const st of [leftStamp, rightStamp]) {
    steppedPier(st, { center: 65, base: FLOOR2 + 1, spring: PLATE - 4, half: 2, stone: mats.limestoneMid, trim: mats.limestoneIvory });
    steppedPier(st, { center: 97, base: FLOOR2 + 1, spring: PLATE - 4, half: 2, stone: mats.limestoneMid, trim: mats.limestoneIvory });
  }

  // ---------------------------------------------------------------------------
  // 4. TWIN FRONT CORNER FORTRESS TOWERS (X = 20..49 & 150..178, Z = 108..136)
  // ---------------------------------------------------------------------------
  for (const [tx0, tx1] of [[20, 49], [150, 178]]) {
    const tcx = Math.floor((tx0 + tx1) * 0.5);
    const tz0 = 108;
    const tz1 = 136;
    const tcz = Math.floor((tz0 + tz1) * 0.5);

    // Solid grounded tower base & shaft (Y = 0..118)
    g.box(tx0, 0, tz0, tx1, 33, tz1, mats.basaltMid, 'ashlar');
    g.box(tx0 + 1, 34, tz0 + 1, tx1 - 1, 118, tz1 - 1, mats.limestoneLight, 'ashlar');
    // Corner quoins alternating up the tower shaft
    for (let qy = 36; qy <= 112; qy += 8) {
      const w = (qy % 16 === 4) ? 4 : 2;
      g.box(tx0, qy, tz1 - w, tx0 + w, qy + 3, tz1, mats.limestoneIvory, 'ashlar');
      g.box(tx1 - w, qy, tz1 - w, tx1, qy + 3, tz1, mats.limestoneIvory, 'ashlar');
      g.box(tx0, qy, tz0, tx0 + w, qy + 3, tz0 + w, mats.limestoneIvory, 'ashlar');
      g.box(tx1 - w, qy, tz0, tx1, qy + 3, tz0 + w, mats.limestoneIvory, 'ashlar');
    }
    // Hollow tower interior chamber above FLOOR1
    g.clearBox(tx0 + 6, FLOOR1 + 1, tz0 + 6, tx1 - 6, 113, tz1 - 6);
    // Glowing vertical ward-rune beacon slits on front face (emissive_rune)
    g.box(tcx - 1, 72, tz1 - 1, tcx + 1, 90, tz1, mats.wardRuneViolet, 'emissive_rune');
    // Crenelated patrol parapet & cornice (Y = 118..126)
    g.box(tx0 - 1, 118, tz0 - 1, tx1 + 1, 121, tz1 + 1, mats.limestoneIvory, 'ashlar');
    g.box(tx0 - 1, 122, tz0 - 1, tx1 + 1, 126, tz0 + 2, mats.limestoneMid, 'ashlar');
    g.box(tx0 - 1, 122, tz1 - 2, tx1 + 1, 126, tz1 + 1, mats.limestoneMid, 'ashlar');
    g.box(tx0 - 1, 122, tz0 - 1, tx0 + 2, 126, tz1 + 1, mats.limestoneMid, 'ashlar');
    g.box(tx1 - 2, 122, tz0 - 1, tx1 + 1, 126, tz1 + 1, mats.limestoneMid, 'ashlar');
    // Steep deep-blue slate pyramidal spire cap (Y = 123..152)
    for (let s = 0; s < 15; s += 1) {
      const sy0 = 123 + s * 2;
      const sy1 = sy0 + 1;
      const r = Math.max(2, 15 - s);
      const col = s % 3 === 0 ? mats.slateBlueDeep : (s % 2 === 0 ? mats.slateBlueMid : mats.slateBlueDark);
      g.box(tcx - r, sy0, tcz - r, tcx + r, sy1, tcz + r, col, 'tile');
    }
    // Gilded spire finial (Y = 152..157)
    g.box(tcx - 1, 152, tcz - 1, tcx + 1, 157, tcz + 1, mats.gildedGold, 'metal');
  }

  // ---------------------------------------------------------------------------
  // 5. +Z WARD-RUNE ARCHED PORTAL & -Z POSTERN IRON GATE DOORWAY
  // ---------------------------------------------------------------------------
  // Carve wide passable +Z portal (X = 85..114, Y = FLOOR1+1..FLOOR1+41, ZERO glass)
  for (let dx = -15; dx <= 14; dx += 1) {
    const h = 31 + Math.floor(Math.sqrt(Math.max(0, 225 - dx * dx)) * 0.65);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z1 - 6, CX + dx, FLOOR1 + h, WALL_Z1 + 5);
  }
  // Moulded portal jambs, projecting stone portico surround & glowing exorcism ward-rune inlays
  g.box(82, FLOOR1 + 1, WALL_Z1 - 1, 84, FLOOR1 + 43, WALL_Z1 + 4, mats.limestoneIvory, 'ashlar');
  g.box(115, FLOOR1 + 1, WALL_Z1 - 1, 117, FLOOR1 + 43, WALL_Z1 + 4, mats.limestoneIvory, 'ashlar');
  g.box(80, FLOOR1 + 43, WALL_Z1 - 1, 119, FLOOR1 + 47, WALL_Z1 + 5, mats.limestoneIvory, 'ashlar');
  // Glowing exorcism ward runes along jambs & lintel
  g.box(83, 18, WALL_Z1 + 3, 84, 44, WALL_Z1 + 4, mats.wardRuneCyan, 'emissive_rune');
  g.box(115, 18, WALL_Z1 + 3, 116, 44, WALL_Z1 + 4, mats.wardRuneCyan, 'emissive_rune');
  g.box(91, FLOOR1 + 44, WALL_Z1 + 4, 108, FLOOR1 + 46, WALL_Z1 + 5, mats.wardRuneViolet, 'emissive_rune');

  // Bronze axle stub supporting SEAL_NODE above portal
  g.box(CX - 2, 63, WALL_Z1, CX + 2, 67, SEAL_GZ, mats.bronzeDark, 'metal');

  // Front-west bronze plaque bracket supporting PLAQUE_NODE
  g.box(PLAQUE_GX - 1, 45, WALL_Z1 - 1, PLAQUE_GX + 1, 47, PLAQUE_GZ + 1, mats.ironDark, 'metal');
  g.box(PLAQUE_GX - 1, 42, PLAQUE_GZ - 1, PLAQUE_GX + 1, 45, PLAQUE_GZ + 1, mats.gildedGold, 'metal');

  // Carve rear -Z iron-grate postern doorway (X = 91..108, Y = FLOOR1+1..FLOOR1+32)
  g.clearBox(91, FLOOR1 + 1, WALL_Z0 - 3, 108, FLOOR1 + 32, WALL_Z0 + 7);
  g.box(88, FLOOR1 + 1, WALL_Z0 - 2, 90, FLOOR1 + 34, WALL_Z0 + 2, mats.basaltMid, 'ashlar');
  g.box(109, FLOOR1 + 1, WALL_Z0 - 2, 111, FLOOR1 + 34, WALL_Z0 + 2, mats.basaltMid, 'ashlar');
  g.box(87, FLOOR1 + 33, WALL_Z0 - 3, 112, FLOOR1 + 36, WALL_Z0 + 2, mats.limestoneIvory, 'ashlar');

  // ---------------------------------------------------------------------------
  // 6. RECESSED IRON-MULLIONED ARCHED LANCET WINDOWS (12 glassPanes total)
  // ---------------------------------------------------------------------------
  for (const wxPos of [64, 134]) {
    addLancetWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: wxPos,
      y0: 69,
      halfW: 5,
      height: 20,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wxPos,
      y0: 23,
      halfW: 5,
      height: 20,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: wxPos,
      y0: 69,
      halfW: 5,
      height: 20,
    });
  }
  for (const wzPos of [61, 97]) {
    addLancetWindow(g, paneRecords, mats, {
      face: 'left',
      plane: WALL_X0,
      centerU: wzPos,
      y0: 69,
      halfW: 5,
      height: 20,
    });
    addLancetWindow(g, paneRecords, mats, {
      face: 'right',
      plane: WALL_X1,
      centerU: wzPos,
      y0: 69,
      halfW: 5,
      height: 20,
    });
  }

  // ---------------------------------------------------------------------------
  // 7. STEEP DEEP-BLUE SLATE ROOF & STAR-CROWN DAYLIGHT DOME LANTERN (Y = 106..162)
  // ---------------------------------------------------------------------------
  const roofHalfZ = 56; // Z = 26..138 around MID_Z = 82
  const roofSteps = 18; // 18 steps x 2v = 36v -> Y = 106..141
  for (let s = 0; s < roofSteps; s += 1) {
    const gy0 = 106 + s * 2;
    const gy1 = gy0 + 1;
    const hz = Math.max(4, Math.round(roofHalfZ * (1 - s / (roofSteps - 1))));
    const zMin = MID_Z - hz;
    const zMax = MID_Z + hz;
    const roofCol = s % 3 === 0 ? mats.slateBlueDark : (s % 4 === 0 ? mats.slateBlueLight : mats.slateBlueMid);

    // Seal west & east gable ends cleanly
    if (hz > 6) {
      g.box(WALL_X0, gy0, zMin + 4, WALL_X0 + 5, gy1, zMax - 4, mats.limestoneLight, 'ashlar');
      g.box(WALL_X1 - 5, gy0, zMin + 4, WALL_X1, gy1, zMax - 4, mats.limestoneLight, 'ashlar');
    }

    const thick = s >= roofSteps - 2 ? hz + 1 : 7;
    g.box(WALL_X0 - 5, gy0, zMin, WALL_X1 + 5, gy1, Math.min(MID_Z, zMin + thick), roofCol, 'tile');
    g.box(WALL_X0 - 5, gy0, Math.max(MID_Z, zMax - thick), WALL_X1 + 5, gy1, zMax, roofCol, 'tile');
  }
  // Eaves rafter tails beneath roof overhang
  for (let rx = WALL_X0 - 2; rx <= WALL_X1 + 2; rx += 8) {
    g.box(rx, 104, MID_Z - roofHalfZ + 1, rx + 1, 105, WALL_Z0, mats.timberDark, 'timber');
    g.box(rx, 104, WALL_Z1, rx + 1, 105, MID_Z + roofHalfZ - 1, mats.timberDark, 'timber');
  }
  // Gilded ridge crest beam (Y = 140..143)
  g.box(WALL_X0 - 5, 140, MID_Z - 2, WALL_X1 + 5, 143, MID_Z + 2, mats.gildedGold, 'metal');

  // Central Star-Crown Daylight Dome Lantern (X = 85..115, Z = 67..97, Y = 136..162)
  g.box(85, 136, 67, 115, 140, 97, mats.limestoneIvory, 'ashlar');
  for (const [lx, lz] of [[85, 67], [112, 67], [85, 94], [112, 94]]) {
    g.box(lx, 141, lz, lx + 3, 150, lz + 3, mats.limestoneLight, 'ashlar');
  }
  // Glowing warm-gold dome lantern core
  g.box(CX - 3, 142, MID_Z - 3, CX + 3, 149, MID_Z + 3, mats.lampWarmGold, 'emissive_glow');
  // Stepped slate-blue dome lantern cap (Y = 150..162)
  g.box(82, 150, 64, 118, 153, 100, mats.slateBlueDeep, 'tile');
  g.box(87, 154, 69, 113, 156, 95, mats.slateBlueMid, 'tile');
  g.box(92, 157, 74, 108, 159, 90, mats.slateBlueLight, 'tile');
  g.box(CX - 4, 159, MID_Z - 4, CX + 4, 162, MID_Z + 4, mats.gildedGold, 'metal');

  // Record 2 dome lantern glass panes (front & rear -> 12 total glassPanes)
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(145.5), toLocalZ(96.5)]),
    size: Object.freeze([+(23 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassBlue,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(145.5), toLocalZ(67.5)]),
    size: Object.freeze([+(23 * VS).toFixed(4), +(9 * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassBlue,
    opacity: 0.45,
  }));

  // ---------------------------------------------------------------------------
  // 8. INTERIOR: 1F SACRED-FLAME ALTAR, INFIRMARY COTS, STAIRS & 2F COUNCIL TABLE
  // ---------------------------------------------------------------------------
  // 1F Sacred-Flame Altar
  g.box(92, FLOOR1 + 1, 69, 108, FLOOR1 + 12, 82, mats.limestoneIvory, 'ashlar');
  g.box(96, FLOOR1 + 13, 73, 104, FLOOR1 + 14, 78, mats.gildedGold, 'metal');
  g.box(97, FLOOR1 + 15, 74, 103, FLOOR1 + 19, 77, mats.sacredFlame, 'emissive_glow');

  // 1F West Armory Supply Chest & Infirmary Linen Cots
  g.box(46, FLOOR1 + 1, 49, 59, FLOOR1 + 9, 64, mats.timberDark, 'timber');
  g.box(47, FLOOR1 + 10, 50, 58, FLOOR1 + 11, 63, mats.gildedGold, 'metal');
  g.box(46, FLOOR1 + 1, 72, 61, FLOOR1 + 6, 97, mats.timberWarm, 'timber');
  g.box(47, FLOOR1 + 7, 73, 60, FLOOR1 + 9, 96, mats.linenCot, 'plaster');

  // 1F -> 2F Continuous L-Shaped 21-Step Stone Staircase (2v rise x 4v tread -> 41v rise to FLOOR2=49)
  // Flight 1 (East wall X=140..156, Z=101 -> 62, 10 steps, Y=10..28)
  for (let i = 0; i < 10; i += 1) {
    const sz1 = 101 - i * 4;
    const sz0 = sz1 - 3;
    const sy = FLOOR1 + 2 * (i + 1);
    g.box(140, FLOOR1 + 1, sz0, 156, sy, sz1, mats.limestoneMid, 'ashlar');
  }
  // Mid-landing (NE corner X=140..156, Z=41..61, Y=29)
  g.box(140, FLOOR1 + 1, 41, 156, FLOOR1 + 21, 61, mats.limestoneLight, 'ashlar');
  // Flight 2 (North bay Z=41..58, X=139 -> 100, 10 steps, Y=31..49 flush with FLOOR2)
  for (let i = 0; i < 10; i += 1) {
    const sx1 = 139 - i * 4;
    const sx0 = sx1 - 3;
    const sy = Math.min(FLOOR2, FLOOR1 + 21 + 2 * (i + 1));
    g.box(sx0, FLOOR1 + 1, 41, sx1, sy, 58, mats.limestoneMid, 'ashlar');
  }

  // 2F Tactical Council Map Table & Warm-Gold Chandelier
  g.box(87, FLOOR2 + 1, 72, 113, FLOOR2 + 10, 87, mats.timberMid, 'timber');
  g.box(90, FLOOR2 + 11, 74, 110, FLOOR2 + 12, 85, mats.linenCot, 'plaster');
  g.box(CX - 1, FLOOR2 + 31, MID_Z - 1, CX + 1, 140, MID_Z + 1, mats.ironDark, 'metal');
  g.box(CX - 3, FLOOR2 + 27, MID_Z - 3, CX + 3, FLOOR2 + 31, MID_Z + 3, mats.lampWarmGold, 'emissive_glow');

  // Banner mounting brackets on front towers & rear wall
  for (const bx of [35, 77, 122, 164]) {
    g.box(bx - 3, 95, WALL_Z1, bx + 3, 97, WALL_Z1 + 4, mats.ironDark, 'metal');
  }
  for (const bx of [61, 137]) {
    g.box(bx - 3, 95, WALL_Z0 - 3, bx + 3, 97, WALL_Z0, mats.ironDark, 'metal');
  }

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildRearIronGateSubGrid() {
  const sg = new VoxelCraftGrid(18, 31, 5, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const gildedGold = paint('metal', PAL.gildedGold);

  sg.box(0, 0, 1, 17, 30, 3, ironDark, 'metal');
  sg.clearBox(3, 4, 0, 14, 26, 4);
  sg.box(5, 3, 1, 6, 27, 3, ironDark, 'metal');
  sg.box(10, 3, 1, 11, 27, 3, ironDark, 'metal');
  sg.box(1, 13, 1, 16, 15, 3, ironDark, 'metal');
  sg.box(13, 13, 0, 15, 17, 4, gildedGold, 'metal');
  return sg;
}

function buildMorningstarSealSubGrid() {
  const sg = new VoxelCraftGrid(18, 18, 5, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const gildedGold = paint('metal', PAL.gildedGold);

  sg.box(6, 6, 0, 11, 11, 4, bronzeDark, 'metal');
  sg.box(8, 0, 1, 9, 17, 3, gildedGold, 'metal');
  sg.box(0, 8, 1, 17, 9, 3, gildedGold, 'metal');
  sg.box(3, 3, 1, 14, 4, 3, bronzeDark, 'metal');
  sg.box(3, 13, 1, 14, 14, 3, bronzeDark, 'metal');
  sg.box(8, 8, 1, 9, 9, 4, PAL.wardRuneCyan, 'emissive_rune');
  return sg;
}

function buildSpireBeaconSubGrid() {
  const sg = new VoxelCraftGrid(13, 15, 13, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const gildedGold = paint('metal', PAL.gildedGold);

  sg.box(5, 0, 5, 7, 14, 7, bronzeDark, 'metal');
  sg.box(1, 8, 5, 11, 9, 7, gildedGold, 'metal');
  sg.box(5, 8, 1, 7, 9, 11, gildedGold, 'metal');
  sg.box(5, 12, 5, 7, 14, 7, PAL.lampWarmGold, 'emissive_glow');
  return sg;
}

function buildEdictPlaqueSubGrid() {
  const sg = new VoxelCraftGrid(13, 14, 5, { voxelSizeMeters: VS });
  const ironDark = paint('metal', PAL.ironDark);
  const gildedGold = paint('metal', PAL.gildedGold);
  const slateBlueMid = paint('plaster', PAL.slateBlueMid);

  sg.box(3, 11, 1, 4, 13, 3, ironDark, 'metal');
  sg.box(8, 11, 1, 9, 13, 3, ironDark, 'metal');
  sg.box(1, 0, 1, 11, 10, 3, ironDark, 'metal');
  sg.box(3, 1, 1, 9, 9, 3, slateBlueMid, 'plaster');
  sg.box(5, 3, 1, 7, 8, 3, gildedGold, 'metal');
  sg.box(4, 5, 1, 8, 6, 3, gildedGold, 'metal');
  return sg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(
    `${entryId}__${nodeName}`,
    subGrid,
    { roughness: 0.56, metalness: 0.36, groundOffsetY: 0, lodLevel }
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
    id: "sanctum_purification_font",
    closedShell: true,
    initialMass: 0,
    capacityL: 200,
    spillRimY: 0.9375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "sanctum_purification_font_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.4063,
          y: 0.9375,
          z: 3.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.225,
      }),
      Object.freeze({
        id: "sanctum_purification_font_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.4063,
          y: 1.0875,
          z: 3.275,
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
    id: "sanctum_purification_font_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.4063,
      y: 1.1875,
      z: 3.4063,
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
  const g = buildSanctumGrid(paneRecords);

  const gateGrid = buildRearIronGateSubGrid();
  const sealGrid = buildMorningstarSealSubGrid();
  const spireGrid = buildSpireBeaconSubGrid();
  const plaqueGrid = buildEdictPlaqueSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(sealGrid, SEAL_NODE);
  ctx?.inspectGrid?.(spireGrid, SPIRE_NODE);
  ctx?.inspectGrid?.(plaqueGrid, PLAQUE_NODE);

  // 8 Morningstar blue-and-gold long sanctum banners
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(77), toLocalY(82), toLocalZ(WALL_Z1 + 4)]),
      size: Object.freeze([0.56, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerBlue,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(122), toLocalY(82), toLocalZ(WALL_Z1 + 4)]),
      size: Object.freeze([0.56, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerBlue,
      amplitude: 0.08,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(35), toLocalY(82), toLocalZ(136.5)]),
      size: Object.freeze([0.56, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(164), toLocalY(82), toLocalZ(136.5)]),
      size: Object.freeze([0.56, 1.84]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(61), toLocalY(82), toLocalZ(WALL_Z0 - 3)]),
      size: Object.freeze([0.56, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerBlue,
      amplitude: 0.08,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(137), toLocalY(82), toLocalZ(WALL_Z0 - 3)]),
      size: Object.freeze([0.56, 1.76]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerBlue,
      amplitude: 0.08,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WALL_X0 - 2), toLocalY(79), toLocalZ(79)]),
      size: Object.freeze([0.56, 1.68]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(WALL_X1 + 2), toLocalY(79), toLocalZ(79)]),
      size: Object.freeze([0.56, 1.68]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 4.4,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.74,
    metalness: 0.22,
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
    [toLocalX(GATE_GX + 9), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SEAL_NODE,
    sealGrid,
    [toLocalX(SEAL_GX), toLocalY(SEAL_GY), toLocalZ(SEAL_GZ)],
    [toLocalX(SEAL_GX), toLocalY(SEAL_GY + 9), toLocalZ(SEAL_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    SPIRE_NODE,
    spireGrid,
    [toLocalX(SPIRE_GX), toLocalY(SPIRE_GY), toLocalZ(SPIRE_GZ)],
    [toLocalX(SPIRE_GX), toLocalY(SPIRE_GY), toLocalZ(SPIRE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    PLAQUE_NODE,
    plaqueGrid,
    [toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY), toLocalZ(PLAQUE_GZ)],
    [toLocalX(PLAQUE_GX), toLocalY(PLAQUE_GY + 14), toLocalZ(PLAQUE_GZ)],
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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,10.25,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.1,"hz":3.6,"floorY":0,"ceiling":8.7125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
