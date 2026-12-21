/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_runic_pivot_stonewall.js
 * Phase 4 (Wave P4B35 Seat neon01) Building Upgrade (Unified Variant B 0.0625m):
 * `c9_dws_str_runic_pivot_stonewall` (符文旋转石壁 / Runic Pivot Revolving Masonry Wall).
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

export const entryId = 'c9_dws_str_runic_pivot_stonewall';

const S = 1.28;
const sc = (v) => Math.round(v * S);

const VS = 0.0625;
const GRID_W = 197;
const GRID_H = 161;
const GRID_D = 176;

// Grounded occupied footprint envelope: X = sc(14)..sc(137) (~9.875m), Z = sc(16)..sc(119) (~8.3125m)
const ENV_X0 = sc(14);
const ENV_X1 = sc(137);
const ENV_Z0 = sc(16);
const ENV_Z1 = sc(119);

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5;
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5;

const CX = sc(76);
const MID_Z = sc(68);

const GRADE = 0;
const FLOOR1 = sc(6);
const PLATE = sc(60);

// Main gatehouse pavilion walls
const WALL_X0 = sc(26);
const WALL_X1 = sc(125);
const WALL_Z0 = sc(30);
const WALL_Z1 = sc(102);

// Twin front dry-carved subterranean runic moat channels (ZERO water voxels)
const MOAT_W = Object.freeze({
  x0: sc(26),
  x1: sc(50),
  z0: sc(104),
  z1: sc(115),
  inX0: sc(28),
  inX1: sc(48),
  inZ0: sc(106),
  inZ1: sc(113),
  bottomVox: sc(2),
  rimVox: sc(6),
});
const MOAT_E = Object.freeze({
  x0: sc(101),
  x1: sc(125),
  z0: sc(104),
  z1: sc(115),
  inX0: sc(103),
  inX1: sc(123),
  inZ0: sc(106),
  inZ1: sc(113),
  bottomVox: sc(2),
  rimVox: sc(6),
});

// Kinetic submesh grid anchors (centered on rotational pivot axes, ZERO double offset)
const SLAB_NODE = 'runic_pivot_stonewall_slab';
const SLAB_GX = CX;
const SLAB_GY = FLOOR1 + 1;
const SLAB_GZ = MID_Z;

const WEST_COG_NODE = 'west_transmission_cogwheel';
const WEST_COG_GX = ENV_X0 + sc(3);
const WEST_COG_GY = sc(22);
const WEST_COG_GZ = MID_Z;

const EAST_COG_NODE = 'east_transmission_cogwheel';
const EAST_COG_GX = ENV_X1 - sc(3);
const EAST_COG_GY = sc(22);
const EAST_COG_GZ = MID_Z;

const DRUM_CAP_NODE = 'pivot_turntable_drum_cap';
const DRUM_CAP_GX = CX;
const DRUM_CAP_GY = sc(82);
const DRUM_CAP_GZ = MID_Z;

const toLocalX = (gx) => +((gx - OCC_MID_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - OCC_MID_Z) * VS).toFixed(4);

// Palette grounded in Astral Monastic Karst-Basalt, Burnished Bronze & Runic Cyan/Fire-Seal Amber
const PAL = Object.freeze({
  basaltDeep: 0x262932,
  basaltMid: 0x3a3f4d,
  basaltMoss: 0x364746,
  karstDark: 0x565c6e,
  karstMid: 0x7a8296,
  karstLight: 0xa6aec2,
  karstWeather: 0x8e96aa,
  slateIndigo: 0x2d3554,
  slateViolet: 0x454b75,
  slateDeep: 0x212740,
  bronzeDark: 0x594426,
  bronzeMid: 0x8f6e38,
  bronzeBright: 0xc9a052,
  bronzePatina: 0x427a72,
  ironDark: 0x22252b,
  runeCyan: 0x66e8ff,
  runeViolet: 0x9b82ff,
  fireSealAmber: 0xff8c38,
  lampGold: 0xffcf70,
  glassAstral: 0x8ac4eb,
  bannerIndigo: 0x2c3c6e,
  bannerGold: 0xd4ab52,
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
  stories: 1,
});

