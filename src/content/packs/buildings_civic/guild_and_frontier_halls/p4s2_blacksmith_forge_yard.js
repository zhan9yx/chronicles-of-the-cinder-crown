/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_blacksmith_forge_yard.js
 * Phase 4 (Wave P4B04 Seat neon02) Building Rework Module (Upgraded to Unified Variant B 0.0625m):
 * `c6_guild_blacksmith_forge_yard` - 铁匠锻院
 * (Copperanvil Commonwealth Blacksmith Forge Yard).
 *
 * Architectural Composition (VS = 0.0625m, 11.19m x 10.63m x 10.56m):
 *  1. Grounded Dark-Basalt Foundation Plinth & Front Open Timber-Truss Smithing Shed Porch
 *     (`bufMinY === 0`, `groundOffsetY === 0`), featuring a master dwarven anvil block,
 *     glowing outdoor forge brazier, and a dry-carved granite & iron-banded Quench Trough
 *     paired with canonical 3D `waterLayout` v2 (`quench_trough_basin` + `quench_spigot_pour`).
 *  2. Two-Story Firebrick & Granite Forge Hall (`+Z` main arched portal, `-Z` coke-yard door):
 *     twin rear blast-furnace chimney towers with true hollow vertical smoke flues and blazing
 *     1F forge hearths (`emissive_glow` >= 4x4x4), continuous interior staircase linking 1F to 2F
 *     armory finishing loft.
 *  3. Watertight Dark-Slate & Copper-Trimmed Hipped Roof crowned by a raised vented ridge
 *     smoke monitor with warm furnace updraft glow (`emissive_glow`).
 *  4. Three real separable movable child submeshes (local pivot coordinates, zero double offset):
 *     - `forge_guild_sign` (`mode: 'oscillate'`, `axis: [0, 0, 1]`) hanging from front shed truss.
 *     - `forge_yard_gate_leaf` (`mode: 'actuator'`, `travel: 'rotate'`, `axis: [0, 1, 0]`)
 *       hinged cleanly at the East jamb of the South forge portal.
 *     - `west_bellows_lever` (`mode: 'oscillate'`, `axis: [1, 0, 0]`) mounted on the West forge bellows.
 *  5. Full top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `furnishingMeta`, `kineticParts`, `atomicSpec`, `waterLayout`, `build`) passing
 *     `readAtomicSpec()` and `readWaterLayout()` statically without invoking `build()`.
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

export const entryId = 'c6_guild_blacksmith_forge_yard';

const S = 1.28;
const sc = (v) => Math.round(v * S);

const VS = 0.0625; // 62.5mm dwarven masonry, firebrick, timber & forged-iron craft
const GRID_W = 190; // 11.875m canvas width
const GRID_H = 180; // 11.25m canvas height
const GRID_D = 180; // 11.25m canvas depth

// Symmetric occupied plinth envelope scaled x1.28
const ENV_X0 = sc(4);
const ENV_X1 = sc(143);
const ENV_Z0 = sc(4);
const ENV_Z1 = sc(135);
const OCC_CX = (ENV_X0 + ENV_X1 + 1) * 0.5;
const OCC_CZ = (ENV_Z0 + ENV_Z1 + 1) * 0.5;

// Story & roof elevations (voxel units at 0.0625m)
const GRADE = 0; // 0.00m solid basalt base (bufMinY === 0)
const FLOOR1 = sc(5); // 0.375m forge yard & 1F hall paving
const FLOOR2 = sc(41); // 3.25m 2F armory finishing loft
const EAVES = sc(77); // 6.1875m dark-slate hipped roof eave plate
const ROOF_TOP = sc(104); // 8.3125m main hipped roof top deck
const MONITOR_TOP = sc(114); // 9.125m vented ridge smoke monitor apex
const CHIMNEY_TOP = sc(132); // 10.5625m twin blast-furnace chimney crowns

// Main two-story masonry Forge Hall footprint
const HALL_X0 = sc(16);
const HALL_X1 = sc(131);
const HALL_Z0 = sc(20);
const HALL_Z1 = sc(95);
const MID_X = sc(74);

// Dry-carved granite & iron-banded Quench Trough in SW front yard (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: sc(22),
  x1: sc(42),
  z0: sc(108),
  z1: sc(120),
  bottomVox: sc(8),
  rimVox: sc(14),
});

// Movable child submesh anchors (grid coordinates)
const SIGN_NODE = 'forge_guild_sign';
const SIGN_GX = sc(122);
const SIGN_GY = sc(29);
const SIGN_GZ = sc(133);

const GATE_NODE = 'forge_yard_gate_leaf';
const GATE_GX = sc(94);
const GATE_GY = FLOOR1 + 1;
const GATE_GZ = HALL_Z1 + sc(3);

const BELLOWS_NODE = 'west_bellows_lever';
const BELLOWS_GX = sc(56);
const BELLOWS_GY = FLOOR1 + sc(10);
const BELLOWS_GZ = sc(32);

function toLocalX(gx, cx = OCC_CX) {
  return +((gx - cx) * VS).toFixed(4);
}
function toLocalY(gy, minY = GRADE) {
  return +((gy - minY) * VS).toFixed(4);
}
function toLocalZ(gz, cz = OCC_CZ) {
  return +((gz - cz) * VS).toFixed(4);
}

// Copperanvil Commonwealth palette (heritage basalt, warm granite, firebrick, oak, copper, slate)
const PAL = Object.freeze({
  basaltDark: 0x34363b,
  basaltMid: 0x45474d,
  basaltSoot: 0x26282e,
  graniteWall: 0x85807a,
  graniteShade: 0x6b6661,
  graniteWarm: 0x979087,
  quoinStone: 0x666970,
  firebrick: 0x8a4530,
  firebrickSoot: 0x5c2d20,
  floorStoneA: 0x6e6b66,
  floorStoneB: 0x54524e,
  darkOak: 0x5c3e26,
  timberFrame: 0x7d5636,
  oakCharred: 0x3b2718,
  forgedIron: 0x2a2e36,
  copperRed: 0xb05832,
  copperPatina: 0x4a7b70,
  copperAged: 0x618c7d,
  brassTrim: 0xd49e3a,
  slateRoof: 0x3b4452,
  slateDark: 0x2b323d,
  slateMoss: 0x46524b,
  pennantRust: 0x8f4626,
  pennantOchre: 0xc7a983,
  forgeEmber: 0xff6b1a,
  forgeFlame: 0xffb340,
  lanternAmber: 0xffcf6b,
  windowAmber: 0xe88a3d,
});

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (readAtomicSpec & readWaterLayout without build())
// =============================================================================

