/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_blacksmith_forge_yard.js
 * Phase 4 (Wave P4B04 Seat neon02) Building Rework Module:
 * `c6_guild_blacksmith_forge_yard` - 铁匠锻院
 * (Copperanvil Commonwealth Blacksmith Forge Yard).
 *
 * Architectural Composition (VS = 0.08m, 11.20m x 10.56m x 10.56m):
 *  1. Grounded Dark-Basalt Foundation Plinth & Front Open Timber-Truss Smithing Shed Porch
 *     (`bufMinY === 0`, `groundOffsetY === 0`), featuring a master dwarven anvil block,
 *     glowing outdoor forge brazier, and a dry-carved granite & iron-banded Quench Trough
 *     paired with canonical 3D `waterLayout` v2 (`quench_trough_basin` + `quench_spigot_pour`).
 *  2. Two-Story Firebrick & Granite Forge Hall (`+Z` main arched portal, `-Z` coke-yard door):
 *     twin rear blast-furnace chimney towers with true hollow vertical smoke flues and blazing
 *     1F forge hearths (`emissive_glow` >= 4x4x4), continuous 18-step East interior staircase
 *     (`1F 0.40m -> 2F 3.28m`, `rise = 0.16m`, `tread = 0.24m`, `levels_disconnected = false`),
 *     and 2F armory finishing loft.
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

import { Vector3, Quaternion, Euler } from 'three';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_blacksmith_forge_yard';

const VS = 0.08; // 80mm dwarven masonry, firebrick, timber & forged-iron craft
const GRID_W = 148; // 11.84m canvas width
const GRID_H = 140; // 11.20m canvas height
const GRID_D = 140; // 11.20m canvas depth

// Symmetric occupied plinth envelope: X in [4..143] -> cx = 74.0; Z in [4..135] -> cz = 70.0; minY = 0
const ENV_X0 = 4;
const ENV_X1 = 143;
const ENV_Z0 = 4;
const ENV_Z1 = 135;
const OCC_CX = (ENV_X0 + ENV_X1 + 1) * 0.5; // 74.0
const OCC_CZ = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 70.0

// Story & roof elevations (voxel units at 0.08m)
const GRADE = 0; // 0.00m solid basalt base (bufMinY === 0)
const FLOOR1 = 5; // 0.40m forge yard & 1F hall paving
const FLOOR2 = 41; // 3.28m 2F armory finishing loft (2.88m rise = 18 steps x 0.16m)
const EAVES = 77; // 6.16m dark-slate hipped roof eave plate (2.80m 2F headroom)
const ROOF_TOP = 104; // 8.32m main hipped roof top deck
const MONITOR_TOP = 114; // 9.12m vented ridge smoke monitor apex
const CHIMNEY_TOP = 132; // 10.56m twin blast-furnace chimney crowns

// Main two-story masonry Forge Hall footprint (leaves Z=96..135 for open timber-truss smithing yard)
const HALL_X0 = 16;
const HALL_X1 = 131;
const HALL_Z0 = 20;
const HALL_Z1 = 95;
const MID_X = 74;

// Dry-carved granite & iron-banded Quench Trough in SW front yard (zero baked water voxels)
const TROUGH = Object.freeze({ x0: 22, x1: 42, z0: 108, z1: 120, bottomVox: 8, rimVox: 14 });

// Movable child submesh anchors (grid coordinates)
const SIGN_NODE = 'forge_guild_sign';
const SIGN_GX = 122;
const SIGN_GY = 29; // bottom of 12-voxel hanging sign suspended from y=41 timber crossbar
const SIGN_GZ = 133;

const GATE_NODE = 'forge_yard_gate_leaf';
const GATE_GX = 94; // hinged cleanly on East jamb outside 32-voxel portal (X=58..89)
const GATE_GY = FLOOR1 + 1;
const GATE_GZ = HALL_Z1 + 3; // 98

const BELLOWS_NODE = 'west_bellows_lever';
const BELLOWS_GX = 56;
const BELLOWS_GY = FLOOR1 + 10;
const BELLOWS_GZ = 32;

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
  graniteWall: 0x85807a,
  graniteShade: 0x6b6661,
  quoinStone: 0x666970,
  firebrick: 0x8a4530,
  floorStoneA: 0x6e6b66,
  floorStoneB: 0x54524e,
  darkOak: 0x5c3e26,
  timberFrame: 0x7d5636,
  forgedIron: 0x2a2e36,
  copperRed: 0xb05832,
  copperPatina: 0x4a7b70,
  brassTrim: 0xd49e3a,
  slateRoof: 0x3b4452,
  slateDark: 0x2b323d,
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