export const interiorMeta = Object.freeze({
  walkable: true,
  entryFace: '+Z',
  floorLevels: Object.freeze([toLocalY(FLOOR1)]),
  clearHeightMeters: +((PLATE - FLOOR1) * VS).toFixed(4),
  rooms: Object.freeze([
    Object.freeze({
      id: 'runic_pivot_passage_hall',
      label: '符文枢轴秘道石室',
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        min: Object.freeze([toLocalX(WALL_X0 + sc(4)), toLocalY(FLOOR1), toLocalZ(WALL_Z0 + sc(4))]),
        max: Object.freeze([toLocalX(WALL_X1 - sc(4)), toLocalY(PLATE - sc(2)), toLocalZ(WALL_Z1 - sc(4))]),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});



export const kineticParts = Object.freeze([
  Object.freeze({
    node: SLAB_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.57,
    speed: 0.85,
    pivot: Object.freeze([toLocalX(SLAB_GX), toLocalY(SLAB_GY), toLocalZ(SLAB_GZ)]),
  }),
  Object.freeze({
    node: WEST_COG_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.55,
    pivot: Object.freeze([toLocalX(WEST_COG_GX), toLocalY(WEST_COG_GY + sc(7)), toLocalZ(WEST_COG_GZ)]),
  }),
  Object.freeze({
    node: EAST_COG_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: -0.55,
    pivot: Object.freeze([toLocalX(EAST_COG_GX), toLocalY(EAST_COG_GY + sc(7)), toLocalZ(EAST_COG_GZ)]),
  }),
  Object.freeze({
    node: DRUM_CAP_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.36,
    pivot: Object.freeze([toLocalX(DRUM_CAP_GX), toLocalY(DRUM_CAP_GY), toLocalZ(DRUM_CAP_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_runic_pivot_stonewall',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pivot_front_portal',
      label: '符文石壁正门拱道',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(114)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(WALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(FLOOR1), z: toLocalZ(sc(86)) }) }),
    }),
    Object.freeze({
      id: 'sock_fire_seal_trigger',
      label: '三枚火印旋门机关',
      part: SLAB_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: toLocalY(FLOOR1), z: toLocalZ(sc(106)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: toLocalY(sc(24)), z: toLocalZ(WALL_Z1 + sc(2)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: toLocalY(FLOOR1), z: toLocalZ(sc(108)) }) }),
    }),
    Object.freeze({
      id: 'sock_turntable_maintenance_bench',
      label: '青铜滚珠校准台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(108)), y: toLocalY(FLOOR1), z: toLocalZ(sc(72)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(114)), y: toLocalY(FLOOR1 + sc(9)), z: toLocalZ(sc(68)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(106)), y: toLocalY(FLOOR1), z: toLocalZ(sc(74)) }) }),
    }),
    Object.freeze({
      id: 'sock_west_runic_moat',
      label: '西侧地下护渠石槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(38)), y: toLocalY(FLOOR1), z: toLocalZ(sc(117)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(38)), y: toLocalY(MOAT_W.rimVox), z: toLocalZ(MOAT_W.z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(38)), y: toLocalY(FLOOR1), z: toLocalZ(sc(118)) }) }),
    }),
    Object.freeze({
      id: 'sock_warden_lubricant_coffer',
      label: '机关油膏与备件石匣',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(44)), y: toLocalY(FLOOR1), z: toLocalZ(sc(72)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(36)), y: toLocalY(FLOOR1 + sc(7)), z: toLocalZ(sc(68)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: toLocalY(FLOOR1), z: toLocalZ(sc(74)) }) }),
    }),
    Object.freeze({
      id: 'sock_runic_sequence_stele',
      label: '火印次序铭文石刻',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(106)), y: toLocalY(FLOOR1), z: toLocalZ(sc(106)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(106)), y: toLocalY(sc(24)), z: toLocalZ(WALL_Z1 + sc(2)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(106)), y: toLocalY(FLOOR1), z: toLocalZ(sc(108)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_pivot_front_portal',
      kind: 'door',
      socket: 'sock_pivot_front_portal',
      at: Object.freeze([toLocalX(CX), toLocalY(FLOOR1 + sc(18)), toLocalZ(WALL_Z1)]),
    }),
    Object.freeze({
      id: 'control_runic_pivot_slab',
      kind: 'control',
      socket: 'sock_fire_seal_trigger',
      node: SLAB_NODE,
      at: Object.freeze([toLocalX(sc(46)), toLocalY(sc(24)), toLocalZ(WALL_Z1 + sc(2))]),
    }),
    Object.freeze({
      id: 'station_turntable_maintenance',
      kind: 'station',
      domain: 'engineering',
      socket: 'sock_turntable_maintenance_bench',
      at: Object.freeze([toLocalX(sc(114)), toLocalY(FLOOR1 + sc(9)), toLocalZ(sc(68))]),
    }),
    Object.freeze({
      id: 'water_west_runic_moat',
      kind: 'water',
      socket: 'sock_west_runic_moat',
      at: Object.freeze([toLocalX(sc(38)), toLocalY(MOAT_W.rimVox - 1), toLocalZ(sc(109))]),
    }),
    Object.freeze({
      id: 'storage_warden_lubricant_coffer',
      kind: 'storage',
      slots: 8,
      accepts: Object.freeze(['gear', 'oil', 'relic', 'supply']),
      socket: 'sock_warden_lubricant_coffer',
      at: Object.freeze([toLocalX(sc(36)), toLocalY(FLOOR1 + sc(7)), toLocalZ(sc(68))]),
    }),
    Object.freeze({
      id: 'text_runic_sequence_stele',
      kind: 'text',
      socket: 'sock_runic_sequence_stele',
      at: Object.freeze([toLocalX(sc(106)), toLocalY(sc(24)), toLocalZ(WALL_Z1 + sc(2))]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'runic_pivot_stonewall',
  name: '符文旋转石壁',
  nameEn: 'Runic Pivot Revolving Masonry Wall',
  category: 'building',
  polityId: 'neutral_astral_monastic_order',
  subterraneanFactionId: 'sunken_crown_remnant_wardens',
  stories: 1,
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
    basaltMid: paint('ashlar', PAL.basaltMid),
    basaltMoss: paint('ashlar', PAL.basaltMoss),
    karstDark: paint('ashlar', PAL.karstDark),
    karstMid: paint('ashlar', PAL.karstMid),
    karstLight: paint('ashlar', PAL.karstLight),
    karstWeather: paint('ashlar', PAL.karstWeather),
    slateIndigo: paint('plaster', PAL.slateIndigo),
    slateViolet: paint('plaster', PAL.slateViolet),
    slateDeep: paint('tile', PAL.slateDeep),
    bronzeDark: paint('metal', PAL.bronzeDark),
    bronzeMid: paint('metal', PAL.bronzeMid),
    bronzeBright: paint('metal', PAL.bronzeBright),
    bronzePatina: paint('metal', PAL.bronzePatina),
    ironDark: paint('metal', PAL.ironDark),
    runeCyan: PAL.runeCyan,
    runeViolet: PAL.runeViolet,
    fireSealAmber: PAL.fireSealAmber,
    lampGold: PAL.lampGold,
  };
}

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && (ax + az) <= Math.round(r * 1.42);
}