export const facadePlan = Object.freeze({
  a: HALL_X0,
  b: HALL_X1,
  c: HALL_Z0,
  d: HALL_Z1,
  mid: MID_X,
  grade: FLOOR1,
  plate: EAVES,
});



export const spec = Object.freeze({
  id: entryId,
  name: '铁匠锻院',
  nameEn: 'Blacksmith Forge Yard',
  polityId: 'commonwealth_copperanvil',
  premisesCategory: 'smithy_workshop',
  stories: 2,
  footprintMeters: Object.freeze([11.2, 10.56]),
  heightMeters: 10.56,
  plan: Object.freeze([HALL_X0, HALL_X1, HALL_Z0, HALL_Z1]),
  grade: FLOOR1,
  floor2Y: FLOOR2,
  plate: EAVES,
  ridgeY: MONITOR_TOP,
  chimneyTopY: CHIMNEY_TOP,
  minY: 0,
  doorW: 2.56,
  doorH: 2.56,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'authored_voxel_building',
  plan: facadePlan,
  floors: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2)]),
  door: Object.freeze({
    id: 'south_forge_hall_portal',
    x: toLocalX(MID_X),
    y: toLocalY(FLOOR1),
    z: toLocalZ(HALL_Z1),
    axis: 'z',
    widthMeters: 2.56,
    heightMeters: 2.56,
    depthM: 0.48,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_forge_hall_portal',
      facing: '+z',
      position: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1), toLocalZ(HALL_Z1)]),
      widthMeters: 2.56,
      heightMeters: 2.56,
    }),
    Object.freeze({
      id: 'north_coke_yard_door',
      facing: '-z',
      position: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1), toLocalZ(HALL_Z0)]),
      widthMeters: 1.28,
      heightMeters: 2.24,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_armory_loft_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(FLOOR1),
      toY: toLocalY(FLOOR2),
      stepCount: 23,
      widthMeters: 1.0,
      start: Object.freeze([toLocalX(sc(120)), toLocalY(FLOOR1), toLocalZ(sc(78))]),
      end: Object.freeze([toLocalX(sc(120)), toLocalY(FLOOR2), toLocalZ(sc(43))]),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'front_timber_smithing_yard',
      name: '敞棚铁匠锻打前院',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0),
        maxX: toLocalX(HALL_X1),
        minZ: toLocalZ(HALL_Z1 + 1),
        maxZ: toLocalZ(ENV_Z1 - sc(2)),
      }),
    }),
    Object.freeze({
      id: 'ground_twin_forge_hall',
      name: '双高炉锻造正厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 5),
        maxX: toLocalX(HALL_X1 - 5),
        minZ: toLocalZ(HALL_Z0 + 5),
        maxZ: toLocalZ(HALL_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'upper_armory_finishing_loft',
      name: '二层兵甲精修与剑坯架阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 5),
        maxX: toLocalX(HALL_X1 - 5),
        minZ: toLocalZ(HALL_Z0 + 5),
        maxZ: toLocalZ(HALL_Z1 - 5),
      }),
    }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_blast_forge_hearth',
        position: Object.freeze([toLocalX(sc(43)), toLocalY(FLOOR1 + sc(4)), toLocalZ(HALL_Z0)]),
        flueTopY: toLocalY(CHIMNEY_TOP),
      }),
      Object.freeze({
        id: 'east_blast_forge_hearth',
        position: Object.freeze([toLocalX(sc(104)), toLocalY(FLOOR1 + sc(4)), toLocalZ(HALL_Z0)]),
        flueTopY: toLocalY(CHIMNEY_TOP),
      }),
    ]),
  }),
  furnitureZones: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.16,
    speed: 0.9,
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + sc(11)), toLocalZ(SIGN_GZ)]),
  }),
  Object.freeze({
    node: GATE_NODE,
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.4,
    speed: 1.1,
    pivot: Object.freeze([toLocalX(GATE_GX), toLocalY(GATE_GY), toLocalZ(GATE_GZ)]),
  }),
  Object.freeze({
    node: BELLOWS_NODE,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.22,
    speed: 1.4,
    pivot: Object.freeze([toLocalX(BELLOWS_GX), toLocalY(BELLOWS_GY), toLocalZ(BELLOWS_GZ)]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'smithy_workshop',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_forge_portal',
      label: '铁匠锻院南向拱门',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(12)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - sc(12)) }) }),
    }),
    Object.freeze({
      id: 'sock_dwarven_anvil_station',
      label: '矮人大匠精钢锻打铁砧',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(100)), y: toLocalY(FLOOR1), z: toLocalZ(sc(114)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(108)), y: toLocalY(FLOOR1 + sc(9)), z: toLocalZ(sc(114)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(98)), y: toLocalY(FLOOR1), z: toLocalZ(sc(116)) }) }),
    }),
    Object.freeze({
      id: 'sock_west_blast_furnace',
      label: '西侧双风箱锻造高炉',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(43)), y: toLocalY(FLOOR1), z: toLocalZ(sc(38)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(43)), y: toLocalY(FLOOR1 + sc(8)), z: toLocalZ(sc(28)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(43)), y: toLocalY(FLOOR1), z: toLocalZ(sc(42)) }) }),
    }),
    Object.freeze({
      id: 'sock_quench_trough_water',
      label: '花岗岩铁箍淬火水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(48)), y: toLocalY(FLOOR1), z: toLocalZ(sc(114)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(42)), y: toLocalY(TROUGH.rimVox), z: toLocalZ(sc(114)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(50)), y: toLocalY(FLOOR1), z: toLocalZ(sc(114)) }) }),
    }),
    Object.freeze({
      id: 'sock_forge_commission_board',
      label: '铜砧锻造行会委单牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(52)), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(52)), y: toLocalY(FLOOR1 + sc(14)), z: toLocalZ(HALL_Z1 + sc(2)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(52)), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(12)) }) }),
    }),
    Object.freeze({
      id: 'sock_forge_gate_control',
      label: '锻院锻铁大门闸柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + sc(4)), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + sc(8)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + sc(12)), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + sc(6)), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + sc(10)) }) }),
    }),
    Object.freeze({
      id: 'sock_bellows_lever_control',
      label: '高炉拉风箱摇杆',
      part: BELLOWS_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(62)), y: toLocalY(FLOOR1), z: toLocalZ(sc(36)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(BELLOWS_GX), y: toLocalY(BELLOWS_GY), z: toLocalZ(BELLOWS_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(64)), y: toLocalY(FLOOR1), z: toLocalZ(sc(38)) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_forge_portal',
      kind: 'door',
      socket: 'sock_south_forge_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + sc(16)), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'station_dwarven_anvil',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_dwarven_anvil_station',
      at: Object.freeze([toLocalX(sc(108)), toLocalY(FLOOR1 + sc(10)), toLocalZ(sc(114))]),
    }),
    Object.freeze({
      id: 'station_west_blast_furnace',
      kind: 'station',
      domain: 'smelting',
      socket: 'sock_west_blast_furnace',
      at: Object.freeze([toLocalX(sc(43)), toLocalY(FLOOR1 + sc(8)), toLocalZ(sc(26))]),
    }),
    Object.freeze({
      id: 'water_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough_water',
      at: Object.freeze([toLocalX(sc(32)), toLocalY(TROUGH.rimVox - 1), toLocalZ(sc(114))]),
    }),
    Object.freeze({
      id: 'text_forge_commission_board',
      kind: 'text',
      socket: 'sock_forge_commission_board',
      at: Object.freeze([toLocalX(sc(52)), toLocalY(FLOOR1 + sc(14)), toLocalZ(HALL_Z1 + sc(2))]),
    }),
    Object.freeze({
      id: 'control_forge_gate_leaf',
      kind: 'control',
      socket: 'sock_forge_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + sc(12)), toLocalZ(GATE_GZ)]),
    }),
    Object.freeze({
      id: 'control_west_bellows_lever',
      kind: 'control',
      socket: 'sock_bellows_lever_control',
      node: BELLOWS_NODE,
      at: Object.freeze([toLocalX(BELLOWS_GX), toLocalY(BELLOWS_GY), toLocalZ(BELLOWS_GZ)]),
    }),
  ]),
});