export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'quench_trough_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z0)]),
        Object.freeze([toLocalX(TROUGH.x1 + 1), toLocalZ(TROUGH.z1 + 1)]),
        Object.freeze([toLocalX(TROUGH.x0), toLocalZ(TROUGH.z1 + 1)]),
      ]),
      bottomY: toLocalY(TROUGH.bottomVox), // 0.64m
      levelY: toLocalY(TROUGH.rimVox - 1), // 1.04m
      rimY: toLocalY(TROUGH.rimVox), // 1.12m
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'quench_spigot_pour',
      kind: 'pour',
      source: Object.freeze([toLocalX(TROUGH.x0 + 2), toLocalY(TROUGH.rimVox + 8), toLocalZ(TROUGH.z0 + 6)]),
      receiver: 'quench_trough_basin',
      landingXZ: Object.freeze([toLocalX(TROUGH.x0 + 5), toLocalZ(TROUGH.z0 + 6)]),
      widthM: 0.18,
    }),
  ]),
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
  waterLayout,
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
      stepCount: 12,
      widthMeters: 0.96,
      start: Object.freeze([toLocalX(120), toLocalY(FLOOR1), toLocalZ(78)]),
      end: Object.freeze([toLocalX(120), toLocalY(FLOOR2), toLocalZ(43)]),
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
        maxZ: toLocalZ(ENV_Z1 - 2),
      }),
    }),
    Object.freeze({
      id: 'ground_twin_forge_hall',
      name: '双高炉锻造正厅',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 4),
        maxX: toLocalX(HALL_X1 - 4),
        minZ: toLocalZ(HALL_Z0 + 4),
        maxZ: toLocalZ(HALL_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'upper_armory_finishing_loft',
      name: '二层兵甲精修与剑坯架阁楼',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 4),
        maxX: toLocalX(HALL_X1 - 4),
        minZ: toLocalZ(HALL_Z0 + 4),
        maxZ: toLocalZ(HALL_Z1 - 4),
      }),
    }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_blast_forge_hearth',
        position: Object.freeze([toLocalX(43), toLocalY(FLOOR1 + 4), toLocalZ(20)]),
        flueTopY: toLocalY(CHIMNEY_TOP),
      }),
      Object.freeze({
        id: 'east_blast_forge_hearth',
        position: Object.freeze([toLocalX(104), toLocalY(FLOOR1 + 4), toLocalZ(20)]),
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
    pivot: Object.freeze([toLocalX(SIGN_GX), toLocalY(SIGN_GY + 11), toLocalZ(SIGN_GZ)]),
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 12) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - 12) }) }),
    }),
    Object.freeze({
      id: 'sock_dwarven_anvil_station',
      label: '矮人大匠精钢锻打铁砧',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(100), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(108), y: toLocalY(FLOOR1 + 9), z: toLocalZ(114) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(98), y: toLocalY(FLOOR1), z: toLocalZ(116) }) }),
    }),
    Object.freeze({
      id: 'sock_west_blast_furnace',
      label: '西侧双风箱锻造高炉',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(43), y: toLocalY(FLOOR1), z: toLocalZ(38) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(43), y: toLocalY(FLOOR1 + 8), z: toLocalZ(28) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(43), y: toLocalY(FLOOR1), z: toLocalZ(42) }) }),
    }),
    Object.freeze({
      id: 'sock_quench_trough_water',
      label: '花岗岩铁箍淬火水槽',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(42), y: toLocalY(TROUGH.rimVox), z: toLocalZ(114) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(50), y: toLocalY(FLOOR1), z: toLocalZ(114) }) }),
    }),
    Object.freeze({
      id: 'sock_forge_commission_board',
      label: '铜砧锻造行会委单牌',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1 + 14), z: toLocalZ(HALL_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(52), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 12) }) }),
    }),
    Object.freeze({
      id: 'sock_forge_gate_control',
      label: '锻院锻铁大门闸柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 4), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 12), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 6), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 10) }) }),
    }),
    Object.freeze({
      id: 'sock_bellows_lever_control',
      label: '高炉拉风箱摇杆',
      part: BELLOWS_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(62), y: toLocalY(FLOOR1), z: toLocalZ(36) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(BELLOWS_GX), y: toLocalY(BELLOWS_GY), z: toLocalZ(BELLOWS_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(64), y: toLocalY(FLOOR1), z: toLocalZ(38) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 16), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'station_dwarven_anvil',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_dwarven_anvil_station',
      at: Object.freeze([toLocalX(108), toLocalY(FLOOR1 + 10), toLocalZ(114)]),
    }),
    Object.freeze({
      id: 'station_west_blast_furnace',
      kind: 'station',
      domain: 'smelting',
      socket: 'sock_west_blast_furnace',
      at: Object.freeze([toLocalX(43), toLocalY(FLOOR1 + 8), toLocalZ(26)]),
    }),
    Object.freeze({
      id: 'water_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough_water',
      at: Object.freeze([toLocalX(32), toLocalY(TROUGH.rimVox - 1), toLocalZ(114)]),
    }),
    Object.freeze({
      id: 'text_forge_commission_board',
      kind: 'text',
      socket: 'sock_forge_commission_board',
      at: Object.freeze([toLocalX(52), toLocalY(FLOOR1 + 14), toLocalZ(HALL_Z1 + 2)]),
    }),
    Object.freeze({
      id: 'control_forge_gate_leaf',
      kind: 'control',
      socket: 'sock_forge_gate_control',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 12), toLocalZ(GATE_GZ)]),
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
  g.clearBox(cx - 5, y0, zWall - 2, cx + 5, y1, zWall + 2);
  g.box(cx - 6, y0 - 1, zWall - 2, cx + 6, y0 - 1, zWall + 2, quoinMat, 'ashlar');
  g.box(cx - 6, y1 + 1, zWall - 2, cx + 6, y1 + 1, zWall + 2, copperMat, 'metal');
  g.box(cx - 6, y0, zWall - 1, cx - 6, y1, zWall + 1, quoinMat, 'ashlar');
  g.box(cx + 6, y0, zWall - 1, cx + 6, y1, zWall + 1, quoinMat, 'ashlar');
  g.box(cx, y0, zWall, cx, y1, zWall, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(cx - 5, midY, zWall, cx + 5, midY, zWall, ironMat, 'metal');
  paneRecords.push({
    x: cx + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: zWall + 0.5,
    w: +(11 * VS).toFixed(4),
    h: +((y1 - y0 + 1) * VS).toFixed(4),
    rotY: normalZ > 0 ? 0 : +Math.PI.toFixed(5),
    tint: PAL.windowAmber,
  });
}