function addRunicWindow(g, paneRecords, mats, { face, plane, centerU, y0, halfW, height }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const outDir = (face === 'front' || face === 'right') ? 1 : -1;

  if (face === 'front' || face === 'rear') {
    const zMin = Math.min(plane - sc(3), plane + outDir * sc(2));
    const zMax = Math.max(plane - sc(3), plane + outDir * sc(2));
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 2, mats.karstLight, 'ashlar');
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 3, plane + outDir * 2, mats.bronzeDark, 'metal');
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y1, plane + outDir, mats.karstDark, 'ashlar');
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y1, plane + outDir, mats.karstDark, 'ashlar');
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, mats.bronzeMid, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, mats.bronzeMid, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(centerU + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(plane + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.glassAstral,
      opacity: 0.46,
    }));
  } else {
    const xMin = Math.min(plane - sc(3), plane + outDir * sc(2));
    const xMax = Math.max(plane - sc(3), plane + outDir * sc(2));
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 2, y0 - 1, centerU + halfW + 2, mats.karstLight, 'ashlar');
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * 2, y1 + 3, centerU + halfW + 2, mats.bronzeDark, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir, y1, centerU - halfW, mats.karstDark, 'ashlar');
    g.box(plane - 1, y0, centerU + halfW, plane + outDir, y1, centerU + halfW + 1, mats.karstDark, 'ashlar');
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, mats.bronzeMid, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, mats.bronzeMid, 'metal');

    paneRecords.push(Object.freeze({
      position: Object.freeze([toLocalX(plane + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(centerU + 0.5)]),
      size: Object.freeze([+((halfW * 2 - 1) * VS).toFixed(4), +((height - 1) * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.glassAstral,
      opacity: 0.46,
    }));
  }
}

// =============================================================================
// MAIN STATIC VOXEL GRID BUILDER
// =============================================================================

function buildPivotWallGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const mats = makeMats();

  // ---------------------------------------------------------------------------
  // 1. GROUNDED STEPPED RUNES BASALT PLINTH, STAIRS & TWIN MOAT CHANNELS
  // ---------------------------------------------------------------------------
  g.box(ENV_X0, 0, WALL_Z0 - sc(4), ENV_X1, sc(3), WALL_Z1 + sc(14), mats.basaltDeep, 'ashlar');
  g.box(WALL_X0 - sc(4), sc(4), WALL_Z0 - sc(2), WALL_X1 + sc(4), FLOOR1, WALL_Z1 + sc(13), mats.basaltMid, 'ashlar');
  g.box(WALL_X0, FLOOR1, WALL_Z0, WALL_X1, FLOOR1, WALL_Z1, mats.karstMid, 'ashlar');
  const rOut = sc(15);
  const rIn = sc(12);
  for (let dz = -rOut; dz <= rOut; dz += 1) {
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      if (inOctagon(dx, dz, rOut) && !inOctagon(dx, dz, rIn)) {
        g.box(CX + dx, FLOOR1, MID_Z + dz, CX + dx, FLOOR1, MID_Z + dz, mats.bronzeBright, 'metal');
      }
    }
  }
  g.box(CX - sc(2), FLOOR1, MID_Z - sc(2), CX + sc(2), FLOOR1, MID_Z + sc(2), mats.bronzeDark, 'metal');

  // Front +Z ceremonial approach stairs touching ENV_Z1
  g.box(sc(60), 0, sc(113), sc(91), sc(4), sc(115), mats.karstLight, 'ashlar');
  g.box(sc(62), 0, sc(116), sc(89), sc(2), sc(117), mats.karstMid, 'ashlar');
  g.box(sc(64), 0, sc(118), sc(87), sc(1), ENV_Z1, mats.basaltMid, 'ashlar');

  // Rear -Z secret-passage exit stairs & buttresses touching ENV_Z0
  g.box(WALL_X0, 0, ENV_Z0, WALL_X1, FLOOR1, WALL_Z0 - 1, mats.basaltMid, 'ashlar');
  g.box(sc(60), 0, sc(21), sc(91), sc(4), sc(24), mats.karstLight, 'ashlar');
  g.box(sc(62), 0, ENV_Z0, sc(89), sc(2), sc(20), mats.karstMid, 'ashlar');
  for (const bxOrig of [32, 54, 97, 119]) {
    const bx = sc(bxOrig);
    g.box(bx - sc(3), 0, ENV_Z0, bx + sc(3), sc(28), WALL_Z0 - 1, mats.basaltMoss, 'ashlar');
    g.box(bx - sc(2), sc(29), ENV_Z0 + sc(2), bx + sc(2), sc(46), WALL_Z0 - 1, mats.karstDark, 'ashlar');
  }

  // Twin front flanking stone lantern pillars
  for (const lxOrig of [56, 95]) {
    const lx = sc(lxOrig);
    g.box(lx - sc(3), 0, sc(106), lx + sc(3), sc(24), sc(112), mats.basaltMid, 'ashlar');
    g.box(lx - sc(2), sc(25), sc(107), lx + sc(2), sc(27), sc(111), mats.bronzeDark, 'metal');
    g.box(lx - sc(1), sc(28), sc(108), lx + sc(1), sc(30), sc(110), mats.lampGold, 'emissive_glow');
    g.box(lx - sc(2), sc(31), sc(107), lx + sc(2), sc(32), sc(111), mats.bronzeBright, 'metal');
    g.box(lx - 1, sc(33), sc(108), lx + 1, sc(34), sc(109), mats.runeCyan, 'emissive_rune');
  }

  // Twin front dry-carved runic moat channels (ZERO water voxels) + bronze spouts
  for (const [moat, sxOrig] of [[MOAT_W, 38], [MOAT_E, 113]]) {
    const sx = sc(sxOrig);
    g.box(moat.x0, 0, moat.z0, moat.x1, moat.rimVox, moat.z1, mats.basaltMoss, 'ashlar');
    g.clearBox(moat.inX0, moat.bottomVox + 1, moat.inZ0, moat.inX1, moat.rimVox + 2, moat.inZ1);
    g.box(sx - sc(2), sc(13), WALL_Z1 - 1, sx + sc(2), sc(16), sc(106), mats.bronzeMid, 'metal');
    g.box(sx - 1, sc(12), sc(104), sx + 1, sc(15), sc(106), mats.bronzeBright, 'metal');
  }

  // ---------------------------------------------------------------------------
  // 2. MONUMENTAL RUNIC STONEWALL PAVILION SHELL & WING GEAR HOUSINGS
  // ---------------------------------------------------------------------------
  const wt = sc(4);
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z0 + wt, mats.karstMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z1 - wt, WALL_X1, PLATE, WALL_Z1, mats.karstMid, 'ashlar');
  g.box(WALL_X0, FLOOR1 + 1, WALL_Z0, WALL_X0 + wt, PLATE, WALL_Z1, mats.karstMid, 'ashlar');
  g.box(WALL_X1 - wt, FLOOR1 + 1, WALL_Z0, WALL_X1, PLATE, WALL_Z1, mats.karstMid, 'ashlar');

  for (const [by, bh, col, mat] of [
    [FLOOR1 + 1, sc(10), mats.basaltMid, 'ashlar'],
    [sc(18), sc(2), mats.bronzeDark, 'metal'],
    [sc(42), sc(2), mats.karstLight, 'ashlar'],
    [PLATE - sc(2), sc(3), mats.bronzePatina, 'metal'],
  ]) {
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + bh - 1, WALL_Z0 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z1 - 1, WALL_X1 + 1, by + bh - 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X0 - 1, by, WALL_Z0 - 1, WALL_X0 + 1, by + bh - 1, WALL_Z1 + 1, col, mat);
    g.box(WALL_X1 - 1, by, WALL_Z0 - 1, WALL_X1 + 1, by + bh - 1, WALL_Z1 + 1, col, mat);
  }

  // 2b. 6.25cm ArchitecturalRelief: stepped piers, molded stringcourses & portal arch rings
  const front = wallFrame(g, 'front', WALL_Z1);
  const rear = wallFrame(g, 'rear', WALL_Z0);
  const left = wallFrame(g, 'left', WALL_X0);
  const right = wallFrame(g, 'right', WALL_X1);

  for (const [st, u0, u1] of [
    [front, WALL_X0 + 4, WALL_X1 - 4],
    [rear, WALL_X0 + 4, WALL_X1 - 4],
    [left, WALL_Z0 + 4, WALL_Z1 - 4],
    [right, WALL_Z0 + 4, WALL_Z1 - 4],
  ]) {
    st(u0, FLOOR1 + 2, 1, u1, FLOOR1 + 5, 1, mats.basaltMoss);
    st(u0, sc(34), 1, u1, sc(35), 1, mats.karstWeather);
    for (let u = u0 + 2; u <= u1 - 2; u += 6) {
      st(u, PLATE - 5, 1, u + 2, PLATE - 4, 2, mats.karstLight);
    }
  }
  steppedPier(front, { center: WALL_X0 + 6, base: FLOOR1 + 1, spring: PLATE - 4, half: 3, stone: mats.karstWeather, trim: mats.bronzePatina });
  steppedPier(front, { center: WALL_X1 - 6, base: FLOOR1 + 1, spring: PLATE - 4, half: 3, stone: mats.karstWeather, trim: mats.bronzePatina });
  steppedPier(rear, { center: WALL_X0 + 6, base: FLOOR1 + 1, spring: PLATE - 4, half: 3, stone: mats.karstWeather, trim: mats.bronzePatina });
  steppedPier(rear, { center: WALL_X1 - 6, base: FLOOR1 + 1, spring: PLATE - 4, half: 3, stone: mats.karstWeather, trim: mats.bronzePatina });
  steppedPier(left, { center: WALL_Z0 + 8, base: FLOOR1 + 1, spring: PLATE - 4, half: 3, stone: mats.karstWeather, trim: mats.bronzePatina });
  steppedPier(right, { center: WALL_Z0 + 8, base: FLOOR1 + 1, spring: PLATE - 4, half: 3, stone: mats.karstWeather, trim: mats.bronzePatina });

  // West & East Wing Gear-Transmission Buttresses & Horizontal Bronze Drive Axles
  g.box(ENV_X0 + sc(2), 0, MID_Z - sc(12), WALL_X0, sc(40), MID_Z + sc(12), mats.basaltMid, 'ashlar');
  g.box(WALL_X1, 0, MID_Z - sc(12), ENV_X1 - sc(2), sc(40), MID_Z + sc(12), mats.basaltMid, 'ashlar');
  g.box(WEST_COG_GX, WEST_COG_GY + sc(5), MID_Z - sc(2), WALL_X0 + sc(2), WEST_COG_GY + sc(9), MID_Z + sc(2), mats.bronzeDark, 'metal');
  g.box(WALL_X1 - sc(2), EAST_COG_GY + sc(5), MID_Z - sc(2), EAST_COG_GX, EAST_COG_GY + sc(9), MID_Z + sc(2), mats.bronzeDark, 'metal');

  // ---------------------------------------------------------------------------
  // 3. GRAND +Z & -Z ARCHED PORTALS + THREE FRONT-WEST FIRE-SEAL TRIGGER PLATES
  // ---------------------------------------------------------------------------
  archRing(front, {
    center: CX,
    spring: FLOOR1 + sc(28),
    radius: sc(14),
    thickness: 4,
    depth: 3,
    stone: mats.karstLight,
    joint: mats.bronzeDark,
    key: mats.bronzeBright,
  });
  archRing(rear, {
    center: CX,
    spring: FLOOR1 + sc(28),
    radius: sc(14),
    thickness: 4,
    depth: 3,
    stone: mats.karstLight,
    joint: mats.bronzeDark,
    key: mats.bronzeBright,
  });

  const portalHalf = sc(14);
  for (let dx = -portalHalf; dx <= portalHalf - 1; dx += 1) {
    const h = sc(28) + Math.floor(Math.sqrt(Math.max(0, portalHalf * portalHalf - dx * dx)) * 0.6);
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z1 - wt - 1, CX + dx, FLOOR1 + h, WALL_Z1 + sc(3));
    g.clearBox(CX + dx, FLOOR1 + 1, WALL_Z0 - sc(3), CX + dx, FLOOR1 + h, WALL_Z0 + wt + 1);
  }

  for (const pz of [WALL_Z1, WALL_Z0]) {
    const outZ = pz === WALL_Z1 ? 1 : -1;
    g.box(sc(59), FLOOR1 + 1, pz - 1, sc(61), sc(44), pz + outZ * sc(2), mats.karstLight, 'ashlar');
    g.box(sc(90), FLOOR1 + 1, pz - 1, sc(92), sc(44), pz + outZ * sc(2), mats.karstLight, 'ashlar');
    g.box(sc(58), sc(43), pz - 1, sc(93), sc(47), pz + outZ * sc(3), mats.bronzeDark, 'metal');
    g.box(sc(60), sc(14), pz + outZ * sc(2), sc(61), sc(38), pz + outZ * sc(2), mats.runeCyan, 'emissive_rune');
    g.box(sc(90), sc(14), pz + outZ * sc(2), sc(91), sc(38), pz + outZ * sc(2), mats.runeCyan, 'emissive_rune');
    g.box(sc(68), sc(44), pz + outZ * sc(3), sc(83), sc(46), pz + outZ * sc(3), mats.runeViolet, 'emissive_rune');
  }

  // Three Front-West Recessed Fire-Seal Trigger Plates
  g.box(sc(38), sc(19), WALL_Z1 - 1, sc(54), sc(33), WALL_Z1 + sc(2), mats.basaltDeep, 'ashlar');
  for (const fxOrig of [41, 46, 51]) {
    const fx = sc(fxOrig);
    g.box(fx - sc(1), sc(22), WALL_Z1 + 1, fx + sc(1), sc(24), WALL_Z1 + sc(3), mats.fireSealAmber, 'emissive_glow');
    g.box(fx - sc(1), sc(27), WALL_Z1 + 1, fx + sc(1), sc(29), WALL_Z1 + sc(2), mats.bronzeBright, 'metal');
  }
  // Front-East Astral Sequence Inscription Stele Niche
  g.box(sc(98), sc(19), WALL_Z1 - 1, sc(114), sc(33), WALL_Z1 + sc(2), mats.basaltDeep, 'ashlar');
  g.box(sc(101), sc(22), WALL_Z1 + 1, sc(111), sc(30), WALL_Z1 + sc(2), mats.karstLight, 'ashlar');
  g.box(sc(104), sc(24), WALL_Z1 + sc(2), sc(108), sc(28), WALL_Z1 + sc(2), mats.runeCyan, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 4. RECESSED RUNIC GLASS WINDOWS (6 wall + 4 drum = 10 glassPanes)
  // ---------------------------------------------------------------------------
  for (const wxOrig of [46, 106]) {
    addRunicWindow(g, paneRecords, mats, {
      face: 'front',
      plane: WALL_Z1,
      centerU: sc(wxOrig),
      y0: sc(38),
      halfW: sc(4),
      height: sc(12),
    });
    addRunicWindow(g, paneRecords, mats, {
      face: 'rear',
      plane: WALL_Z0,
      centerU: sc(wxOrig),
      y0: sc(30),
      halfW: sc(4),
      height: sc(14),
    });
  }
  addRunicWindow(g, paneRecords, mats, {
    face: 'left',
    plane: WALL_X0,
    centerU: sc(44),
    y0: sc(32),
    halfW: sc(4),
    height: sc(14),
  });
  addRunicWindow(g, paneRecords, mats, {
    face: 'right',
    plane: WALL_X1,
    centerU: sc(44),
    y0: sc(32),
    halfW: sc(4),
    height: sc(14),
  });

  // ---------------------------------------------------------------------------
  // 5. CORBELED PARAPET, ROOF SLAB & BRONZE PIVOT-MECHANISM DRUM
  // ---------------------------------------------------------------------------
  g.box(WALL_X0 - sc(3), PLATE - 1, WALL_Z0 - sc(3), WALL_X1 + sc(3), PLATE + sc(2), WALL_Z1 + sc(3), mats.slateIndigo, 'ashlar');
  g.box(CX - sc(4), sc(46), MID_Z - sc(4), CX + sc(4), PLATE, MID_Z + sc(4), mats.bronzeDark, 'metal');
  for (let x = WALL_X0 - sc(3); x <= WALL_X1 + sc(3); x += sc(8)) {
    g.box(x, PLATE + sc(3), WALL_Z0 - sc(3), Math.min(WALL_X1 + sc(3), x + sc(4)), PLATE + sc(7), WALL_Z0, mats.karstLight, 'ashlar');
    g.box(x, PLATE + sc(3), WALL_Z1, Math.min(WALL_X1 + sc(3), x + sc(4)), PLATE + sc(7), WALL_Z1 + sc(3), mats.karstLight, 'ashlar');
  }
  for (let z = WALL_Z0 - sc(3); z <= WALL_Z1 + sc(3); z += sc(8)) {
    g.box(WALL_X0 - sc(3), PLATE + sc(3), z, WALL_X0, PLATE + sc(7), Math.min(WALL_Z1 + sc(3), z + sc(4)), mats.karstLight, 'ashlar');
    g.box(WALL_X1, PLATE + sc(3), z, WALL_X1 + sc(3), PLATE + sc(7), Math.min(WALL_Z1 + sc(3), z + sc(4)), mats.karstLight, 'ashlar');
  }

  // Central Bronze-Banded Octagonal Pivot-Mechanism Drum
  const d22 = sc(22);
  const d21 = sc(21);
  const d20 = sc(20);
  const d15 = sc(15);
  const d14 = sc(14);
  for (let dz = -d22; dz <= d22; dz += 1) {
    for (let dx = -d22; dx <= d22; dx += 1) {
      if (inOctagon(dx, dz, d22)) {
        g.box(CX + dx, sc(63), MID_Z + dz, CX + dx, sc(66), MID_Z + dz, mats.slateDeep, 'ashlar');
      }
      if (inOctagon(dx, dz, d20) && !inOctagon(dx, dz, d15)) {
        g.box(CX + dx, sc(67), MID_Z + dz, CX + dx, sc(76), MID_Z + dz, mats.slateViolet, 'plaster');
      }
      if (inOctagon(dx, dz, d21)) {
        g.box(CX + dx, sc(77), MID_Z + dz, CX + dx, sc(79), MID_Z + dz, mats.bronzeDark, 'metal');
      }
      if (inOctagon(dx, dz, d14)) {
        g.box(CX + dx, sc(80), MID_Z + dz, CX + dx, sc(82), MID_Z + dz, mats.bronzeMid, 'metal');
      }
    }
  }
  g.clearBox(CX - sc(5), sc(69), MID_Z + d14, CX + sc(5), sc(75), MID_Z + d22);
  g.clearBox(CX - sc(5), sc(69), MID_Z - d22, CX + sc(5), sc(75), MID_Z - d14);
  g.clearBox(CX + d14, sc(69), MID_Z - sc(5), CX + d22, sc(75), MID_Z + sc(5));
  g.clearBox(CX - d22, sc(69), MID_Z - sc(5), CX - d14, sc(75), MID_Z + sc(5));
  g.box(CX - sc(2), sc(67), MID_Z - sc(2), CX + sc(2), sc(76), MID_Z + sc(2), mats.runeCyan, 'emissive_rune');

  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(sc(72)), toLocalZ(MID_Z + sc(18))]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(6) * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassAstral,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(sc(72)), toLocalZ(MID_Z - sc(18))]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(6) * VS).toFixed(4)]),
    rotation: Object.freeze([0, 0, 0]),
    tint: PAL.glassAstral,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX + sc(18)), toLocalY(sc(72)), toLocalZ(MID_Z)]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(6) * VS).toFixed(4)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: PAL.glassAstral,
    opacity: 0.45,
  }));
  paneRecords.push(Object.freeze({
    position: Object.freeze([toLocalX(CX - sc(18)), toLocalY(sc(72)), toLocalZ(MID_Z)]),
    size: Object.freeze([+(sc(10) * VS).toFixed(4), +(sc(6) * VS).toFixed(4)]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: PAL.glassAstral,
    opacity: 0.45,
  }));

  // ---------------------------------------------------------------------------
  // 6. INTERIOR: CALIBRATION WORKBENCH & LUBRICANT COFFER
  // ---------------------------------------------------------------------------
  g.box(sc(110), FLOOR1 + 1, sc(62), sc(120), FLOOR1 + sc(8), sc(74), mats.basaltMid, 'ashlar');
  g.box(sc(112), FLOOR1 + sc(9), sc(65), sc(117), FLOOR1 + sc(11), sc(71), mats.bronzeBright, 'metal');
  g.box(sc(32), FLOOR1 + 1, sc(62), sc(42), FLOOR1 + sc(7), sc(74), mats.basaltDeep, 'ashlar');
  g.box(sc(34), FLOOR1 + sc(8), sc(64), sc(40), FLOOR1 + sc(9), sc(72), mats.bronzeMid, 'metal');

  for (const bxOrig of [32, 60, 91, 119]) {
    const bx = sc(bxOrig);
    g.box(bx - sc(2), sc(54), WALL_Z1, bx + sc(2), sc(56), WALL_Z1 + sc(3), mats.bronzeDark, 'metal');
    g.box(bx - sc(2), sc(54), WALL_Z0 - sc(3), bx + sc(2), sc(56), WALL_Z0, mats.bronzeDark, 'metal');
  }

  return g;
}