// =============================================================================
// GEOMETRY HELPERS
// =============================================================================

function measureOccupiedBounds(g) {
  const { dimX, dimY, dimZ, cells } = g;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function carveWorkshopWindowZ(g, cx, y0, y1, zWall, normalZ, quoinMat, copperMat, ironMat, paneRecords) {
  const hw = sc(5);
  g.clearBox(cx - hw, y0, zWall - 3, cx + hw, y1, zWall + 3);
  g.box(cx - hw - 1, y0 - 1, zWall - 3, cx + hw + 1, y0 - 1, zWall + 3, quoinMat, 'ashlar');
  g.box(cx - hw - 1, y1 + 1, zWall - 3, cx + hw + 1, y1 + 2, zWall + 3, copperMat, 'metal');
  g.box(cx - hw - 1, y0, zWall - 2, cx - hw - 1, y1, zWall + 2, quoinMat, 'ashlar');
  g.box(cx + hw + 1, y0, zWall - 2, cx + hw + 1, y1, zWall + 2, quoinMat, 'ashlar');
  g.box(cx, y0, zWall, cx, y1, zWall, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(cx - hw, midY, zWall, cx + hw, midY, zWall, ironMat, 'metal');
  paneRecords.push({
    x: cx + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: zWall + 0.5,
    w: +((hw * 2 + 1) * VS).toFixed(4),
    h: +((y1 - y0 + 1) * VS).toFixed(4),
    rotY: normalZ > 0 ? 0 : +Math.PI.toFixed(5),
    tint: PAL.windowAmber,
  });
}

function carveWorkshopWindowX(g, xWall, y0, y1, cz, normalX, quoinMat, copperMat, ironMat, paneRecords) {
  const hw = sc(5);
  g.clearBox(xWall - 3, y0, cz - hw, xWall + 3, y1, cz + hw);
  g.box(xWall - 3, y0 - 1, cz - hw - 1, xWall + 3, y0 - 1, cz + hw + 1, quoinMat, 'ashlar');
  g.box(xWall - 3, y1 + 1, cz - hw - 1, xWall + 3, y1 + 2, cz + hw + 1, copperMat, 'metal');
  g.box(xWall - 2, y0, cz - hw - 1, xWall + 2, y1, cz - hw - 1, quoinMat, 'ashlar');
  g.box(xWall - 2, y0, cz + hw + 1, xWall + 2, y1, cz + hw + 1, quoinMat, 'ashlar');
  g.box(xWall, y0, cz, xWall, y1, cz, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(xWall, midY, cz - hw, xWall, midY, cz + hw, ironMat, 'metal');
  paneRecords.push({
    x: xWall + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: cz + 0.5,
    w: +((hw * 2 + 1) * VS).toFixed(4),
    h: +((y1 - y0 + 1) * VS).toFixed(4),
    rotY: +(normalX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5).toFixed(5),
    tint: PAL.windowAmber,
  });
}

// =============================================================================
// MAIN STATIC BUILDING VOXEL BUILDER
// =============================================================================

function buildForgeYardGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const basaltDark = paint('ashlar', PAL.basaltDark);
  const basaltMid = paint('ashlar', PAL.basaltMid);
  const basaltSoot = paint('ashlar', PAL.basaltSoot);
  const graniteWall = paint('ashlar', PAL.graniteWall);
  const graniteShade = paint('ashlar', PAL.graniteShade);
  const graniteWarm = paint('ashlar', PAL.graniteWarm);
  const quoinStone = paint('ashlar', PAL.quoinStone);
  const firebrick = paint('ashlar', PAL.firebrick);
  const firebrickSoot = paint('ashlar', PAL.firebrickSoot);
  const floorA = paint('ashlar', PAL.floorStoneA);
  const floorB = paint('ashlar', PAL.floorStoneB);
  const darkOak = paint('timber', PAL.darkOak);
  const timberFrame = paint('timber', PAL.timberFrame);
  const oakCharred = paint('timber', PAL.oakCharred);
  const forgedIron = paint('metal', PAL.forgedIron);
  const copperRed = paint('metal', PAL.copperRed);
  const copperPatina = paint('metal', PAL.copperPatina);
  const copperAged = paint('metal', PAL.copperAged);
  const brassTrim = paint('metal', PAL.brassTrim);
  const slateRoof = paint('tile', PAL.slateRoof);
  const slateDark = paint('tile', PAL.slateDark);
  const slateMoss = paint('tile', PAL.slateMoss);

  const graniteWeathered = (x, y, z) => (
    (((x * 5 + y * 3 + z * 7) & 15) === 0) ? graniteWarm(x, y, z) : graniteWall(x, y, z)
  );
  const firebrickWeathered = (x, y, z) => (
    y > FLOOR2 - 4 && (((x * 3 + z * 5) & 7) === 0) ? firebrickSoot(x, y, z) : firebrick(x, y, z)
  );
  const chimneyStone = (x, y, z) => (
    y > CHIMNEY_TOP - 18 && (((x + y + z) & 3) === 0) ? basaltSoot(x, y, z) : basaltMid(x, y, z)
  );

  // =========================================================================
  // 1. GROUNDED BASALT PLINTH & FORGE YARD PAVING (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, basaltDark, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1, ENV_Z0 + 2, ENV_X1 - 2, FLOOR1, ENV_Z1 - 2, floorA, 'ashlar');
  // Checker-stone forge yard cobbles & central walkway approach
  g.box(sc(56), FLOOR1, HALL_Z1, sc(91), FLOOR1, ENV_Z1, floorB, 'ashlar');
  // Low stone yard boundary dwarf-walls flanking West & East yard edges
  g.box(ENV_X0 + 2, FLOOR1 + 1, HALL_Z1 + 1, ENV_X0 + sc(5), FLOOR1 + sc(7), ENV_Z1 - 2, basaltMid, 'ashlar');
  g.box(ENV_X1 - sc(5), FLOOR1 + 1, HALL_Z1 + 1, ENV_X1 - 2, FLOOR1 + sc(7), ENV_Z1 - 2, basaltMid, 'ashlar');
  g.box(ENV_X0 + 1, FLOOR1 + sc(8), HALL_Z1 + 1, ENV_X0 + sc(6), FLOOR1 + sc(8), ENV_Z1 - 2, quoinStone, 'ashlar');
  g.box(ENV_X1 - sc(6), FLOOR1 + sc(8), HALL_Z1 + 1, ENV_X1 - 1, FLOOR1 + sc(8), ENV_Z1 - 2, quoinStone, 'ashlar');

  // =========================================================================
  // 2. OPEN TIMBER-TRUSS SMITHING SHED PORCH, QUENCH TROUGH & ANVIL STATION
  // =========================================================================
  const porchZ0 = sc(127);
  const porchZ1 = sc(131);
  const porchTop = sc(44);
  for (const px of [sc(18), sc(52), sc(92), sc(126)]) {
    g.box(px - 3, FLOOR1 + 1, porchZ0, px + 3, FLOOR1 + sc(7), porchZ1, quoinStone, 'ashlar');
    g.box(px - 2, FLOOR1 + sc(8), porchZ0 + 1, px + 2, porchTop, porchZ1 - 1, darkOak, 'timber');
    g.box(px - 3, FLOOR1 + sc(8), porchZ0, px + 3, FLOOR1 + sc(9), porchZ1, forgedIron, 'metal');
    g.box(px - 3, sc(41), porchZ0, px + 3, sc(42), porchZ1, copperRed, 'metal');
    // Diagonal timber knee braces into front header beam
    for (let b = 0; b < sc(5); b += 1) {
      g.box(px - 1, sc(36) + b, porchZ0 - b, px + 1, sc(37) + b, porchZ0 + 1 - b, timberFrame, 'timber');
    }
  }
  // Front timber eaves header & projecting rafters
  g.box(sc(14), sc(42), porchZ0, sc(133), sc(45), porchZ1, darkOak, 'timber');
  for (const rx of [sc(18), sc(36), sc(52), sc(74), sc(92), sc(110), sc(126)]) {
    g.box(rx - 1, sc(43), HALL_Z1, rx + 1, sc(45), sc(132), timberFrame, 'timber');
  }
  // Watertight sloped dark-slate & copper lean-to porch roof
  const porchSteps = sc(12);
  for (let sy = 0; sy < porchSteps; sy += 1) {
    const gy = sc(45) + sy;
    const t0 = sy / porchSteps;
    const t1 = (sy + 1) / porchSteps;
    const zStart = Math.max(HALL_Z1, Math.round(sc(134) - t1 * (sc(134) - HALL_Z1)) - 2);
    const zEnd = Math.min(sc(134), Math.round(sc(134) - t0 * (sc(134) - HALL_Z1)));
    const rMat = sy % 5 === 0 ? copperAged : (sy % 4 === 0 ? copperPatina : (sy % 3 === 0 ? slateMoss : (sy % 2 === 0 ? slateDark : slateRoof)));
    const rKind = (sy % 5 === 0 || sy % 4 === 0) ? 'metal' : 'tile';
    g.box(sc(14), gy, zStart, sc(133), gy + 1, zEnd, rMat, rKind);
  }
  // Bracketed iron crossbar for hanging forge guild sign
  g.box(SIGN_GX - 1, sc(41), sc(130), SIGN_GX + 1, sc(42), SIGN_GZ + 1, forgedIron, 'metal');

  // SW Dry-Carved Granite & Iron-Banded Quench Trough (zero baked water voxels)
  g.box(TROUGH.x0 - 3, FLOOR1 + 1, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox, TROUGH.z1 + 3, quoinStone, 'ashlar');
  g.box(TROUGH.x0 - 4, FLOOR1 + sc(4), TROUGH.z0 - 4, TROUGH.x1 + 4, FLOOR1 + sc(5), TROUGH.z1 + 4, forgedIron, 'metal');
  g.box(TROUGH.x0 - 4, TROUGH.rimVox - 2, TROUGH.z0 - 4, TROUGH.x1 + 4, TROUGH.rimVox - 1, TROUGH.z1 + 4, forgedIron, 'metal');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox, TROUGH.z0, TROUGH.x1, TROUGH.rimVox + 2, TROUGH.z1);
  // Copper standpipe & spigot feeding quench_spigot_pour
  g.box(TROUGH.x0 - 3, FLOOR1 + 1, TROUGH.z0 + sc(5), TROUGH.x0, TROUGH.rimVox + sc(9), TROUGH.z0 + sc(7), copperRed, 'metal');
  g.box(TROUGH.x0, TROUGH.rimVox + sc(8), TROUGH.z0 + sc(5), TROUGH.x0 + sc(3), TROUGH.rimVox + sc(9), TROUGH.z0 + sc(7), brassTrim, 'metal');

  // SE Master Dwarven Anvil on banded oak stump + outdoor glowing forge brazier
  g.box(sc(104), FLOOR1 + 1, sc(111), sc(112), FLOOR1 + sc(6), sc(117), oakCharred, 'timber');
  g.box(sc(103), FLOOR1 + sc(3), sc(110), sc(113), FLOOR1 + sc(4), sc(118), forgedIron, 'metal');
  g.box(sc(105), FLOOR1 + sc(7), sc(112), sc(111), FLOOR1 + sc(9), sc(116), forgedIron, 'metal');
  g.box(sc(102), FLOOR1 + sc(10), sc(112), sc(114), FLOOR1 + sc(12), sc(116), forgedIron, 'metal');
  g.box(sc(101), FLOOR1 + sc(11), sc(113), sc(102), FLOOR1 + sc(12), sc(115), brassTrim, 'metal');
  // Outdoor stone-and-copper coal brazier beside the anvil (`emissive_glow`)
  g.box(sc(116), FLOOR1 + 1, sc(106), sc(122), FLOOR1 + sc(7), sc(112), basaltMid, 'ashlar');
  g.box(sc(115), FLOOR1 + sc(7), sc(105), sc(123), FLOOR1 + sc(9), sc(113), copperRed, 'metal');
  g.clearBox(sc(117), FLOOR1 + sc(8), sc(107), sc(121), FLOOR1 + sc(9), sc(111));
  g.box(sc(117), FLOOR1 + sc(8), sc(107), sc(121), FLOOR1 + sc(10), sc(111), PAL.forgeEmber, 'emissive_glow');

  // =========================================================================
  // 3. TWO-STORY FIREBRICK & GRANITE FORGE HALL SHELL
  // =========================================================================
  const wallT = 5;
  // 1F Heavy Basalt & Granite Walls
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + wallT - 1, graniteShade, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - wallT + 1, HALL_X1, FLOOR2 - 1, HALL_Z1, graniteShade, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + wallT - 1, FLOOR2 - 1, HALL_Z1, graniteShade, 'ashlar');
  g.box(HALL_X1 - wallT + 1, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, graniteShade, 'ashlar');

  // 2F Timber-Framed Warm Granite & Firebrick Upper Loft Walls
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + wallT - 1, graniteWeathered, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - wallT + 1, HALL_X1, EAVES, HALL_Z1, graniteWeathered, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + wallT - 1, EAVES, HALL_Z1, graniteWeathered, 'ashlar');
  g.box(HALL_X1 - wallT + 1, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, graniteWeathered, 'ashlar');

  // 2F Heavy Oak Loft Deck Slab
  g.box(HALL_X0 + wallT, FLOOR2 - 1, HALL_Z0 + wallT, HALL_X1 - wallT, FLOOR2, HALL_Z1 - wallT, darkOak, 'timber');

  // Corner rusticated stone quoins & horizontal timber/copper belt courses
  for (const [qx, qz] of [
    [HALL_X0 - 1, HALL_Z0 - 1],
    [HALL_X1 - 4, HALL_Z0 - 1],
    [HALL_X0 - 1, HALL_Z1 - 4],
    [HALL_X1 - 4, HALL_Z1 - 4],
  ]) {
    g.box(qx, FLOOR1 + 1, qz, qx + 5, EAVES, qz + 5, quoinStone, 'ashlar');
    g.box(qx - 1, FLOOR2 - 1, qz - 1, qx + 6, FLOOR2 + 1, qz + 6, copperRed, 'metal');
  }
  for (const [by, matFn, matKind] of [
    [FLOOR2 - 1, darkOak, 'timber'],
    [FLOOR2 + 1, copperRed, 'metal'],
    [EAVES - 2, darkOak, 'timber'],
    [EAVES, forgedIron, 'metal'],
  ]) {
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by, HALL_Z0 + 1, matFn, matKind);
    g.box(HALL_X0 - 1, by, HALL_Z1 - 1, HALL_X1 + 1, by, HALL_Z1 + 1, matFn, matKind);
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X0 + 1, by, HALL_Z1 + 1, matFn, matKind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by, HALL_Z1 + 1, matFn, matKind);
  }
  // Vertical 2F timber framing posts on all 4 facades
  for (const fx of [sc(34), sc(54), sc(94), sc(114)]) {
    g.box(fx, FLOOR2 + 2, HALL_Z1, fx + 2, EAVES - 2, HALL_Z1 + 1, timberFrame, 'timber');
    g.box(fx, FLOOR2 + 2, HALL_Z0 - 1, fx + 2, EAVES - 2, HALL_Z0, timberFrame, 'timber');
  }
  for (const fz of [sc(38), sc(58), sc(78)]) {
    g.box(HALL_X0 - 1, FLOOR2 + 2, fz, HALL_X0, EAVES - 2, fz + 2, timberFrame, 'timber');
    g.box(HALL_X1, FLOOR2 + 2, fz, HALL_X1 + 1, EAVES - 2, fz + 2, timberFrame, 'timber');
  }

  // =========================================================================
  // 4. 6.25cm ARCHITECTURAL RELIEF + FRONT ARCHED PORTAL (+Z) & REAR DOOR (-Z)
  // =========================================================================
  const front = wallFrame(g, 'front', HALL_Z1);
  const rear = wallFrame(g, 'rear', HALL_Z0);
  const left = wallFrame(g, 'left', HALL_X0);
  const right = wallFrame(g, 'right', HALL_X1);

  // Molded plinths & cornice stringcourses across all 4 facades
  for (const [st, u0, u1] of [
    [front, HALL_X0, HALL_X1],
    [rear, HALL_X0, HALL_X1],
    [left, HALL_Z0, HALL_Z1],
    [right, HALL_Z0, HALL_Z1],
  ]) {
    st(u0, FLOOR1 + 1, 1, u1, FLOOR1 + 4, 1, basaltMid, 'ashlar');
    st(u0, FLOOR1 + 5, 1, u1, FLOOR1 + 5, 1, quoinStone, 'ashlar');
    st(u0, EAVES - 4, 1, u1, EAVES - 3, 1, copperPatina, 'metal');
  }

  // Stepped masonry piers flanking South portal & side bays
  steppedPier(front, { center: sc(55), base: FLOOR1 + 1, spring: FLOOR1 + sc(34), half: 3, stone: graniteWall, trim: quoinStone });
  steppedPier(front, { center: sc(92), base: FLOOR1 + 1, spring: FLOOR1 + sc(34), half: 3, stone: graniteWall, trim: quoinStone });
  steppedPier(left, { center: sc(60), base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: basaltMid, trim: quoinStone });
  steppedPier(right, { center: sc(60), base: FLOOR1 + 1, spring: FLOOR2 - 2, half: 2, stone: basaltMid, trim: quoinStone });

  // South Main Forge Portal arch ring & clear opening (2.56m wide x 2.56m tall, ZERO glass)
  archRing(front, {
    center: MID_X,
    spring: FLOOR1 + sc(22),
    radius: sc(16),
    thickness: 3,
    depth: 3,
    stone: quoinStone,
    joint: basaltDark,
    key: copperRed,
  });
  g.clearBox(sc(58), FLOOR1 + 1, HALL_Z1 - 5, sc(89), FLOOR1 + sc(32), HALL_Z1 + 3);
  // Portal flank sconces (`emissive_glow`)
  for (const px of [sc(55), sc(91)]) {
    g.box(px, FLOOR1 + sc(22), HALL_Z1 + 3, px + 1, FLOOR1 + sc(23), HALL_Z1 + 4, PAL.lanternAmber, 'emissive_glow');
  }

  // North Rear Coke-Yard Service Door arch ring & clear opening (1.28m x 2.24m)
  archRing(rear, {
    center: MID_X,
    spring: FLOOR1 + sc(19),
    radius: sc(8),
    thickness: 2,
    depth: 2,
    stone: quoinStone,
    joint: basaltDark,
    key: copperRed,
  });
  g.clearBox(sc(66), FLOOR1 + 1, HALL_Z0 - 3, sc(81), FLOOR1 + sc(28), HALL_Z0 + 5);
  g.box(sc(64), FLOOR1 + 1, HALL_Z0 - 1, sc(65), FLOOR1 + sc(29), HALL_Z0 + 1, quoinStone, 'ashlar');
  g.box(sc(82), FLOOR1 + 1, HALL_Z0 - 1, sc(83), FLOOR1 + sc(29), HALL_Z0 + 1, quoinStone, 'ashlar');

  // =========================================================================
  // 5. TWIN REAR BLAST-FURNACE CHIMNEY TOWERS (TRUE HOLLOW FLUES + FIREBOXES)
  // =========================================================================
  for (const [cx0, cx1] of [[sc(34), sc(51)], [sc(96), sc(113)]]) {
    const cz0 = sc(8);
    const cz1 = sc(25);
    const fcx0 = cx0 + sc(6);
    const fcx1 = cx0 + sc(11);
    const fcz0 = cz0 + sc(6);
    const fcz1 = cz0 + sc(11);
    // Lower firebrick furnace breast & upper stone chimney stack
    g.box(cx0, FLOOR1 + 1, cz0, cx1, FLOOR2 + sc(4), cz1, firebrickWeathered, 'ashlar');
    g.box(cx0 + 1, FLOOR2 + sc(5), cz0 + 1, cx1 - 1, CHIMNEY_TOP, cz1 - 1, chimneyStone, 'ashlar');
    // Iron & copper chimney strapping bands
    for (let by = EAVES + sc(4); by <= CHIMNEY_TOP - sc(6); by += sc(12)) {
      g.box(cx0, by, cz0, cx1, by + 1, cz1, forgedIron, 'metal');
      g.box(cx0, by + 2, cz0, cx1, by + 2, cz1, copperRed, 'metal');
    }
    // Flared cast-iron chimney crown
    g.box(cx0 - 1, CHIMNEY_TOP - 3, cz0 - 1, cx1 + 1, CHIMNEY_TOP, cz1 + 1, forgedIron, 'metal');
    // Unobstructed hollow vertical smoke flue
    g.clearBox(fcx0, FLOOR1 + 2, fcz0, fcx1, CHIMNEY_TOP + 2, fcz1);
    // 1F glowing blast-furnace hearth opening facing South (+Z) into forge hall
    g.clearBox(fcx0 - 1, FLOOR1 + 1, cz1 - sc(6), fcx1 + 1, FLOOR1 + sc(16), cz1 + 2);
    g.box(fcx0, FLOOR1 + 1, fcz0, fcx1, FLOOR1 + sc(5), fcz1, PAL.forgeEmber, 'emissive_glow');
    g.box(fcx0 + 1, FLOOR1 + sc(6), fcz0 + 1, fcx1 - 1, FLOOR1 + sc(8), fcz1 - 1, PAL.forgeFlame, 'emissive_glow');
  }
  // West forge wooden bellows frame next to West furnace
  g.box(sc(52), FLOOR1 + 1, sc(28), sc(60), FLOOR1 + sc(8), sc(36), darkOak, 'timber');
  g.box(sc(52), FLOOR1 + sc(6), sc(28), sc(60), FLOOR1 + sc(7), sc(36), copperRed, 'metal');

  // =========================================================================
  // 6. CONTINUOUS L-SHAPED INTERIOR OAK-AND-STONE STAIRCASE (1F -> 2F)
  // =========================================================================
  const stX0 = sc(113);
  const stX1 = HALL_X1 - wallT;
  const stZ0 = sc(29);
  const stZ1Mid = sc(42);
  const f1Steps = 11; // 11 * 2 = 22v rise -> y = 28
  const midY = FLOOR1 + f1Steps * 2;
  const f2Steps = Math.floor((FLOOR2 - midY) / 2); // 12 * 2 = 24v -> y = 52 = FLOOR2
  const stZStart = stZ1Mid + f1Steps * 4;
  const stXEnd = stX0 - f2Steps * 4;

  g.clearBox(stX0, FLOOR2 - 1, stZ0, stX1, EAVES - 1, stZStart + 1);
  g.clearBox(stXEnd, FLOOR2 - 1, stZ0, stX0, EAVES - 1, stZ1Mid);

  // Flight 1 steps
  for (let i = 0; i < f1Steps; i += 1) {
    const sz1 = stZStart - i * 4;
    const sz0 = sz1 - 3;
    const sy = FLOOR1 + 2 * (i + 1);
    g.box(stX0, FLOOR1 + 1, sz0, stX1, sy - 1, sz1, basaltMid, 'ashlar');
    g.box(stX0, sy, sz0, stX1, sy, sz1, timberFrame, 'timber');
  }
  // Mid-landing
  g.box(stX0, FLOOR1 + 1, stZ0, stX1, midY - 1, stZ1Mid, basaltMid, 'ashlar');
  g.box(stX0, midY, stZ0, stX1, midY, stZ1Mid, timberFrame, 'timber');
  // Flight 2 steps (flush with FLOOR2)
  for (let j = 0; j < f2Steps; j += 1) {
    const sx1 = stX0 - 1 - j * 4;
    const sx0 = sx1 - 3;
    const sy = midY + 2 * (j + 1);
    g.box(sx0, FLOOR1 + 1, stZ0, sx1, sy - 1, stZ1Mid, basaltMid, 'ashlar');
    g.box(sx0, sy, stZ0, sx1, sy, stZ1Mid, timberFrame, 'timber');
  }
  // 2F stairwell forged-iron safety railing seated cleanly on uncut 2F slab
  g.box(stX0 - 1, FLOOR2 + 1, stZ1Mid + 1, stX0 - 1, FLOOR2 + sc(10), stZStart + 1, forgedIron, 'metal');
  g.box(stX0 - 1, FLOOR2 + sc(11), stZ1Mid + 1, stX0 - 1, FLOOR2 + sc(11), stZStart + 1, brassTrim, 'metal');
  g.box(stXEnd, FLOOR2 + 1, stZ1Mid + 1, stX0 - 1, FLOOR2 + sc(10), stZ1Mid + 1, forgedIron, 'metal');
  g.box(stXEnd, FLOOR2 + sc(11), stZ1Mid + 1, stX0 - 1, FLOOR2 + sc(11), stZ1Mid + 1, brassTrim, 'metal');

  // =========================================================================
  // 7. FOUR-FACADE MULLIONED WORKSHOP WINDOWS (12 PANES, CLEANLY CUT THROUGH)
  // =========================================================================
  carveWorkshopWindowZ(g, sc(36), FLOOR1 + sc(12), FLOOR1 + sc(26), HALL_Z1 - 2, 1, quoinStone, copperRed, forgedIron, paneRecords);
  carveWorkshopWindowZ(g, sc(112), FLOOR1 + sc(12), FLOOR1 + sc(26), HALL_Z1 - 2, 1, quoinStone, copperRed, forgedIron, paneRecords);
  for (const wx of [sc(44), sc(74), sc(104)]) {
    carveWorkshopWindowZ(g, wx, FLOOR2 + sc(10), FLOOR2 + sc(24), HALL_Z1 - 2, 1, quoinStone, copperRed, forgedIron, paneRecords);
  }
  carveWorkshopWindowZ(g, MID_X, FLOOR2 + sc(10), FLOOR2 + sc(24), HALL_Z0 + 2, -1, quoinStone, copperRed, forgedIron, paneRecords);
  for (const wz of [sc(48), sc(72)]) {
    carveWorkshopWindowX(g, HALL_X0 + 2, FLOOR1 + sc(12), FLOOR1 + sc(26), wz, -1, quoinStone, copperRed, forgedIron, paneRecords);
    carveWorkshopWindowX(g, HALL_X0 + 2, FLOOR2 + sc(10), FLOOR2 + sc(24), wz, -1, quoinStone, copperRed, forgedIron, paneRecords);
    carveWorkshopWindowX(g, HALL_X1 - 2, FLOOR2 + sc(10), FLOOR2 + sc(24), wz, 1, quoinStone, copperRed, forgedIron, paneRecords);
  }

  // =========================================================================
  // 8. WATERTIGHT DARK-SLATE HIPPED ROOF & VENTED RIDGE SMOKE MONITOR
  // =========================================================================
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.35);
    const insetZ = Math.floor(ry * 1.15);
    const rx0 = HALL_X0 - 4 + insetX;
    const rx1 = HALL_X1 + 4 - insetX;
    const rz0 = HALL_Z0 - 4 + insetZ;
    const rz1 = HALL_Z1 + 4 - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 6 === 0 ? copperAged : (ry % 5 === 0 ? copperPatina : (ry % 3 === 0 ? slateMoss : (ry % 2 === 0 ? slateDark : slateRoof)));
    const rKind = (ry % 6 === 0 || ry % 5 === 0) ? 'metal' : 'tile';
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, rKind);
  }
  // Re-establish twin chimney stacks & hollow flues cleanly through roof eave layers
  for (const [cx0, cx1] of [[sc(34), sc(51)], [sc(96), sc(113)]]) {
    g.box(cx0 + 1, EAVES, sc(9), cx1 - 1, ROOF_TOP, sc(24), chimneyStone, 'ashlar');
    g.clearBox(cx0 + sc(6), EAVES, sc(14), cx0 + sc(11), CHIMNEY_TOP + 2, sc(19));
  }

  // Raised Vented Ridge Smoke Monitor with warm furnace glow
  const monX0 = MID_X - sc(20);
  const monX1 = MID_X + sc(20);
  const monZ0 = sc(51);
  const monZ1 = sc(64);
  g.box(monX0, ROOF_TOP, monZ0, monX1, ROOF_TOP + sc(5), monZ1, darkOak, 'timber');
  g.box(monX0 + 2, ROOF_TOP + 2, monZ0 + 1, monX1 - 2, ROOF_TOP + sc(4), monZ1 - 1, PAL.forgeEmber, 'emissive_glow');
  for (let vx = monX0 + 2; vx <= monX1 - 2; vx += sc(4)) {
    g.box(vx, ROOF_TOP + 1, monZ0, vx + 1, ROOF_TOP + sc(5), monZ0, forgedIron, 'metal');
    g.box(vx, ROOF_TOP + 1, monZ1, vx + 1, ROOF_TOP + sc(5), monZ1, forgedIron, 'metal');
  }
  for (let my = 0; my <= MONITOR_TOP - (ROOF_TOP + sc(6)); my += 1) {
    const gy = ROOF_TOP + sc(6) + my;
    const mz0 = monZ0 - 2 + my;
    const mz1 = monZ1 + 2 - my;
    if (mz0 > mz1) break;
    g.box(monX0 - 2, gy, mz0, monX1 + 2, gy, mz1, my % 2 === 0 ? copperRed : slateDark, my % 2 === 0 ? 'metal' : 'tile');
  }
  g.box(monX0 - 2, MONITOR_TOP, sc(57), monX1 + 2, MONITOR_TOP + 1, sc(58), brassTrim, 'metal');

  // Wrought-iron pennant crossbars on front (+Z) and side (-X/+X) facades (for 4 clothParts)
  for (const bx of [sc(58), sc(90)]) {
    g.box(bx - sc(3), FLOOR2 + sc(28), HALL_Z1 + 1, bx + sc(3), FLOOR2 + sc(28), HALL_Z1 + sc(4), forgedIron, 'metal');
  }
  g.box(HALL_X0 - sc(4), FLOOR2 + sc(28), sc(57), HALL_X0 - 1, FLOOR2 + sc(28), sc(63), forgedIron, 'metal');
  g.box(HALL_X1 + 1, FLOOR2 + sc(28), sc(57), HALL_X1 + sc(4), FLOOR2 + sc(28), sc(63), forgedIron, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildGuildSignSubGrid() {
  const sw = sc(10);
  const sh = sc(12);
  const sd = sc(2);
  const sg = new VoxelCraftGrid(sw, sh, sd, { voxelSizeMeters: VS });
  const forgedIron = paint('metal', PAL.forgedIron);
  const copperRed = paint('metal', PAL.copperRed);
  const brassTrim = paint('metal', PAL.brassTrim);

  sg.box(sc(2), sc(9), 0, sc(2), sh - 1, sd - 1, forgedIron, 'metal');
  sg.box(sc(7), sc(9), 0, sc(7), sh - 1, sd - 1, forgedIron, 'metal');
  sg.box(0, 0, 0, sw - 1, sc(8), sd - 1, forgedIron, 'metal');
  sg.box(1, 1, 0, sw - 2, sc(7), sd - 1, copperRed, 'metal');
  sg.box(sc(3), sc(2), 0, sc(6), sc(3), sd - 1, brassTrim, 'metal');
  sg.box(sc(4), sc(4), 0, sc(5), sc(4), sd - 1, brassTrim, 'metal');
  sg.box(sc(2), sc(5), 0, sc(7), sc(6), sd - 1, brassTrim, 'metal');
  return sg;
}

function buildGateLeafSubGrid() {
  const gw = sc(10);
  const gh = sc(28);
  const gd = sc(3);
  const gg = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: VS });
  const darkOak = paint('timber', PAL.darkOak);
  const forgedIron = paint('metal', PAL.forgedIron);
  const copperRed = paint('metal', PAL.copperRed);

  gg.box(0, 0, 0, gw - 1, gh - 1, gd - 1, darkOak, 'timber');
  gg.box(0, 0, 0, 1, gh - 1, gd - 1, forgedIron, 'metal');
  gg.box(gw - 2, 0, 0, gw - 1, gh - 1, gd - 1, forgedIron, 'metal');
  gg.box(0, sc(4), 0, gw - 1, sc(5), gd - 1, forgedIron, 'metal');
  gg.box(0, sc(14), 0, gw - 1, sc(15), gd - 1, forgedIron, 'metal');
  gg.box(0, sc(24), 0, gw - 1, gh - 1, gd - 1, copperRed, 'metal');
  gg.clearBox(sc(3), sc(17), 0, sc(6), sc(22), gd - 1);
  return gg;
}