function carveWorkshopWindowX(g, xWall, y0, y1, cz, normalX, quoinMat, copperMat, ironMat, paneRecords) {
  g.clearBox(xWall - 2, y0, cz - 5, xWall + 2, y1, cz + 5);
  g.box(xWall - 2, y0 - 1, cz - 6, xWall + 2, y0 - 1, cz + 6, quoinMat, 'ashlar');
  g.box(xWall - 2, y1 + 1, cz - 6, xWall + 2, y1 + 1, cz + 6, copperMat, 'metal');
  g.box(xWall - 1, y0, cz - 6, xWall + 1, y1, cz - 6, quoinMat, 'ashlar');
  g.box(xWall - 1, y0, cz + 6, xWall + 1, y1, cz + 6, quoinMat, 'ashlar');
  g.box(xWall, y0, cz, xWall, y1, cz, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(xWall, midY, cz - 5, xWall, midY, cz + 5, ironMat, 'metal');
  paneRecords.push({
    x: xWall + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: cz + 0.5,
    w: +(11 * VS).toFixed(4),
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
  const graniteWall = paint('ashlar', PAL.graniteWall);
  const graniteShade = paint('ashlar', PAL.graniteShade);
  const quoinStone = paint('ashlar', PAL.quoinStone);
  const firebrick = paint('ashlar', PAL.firebrick);
  const floorA = paint('ashlar', PAL.floorStoneA);
  const floorB = paint('ashlar', PAL.floorStoneB);
  const darkOak = paint('timber', PAL.darkOak);
  const timberFrame = paint('timber', PAL.timberFrame);
  const forgedIron = paint('metal', PAL.forgedIron);
  const copperRed = paint('metal', PAL.copperRed);
  const copperPatina = paint('metal', PAL.copperPatina);
  const brassTrim = paint('metal', PAL.brassTrim);
  const slateRoof = paint('tile', PAL.slateRoof);
  const slateDark = paint('tile', PAL.slateDark);

  // =========================================================================
  // 1. GROUNDED BASALT PLINTH & FORGE YARD PAVING (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, basaltDark, 'ashlar');
  g.box(ENV_X0 + 2, FLOOR1, ENV_Z0 + 2, ENV_X1 - 2, FLOOR1, ENV_Z1 - 2, floorA, 'ashlar');
  // Checker-stone forge yard cobbles & central walkway approach
  g.box(56, FLOOR1, HALL_Z1, 91, FLOOR1, ENV_Z1, floorB, 'ashlar');
  // Low stone yard boundary dwarf-walls flanking West & East yard edges
  g.box(ENV_X0 + 2, FLOOR1 + 1, HALL_Z1 + 1, ENV_X0 + 5, FLOOR1 + 7, ENV_Z1 - 2, basaltMid, 'ashlar');
  g.box(ENV_X1 - 5, FLOOR1 + 1, HALL_Z1 + 1, ENV_X1 - 2, FLOOR1 + 7, ENV_Z1 - 2, basaltMid, 'ashlar');
  g.box(ENV_X0 + 1, FLOOR1 + 8, HALL_Z1 + 1, ENV_X0 + 6, FLOOR1 + 8, ENV_Z1 - 2, quoinStone, 'ashlar');
  g.box(ENV_X1 - 6, FLOOR1 + 8, HALL_Z1 + 1, ENV_X1 - 1, FLOOR1 + 8, ENV_Z1 - 2, quoinStone, 'ashlar');

  // =========================================================================
  // 2. OPEN TIMBER-TRUSS SMITHING SHED PORCH, QUENCH TROUGH & ANVIL STATION
  // =========================================================================
  // Four heavy oak shed columns seated on granite plinth blocks (Z = 128..131)
  for (const px of [18, 52, 92, 126]) {
    g.box(px - 2, FLOOR1 + 1, 127, px + 2, FLOOR1 + 7, 131, quoinStone, 'ashlar');
    g.box(px - 1, FLOOR1 + 8, 128, px + 1, 44, 130, darkOak, 'timber');
    g.box(px - 2, FLOOR1 + 8, 127, px + 2, FLOOR1 + 9, 131, forgedIron, 'metal');
    g.box(px - 2, 41, 127, px + 2, 42, 131, copperRed, 'metal');
    // Diagonal timber knee braces into front header beam
    for (let b = 0; b < 5; b += 1) {
      g.box(px - 1, 36 + b, 127 - b, px + 1, 37 + b, 128 - b, timberFrame, 'timber');
    }
  }
  // Front timber eaves header & projecting rafters
  g.box(14, 42, 127, 133, 45, 131, darkOak, 'timber');
  for (const rx of [18, 36, 52, 74, 92, 110, 126]) {
    g.box(rx - 1, 43, HALL_Z1, rx + 1, 45, 132, timberFrame, 'timber');
  }
  // Watertight sloped dark-slate & copper lean-to porch roof (y = 45..57, Z = 96..134)
  for (let sy = 0; sy <= 11; sy += 1) {
    const gy = 45 + sy;
    const zStart = Math.max(HALL_Z1, 134 - (sy + 1) * 3 - 2);
    const zEnd = Math.min(134, 134 - sy * 3);
    const rMat = sy % 4 === 0 ? copperPatina : (sy % 2 === 0 ? slateDark : slateRoof);
    const rKind = sy % 4 === 0 ? 'metal' : 'tile';
    g.box(14, gy, zStart, 133, gy + 1, zEnd, rMat, rKind);
  }
  // Bracketed iron crossbar for hanging forge guild sign (X = 117..127, y = 41, Z = 132..134)
  g.box(SIGN_GX - 1, 41, 130, SIGN_GX + 1, 42, SIGN_GZ + 1, forgedIron, 'metal');

  // SW Dry-Carved Granite & Iron-Banded Quench Trough (zero baked water voxels)
  g.box(TROUGH.x0 - 2, FLOOR1 + 1, TROUGH.z0 - 2, TROUGH.x1 + 2, TROUGH.rimVox, TROUGH.z1 + 2, quoinStone, 'ashlar');
  g.box(TROUGH.x0 - 3, FLOOR1 + 4, TROUGH.z0 - 3, TROUGH.x1 + 3, FLOOR1 + 5, TROUGH.z1 + 3, forgedIron, 'metal');
  g.box(TROUGH.x0 - 3, TROUGH.rimVox - 2, TROUGH.z0 - 3, TROUGH.x1 + 3, TROUGH.rimVox - 1, TROUGH.z1 + 3, forgedIron, 'metal');
  g.clearBox(TROUGH.x0, TROUGH.bottomVox, TROUGH.z0, TROUGH.x1, TROUGH.rimVox + 2, TROUGH.z1);
  // Copper standpipe & spigot feeding quench_spigot_pour
  g.box(TROUGH.x0 - 2, FLOOR1 + 1, TROUGH.z0 + 5, TROUGH.x0, TROUGH.rimVox + 9, TROUGH.z0 + 7, copperRed, 'metal');
  g.box(TROUGH.x0, TROUGH.rimVox + 8, TROUGH.z0 + 5, TROUGH.x0 + 3, TROUGH.rimVox + 9, TROUGH.z0 + 7, brassTrim, 'metal');

  // SE Master Dwarven Anvil on banded oak stump + outdoor glowing forge brazier
  g.box(104, FLOOR1 + 1, 111, 112, FLOOR1 + 6, 117, darkOak, 'timber');
  g.box(103, FLOOR1 + 3, 110, 113, FLOOR1 + 4, 118, forgedIron, 'metal');
  g.box(105, FLOOR1 + 7, 112, 111, FLOOR1 + 9, 116, forgedIron, 'metal');
  g.box(102, FLOOR1 + 10, 112, 114, FLOOR1 + 12, 116, forgedIron, 'metal');
  g.box(101, FLOOR1 + 11, 113, 102, FLOOR1 + 12, 115, brassTrim, 'metal'); // anvil horn
  // Outdoor stone-and-copper coal brazier beside the anvil (`emissive_glow` 3x3x3)
  g.box(116, FLOOR1 + 1, 106, 122, FLOOR1 + 7, 112, basaltMid, 'ashlar');
  g.box(115, FLOOR1 + 7, 105, 123, FLOOR1 + 9, 113, copperRed, 'metal');
  g.clearBox(117, FLOOR1 + 8, 107, 121, FLOOR1 + 9, 111);
  g.box(117, FLOOR1 + 8, 107, 121, FLOOR1 + 10, 111, PAL.forgeEmber, 'emissive_glow');

  // =========================================================================
  // 3. TWO-STORY FIREBRICK & GRANITE FORGE HALL SHELL
  // =========================================================================
  // 1F Heavy Basalt & Granite Walls (y = FLOOR1 + 1..FLOOR2 - 1)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + 3, graniteShade, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - 3, HALL_X1, FLOOR2 - 1, HALL_Z1, graniteShade, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + 3, FLOOR2 - 1, HALL_Z1, graniteShade, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, graniteShade, 'ashlar');

  // 2F Timber-Framed Warm Granite & Firebrick Upper Loft Walls (y = FLOOR2..EAVES)
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + 3, graniteWall, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - 3, HALL_X1, EAVES, HALL_Z1, graniteWall, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + 3, EAVES, HALL_Z1, graniteWall, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, graniteWall, 'ashlar');

  // 2F Heavy Oak Loft Deck Slab (y = FLOOR2 - 1..FLOOR2)
  g.box(HALL_X0 + 4, FLOOR2 - 1, HALL_Z0 + 4, HALL_X1 - 4, FLOOR2, HALL_Z1 - 4, darkOak, 'timber');

  // Corner rusticated stone quoins & horizontal timber/copper belt courses
  for (const [qx, qz] of [
    [HALL_X0 - 1, HALL_Z0 - 1],
    [HALL_X1 - 3, HALL_Z0 - 1],
    [HALL_X0 - 1, HALL_Z1 - 3],
    [HALL_X1 - 3, HALL_Z1 - 3],
  ]) {
    g.box(qx, FLOOR1 + 1, qz, qx + 4, EAVES, qz + 4, quoinStone, 'ashlar');
    g.box(qx - 1, FLOOR2 - 1, qz - 1, qx + 5, FLOOR2 + 1, qz + 5, copperRed, 'metal');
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
  for (const fx of [34, 54, 94, 114]) {
    g.box(fx, FLOOR2 + 2, HALL_Z1, fx + 1, EAVES - 2, HALL_Z1 + 1, timberFrame, 'timber');
    g.box(fx, FLOOR2 + 2, HALL_Z0 - 1, fx + 1, EAVES - 2, HALL_Z0, timberFrame, 'timber');
  }
  for (const fz of [38, 58, 78]) {
    g.box(HALL_X0 - 1, FLOOR2 + 2, fz, HALL_X0, EAVES - 2, fz + 1, timberFrame, 'timber');
    g.box(HALL_X1, FLOOR2 + 2, fz, HALL_X1 + 1, EAVES - 2, fz + 1, timberFrame, 'timber');
  }

  // =========================================================================
  // 4. FRONT ARCHED FORGE PORTAL (+Z) & REAR COKE-YARD DOOR (-Z)
  // =========================================================================
  // South Main Forge Portal (X = 58..89, y = 6..37 -> 2.56m wide x 2.56m tall, ZERO glass)
  g.clearBox(58, FLOOR1 + 1, HALL_Z1 - 4, 89, FLOOR1 + 32, HALL_Z1 + 2);
  for (let dx = -16; dx <= 15; dx += 1) {
    const gx = MID_X + dx;
    const archY = Math.round(FLOOR1 + 22 + Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.65);
    if (archY < FLOOR1 + 33) {
      g.box(gx, archY + 1, HALL_Z1 - 3, gx, FLOOR1 + 33, HALL_Z1, graniteShade, 'ashlar');
    }
    const ringMat = (dx & 3) === 0 ? copperRed : quoinStone;
    const ringKind = (dx & 3) === 0 ? 'metal' : 'ashlar';
    g.box(gx, archY, HALL_Z1, gx, archY + 2, HALL_Z1 + 2, ringMat, ringKind);
  }
  // Portal flank pilasters & forge sconces (`emissive_glow` 2x2x2)
  for (const px of [55, 90]) {
    g.box(px, FLOOR1 + 1, HALL_Z1, px + 2, FLOOR1 + 34, HALL_Z1 + 2, quoinStone, 'ashlar');
    g.box(px, FLOOR1 + 22, HALL_Z1 + 2, px + 1, FLOOR1 + 23, HALL_Z1 + 3, PAL.lanternAmber, 'emissive_glow');
  }
  // North Rear Coke-Yard Service Door (X = 66..81, y = 6..33 -> 1.28m x 2.24m)
  g.clearBox(66, FLOOR1 + 1, HALL_Z0 - 2, 81, FLOOR1 + 28, HALL_Z0 + 4);
  g.box(64, FLOOR1 + 1, HALL_Z0 - 1, 65, FLOOR1 + 29, HALL_Z0 + 1, quoinStone, 'ashlar');
  g.box(82, FLOOR1 + 1, HALL_Z0 - 1, 83, FLOOR1 + 29, HALL_Z0 + 1, quoinStone, 'ashlar');
  g.box(64, FLOOR1 + 29, HALL_Z0 - 1, 83, FLOOR1 + 30, HALL_Z0 + 1, copperRed, 'metal');

  // =========================================================================
  // 5. TWIN REAR BLAST-FURNACE CHIMNEY TOWERS (TRUE HOLLOW FLUES + FIREBOXES)
  // =========================================================================
  for (const [cx0, cx1] of [[34, 51], [96, 113]]) {
    const cz0 = 8;
    const cz1 = 25;
    const fcx0 = cx0 + 6;
    const fcx1 = cx0 + 11;
    const fcz0 = cz0 + 6;
    const fcz1 = cz0 + 11;
    // Lower firebrick furnace breast & upper stone chimney stack
    g.box(cx0, FLOOR1 + 1, cz0, cx1, FLOOR2 + 4, cz1, firebrick, 'ashlar');
    g.box(cx0 + 1, FLOOR2 + 5, cz0 + 1, cx1 - 1, CHIMNEY_TOP, cz1 - 1, basaltMid, 'ashlar');
    // Iron & copper chimney strapping bands
    for (let by = EAVES + 4; by <= CHIMNEY_TOP - 6; by += 12) {
      g.box(cx0, by, cz0, cx1, by + 1, cz1, forgedIron, 'metal');
      g.box(cx0, by + 2, cz0, cx1, by + 2, cz1, copperRed, 'metal');
    }
    // Flared cast-iron chimney crown
    g.box(cx0 - 1, CHIMNEY_TOP - 2, cz0 - 1, cx1 + 1, CHIMNEY_TOP, cz1 + 1, forgedIron, 'metal');
    // Unobstructed hollow vertical smoke flue
    g.clearBox(fcx0, FLOOR1 + 2, fcz0, fcx1, CHIMNEY_TOP + 2, fcz1);
    // 1F glowing blast-furnace hearth opening facing South (+Z) into forge hall
    g.clearBox(fcx0 - 1, FLOOR1 + 1, cz1 - 6, fcx1 + 1, FLOOR1 + 16, cz1 + 2);
    g.box(fcx0, FLOOR1 + 1, fcz0, fcx1, FLOOR1 + 5, fcz1, PAL.forgeEmber, 'emissive_glow');
    g.box(fcx0 + 1, FLOOR1 + 6, fcz0 + 1, fcx1 - 1, FLOOR1 + 8, fcz1 - 1, PAL.forgeFlame, 'emissive_glow');
  }
  // West forge wooden bellows frame next to West furnace (anchored under BELLOWS_NODE)
  g.box(52, FLOOR1 + 1, 28, 60, FLOOR1 + 8, 36, darkOak, 'timber');
  g.box(52, FLOOR1 + 6, 28, 60, FLOOR1 + 7, 36, copperRed, 'metal');

  // =========================================================================
  // 6. CONTINUOUS L-SHAPED 18-STEP INTERIOR OAK-AND-STONE STAIRCASE (1F -> 2F)
  // =========================================================================
  // Flight 1 (East wall, -Z): X=113..126, Z=78->43 (9 steps x 2v rise x 4v tread -> y=23)
  // Mid-landing (NE corner):  X=113..126, Z=29..42 (y=23)
  // Flight 2 (North bay, -X): Z=29..42, X=112->77 (9 steps x 2v rise x 4v tread -> y=41 = FLOOR2)
  g.clearBox(113, FLOOR2 - 1, 29, 126, EAVES - 1, 79);
  g.clearBox(77, FLOOR2 - 1, 29, 113, EAVES - 1, 42);
  // Flight 1 steps (y = 7..23)
  for (let i = 0; i < 9; i += 1) {
    const sz1 = 78 - i * 4;
    const sz0 = sz1 - 3;
    const sy = FLOOR1 + 2 * (i + 1);
    g.box(113, FLOOR1 + 1, sz0, 126, sy - 1, sz1, basaltMid, 'ashlar');
    g.box(113, sy, sz0, 126, sy, sz1, timberFrame, 'timber');
  }
  // Mid-landing (y = 23)
  g.box(113, FLOOR1 + 1, 29, 126, 22, 42, basaltMid, 'ashlar');
  g.box(113, 23, 29, 126, 23, 42, timberFrame, 'timber');
  // Flight 2 steps (y = 25..41, flush with FLOOR2)
  for (let j = 0; j < 9; j += 1) {
    const sx1 = 112 - j * 4;
    const sx0 = sx1 - 3;
    const sy = 23 + 2 * (j + 1);
    g.box(sx0, FLOOR1 + 1, 29, sx1, sy - 1, 42, basaltMid, 'ashlar');
    g.box(sx0, sy, 29, sx1, sy, 42, timberFrame, 'timber');
  }
  // 2F stairwell forged-iron safety railing seated cleanly on uncut 2F slab
  g.box(112, FLOOR2 + 1, 43, 112, FLOOR2 + 10, 79, forgedIron, 'metal');
  g.box(112, FLOOR2 + 11, 43, 112, FLOOR2 + 11, 79, brassTrim, 'metal');
  g.box(77, FLOOR2 + 1, 43, 112, FLOOR2 + 10, 43, forgedIron, 'metal');
  g.box(77, FLOOR2 + 11, 43, 112, FLOOR2 + 11, 43, brassTrim, 'metal');

  // =========================================================================
  // 7. FOUR-FACADE MULLIONED WORKSHOP WINDOWS (12 PANES, CLEANLY CUT THROUGH)
  // =========================================================================
  // Front (+Z) 1F & 2F windows (avoiding central portal & stair)
  carveWorkshopWindowZ(g, 36, FLOOR1 + 12, FLOOR1 + 26, HALL_Z1 - 1, 1, quoinStone, copperRed, forgedIron, paneRecords);
  carveWorkshopWindowZ(g, 112, FLOOR1 + 12, FLOOR1 + 26, HALL_Z1 - 1, 1, quoinStone, copperRed, forgedIron, paneRecords);
  for (const wx of [44, 74, 104]) {
    carveWorkshopWindowZ(g, wx, FLOOR2 + 10, FLOOR2 + 24, HALL_Z1 - 1, 1, quoinStone, copperRed, forgedIron, paneRecords);
  }
  // Rear (-Z) 2F central window above coke-yard door (clear of twin chimneys at X=34..51, 96..113)
  carveWorkshopWindowZ(g, MID_X, FLOOR2 + 10, FLOOR2 + 24, HALL_Z0 + 1, -1, quoinStone, copperRed, forgedIron, paneRecords);
  // West (-X) & East (+X) 1F & 2F side workshop windows
  for (const wz of [48, 72]) {
    carveWorkshopWindowX(g, HALL_X0 + 1, FLOOR1 + 12, FLOOR1 + 26, wz, -1, quoinStone, copperRed, forgedIron, paneRecords);
    carveWorkshopWindowX(g, HALL_X0 + 1, FLOOR2 + 10, FLOOR2 + 24, wz, -1, quoinStone, copperRed, forgedIron, paneRecords);
    carveWorkshopWindowX(g, HALL_X1 - 1, FLOOR2 + 10, FLOOR2 + 24, wz, 1, quoinStone, copperRed, forgedIron, paneRecords);
  }

  // =========================================================================
  // 8. WATERTIGHT DARK-SLATE HIPPED ROOF & VENTED RIDGE SMOKE MONITOR
  // =========================================================================
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 1) {
    const gy = EAVES + ry;
    const insetX = Math.floor(ry * 1.35);
    const insetZ = Math.floor(ry * 1.15);
    const rx0 = HALL_X0 - 3 + insetX;
    const rx1 = HALL_X1 + 3 - insetX;
    const rz0 = HALL_Z0 - 3 + insetZ;
    const rz1 = HALL_Z1 + 3 - insetZ;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 5 === 0 ? copperPatina : (ry % 2 === 0 ? slateDark : slateRoof);
    const rKind = ry % 5 === 0 ? 'metal' : 'tile';
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, rKind);
  }
  // Re-establish twin chimney stacks & hollow flues cleanly through roof eave layers
  for (const [cx0, cx1] of [[34, 51], [96, 113]]) {
    g.box(cx0 + 1, EAVES, 9, cx1 - 1, ROOF_TOP, 24, basaltMid, 'ashlar');
    g.clearBox(cx0 + 6, EAVES, 14, cx0 + 11, CHIMNEY_TOP + 2, 19);
  }

  // Raised Vented Ridge Smoke Monitor (y = ROOF_TOP..MONITOR_TOP) with warm furnace glow
  const monX0 = MID_X - 20;
  const monX1 = MID_X + 20;
  const monZ0 = 51;
  const monZ1 = 64;
  g.box(monX0, ROOF_TOP, monZ0, monX1, ROOF_TOP + 5, monZ1, darkOak, 'timber');
  g.box(monX0 + 2, ROOF_TOP + 2, monZ0 + 1, monX1 - 2, ROOF_TOP + 4, monZ1 - 1, PAL.forgeEmber, 'emissive_glow');
  // Louvered iron vents along South & North monitor walls
  for (let vx = monX0 + 2; vx <= monX1 - 2; vx += 4) {
    g.box(vx, ROOF_TOP + 1, monZ0, vx + 1, ROOF_TOP + 5, monZ0, forgedIron, 'metal');
    g.box(vx, ROOF_TOP + 1, monZ1, vx + 1, ROOF_TOP + 5, monZ1, forgedIron, 'metal');
  }
  // Pitched copper-and-slate monitor cap & brass ridge crest
  for (let my = 0; my <= MONITOR_TOP - (ROOF_TOP + 6); my += 1) {
    const gy = ROOF_TOP + 6 + my;
    const mz0 = monZ0 - 2 + my;
    const mz1 = monZ1 + 2 - my;
    if (mz0 > mz1) break;
    g.box(monX0 - 2, gy, mz0, monX1 + 2, gy, mz1, my % 2 === 0 ? copperRed : slateDark, my % 2 === 0 ? 'metal' : 'tile');
  }
  g.box(monX0 - 2, MONITOR_TOP, 57, monX1 + 2, MONITOR_TOP + 1, 58, brassTrim, 'metal');

  // Wrought-iron pennant crossbars on front (+Z) and side (-X/+X) facades (for 4 clothParts)
  for (const bx of [58, 90]) {
    g.box(bx - 3, FLOOR2 + 28, HALL_Z1 + 1, bx + 3, FLOOR2 + 28, HALL_Z1 + 4, forgedIron, 'metal');
  }
  g.box(HALL_X0 - 4, FLOOR2 + 28, 57, HALL_X0 - 1, FLOOR2 + 28, 63, forgedIron, 'metal');
  g.box(HALL_X1 + 1, FLOOR2 + 28, 57, HALL_X1 + 4, FLOOR2 + 28, 63, forgedIron, 'metal');

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildGuildSignSubGrid() {
  // Hanging wrought-iron & copper anvil guild sign (10 x 12 x 2 -> 0.80m x 0.96m x 0.16m)
  const sg = new VoxelCraftGrid(10, 12, 2, { voxelSizeMeters: VS });
  const forgedIron = paint('metal', PAL.forgedIron);
  const copperRed = paint('metal', PAL.copperRed);
  const brassTrim = paint('metal', PAL.brassTrim);

  // Top suspension chains & frame
  sg.box(2, 9, 0, 2, 11, 1, forgedIron, 'metal');
  sg.box(7, 9, 0, 7, 11, 1, forgedIron, 'metal');
  sg.box(0, 0, 0, 9, 8, 1, forgedIron, 'metal');
  sg.box(1, 1, 0, 8, 7, 1, copperRed, 'metal');
  // Embossed brass anvil silhouette in center
  sg.box(3, 2, 0, 6, 3, 1, brassTrim, 'metal');
  sg.box(4, 4, 0, 5, 4, 1, brassTrim, 'metal');
  sg.box(2, 5, 0, 7, 6, 1, brassTrim, 'metal');
  return sg;
}

function buildGateLeafSubGrid() {
  // Forged-iron & oak-strapped forge gate leaf (10 x 28 x 3 -> 0.80m x 2.24m x 0.24m)
  const gg = new VoxelCraftGrid(10, 28, 3, { voxelSizeMeters: VS });
  const darkOak = paint('timber', PAL.darkOak);
  const forgedIron = paint('metal', PAL.forgedIron);
  const copperRed = paint('metal', PAL.copperRed);

  gg.box(0, 0, 0, 9, 27, 2, darkOak, 'timber');
  gg.box(0, 0, 0, 1, 27, 2, forgedIron, 'metal');
  gg.box(8, 0, 0, 9, 27, 2, forgedIron, 'metal');
  gg.box(0, 4, 0, 9, 5, 2, forgedIron, 'metal');
  gg.box(0, 14, 0, 9, 15, 2, forgedIron, 'metal');
  gg.box(0, 24, 0, 9, 27, 2, copperRed, 'metal');
  gg.clearBox(3, 17, 0, 6, 22, 2);
  return gg;
}

function buildBellowsLeverSubGrid() {
  // Articulated forge bellows pumping lever arm (4 x 12 x 10 -> 0.32m x 0.96m x 0.80m)
  const bg = new VoxelCraftGrid(4, 12, 10, { voxelSizeMeters: VS });
  const darkOak = paint('timber', PAL.darkOak);
  const forgedIron = paint('metal', PAL.forgedIron);
  const brassTrim = paint('metal', PAL.brassTrim);

  bg.box(1, 0, 0, 2, 2, 9, darkOak, 'timber');
  bg.box(0, 0, 1, 3, 3, 3, forgedIron, 'metal');
  bg.box(1, 3, 7, 2, 11, 8, darkOak, 'timber');
  bg.box(0, 9, 7, 3, 11, 9, brassTrim, 'metal');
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

export function build(id = entryId, ctx = {}) {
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
      position: Object.freeze([lx(58.5), ly(FLOOR2 + 27.5), lz(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.72, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.pennantRust,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(90.5), ly(FLOOR2 + 27.5), lz(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.72, 1.85]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.pennantOchre,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X0 - 3.5), ly(FLOOR2 + 27.5), lz(60.5)]),
      size: Object.freeze([0.72, 1.85]),
      rotation: Object.freeze([0, -(Math.PI * 0.5).toFixed(5), 0]),
      pin: 'top',
      tint: PAL.pennantRust,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([lx(HALL_X1 + 3.5), ly(FLOOR2 + 27.5), lz(60.5)]),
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
    waterLayout,
  });

  // Attach real separable movable child submeshes (local vertices, ZERO double offset)
  const signWorldPos = [lx(SIGN_GX), ly(SIGN_GY), lz(SIGN_GZ)];
  const signPivot = [lx(SIGN_GX), ly(SIGN_GY + 11), lz(SIGN_GZ)];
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