// =============================================================================
// SEPARABLE KINETIC SUBMESH BUILDERS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildPivotStonewallSlabSubGrid() {
  const sx = sc(24);
  const sy = sc(38);
  const sz = sc(6);
  const sg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
  const basaltMid = paint('ashlar', PAL.basaltMid);
  const karstLight = paint('ashlar', PAL.karstLight);
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  sg.box(1, 1, 1, sx - 2, sy - 2, sz - 2, basaltMid, 'ashlar');
  sg.box(0, 0, 1, sx - 1, sc(2), sz - 2, bronzeDark, 'metal');
  sg.box(0, sy - sc(3), 1, sx - 1, sy - 1, sz - 2, bronzeDark, 'metal');
  sg.box(0, 0, 1, sc(1), sy - 1, sz - 2, bronzeDark, 'metal');
  sg.box(sx - sc(2), 0, 1, sx - 1, sy - 1, sz - 2, bronzeDark, 'metal');
  sg.box(sc(11), 0, 0, sc(12), sy - 1, sz - 1, bronzeBright, 'metal');
  sg.box(sc(4), sc(6), 0, sc(19), sc(31), sz - 1, karstLight, 'ashlar');
  sg.box(sc(6), sc(8), 0, sc(17), sc(29), sz - 1, basaltMid, 'ashlar');
  sg.box(sc(10), sc(12), 0, sc(13), sc(25), sz - 1, PAL.runeCyan, 'emissive_rune');
  sg.box(sc(7), sc(17), 0, sc(16), sc(20), sz - 1, PAL.runeViolet, 'emissive_rune');
  return sg;
}