function buildBellowsLeverSubGrid() {
  const bw = sc(4);
  const bh = sc(12);
  const bd = sc(10);
  const bg = new VoxelCraftGrid(bw, bh, bd, { voxelSizeMeters: VS });
  const darkOak = paint('timber', PAL.darkOak);
  const forgedIron = paint('metal', PAL.forgedIron);
  const brassTrim = paint('metal', PAL.brassTrim);

  bg.box(1, 0, 0, bw - 2, sc(2), bd - 1, darkOak, 'timber');
  bg.box(0, 0, 1, bw - 1, sc(3), sc(3), forgedIron, 'metal');
  bg.box(1, sc(3), sc(7), bw - 2, bh - 1, sc(8), darkOak, 'timber');
  bg.box(0, sc(9), sc(7), bw - 1, bh - 1, bd - 1, brassTrim, 'metal');
  return bg;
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
    userData: {
      kineticNode: nodeName,
      pivotLocal,
      bounds: subHandle.bounds,
    },
  };
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(childGroup);
    if (typeof handle.object3D.getObjectByName !== 'function') {
      handle.object3D.getObjectByName = function getObjectByName(targetName) {
        if (this.name === targetName) return this;
        for (const c of this.children ?? []) {
          if (c?.name === targetName) return c;
          if (typeof c?.getObjectByName === 'function') {
            const hit = c.getObjectByName(targetName);
            if (hit) return hit;
          }
        }
        return undefined;
      };
    }
  }
}

