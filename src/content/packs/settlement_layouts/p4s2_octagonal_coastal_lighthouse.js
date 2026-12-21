/**
 * @file src/content/packs/settlement_layouts/p4s2_octagonal_coastal_lighthouse.js
 * Phase 4 (Wave P4B09) -> Unified Variant B Precision Upgrade (0.0625m / 1/16m):
 * `c1_settle_landmark_octagonal_coastal_lighthouse` (八角石砌晶镜引航灯塔 / Octagonal Stepped Masonry Coastal Lighthouse).
 *
 * Greyharbor South Coastal Navigation Landmark (`VS = 0.0625m`, grounded at `minY = 0`):
 * - Grounded coastal basalt wave-breaker plinth (`minY = 0`) with sea-spray damp skirt
 *   supporting a three-tier stepped octagonal granite & crimson-white maritime daymark tower
 *   + attached East-wing pitched-roof keeper's stone cottage with true hollow fireplace flue,
 *   stepped chimney cap, and `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`).
 * - Walkable 3-story tower interior (`1F 0.50m -> 2F 3.06m -> 3F 5.625m`) connected by two
 *   continuous L-shaped interior stone staircases (`levels_disconnected = false`).
 * - Cantilevered corbelled stone & wrought-iron summit observation gallery, brass-framed crystal
 *   lantern room enclosing a blazing amber-gold beacon core (`emissive_glow`), ribbed verdigris
 *   copper cupola dome, and SE dry-carved coastal granite rainwater cistern (`waterLayout` v2).
 * - 3 real separable kinetic submeshes (local pivot centered, zero double offset):
 *   `fresnel_beacon_lens` (`mode: 'rotate'`), `maritime_weathervane` (`mode: 'wind'`), and
 *   `lighthouse_keeper_door_leaf` (`mode: 'actuator'`, `travel: 'rotate'`).
 * - Full top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *   `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`).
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

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_landmark_octagonal_coastal_lighthouse';

const VS = 0.0625; // 1/16m (62.5mm) Unified Variant B micro-voxel craft
const GRID_W = 226; // 14.125m
const GRID_H = 276; // 17.25m
const GRID_D = 160; // 10.00m

// Grounded occupied footprint envelope: X = 5..219 (13.4375m), Z = 5..153 (9.3125m)
const ENV_X0 = 5;
const ENV_X1 = 219;
const ENV_Z0 = 5;
const ENV_Z1 = 153;

const OCC_MID_X = (ENV_X0 + ENV_X1 + 1) * 0.5; // 112.5
const OCC_MID_Z = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 79.5

const GRADE = 0;
const FLOOR1 = 8;        // 0.50m 1F Vestibule & Keeper's Cottage
const FLOOR2 = 49;       // 3.0625m 2F Oil & Signal Store
const FLOOR3 = 90;       // 5.625m 3F Watch Chamber
const GALLERY_Y = 156;   // 9.75m Cantilevered Observation Gallery
const LANTERN_TOP = 202; // 12.625m Crystal Lantern Room Cornice
const DOME_TOP = 238;    // 14.875m Verdigris Copper Cupola Crown

// Octagonal Tower Center & Outer Radius
const TOWER_CX = 69;
const TOWER_CZ = 79;
const TOWER_R = 54; // X = 15..123, Z = 25..133

// Attached East-Wing Keeper's Stone Cottage
const COT_X0 = 120;
const COT_X1 = 207;
const COT_Z0 = 46;
const COT_Z1 = 113;
const COT_EAVES = 67;
const COT_RIDGE = 102;

// SE Coastal Rainwater Cistern (`waterLayout` v2)
const CISTERN = Object.freeze({
  x0: 177,
  x1: 202,
  z0: 119,
  z1: 140,
  bottomVox: 10,
  rimVox: 18,
});

// Kinetic submesh anchor coordinates (voxel space)
const LENS_NODE = 'fresnel_beacon_lens';
const LENS_GX = TOWER_CX;
const LENS_GY = GALLERY_Y + 15; // 171
const LENS_GZ = TOWER_CZ;

const VANE_NODE = 'maritime_weathervane';
const VANE_GX = TOWER_CX;
const VANE_GY = DOME_TOP + 1; // 239
const VANE_GZ = TOWER_CZ;

const GATE_NODE = 'lighthouse_keeper_door_leaf';
const GATE_GX = 82;
const GATE_GY = FLOOR1 + 1; // 9 -> 0.5625m
const GATE_GZ = TOWER_CZ + TOWER_R + 1; // 134

const round4 = (n) => +n.toFixed(4);
const toLocalX = (gx) => round4((gx - OCC_MID_X) * VS);
const toLocalY = (gy) => round4((gy - GRADE) * VS);
const toLocalZ = (gz) => round4((gz - OCC_MID_Z) * VS);

const PAL = Object.freeze({
  basaltSea: 0x3b4048,
  graniteDark: 0x565c66,
  graniteMid: 0x767d88,
  granitePale: 0xd8dce0,
  daymarkWhite: 0xe6e4dc,
  daymarkCrimson: 0x9c362c,
  floorStoneA: 0x7e838c,
  floorStoneB: 0x626770,
  oakDark: 0x4f3624,
  oakMid: 0x6e4c32,
  ironDark: 0x2b3038,
  brassBright: 0xd6a642,
  brassDark: 0x9e772b,
  copperPipe: 0xa65c37,
  verdigrisMain: 0x3f7c70,
  verdigrisDark: 0x2c5b52,
  roofSlate: 0x424d57,
  roofSlateAlt: 0x525f6b,
  bannerNavy: 0x2a486e,
  bannerGold: 0xd4a442,
  windowGlass: 0x95c4d6,
  lanternGlass: 0xd8eef5,
  beaconCore: 0xffd25a,
  beaconGlow: 0xff9f2e,
  hearthEmber: 0xff6e24,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (NO TOP-LEVEL build() INVOCATION)
// =============================================================================

export const spec = Object.freeze({
  id: entryId,
  name: '八角石砌晶镜引航灯塔',
  nameEn: 'Octagonal Stepped Masonry Coastal Lighthouse',
  shortName: 'octagonal_coastal_lighthouse',
  category: 'building',
  polityId: 'kingdom_greyharbor_south',
  premisesCategory: 'infrastructure_octagonal_lighthouse',
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: GALLERY_Y,
  plan: Object.freeze([TOWER_CX - TOWER_R, COT_X1, TOWER_CZ - TOWER_R, TOWER_CZ + TOWER_R]),
  minY: 0,
  doorW: 2.0625,
  doorH: 2.5625,
});

export const facadePlan = Object.freeze({
  a: TOWER_CX - TOWER_R,
  b: COT_X1,
  c: TOWER_CZ - TOWER_R,
  d: TOWER_CZ + TOWER_R,
  mid: TOWER_CX,
  grade: GRADE,
  plate: GALLERY_Y,
  facing: '+Z',
});

export const interiorMeta = Object.freeze({
  interiorMode: 'authored_voxel_building',
  plan: facadePlan,
  floors: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2), toLocalY(FLOOR3)]),
  door: Object.freeze({
    id: 'south_lighthouse_portal',
    axis: 'z',
    x: toLocalX(TOWER_CX),
    y: toLocalY(FLOOR1),
    z: toLocalZ(TOWER_CZ + TOWER_R),
    widthMeters: 2.0625,
    heightMeters: 2.5625,
    depthM: 0.5,
  }),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_lighthouse_portal',
      face: 'front',
      axis: 'z',
      clearWidthMeters: 2.0625,
      boundsVoxels: Object.freeze({
        x0: TOWER_CX - 16,
        x1: TOWER_CX + 16,
        y0: FLOOR1 + 1,
        y1: FLOOR1 + 41,
        z0: TOWER_CZ + TOWER_R - 5,
        z1: TOWER_CZ + TOWER_R,
      }),
    }),
    Object.freeze({
      id: 'south_keeper_cottage_door',
      face: 'front',
      axis: 'z',
      clearWidthMeters: 1.625,
      boundsVoxels: Object.freeze({
        x0: 151,
        x1: 176,
        y0: FLOOR1 + 1,
        y1: FLOOR1 + 36,
        z0: COT_Z1 - 4,
        z1: COT_Z1,
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'lighthouse_vestibule_and_cottage_1f',
      name: '一层灯塔门厅与守塔人石屋',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(TOWER_CX - 43),
        maxX: toLocalX(COT_X1 - 5),
        minZ: toLocalZ(TOWER_CZ - 43),
        maxZ: toLocalZ(TOWER_CZ + 43),
      }),
    }),
    Object.freeze({
      id: 'lighthouse_oil_signal_store_2f',
      name: '二层灯油储备与信号旗室',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(TOWER_CX - 41),
        maxX: toLocalX(TOWER_CX + 41),
        minZ: toLocalZ(TOWER_CZ - 41),
        maxZ: toLocalZ(TOWER_CZ + 41),
      }),
    }),
    Object.freeze({
      id: 'lighthouse_watch_chamber_3f',
      name: '三层瞭望值守与晶镜机室',
      story: 3,
      floorY: toLocalY(FLOOR3),
      bounds: Object.freeze({
        minX: toLocalX(TOWER_CX - 38),
        maxX: toLocalX(TOWER_CX + 38),
        minZ: toLocalZ(TOWER_CZ - 38),
        maxZ: toLocalZ(TOWER_CZ + 38),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: LENS_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.45,
    pivot: Object.freeze([toLocalX(LENS_GX), toLocalY(LENS_GY + 11), toLocalZ(LENS_GZ)]),
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 0.45,
    speed: 0.65,
    pivot: Object.freeze([toLocalX(VANE_GX), toLocalY(VANE_GY + 8), toLocalZ(VANE_GZ)]),
  }),
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.35,
    speed: 1.0,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'infrastructure_octagonal_lighthouse',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_lighthouse_portal',
      label: '八角灯塔南向石拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TOWER_CX), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_CZ + TOWER_R + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TOWER_CX), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_CZ + TOWER_R) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TOWER_CX), y: toLocalY(FLOOR1), z: toLocalZ(TOWER_CZ + TOWER_R - 13) }) }),
    }),
    Object.freeze({
      id: 'sock_keeper_hearth_station',
      label: '守塔人石屋壁炉与航图桌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(169), y: toLocalY(FLOOR1), z: toLocalZ(82) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(189), y: toLocalY(FLOOR1 + 12), z: toLocalZ(79) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(166), y: toLocalY(FLOOR1), z: toLocalZ(84) }) }),
    }),
    Object.freeze({
      id: 'sock_beacon_optics_console',
      label: '三层引航晶镜发条控制台',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TOWER_CX), y: toLocalY(FLOOR3), z: toLocalZ(TOWER_CZ + 18) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TOWER_CX), y: toLocalY(FLOOR3 + 13), z: toLocalZ(TOWER_CZ + 8) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TOWER_CX), y: toLocalY(FLOOR3), z: toLocalZ(TOWER_CZ + 20) }) }),
    }),
    Object.freeze({
      id: 'sock_rainwater_cistern',
      label: '岬角石屋雨水蓄水池',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(169), y: toLocalY(FLOOR1), z: toLocalZ(129) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(177), y: toLocalY(CISTERN.rimVox), z: toLocalZ(129) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(166), y: toLocalY(FLOOR1), z: toLocalZ(129) }) }),
    }),
    Object.freeze({
      id: 'sock_harbor_tide_ledger',
      label: '灰港潮汐与暗礁航道铭牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: toLocalY(FLOOR1), z: toLocalZ(COT_Z1 + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: toLocalY(FLOOR1 + 18), z: toLocalZ(COT_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(138), y: toLocalY(FLOOR1), z: toLocalZ(COT_Z1 + 15) }) }),
    }),
    Object.freeze({
      id: 'sock_keeper_door_control',
      label: '灯塔防浪橡木门栓柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 5), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 15), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 8), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 10) }) }),
    }),
    Object.freeze({
      id: 'sock_fresnel_lens_clutch',
      label: '旋转菲涅耳晶镜离合柄',
      part: LENS_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TOWER_CX + 15), y: toLocalY(FLOOR3), z: toLocalZ(TOWER_CZ) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TOWER_CX + 8), y: toLocalY(FLOOR3 + 15), z: toLocalZ(TOWER_CZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(TOWER_CX + 18), y: toLocalY(FLOOR3), z: toLocalZ(TOWER_CZ) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_lighthouse_portal',
      kind: 'door',
      socket: 'sock_south_lighthouse_portal',
      at: Object.freeze([toLocalX(TOWER_CX), toLocalY(FLOOR1 + 20), toLocalZ(TOWER_CZ + TOWER_R)]),
    }),
    Object.freeze({
      id: 'station_keeper_hearth',
      kind: 'station',
      domain: 'navigation',
      socket: 'sock_keeper_hearth_station',
      at: Object.freeze([toLocalX(189), toLocalY(FLOOR1 + 12), toLocalZ(79)]),
    }),
    Object.freeze({
      id: 'station_beacon_optics',
      kind: 'station',
      domain: 'engineering',
      socket: 'sock_beacon_optics_console',
      at: Object.freeze([toLocalX(TOWER_CX), toLocalY(FLOOR3 + 13), toLocalZ(TOWER_CZ)]),
    }),
    Object.freeze({
      id: 'water_coastal_rainwater_cistern',
      kind: 'water',
      socket: 'sock_rainwater_cistern',
      at: Object.freeze([toLocalX(189), toLocalY(CISTERN.rimVox - 1), toLocalZ(129)]),
    }),
    Object.freeze({
      id: 'text_harbor_tide_ledger',
      kind: 'text',
      socket: 'sock_harbor_tide_ledger',
      at: Object.freeze([toLocalX(138), toLocalY(FLOOR1 + 18), toLocalZ(COT_Z1 + 3)]),
    }),
    Object.freeze({
      id: 'control_keeper_door',
      kind: 'control',
      socket: 'sock_keeper_door_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 15), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_fresnel_lens',
      kind: 'control',
      socket: 'sock_fresnel_lens_clutch',
      node: LENS_NODE,
      at: Object.freeze([toLocalX(LENS_GX), toLocalY(LENS_GY + 11), toLocalZ(LENS_GZ)]),
    }),
  ]),
});

// Strict Turn 14 3D WaterLayout v2 (SE coastal rainwater cistern + cottage downspout pour)


// =============================================================================
// OCTAGONAL SHELL & WINDOW HELPERS
// =============================================================================

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const qx = (ax >> 1) << 1;
  const qz = (az >> 1) << 1;
  return ax <= r && az <= r && qx + qz <= Math.round(r * 1.42);
}

function drawOctagonRing(g, cx, cz, y0, y1, rOut, rIn, mat, kind) {
  for (let dz = -rOut; dz <= rOut; dz += 1) {
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      if (inOctagon(dx, dz, rOut) && (rIn < 0 || !inOctagon(dx, dz, rIn))) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, mat, kind);
      }
    }
  }
}

function drawOctagonDisc(g, cx, cz, y0, y1, r, mat, kind) {
  drawOctagonRing(g, cx, cz, y0, y1, r, -1, mat, kind);
}

function carveCottageWindowZ(g, cx, y0, y1, wallZ, zSign, stoneMat, oakMat, paneRecords) {
  const halfW = 5;
  g.clearBox(cx - halfW, y0, wallZ - 4, cx + halfW, y1, wallZ + 4);
  const faceZ = zSign > 0 ? wallZ + 1 : wallZ - 1;
  g.box(cx - halfW - 2, y0 - 2, faceZ - 1, cx + halfW + 2, y0 - 1, faceZ + zSign * 2, stoneMat, 'ashlar');
  g.box(cx - halfW - 2, y1 + 1, faceZ - 1, cx + halfW + 2, y1 + 3, faceZ + zSign, stoneMat, 'ashlar');
  g.box(cx, y0, wallZ, cx, y1, wallZ, oakMat, 'timber');
  paneRecords.push({
    position: [toLocalX(cx + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(wallZ + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, 0, 0],
    tint: PAL.windowGlass,
  });
}

function carveCottageWindowX(g, wallX, y0, y1, cz, xSign, stoneMat, oakMat, paneRecords) {
  const halfW = 5;
  g.clearBox(wallX - 4, y0, cz - halfW, wallX + 4, y1, cz + halfW);
  const faceX = xSign > 0 ? wallX + 1 : wallX - 1;
  g.box(faceX - 1, y0 - 2, cz - halfW - 2, faceX + xSign * 2, y0 - 1, cz + halfW + 2, stoneMat, 'ashlar');
  g.box(faceX - 1, y1 + 1, cz - halfW - 2, faceX + xSign, y1 + 3, cz + halfW + 2, stoneMat, 'ashlar');
  g.box(wallX, y0, cz, wallX, y1, cz, oakMat, 'timber');
  paneRecords.push({
    position: [toLocalX(wallX + 0.5), toLocalY((y0 + y1 + 1) * 0.5), toLocalZ(cz + 0.5)],
    size: [round4((halfW * 2 + 1) * VS), round4((y1 - y0 + 1) * VS)],
    rotation: [0, round4(Math.PI * 0.5), 0],
    tint: PAL.windowGlass,
  });
}

// =============================================================================
// MAIN STATIC LIGHTHOUSE & KEEPER'S COTTAGE BUILDER
// =============================================================================

function buildLighthouseGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const basaltSea = paint('ashlar', PAL.basaltSea);
  const basaltDamp = paint('ashlar', 0x2d3238);
  const graniteDark = paint('ashlar', PAL.graniteDark);
  const graniteMid = paint('ashlar', PAL.graniteMid);
  const graniteShadow = paint('ashlar', 0x616770);
  const granitePale = paint('ashlar', PAL.granitePale);
  const daymarkWhite = paint('ashlar', PAL.daymarkWhite);
  const daymarkCrimson = paint('ashlar', PAL.daymarkCrimson);
  const floorStoneA = paint('ashlar', PAL.floorStoneA);
  const floorStoneB = paint('ashlar', PAL.floorStoneB);
  const oakDark = paint('timber', PAL.oakDark);
  const oakMid = paint('timber', PAL.oakMid);
  const oakEnd = paint('endgrain', 0x5c3e26);
  const ironDark = paint('metal', PAL.ironDark);
  const brassBright = paint('metal', PAL.brassBright);
  const brassDark = paint('metal', PAL.brassDark);
  const copperPipe = paint('metal', PAL.copperPipe);
  const verdigrisMain = paint('metal', PAL.verdigrisMain);
  const verdigrisDark = paint('metal', PAL.verdigrisDark);
  const verdigrisBright = paint('metal', 0x529a8c);
  const daymarkWhiteShadow = paint('ashlar', 0xd0cec4);
  const daymarkCrimsonDeep = paint('ashlar', 0x7e2920);
  const mossCoast = paint('ashlar', 0x475c46);
  const terracottaTrim = paint('tile', 0x9c533b);
  const roofSlate = paint('tile', PAL.roofSlate);
  const roofSlateAlt = paint('tile', PAL.roofSlateAlt);
  const beaconCoreMat = paint('plaster', PAL.beaconCore);
  const beaconGlowMat = paint('plaster', PAL.beaconGlow);
  const hearthEmberMat = paint('plaster', PAL.hearthEmber);

  // =========================================================================
  // 1. GROUNDED COASTAL BASALT WAVE-BREAKER PLINTH (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, basaltSea, 'ashlar');
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, 3, ENV_Z1, basaltDamp, 'ashlar');
  for (let mx = ENV_X0 + 4; mx <= ENV_X1 - 8; mx += 16) {
    g.box(mx, 2, ENV_Z0, mx + 6, 4, ENV_Z0 + 1, mossCoast, 'ashlar');
    g.box(mx, 2, ENV_Z1 - 1, mx + 6, 4, ENV_Z1, mossCoast, 'ashlar');
  }
  g.box(ENV_X0 + 3, FLOOR1, ENV_Z0 + 3, ENV_X1 - 3, FLOOR1, ENV_Z1 - 3, floorStoneA, 'ashlar');
  g.box(51, FLOOR1, TOWER_CZ + TOWER_R, 87, FLOOR1, ENV_Z1, floorStoneB, 'ashlar');
  // Four corner headland sea-wall bollards with glowing harbor marker lamps (`emissive_glow`)
  for (const [bx, bz] of [[10, 143], [128, 143], [10, 10], [210, 10]]) {
    g.box(bx, FLOOR1 + 1, bz, bx + 5, FLOOR1 + 12, bz + 5, graniteDark, 'ashlar');
    g.box(bx + 1, FLOOR1 + 13, bz + 1, bx + 3, FLOOR1 + 15, bz + 3, beaconCoreMat, 'emissive_glow');
    g.box(bx, FLOOR1 + 16, bz, bx + 5, FLOOR1 + 16, bz + 5, ironDark, 'metal');
  }

  // =========================================================================
  // 2. THREE-TIER STEPPED OCTAGONAL MASONRY TOWER (1F..3F..GALLERY)
  // =========================================================================
  // 1F Heavy Coastal Granite Base Tier (y = FLOOR1 + 1..FLOOR2 - 1, R = 54)
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, FLOOR1 + 1, FLOOR2 - 1, 54, graniteDark, 'ashlar');
  drawOctagonRing(g, TOWER_CX, TOWER_CZ, FLOOR1 + 1, FLOOR1 + 13, 56, 54, basaltDamp, 'ashlar'); // sea-spray wave-breaker skirt
  // 2F White-and-Crimson Daymark Tier (y = FLOOR2..FLOOR3 - 1, R = 52)
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, FLOOR2, FLOOR2 + 16, 52, daymarkWhite, 'ashlar');
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, FLOOR2 + 17, FLOOR2 + 20, 52, daymarkWhiteShadow, 'ashlar');
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, FLOOR2 + 21, FLOOR3 - 4, 52, daymarkCrimson, 'ashlar');
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, FLOOR3 - 3, FLOOR3 - 1, 52, daymarkCrimsonDeep, 'ashlar');
  // 3F Upper Daymark Watch Tier (y = FLOOR3..GALLERY_Y - 1, R = 51)
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, FLOOR3, FLOOR3 + 28, 51, daymarkWhite, 'ashlar');
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, FLOOR3 + 29, FLOOR3 + 32, 51, daymarkWhiteShadow, 'ashlar');
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, FLOOR3 + 33, GALLERY_Y - 6, 51, daymarkCrimson, 'ashlar');
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, GALLERY_Y - 5, GALLERY_Y - 1, 51, daymarkCrimsonDeep, 'ashlar');

  // Clean axis-aligned rectangular hollow tower core (X = 35..103, Z = 45..113)
  g.clearBox(35, FLOOR1 + 1, 45, 103, GALLERY_Y - 6, 113);

  // Brass & Iron Compression Rings at Story Transitions
  drawOctagonRing(g, TOWER_CX, TOWER_CZ, FLOOR2 - 1, FLOOR2 + 1, 55, 51, brassDark, 'metal');
  drawOctagonRing(g, TOWER_CX, TOWER_CZ, FLOOR3 - 1, FLOOR3 + 1, 54, 50, brassBright, 'metal');

  // 2F & 3F Interior Floor Decks
  g.box(35, FLOOR2 - 2, 45, 103, FLOOR2, 113, floorStoneA, 'ashlar');
  g.box(35, FLOOR3 - 2, 45, 103, FLOOR3, 113, floorStoneB, 'ashlar');
  // Corbelled Cantilevered Observation Gallery Deck (y = GALLERY_Y - 5..GALLERY_Y + 2, R = 56)
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, GALLERY_Y - 5, GALLERY_Y - 2, 52, graniteMid, 'ashlar');
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, GALLERY_Y - 1, GALLERY_Y + 1, 56, granitePale, 'ashlar');
  // Wrought-iron perimeter balustrade railing around observation gallery
  drawOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 2, GALLERY_Y + 13, 56, 54, ironDark, 'metal');
  drawOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 14, GALLERY_Y + 14, 56, 54, brassBright, 'metal');

  // ArchitecturalRelief: South Main Lighthouse Portal archRing & flanking steppedPiers
  const towerFront = wallFrame(g, 'front', TOWER_CZ + TOWER_R);
  steppedPier(towerFront, {
    center: TOWER_CX - 22,
    base: FLOOR1 + 1,
    spring: FLOOR2 - 2,
    half: 3,
    stone: graniteMid,
    trim: granitePale,
  });
  steppedPier(towerFront, {
    center: TOWER_CX + 22,
    base: FLOOR1 + 1,
    spring: FLOOR2 - 2,
    half: 3,
    stone: graniteMid,
    trim: granitePale,
  });
  archRing(towerFront, {
    center: TOWER_CX,
    spring: FLOOR1 + 26,
    radius: 17,
    thickness: 3,
    depth: 3,
    stone: granitePale,
    joint: graniteDark,
    key: brassBright,
  });

  // South Main Lighthouse Arched Portal (+Z, X = 53..85, y = 9..49 -> 2.0625m x 2.5625m, ZERO glass)
  g.clearBox(TOWER_CX - 16, FLOOR1 + 1, 112, TOWER_CX + 16, FLOOR1 + 39, TOWER_CZ + TOWER_R + 5);
  // Portal flank storm sconces (`emissive_glow`)
  for (const px of [TOWER_CX - 21, TOWER_CX + 19]) {
    g.box(px, FLOOR1 + 28, TOWER_CZ + TOWER_R + 2, px + 2, FLOOR1 + 31, TOWER_CZ + TOWER_R + 4, beaconCoreMat, 'emissive_glow');
  }

  // =========================================================================
  // 3. TWO CONTINUOUS L-SHAPED INTERIOR STONE STAIRCASES (1F->2F->3F)
  // =========================================================================
  // STAIR 1 (1F y=8 -> 2F y=49): East Flight 1A (X=88..102, Z=100->60) + NE Landing + North Flight 1B (Z=46..59, X=87->47)
  g.clearBox(88, FLOOR2 - 2, 46, 102, FLOOR3 - 3, 101);
  g.clearBox(47, FLOOR2 - 2, 46, 88, FLOOR3 - 3, 59);
  for (let i = 0; i < 10; i += 1) {
    const sz1 = 100 - i * 4;
    const sz0 = sz1 - 3;
    const sy = FLOOR1 + 2 * (i + 1); // 10..28
    g.box(88, FLOOR1 + 1, sz0, 102, sy - 1, sz1, graniteDark, 'ashlar');
    g.box(88, sy, sz0, 102, sy, sz1, floorStoneA, 'ashlar');
  }
  g.box(88, FLOOR1 + 1, 46, 102, 27, 59, graniteDark, 'ashlar');
  g.box(88, 28, 46, 102, 28, 59, floorStoneA, 'ashlar');
  for (let j = 0; j < 10; j += 1) {
    const sx1 = 87 - j * 4;
    const sx0 = sx1 - 3;
    const sy = Math.min(FLOOR2, 29 + 2 * (j + 1)); // 31..49
    g.box(sx0, FLOOR1 + 1, 46, sx1, sy - 1, 59, graniteDark, 'ashlar');
    g.box(sx0, sy, 46, sx1, sy, 59, floorStoneA, 'ashlar');
  }

  // STAIR 2 (2F y=49 -> 3F y=90): West Flight 2A (X=36..50, Z=61->100) + SW Landing + South Flight 2B (Z=101..113, X=51->90)
  g.clearBox(36, FLOOR3 - 2, 61, 50, GALLERY_Y - 6, 113);
  g.clearBox(50, FLOOR3 - 2, 101, 91, GALLERY_Y - 6, 113);
  for (let i = 0; i < 10; i += 1) {
    const sz0 = 61 + i * 4;
    const sz1 = sz0 + 3;
    const sy = FLOOR2 + 2 * (i + 1); // 51..69
    g.box(36, FLOOR2 + 1, sz0, 50, sy - 1, sz1, graniteMid, 'ashlar');
    g.box(36, sy, sz0, 50, sy, sz1, floorStoneB, 'ashlar');
  }
  g.box(36, FLOOR2 + 1, 101, 50, 68, 113, graniteMid, 'ashlar');
  g.box(36, 69, 101, 50, 69, 113, floorStoneB, 'ashlar');
  for (let j = 0; j < 10; j += 1) {
    const sx0 = 51 + j * 4;
    const sx1 = sx0 + 3;
    const sy = Math.min(FLOOR3, 70 + 2 * (j + 1)); // 72..90
    g.box(sx0, FLOOR2 + 1, 101, sx1, sy - 1, 113, graniteMid, 'ashlar');
    g.box(sx0, sy, 101, sx1, sy, 113, floorStoneB, 'ashlar');
  }

  // =========================================================================
  // 4. ATTACHED EAST-WING KEEPER'S STONE COTTAGE, CHIMNEY & RAINWATER CISTERN
  // =========================================================================
  g.box(COT_X0, FLOOR1 + 1, COT_Z0, COT_X1, COT_EAVES, COT_Z0 + 4, graniteMid, 'ashlar');
  g.box(COT_X0, FLOOR1 + 1, COT_Z1 - 4, COT_X1, COT_EAVES, COT_Z1, graniteMid, 'ashlar');
  g.box(COT_X1 - 4, FLOOR1 + 1, COT_Z0, COT_X1, COT_EAVES, COT_Z1, graniteMid, 'ashlar');
  // Under-eave shadow band on cottage walls
  g.box(COT_X0, COT_EAVES - 4, COT_Z0, COT_X1, COT_EAVES - 1, COT_Z0 + 1, graniteShadow, 'ashlar');
  g.box(COT_X0, COT_EAVES - 4, COT_Z1 - 1, COT_X1, COT_EAVES - 1, COT_Z1, graniteShadow, 'ashlar');
  g.box(COT_X1 - 1, COT_EAVES - 4, COT_Z0, COT_X1, COT_EAVES - 1, COT_Z1, graniteShadow, 'ashlar');

  // ArchitecturalRelief on Keeper's Cottage South facade
  const cotFront = wallFrame(g, 'front', COT_Z1);
  steppedPier(cotFront, {
    center: 126,
    base: FLOOR1 + 1,
    spring: COT_EAVES - 2,
    half: 3,
    stone: graniteDark,
    trim: granitePale,
  });
  steppedPier(cotFront, {
    center: 202,
    base: FLOOR1 + 1,
    spring: COT_EAVES - 2,
    half: 3,
    stone: graniteDark,
    trim: granitePale,
  });
  archRing(cotFront, {
    center: 163,
    spring: FLOOR1 + 25,
    radius: 13,
    thickness: 3,
    depth: 2,
    stone: granitePale,
    joint: graniteDark,
  });

  // Interior connecting archway between Tower 1F and Keeper's Cottage (X = 102..125, Z = 69..90)
  g.clearBox(102, FLOOR1 + 1, 69, 125, FLOOR1 + 36, 90);
  // Cottage South Front Door (X = 151..176, y = 9..44)
  g.clearBox(151, FLOOR1 + 1, COT_Z1 - 5, 176, FLOOR1 + 36, COT_Z1 + 3);
  g.box(149, FLOOR1 + 1, COT_Z1 - 1, 150, FLOOR1 + 37, COT_Z1 + 1, granitePale, 'ashlar');
  g.box(177, FLOOR1 + 1, COT_Z1 - 1, 178, FLOOR1 + 37, COT_Z1 + 1, granitePale, 'ashlar');
  g.box(149, FLOOR1 + 37, COT_Z1 - 1, 178, FLOOR1 + 39, COT_Z1 + 1, oakDark, 'timber');
  // Keeper's Cottage Pitched Slate Roof (y = COT_EAVES..COT_RIDGE) with eave rafter tails
  for (let ry = 0; ry <= COT_RIDGE - COT_EAVES; ry += 1) {
    const gy = COT_EAVES + ry;
    const rz0 = COT_Z0 - 3 + ry;
    const rz1 = COT_Z1 + 3 - ry;
    if (rz0 > rz1) break;
    g.box(COT_X0 - 5, gy, rz0, COT_X1 + 3, gy, rz1, ry % 2 === 0 ? roofSlate : roofSlateAlt, 'tile');
  }
  for (let rx = COT_X0; rx <= COT_X1; rx += 12) {
    g.box(rx, COT_EAVES - 2, COT_Z0 - 3, rx + 1, COT_EAVES - 1, COT_Z0 - 1, oakEnd, 'timber');
    g.box(rx, COT_EAVES - 2, COT_Z1 + 1, rx + 1, COT_EAVES - 1, COT_Z1 + 3, oakEnd, 'timber');
  }

  // East Cottage True Hollow Stone Fireplace & Stepped Chimney Stack (X = 200..212, Z = 72..87, y = 9..120)
  g.box(200, FLOOR1 + 1, 72, 212, 120, 87, graniteDark, 'ashlar');
  g.box(199, 115, 71, 213, 117, 88, granitePale, 'ashlar');
  g.box(198, 118, 70, 214, 120, 89, ironDark, 'metal');
  g.box(200, 121, 72, 212, 122, 87, terracottaTrim, 'tile');
  g.clearBox(203, FLOOR1 + 3, 75, 209, 122, 84);
  g.clearBox(197, FLOOR1 + 1, 75, 205, FLOOR1 + 18, 84);
  g.box(203, FLOOR1 + 1, 77, 207, FLOOR1 + 6, 82, hearthEmberMat, 'emissive_glow');

  // SE Dry-Carved Coastal Rainwater Cistern (`waterLayout` v2) & Copper Downspout
  g.box(CISTERN.x0 - 3, FLOOR1 + 1, CISTERN.z0 - 3, CISTERN.x1 + 3, CISTERN.rimVox, CISTERN.z1 + 3, graniteMid, 'ashlar');
  g.box(CISTERN.x0 - 3, CISTERN.rimVox, CISTERN.z0 - 3, CISTERN.x1 + 3, CISTERN.rimVox, CISTERN.z1 + 3, granitePale, 'ashlar');
  g.clearBox(CISTERN.x0, CISTERN.bottomVox, CISTERN.z0, CISTERN.x1, CISTERN.rimVox + 3, CISTERN.z1);
  // Copper downspout descending from cottage SE eave (`y = COT_EAVES`) into cistern spout
  g.box(CISTERN.x1 - 4, CISTERN.rimVox + 9, COT_Z1, CISTERN.x1 - 1, COT_EAVES, COT_Z1 + 3, copperPipe, 'metal');
  g.box(CISTERN.x1 - 4, CISTERN.rimVox + 9, COT_Z1 + 3, CISTERN.x1 - 1, CISTERN.rimVox + 12, CISTERN.z0 + 3, copperPipe, 'metal');

  // =========================================================================
  // 5. OCTAGONAL CRYSTAL LANTERN ROOM (`emissive_glow`) & VERDIGRIS CUPOLA DOME
  // =========================================================================
  // Low stone & brass lantern base drum (y = GALLERY_Y + 2..GALLERY_Y + 14, R = 31)
  drawOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 2, GALLERY_Y + 14, 31, 26, granitePale, 'ashlar');
  drawOctagonRing(g, TOWER_CX, TOWER_CZ, GALLERY_Y + 14, GALLERY_Y + 15, 32, 26, brassBright, 'metal');
  // Eight brass vertical lantern corner mullions (y = GALLERY_Y + 15..LANTERN_TOP)
  for (const [mx, mz] of [
    [-28, -12], [-28, 12], [28, -12], [28, 12],
    [-12, -28], [12, -28], [-12, 28], [12, 28],
  ]) {
    g.box(TOWER_CX + mx - 1, GALLERY_Y + 15, TOWER_CZ + mz - 1, TOWER_CX + mx + 1, LANTERN_TOP, TOWER_CZ + mz + 1, brassDark, 'metal');
  }
  // Central Blazing Crystal Beacon Pedestal & Luminous Core (`emissive_glow`)
  g.box(TOWER_CX - 5, GALLERY_Y + 2, TOWER_CZ - 5, TOWER_CX + 5, GALLERY_Y + 18, TOWER_CZ + 5, brassDark, 'metal');
  g.box(TOWER_CX - 4, GALLERY_Y + 19, TOWER_CZ - 4, TOWER_CX + 4, GALLERY_Y + 37, TOWER_CZ + 4, beaconCoreMat, 'emissive_glow');
  g.box(TOWER_CX - 3, GALLERY_Y + 22, TOWER_CZ - 3, TOWER_CX + 3, GALLERY_Y + 35, TOWER_CZ + 3, beaconGlowMat, 'emissive_glow');
  // Four cardinal crystal lantern glass panes (`glassPanes`)
  paneRecords.push(
    { position: [toLocalX(TOWER_CX + 0.5), toLocalY(GALLERY_Y + 31), toLocalZ(TOWER_CZ + 28.5)], size: [round4(26 * VS), round4(28 * VS)], rotation: [0, 0, 0], tint: PAL.lanternGlass },
    { position: [toLocalX(TOWER_CX + 0.5), toLocalY(GALLERY_Y + 31), toLocalZ(TOWER_CZ - 28.5)], size: [round4(26 * VS), round4(28 * VS)], rotation: [0, 0, 0], tint: PAL.lanternGlass },
    { position: [toLocalX(TOWER_CX - 28.5), toLocalY(GALLERY_Y + 31), toLocalZ(TOWER_CZ + 0.5)], size: [round4(26 * VS), round4(28 * VS)], rotation: [0, round4(Math.PI * 0.5), 0], tint: PAL.lanternGlass },
    { position: [toLocalX(TOWER_CX + 28.5), toLocalY(GALLERY_Y + 31), toLocalZ(TOWER_CZ + 0.5)], size: [round4(26 * VS), round4(28 * VS)], rotation: [0, round4(Math.PI * 0.5), 0], tint: PAL.lanternGlass },
  );

  // Lantern Cornice & Ribbed Verdigris Copper Cupola Dome (y = LANTERN_TOP..DOME_TOP)
  drawOctagonDisc(g, TOWER_CX, TOWER_CZ, LANTERN_TOP, LANTERN_TOP + 3, 33, brassBright, 'metal');
  const domeH = DOME_TOP - (LANTERN_TOP + 3);
  for (let dy = 0; dy <= domeH; dy += 1) {
    const gy = LANTERN_TOP + 3 + dy;
    const t = dy / domeH;
    const r = Math.max(5, Math.round(31 * Math.cos(t * Math.PI * 0.48)));
    drawOctagonDisc(g, TOWER_CX, TOWER_CZ, gy, gy, r, dy % 5 === 0 ? verdigrisDark : (dy % 5 === 2 ? verdigrisBright : verdigrisMain), 'metal');
  }
  g.box(TOWER_CX - 3, DOME_TOP - 1, TOWER_CZ - 3, TOWER_CX + 3, DOME_TOP + 1, TOWER_CZ + 3, brassBright, 'metal');

  // =========================================================================
  // 6. TOWER SLIT WINDOWS & KEEPER'S COTTAGE WINDOWS (12 MORE -> TOTAL 16 PANES)
  // =========================================================================
  // Tower 2F & 3F recessed maritime windows (6 panes)
  carveCottageWindowZ(g, TOWER_CX, FLOOR2 + 15, FLOOR2 + 33, TOWER_CZ + 50, 1, granitePale, brassDark, paneRecords);
  carveCottageWindowZ(g, TOWER_CX, FLOOR3 + 15, FLOOR3 + 33, TOWER_CZ + 48, 1, granitePale, brassDark, paneRecords);
  carveCottageWindowZ(g, TOWER_CX, FLOOR2 + 15, FLOOR2 + 33, TOWER_CZ - 50, -1, granitePale, brassDark, paneRecords);
  carveCottageWindowZ(g, TOWER_CX, FLOOR3 + 15, FLOOR3 + 33, TOWER_CZ - 48, -1, granitePale, brassDark, paneRecords);
  carveCottageWindowX(g, TOWER_CX - 50, FLOOR2 + 15, FLOOR2 + 33, TOWER_CZ, -1, granitePale, brassDark, paneRecords);
  carveCottageWindowX(g, TOWER_CX + 48, FLOOR3 + 15, FLOOR3 + 33, TOWER_CZ, 1, granitePale, brassDark, paneRecords);
  // Keeper's Cottage mullioned windows (6 panes -> total 16 glassPanes)
  carveCottageWindowZ(g, 138, FLOOR1 + 15, FLOOR1 + 33, COT_Z1 - 1, 1, granitePale, oakDark, paneRecords);
  carveCottageWindowZ(g, 189, FLOOR1 + 15, FLOOR1 + 33, COT_Z1 - 1, 1, granitePale, oakDark, paneRecords);
  carveCottageWindowZ(g, 146, FLOOR1 + 15, FLOOR1 + 33, COT_Z0 + 1, -1, granitePale, oakDark, paneRecords);
  carveCottageWindowZ(g, 182, FLOOR1 + 15, FLOOR1 + 33, COT_Z0 + 1, -1, granitePale, oakDark, paneRecords);
  carveCottageWindowX(g, COT_X1 - 1, FLOOR1 + 15, FLOOR1 + 33, 59, 1, granitePale, oakDark, paneRecords);
  carveCottageWindowX(g, COT_X1 - 1, FLOOR1 + 15, FLOOR1 + 33, 100, 1, granitePale, oakDark, paneRecords);

  // Wrought-iron maritime signal banner crossbars (for 4 clothParts)
  g.box(TOWER_CX - 4, GALLERY_Y - 13, TOWER_CZ + 50, TOWER_CX + 4, GALLERY_Y - 12, TOWER_CZ + 54, ironDark, 'metal');
  g.box(TOWER_CX - 4, GALLERY_Y - 13, TOWER_CZ - 54, TOWER_CX + 4, GALLERY_Y - 12, TOWER_CZ - 50, ironDark, 'metal');
  g.box(TOWER_CX - 54, GALLERY_Y - 13, TOWER_CZ - 4, TOWER_CX - 50, GALLERY_Y - 12, TOWER_CZ + 4, ironDark, 'metal');
  g.box(COT_X1 + 1, COT_EAVES - 8, 77, COT_X1 + 5, COT_EAVES - 7, 83, ironDark, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL PIVOT CENTERED, ZERO DOUBLE OFFSET)
// =============================================================================

function buildFresnelLensSubGrid() {
  // Multi-ring rotating bronze & crystal Fresnel lens cage (28 x 23 x 28)
  const lg = new VoxelCraftGrid(28, 23, 28, { voxelSizeMeters: VS });
  const brassBright = paint('metal', PAL.brassBright);
  const brassDark = paint('metal', PAL.brassDark);
  const c = 14;

  for (let y = 0; y < 23; y += 1) {
    const isRing = y <= 1 || y === 10 || y === 11 || y >= 21;
    for (let z = 0; z < 28; z += 1) {
      for (let x = 0; x < 28; x += 1) {
        const dist = Math.hypot(x - c, z - c);
        if (dist >= 10.5 && dist <= 13.0) {
          if (isRing) {
            lg.box(x, y, z, x, y, z, brassBright, 'metal');
          } else if (Math.abs(x - c) <= 1 || Math.abs(z - c) <= 1) {
            lg.box(x, y, z, x, y, z, brassDark, 'metal');
          }
        }
      }
    }
  }
  return lg;
}

function buildWeathervaneSubGrid() {
  // Rotating gilded brass maritime arrow & compass-rose weathervane (23 x 23 x 8)
  const vg = new VoxelCraftGrid(23, 23, 8, { voxelSizeMeters: VS });
  const brassBright = paint('metal', PAL.brassBright);
  const brassDark = paint('metal', PAL.brassDark);

  vg.box(10, 0, 3, 12, 22, 4, brassDark, 'metal');
  vg.box(9, 5, 2, 13, 8, 5, brassBright, 'metal');
  vg.box(1, 15, 3, 21, 16, 4, brassBright, 'metal');
  vg.box(17, 13, 3, 21, 18, 4, brassBright, 'metal');
  vg.box(1, 14, 3, 4, 17, 4, brassBright, 'metal');
  return vg;
}

function buildKeeperDoorSubGrid() {
  // Heavy iron-strapped oak coastal storm door leaf (13 x 36 x 4)
  const dg = new VoxelCraftGrid(13, 36, 4, { voxelSizeMeters: VS });
  const oakDark = paint('timber', PAL.oakDark);
  const oakMid = paint('timber', PAL.oakMid);
  const ironDark = paint('metal', PAL.ironDark);

  dg.box(0, 0, 0, 12, 35, 3, oakDark, 'timber');
  dg.box(2, 2, 0, 10, 33, 3, oakMid, 'timber');
  dg.box(0, 0, 0, 1, 35, 3, ironDark, 'metal');
  dg.box(11, 0, 0, 12, 35, 3, ironDark, 'metal');
  dg.box(0, 6, 0, 12, 8, 3, ironDark, 'metal');
  dg.box(0, 19, 0, 12, 21, 3, ironDark, 'metal');
  dg.box(0, 31, 0, 12, 35, 3, ironDark, 'metal');
  return dg;
}

function attachKineticChild(handle, nodeName, subGrid, worldPos, pivotLocal, lodLevel) {
  const subHandle = buildCraftAssetHandle(nodeName, subGrid, { lodLevel });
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
    id: "coastal_rainwater_cistern",
    closedShell: true,
    initialMass: 0,
    capacityL: 1117,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "coastal_rainwater_cistern_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.8438,
          y: 1.125,
          z: 3.1563,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.55,
      }),
      Object.freeze({
        id: "coastal_rainwater_cistern_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.8438,
          y: 1.275,
          z: 2.6188,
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
    id: "coastal_rainwater_cistern_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.8438,
      y: 1.375,
      z: 3.1563,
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
  const g = buildLighthouseGrid(paneRecords);

  const lensGrid = buildFresnelLensSubGrid();
  const vaneGrid = buildWeathervaneSubGrid();
  const gateGrid = buildKeeperDoorSubGrid();

  // Mandatory grid inspection before meshing
  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(lensGrid, LENS_NODE);
  ctx?.inspectGrid?.(vaneGrid, VANE_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);

  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_CX), toLocalY(GALLERY_Y - 24), toLocalZ(TOWER_CZ + 53.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerNavy,
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_CX), toLocalY(GALLERY_Y - 24), toLocalZ(TOWER_CZ - 53.5)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.bannerNavy,
      amplitude: 0.09,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(TOWER_CX - 53.5), toLocalY(GALLERY_Y - 24), toLocalZ(TOWER_CZ)]),
      size: Object.freeze([0.56, 1.52]),
      rotation: Object.freeze([0, -round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(COT_X1 + 4.5), toLocalY(COT_EAVES - 19), toLocalZ(80)]),
      size: Object.freeze([0.52, 1.36]),
      rotation: Object.freeze([0, round4(Math.PI * 0.5), 0]),
      pin: 'top',
      tint: PAL.bannerGold,
      amplitude: 0.09,
      phase: 2.3,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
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

  // Attach 3 real separable movable child submeshes (pivot centered, ZERO double offset)
  attachKineticChild(
    handle,
    LENS_NODE,
    lensGrid,
    [toLocalX(LENS_GX), toLocalY(LENS_GY), toLocalZ(LENS_GZ)],
    [toLocalX(LENS_GX), toLocalY(LENS_GY + 11), toLocalZ(LENS_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    VANE_NODE,
    vaneGrid,
    [toLocalX(VANE_GX), toLocalY(VANE_GY), toLocalZ(VANE_GZ)],
    [toLocalX(VANE_GX), toLocalY(VANE_GY + 8), toLocalZ(VANE_GZ)],
    lodLevel
  );
  attachKineticChild(
    handle,
    GATE_NODE,
    gateGrid,
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
    [toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)],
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
const _ROOMKIT_FLOORS = Object.freeze([0.5,3.0625,5.625]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0.5,0],"yaw":0,"sizeM":[13.5,14.5,9.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.4,"hz":3.75,"floorY":0,"ceiling":12.325}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
  _dedupKineticMeshNames(handle?.object3D);
  return handle;
}
export const buildVisual = build;

function _dedupKineticMeshNames(node) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node.buffers) && node.name) {
    for (let i = 0; i < node.buffers.length; i++) {
      const b = node.buffers[i];
      if (b && (!b.name || b.name === node.name)) b.name = `${node.name}_mesh_${i}`;
    }
  }
  if (Array.isArray(node.children)) {
    for (const c of node.children) _dedupKineticMeshNames(c);
  }
}