function buildTransmissionCogSubGrid() {
  const sx = sc(4);
  const sy = sc(14);
  const sz = sc(14);
  const sg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  sg.box(0, sc(5), sc(5), sx - 1, sc(8), sc(8), bronzeDark, 'metal');
  sg.box(1, 0, sc(6), sx - 2, sy - 1, sc(7), bronzeBright, 'metal');
  sg.box(1, sc(6), 0, sx - 2, sc(7), sz - 1, bronzeBright, 'metal');
  sg.box(1, sc(2), sc(2), sx - 2, sc(11), sc(3), bronzeDark, 'metal');
  sg.box(1, sc(2), sc(10), sx - 2, sc(11), sc(11), bronzeDark, 'metal');
  sg.box(1, sc(2), sc(2), sx - 2, sc(3), sc(11), bronzeDark, 'metal');
  sg.box(1, sc(10), sc(2), sx - 2, sc(11), sc(11), bronzeDark, 'metal');
  return sg;
}

function buildDrumCapSubGrid() {
  const sx = sc(14);
  const sy = sc(10);
  const sz = sc(14);
  const sg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS });
  const bronzeDark = paint('metal', PAL.bronzeDark);
  const bronzeBright = paint('metal', PAL.bronzeBright);

  sg.box(sc(6), 0, sc(6), sc(7), sy - 1, sc(7), bronzeDark, 'metal');
  sg.box(1, sc(4), sc(6), sx - 2, sc(6), sc(7), bronzeBright, 'metal');
  sg.box(sc(6), sc(4), 1, sc(7), sc(6), sz - 2, bronzeBright, 'metal');
  sg.box(sc(5), sc(7), sc(5), sc(8), sy - 1, sc(8), PAL.runeCyan, 'emissive_rune');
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
    id: "west_runic_moat",
    closedShell: true,
    initialMass: 0,
    capacityL: 317,
    spillRimY: 0.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_runic_moat_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3,
          y: 0.5,
          z: 3.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: "west_runic_moat_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3,
          y: 0.65,
          z: 3.2438,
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
  Object.freeze({
    id: "east_runic_moat",
    closedShell: true,
    initialMass: 0,
    capacityL: 317,
    spillRimY: 0.5,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_runic_moat_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3,
          y: 0.5,
          z: 3.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: "east_runic_moat_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3,
          y: 0.65,
          z: 3.2438,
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
    id: "west_runic_moat_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3,
      y: 0.75,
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
  const g = buildPivotWallGrid(paneRecords);

  const slabGrid = buildPivotStonewallSlabSubGrid();
  const westCogGrid = buildTransmissionCogSubGrid();
  const eastCogGrid = buildTransmissionCogSubGrid();
  const drumCapGrid = buildDrumCapSubGrid();

  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(slabGrid, SLAB_NODE);
  ctx?.inspectGrid?.(westCogGrid, WEST_COG_NODE);
  ctx?.inspectGrid?.(eastCogGrid, EAST_COG_NODE);
  ctx?.inspectGrid?.(drumCapGrid, DRUM_CAP_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(sc(32)), toLocalY(sc(45)), toLocalZ(WALL_Z1 + sc(3.2))]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerIndigo,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(60)), toLocalY(sc(45)), toLocalZ(WALL_Z1 + sc(3.2))]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(91)), toLocalY(sc(45)), toLocalZ(WALL_Z1 + sc(3.2))]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(119)), toLocalY(sc(45)), toLocalZ(WALL_Z1 + sc(3.2))]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerIndigo,
      amplitude: 0.08,
      phase: 2.0,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(32)), toLocalY(sc(45)), toLocalZ(WALL_Z0 - sc(3.2))]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerIndigo,
      amplitude: 0.08,
      phase: 2.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(60)), toLocalY(sc(45)), toLocalZ(WALL_Z0 - sc(3.2))]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 3.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(91)), toLocalY(sc(45)), toLocalZ(WALL_Z0 - sc(3.2))]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.08,
      phase: 3.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(sc(119)), toLocalY(sc(45)), toLocalZ(WALL_Z0 - sc(3.2))]),
      size: Object.freeze([0.52, 1.56]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerIndigo,
      amplitude: 0.08,
      phase: 4.4,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.24,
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
    SLAB_NODE,
    slabGrid,
    [toLocalX(SLAB_GX), toLocalY(SLAB_GY), toLocalZ(SLAB_GZ)],
    [toLocalX(SLAB_GX), toLocalY(SLAB_GY), toLocalZ(SLAB_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    WEST_COG_NODE,
    westCogGrid,
    [toLocalX(WEST_COG_GX), toLocalY(WEST_COG_GY), toLocalZ(WEST_COG_GZ)],
    [toLocalX(WEST_COG_GX), toLocalY(WEST_COG_GY + sc(7)), toLocalZ(WEST_COG_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    EAST_COG_NODE,
    eastCogGrid,
    [toLocalX(EAST_COG_GX), toLocalY(EAST_COG_GY), toLocalZ(EAST_COG_GZ)],
    [toLocalX(EAST_COG_GX), toLocalY(EAST_COG_GY + sc(7)), toLocalZ(EAST_COG_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    DRUM_CAP_NODE,
    drumCapGrid,
    [toLocalX(DRUM_CAP_GX), toLocalY(DRUM_CAP_GY), toLocalZ(DRUM_CAP_GZ)],
    [toLocalX(DRUM_CAP_GX), toLocalY(DRUM_CAP_GY), toLocalZ(DRUM_CAP_GZ)],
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.875,6.625,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.95,"hz":3.35,"floorY":0,"ceiling":5.6312}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