// =============================================================================
// EXPORTED BUILD ENTRYPOINT
// =============================================================================


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "quench_trough_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 896,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "quench_trough_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.3125,
          y: 1.125,
          z: 3.5625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.425,
      }),
      Object.freeze({
        id: "quench_trough_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.3125,
          y: 1.275,
          z: 3.1813,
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
    id: "quench_trough_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.3125,
      y: 1.375,
      z: 3.5625,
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
  const paneRecords = [];
  const g = buildForgeYardGrid(paneRecords);

  const signGrid = buildGuildSignSubGrid();
  const gateGrid = buildGateLeafSubGrid();
  const bellowsGrid = buildBellowsLeverSubGrid();

  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(signGrid, SIGN_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);
  ctx?.inspectGrid?.(bellowsGrid, BELLOWS_NODE);

  const occ = measureOccupiedBounds(g);
  const lx = (gx) => toLocalX(gx, occ.cx);
  const ly = (gy) => toLocalY(gy, occ.minY);
  const lz = (gz) => toLocalZ(gz, occ.cz);

  const glassPanes = Object.freeze(
    paneRecords.map((p) => Object.freeze({
      position: Object.freeze([lx(p.x), ly(p.y), lz(p.z)]),
      size: Object.freeze([p.w, p.h]),
      rotation: Object.freeze([0, p.rotY, 0]),
      tint: p.tint,
      opacity: 0.44,
    })),
  );

  // Four Copperanvil Commonwealth guild pennants (pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([lx(sc(58) + 0.5), ly(FLOOR2 + sc(27.5)), lz(HALL_Z1 + sc(3.5))]),
      size: Object.freeze([0.72, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.pennantRust,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(sc(90) + 0.5), ly(FLOOR2 + sc(27.5)), lz(HALL_Z1 + sc(3.5))]),
      size: Object.freeze([0.72, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.pennantOchre,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X0 - sc(3.5)), ly(FLOOR2 + sc(27.5)), lz(sc(60) + 0.5)]),
      size: Object.freeze([0.72, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.pennantRust,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X1 + sc(3.5)), ly(FLOOR2 + sc(27.5)), lz(sc(60) + 0.5)]),
      size: Object.freeze([0.72, 1.85]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.pennantOchre,
      amplitude: 0.08,
      phase: 2.3,
    }),
  ]);

  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.80,
    metalness: 0.22,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts,
  });

  // Attach real separable movable child submeshes (local vertices, ZERO double offset)
  const signWorldPos = [lx(SIGN_GX), ly(SIGN_GY), lz(SIGN_GZ)];
  const signPivot = [lx(SIGN_GX), ly(SIGN_GY + sc(11)), lz(SIGN_GZ)];
  attachKineticChild(handle, SIGN_NODE, signGrid, signWorldPos, signPivot, effectiveCtx.lodLevel);

  const gateWorldPos = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  const gatePivot = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  attachKineticChild(handle, GATE_NODE, gateGrid, gateWorldPos, gatePivot, effectiveCtx.lodLevel);

  const bellowsWorldPos = [lx(BELLOWS_GX), ly(BELLOWS_GY), lz(BELLOWS_GZ)];
  const bellowsPivot = [lx(BELLOWS_GX), ly(BELLOWS_GY), lz(BELLOWS_GZ)];
  attachKineticChild(handle, BELLOWS_NODE, bellowsGrid, bellowsWorldPos, bellowsPivot, effectiveCtx.lodLevel);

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
const _ROOMKIT_FLOORS = Object.freeze([0.375,3.25]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0.375,0],"yaw":0,"sizeM":[11.25,10.25,10.625],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.5,"hz":4.25,"floorY":0,"ceiling":8.7125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
