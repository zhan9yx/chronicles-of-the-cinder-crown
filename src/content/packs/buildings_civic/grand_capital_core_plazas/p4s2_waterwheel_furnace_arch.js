/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_waterwheel_furnace_arch.js
 * Phase 4 (Wave P4B03 Seat neon02) Complex Precinct Rework Module:
 * `c9_cap_iv_waterwheel_furnace_arch` - 水力熔炉门
 * (Ironvein Waterwheel Bellows Furnace Arch Complex).
 *
 * Architectural Complex Composition (VS = 0.10m, 15.2m x 13.5m x 12.8m):
 *  1. Grounded Dark-Basalt Foundation Apron & Twin Dry-Carved Masonry Waterwheel Raceways
 *     (`bufMinY === 0`, `groundOffsetY === 0`, zero baked water voxels; paired with canonical
 *     3D `waterLayout` v2 `pools` + `flows` for both West and East hydraulic canals).
 *  2. Monumental Ironvein Triumphal Furnace Archway (`+Z` main facade, `-Z` rear facade):
 *     3.2m x 3.0m vaulted through-carriageway with deep 3D basalt-and-bronze voussoir rings,
 *     raised forged-iron portcullis teeth, arched side doorways into twin 1F bellows and
 *     smelting chambers, and a continuous 17-step interior stone-and-iron staircase
 *     (`1F 0.60m -> 2F 4.00m`, `rise = 0.20m`, `tread = 0.30m`, `levels_disconnected = false`).
 *  3. Twin Iron-Banded Blast-Furnace Chimney Towers with True Hollow Vertical Flues rising
 *     from glowing 1F furnace hearths (`emissive_glow` >= 4x4x4) to flared cast-iron mouths
 *     at 13.4m, flanking a watertight copper-and-slate hipped roof crowned by a blazing
 *     red-copper rooftop fire cauldron (`emissive_glow`).
 *  4. Three real separable movable child submeshes (pure local pivot coords, zero double offset):
 *     - `west_bellows_waterwheel` (`mode: 'rotate'`, `axis: [1, 0, 0]`) in West raceway.
 *     - `east_bellows_waterwheel` (`mode: 'rotate'`, `axis: [1, 0, 0]`) in East raceway.
 *     - `furnace_sluice_gate` (`mode: 'actuator'`, `travel: 'rotate'`, `axis: [0, 1, 0]`)
 *       hinged cleanly at the East pilaster of the South portal.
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

export const entryId = 'c9_cap_iv_waterwheel_furnace_arch';

const VS = 0.10; // 100mm grand Ironvein basalt, copper, brass & forged-iron craft
const GRID_W = 160; // 16.0m canvas width
const GRID_H = 144; // 14.4m canvas height
const GRID_D = 136; // 13.6m canvas depth

// Symmetric occupied envelope: X in [4..155] -> cx = 80.0; Z in [4..131] -> cz = 68.0; minY = 0
const ENV_X0 = 4;
const ENV_X1 = 155;
const ENV_Z0 = 4;
const ENV_Z1 = 131;
const OCC_CX = (ENV_X0 + ENV_X1 + 1) * 0.5; // 80.0
const OCC_CZ = (ENV_Z0 + ENV_Z1 + 1) * 0.5; // 68.0

// Elevations (voxel units, 0.10m each)
const GRADE = 0; // 0.00m solid basalt base (bufMinY === 0)
const CANAL_FLOOR = 1; // 0.20m top of dry-carved raceway stone bed
const FLOOR1 = 6; // 0.60m central carriageway & 1F furnace hall deck
const FLOOR2 = 40; // 4.00m 2F hydraulic bellows transmission gallery (3.4m rise = 17 steps x 0.20m)
const EAVES = 74; // 7.40m copper-and-slate roof eave plate (3.2m 2F clear headroom)
const ROOF_TOP = 98; // 9.80m roof crown deck carrying the rooftop copper fire cauldron
const CHIMNEY_TOP = 134; // 13.40m twin blast-furnace chimney crowns

// Main Triumphal Furnace Arch Gatehouse footprint
const HALL_X0 = 30;
const HALL_X1 = 129;
const HALL_Z0 = 22;
const HALL_Z1 = 113;
const MID_X = 80;
const MID_Z = 68;

// Twin dry-carved masonry waterwheel raceways (zero baked water voxels)
const WEST_CANAL = Object.freeze({ x0: 8, x1: 25, z0: 8, z1: 127 });
const EAST_CANAL = Object.freeze({ x0: 134, x1: 151, z0: 8, z1: 127 });

// Movable child submesh anchors (grid coordinates)
const WEST_WHEEL_NODE = 'west_bellows_waterwheel';
const EAST_WHEEL_NODE = 'east_bellows_waterwheel';
const WHEEL_Y = 20; // 2.00m axle height (radius 1.45m dips cleanly to y = 0.50m in canal)
const WEST_WHEEL_X = 17;
const EAST_WHEEL_X = 143;

const GATE_NODE = 'furnace_sluice_gate';
const GATE_GX = 100; // hinged cleanly on East pilaster of South portal (clear of passage)
const GATE_GY = FLOOR1 + 1; // 0.70m seated cleanly above carriageway sill
const GATE_GZ = HALL_Z1 + 3; // 116

function toLocalX(gx, cx = OCC_CX) {
  return +((gx - cx) * VS).toFixed(4);
}
function toLocalY(gy, minY = GRADE) {
  return +((gy - minY) * VS).toFixed(4);
}
function toLocalZ(gz, cz = OCC_CZ) {
  return +((gz - cz) * VS).toFixed(4);
}

// Ironvein Royal Hold palette (deep basalt, granite, riveted iron, burnished copper, brass, crimson)
const PAL = Object.freeze({
  basaltDark: 0x303338,
  basaltMid: 0x454950,
  graniteTrim: 0x6c7178,
  paleStone: 0x8b9096,
  rivetIron: 0x26292e,
  darkOak: 0x4b3423,
  timberMid: 0x6c4c32,
  copperRed: 0xb65d38,
  copperPatina: 0x487a70,
  brassGold: 0xd2a03c,
  slateRoof: 0x35414f,
  slateDark: 0x28313c,
  crimsonBanner: 0x99252c,
  emberOrange: 0xff6e1f,
  flameGold: 0xffb848,
  lanternWarm: 0xffd578,
  glassAmber: 0xdca55a,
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
      id: 'west_waterwheel_raceway',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(WEST_CANAL.x0), toLocalZ(WEST_CANAL.z0)]),
        Object.freeze([toLocalX(WEST_CANAL.x1 + 1), toLocalZ(WEST_CANAL.z0)]),
        Object.freeze([toLocalX(WEST_CANAL.x1 + 1), toLocalZ(WEST_CANAL.z1 + 1)]),
        Object.freeze([toLocalX(WEST_CANAL.x0), toLocalZ(WEST_CANAL.z1 + 1)]),
      ]),
      bottomY: toLocalY(CANAL_FLOOR + 1), // 0.20m
      levelY: 0.45,
      rimY: toLocalY(FLOOR1), // 0.60m
      waveM: 0.03,
    }),
    Object.freeze({
      id: 'east_waterwheel_raceway',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(EAST_CANAL.x0), toLocalZ(EAST_CANAL.z0)]),
        Object.freeze([toLocalX(EAST_CANAL.x1 + 1), toLocalZ(EAST_CANAL.z0)]),
        Object.freeze([toLocalX(EAST_CANAL.x1 + 1), toLocalZ(EAST_CANAL.z1 + 1)]),
        Object.freeze([toLocalX(EAST_CANAL.x0), toLocalZ(EAST_CANAL.z1 + 1)]),
      ]),
      bottomY: toLocalY(CANAL_FLOOR + 1), // 0.20m
      levelY: 0.45,
      rimY: toLocalY(FLOOR1), // 0.60m
      waveM: 0.03,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'west_headrace_chute_pour',
      kind: 'pour',
      source: Object.freeze([toLocalX(WEST_WHEEL_X), 1.6, toLocalZ(10)]),
      receiver: 'west_waterwheel_raceway',
      landingXZ: Object.freeze([toLocalX(WEST_WHEEL_X), toLocalZ(18)]),
      widthM: 0.8,
    }),
    Object.freeze({
      id: 'east_headrace_chute_pour',
      kind: 'pour',
      source: Object.freeze([toLocalX(EAST_WHEEL_X), 1.6, toLocalZ(10)]),
      receiver: 'east_waterwheel_raceway',
      landingXZ: Object.freeze([toLocalX(EAST_WHEEL_X), toLocalZ(18)]),
      widthM: 0.8,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '水力熔炉门',
  nameEn: 'Waterwheel Bellows Furnace Arch',
  capitalKey: 'ironvein',
  buildingRole: 'furnace_archway',
  throughPassage: true,
  stories: 2,
  footprintMeters: Object.freeze([15.2, 12.8]),
  heightMeters: 13.5,
  plan: Object.freeze([HALL_X0, HALL_X1, HALL_Z0, HALL_Z1]),
  grade: FLOOR1,
  floor2Y: FLOOR2,
  plate: EAVES,
  ridgeY: ROOF_TOP,
  chimneyTopY: CHIMNEY_TOP,
  minY: 0,
  doorW: 3.2,
  doorH: 3.0,
  waterLayout,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'authored_voxel_complex',
  plan: facadePlan,
  floors: Object.freeze([toLocalY(FLOOR1), toLocalY(FLOOR2)]),
  door: Object.freeze({
    id: 'south_furnace_arch_portal',
    x: toLocalX(MID_X),
    y: toLocalY(FLOOR1),
    z: toLocalZ(HALL_Z1),
    axis: 'z',
    widthMeters: 3.2,
    heightMeters: 3.0,
    depthM: 0.6,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_furnace_arch_portal',
      facing: '+z',
      position: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1), toLocalZ(HALL_Z1)]),
      widthMeters: 3.2,
      heightMeters: 3.0,
    }),
    Object.freeze({
      id: 'north_furnace_arch_portal',
      facing: '-z',
      position: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1), toLocalZ(HALL_Z0)]),
      widthMeters: 3.2,
      heightMeters: 3.0,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_bellows_gallery_stair',
      fromStory: 1,
      toStory: 2,
      fromY: toLocalY(FLOOR1),
      toY: toLocalY(FLOOR2),
      stepCount: 17,
      widthMeters: 1.2,
      start: Object.freeze([toLocalX(116), toLocalY(FLOOR1), toLocalZ(100)]),
      end: Object.freeze([toLocalX(116), toLocalY(FLOOR2), toLocalZ(50)]),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'furnace_arch_carriageway_and_chambers_1f',
      name: '熔炉拱道与双侧鼓风炉室',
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
      id: 'hydraulic_bellows_transmission_gallery_2f',
      name: '二层水力鼓风传动长廊',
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
        id: 'west_blast_furnace_hearth',
        position: Object.freeze([toLocalX(37), toLocalY(FLOOR1 + 2), toLocalZ(31)]),
        flueTopY: toLocalY(CHIMNEY_TOP),
      }),
      Object.freeze({
        id: 'east_blast_furnace_hearth',
        position: Object.freeze([toLocalX(121), toLocalY(FLOOR1 + 2), toLocalZ(31)]),
        flueTopY: toLocalY(CHIMNEY_TOP),
      }),
    ]),
  }),
  furnitureZones: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: WEST_WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.72,
    pivot: Object.freeze([toLocalX(WEST_WHEEL_X), toLocalY(WHEEL_Y), toLocalZ(MID_Z)]),
  }),
  Object.freeze({
    node: EAST_WHEEL_NODE,
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.72,
    pivot: Object.freeze([toLocalX(EAST_WHEEL_X), toLocalY(WHEEL_Y), toLocalZ(MID_Z)]),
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
]);

export const furnishingMeta = Object.freeze({
  category: 'ironvein_furnace_arch_complex',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_south_arch_entry',
      label: '水力熔炉正拱门通行口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - 10) }) }),
    }),
    Object.freeze({
      id: 'sock_west_smelting_hearth',
      label: '西侧高炉熔炼炉口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(46), y: toLocalY(FLOOR1), z: toLocalZ(46) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: toLocalY(FLOOR1 + 4), z: toLocalZ(38) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(48), y: toLocalY(FLOOR1), z: toLocalZ(48) }) }),
    }),
    Object.freeze({
      id: 'sock_east_smelting_hearth',
      label: '东侧高炉熔炼炉口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(113), y: toLocalY(FLOOR1), z: toLocalZ(46) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(121), y: toLocalY(FLOOR1 + 4), z: toLocalZ(38) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(111), y: toLocalY(FLOOR1), z: toLocalZ(48) }) }),
    }),
    Object.freeze({
      id: 'sock_west_raceway_water',
      label: '西侧水轮石渠取水口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(28), y: toLocalY(FLOOR1), z: toLocalZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(24), y: toLocalY(FLOOR1), z: toLocalZ(118) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(30), y: toLocalY(FLOOR1), z: toLocalZ(120) }) }),
    }),
    Object.freeze({
      id: 'sock_bellows_ledger_plaque',
      label: '铁脉水力鼓风铭碑',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(60), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 8) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(60), y: toLocalY(FLOOR1 + 12), z: toLocalZ(HALL_Z1 + 2) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(60), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + 10) }) }),
    }),
    Object.freeze({
      id: 'sock_west_wheel_clutch',
      label: '西水轮鼓风离合闸',
      part: WEST_WHEEL_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(38), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(34), y: toLocalY(FLOOR2 + 10), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(40), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'sock_east_wheel_clutch',
      label: '东水轮鼓风离合闸',
      part: EAST_WHEEL_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(121), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(125), y: toLocalY(FLOOR2 + 10), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(119), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'sock_south_gate_lever',
      label: '拱门锻铁闸扉绞柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 4), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 6) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + 10), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 6), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 8) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_south_arch_portal',
      kind: 'door',
      socket: 'sock_south_arch_entry',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 14), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'hearth_west_blast_furnace',
      kind: 'station',
      domain: 'smelting',
      socket: 'sock_west_smelting_hearth',
      at: Object.freeze([toLocalX(38), toLocalY(FLOOR1 + 4), toLocalZ(32)]),
    }),
    Object.freeze({
      id: 'hearth_east_blast_furnace',
      kind: 'station',
      domain: 'smelting',
      socket: 'sock_east_smelting_hearth',
      at: Object.freeze([toLocalX(121), toLocalY(FLOOR1 + 4), toLocalZ(32)]),
    }),
    Object.freeze({
      id: 'water_west_raceway_canal',
      kind: 'water',
      socket: 'sock_west_raceway_water',
      at: Object.freeze([toLocalX(WEST_WHEEL_X), 0.45, toLocalZ(118)]),
    }),
    Object.freeze({
      id: 'text_furnace_chronicle_plaque',
      kind: 'text',
      socket: 'sock_bellows_ledger_plaque',
      at: Object.freeze([toLocalX(60), toLocalY(FLOOR1 + 12), toLocalZ(HALL_Z1 + 2)]),
    }),
    Object.freeze({
      id: 'control_west_waterwheel',
      kind: 'control',
      socket: 'sock_west_wheel_clutch',
      node: WEST_WHEEL_NODE,
      at: Object.freeze([toLocalX(WEST_WHEEL_X), toLocalY(WHEEL_Y), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_east_waterwheel',
      kind: 'control',
      socket: 'sock_east_wheel_clutch',
      node: EAST_WHEEL_NODE,
      at: Object.freeze([toLocalX(EAST_WHEEL_X), toLocalY(WHEEL_Y), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'control_south_sluice_gate',
      kind: 'control',
      socket: 'sock_south_gate_lever',
      node: GATE_NODE,
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + 12), toLocalZ(GATE_GZ)]),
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

function buildBrazier(g, cx, cz, baseY, basaltMat, copperMat, ironMat) {
  g.box(cx - 2, baseY, cz - 2, cx + 2, baseY + 6, cz + 2, basaltMat, 'ashlar');
  g.box(cx - 3, baseY + 6, cz - 3, cx + 3, baseY + 6, cz + 3, ironMat, 'metal');
  g.box(cx - 3, baseY + 7, cz - 3, cx + 3, baseY + 9, cz + 3, copperMat, 'metal');
  g.clearBox(cx - 1, baseY + 8, cz - 1, cx + 1, baseY + 9, cz + 1);
  g.box(cx - 1, baseY + 8, cz - 1, cx + 1, baseY + 10, cz + 1, PAL.emberOrange, 'emissive_glow');
}

function carveArchWindowZ(g, cx, y0, y1, zWall, normalZ, trimMat, copperMat, ironMat, paneRecords) {
  g.clearBox(cx - 4, y0, zWall - 2, cx + 4, y1, zWall + 2);
  g.box(cx - 5, y0 - 1, zWall - 2, cx + 5, y0 - 1, zWall + 2, trimMat, 'ashlar');
  g.box(cx - 5, y1 + 1, zWall - 2, cx + 5, y1 + 1, zWall + 2, copperMat, 'metal');
  g.box(cx - 5, y0, zWall - 1, cx - 5, y1, zWall + 1, trimMat, 'ashlar');
  g.box(cx + 5, y0, zWall - 1, cx + 5, y1, zWall + 1, trimMat, 'ashlar');
  g.box(cx, y0, zWall, cx, y1, zWall, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(cx - 4, midY, zWall, cx + 4, midY, zWall, ironMat, 'metal');
  paneRecords.push({
    x: cx + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: zWall + 0.5,
    w: 0.85,
    h: +((y1 - y0 + 1) * VS).toFixed(3),
    rotY: normalZ > 0 ? 0 : +Math.PI.toFixed(5),
    tint: PAL.glassAmber,
  });
}

function carveArchWindowX(g, xWall, y0, y1, cz, normalX, trimMat, copperMat, ironMat, paneRecords) {
  g.clearBox(xWall - 2, y0, cz - 4, xWall + 2, y1, cz + 4);
  g.box(xWall - 2, y0 - 1, cz - 5, xWall + 2, y0 - 1, cz + 5, trimMat, 'ashlar');
  g.box(xWall - 2, y1 + 1, cz - 5, xWall + 2, y1 + 1, cz + 5, copperMat, 'metal');
  g.box(xWall - 1, y0, cz - 5, xWall + 1, y1, cz - 5, trimMat, 'ashlar');
  g.box(xWall - 1, y0, cz + 5, xWall + 1, y1, cz + 5, trimMat, 'ashlar');
  g.box(xWall, y0, cz, xWall, y1, cz, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(xWall, midY, cz - 4, xWall, midY, cz + 4, ironMat, 'metal');
  paneRecords.push({
    x: xWall + 0.5,
    y: (y0 + y1 + 1) * 0.5,
    z: cz + 0.5,
    w: 0.85,
    h: +((y1 - y0 + 1) * VS).toFixed(3),
    rotY: +(normalX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5).toFixed(5),
    tint: PAL.glassAmber,
  });
}

// =============================================================================
// MAIN STATIC COMPLEX VOXEL BUILDER
// =============================================================================

function buildComplexGrid(paneRecords) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  const basaltDark = paint('ashlar', PAL.basaltDark);
  const basaltMid = paint('ashlar', PAL.basaltMid);
  const graniteTrim = paint('ashlar', PAL.graniteTrim);
  const paleStone = paint('ashlar', PAL.paleStone);
  const rivetIron = paint('metal', PAL.rivetIron);
  const darkOak = paint('timber', PAL.darkOak);
  const timberMid = paint('timber', PAL.timberMid);
  const copperRed = paint('metal', PAL.copperRed);
  const copperPatina = paint('metal', PAL.copperPatina);
  const brassGold = paint('metal', PAL.brassGold);
  const slateRoof = paint('tile', PAL.slateRoof);
  const slateDark = paint('tile', PAL.slateDark);

  // =========================================================================
  // 1. GROUNDED BASALT APRON & TWIN DRY-CARVED WATERWHEEL RACEWAYS (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, basaltDark, 'ashlar');
  // Central cobblestone carriageway & plaza paving (y = FLOOR1)
  g.box(HALL_X0, FLOOR1, ENV_Z0, HALL_X1, FLOOR1, ENV_Z1, basaltMid, 'ashlar');
  g.box(64, FLOOR1, ENV_Z0, 95, FLOOR1, ENV_Z1, graniteTrim, 'ashlar');

  // Dry-carved West & East Waterwheel Raceway Canals (floor top at y = 1 -> 0.20m, rim at y = 6 -> 0.60m)
  g.clearBox(WEST_CANAL.x0, CANAL_FLOOR + 1, WEST_CANAL.z0, WEST_CANAL.x1, FLOOR1, WEST_CANAL.z1);
  g.clearBox(EAST_CANAL.x0, CANAL_FLOOR + 1, EAST_CANAL.z0, EAST_CANAL.x1, FLOOR1, EAST_CANAL.z1);

  // Outer stone quay parapets & north headrace intake chutes (feeding waterLayout flows)
  g.box(ENV_X0, FLOOR1 + 1, ENV_Z0, ENV_X0 + 3, FLOOR1 + 2, ENV_Z1, graniteTrim, 'ashlar');
  g.box(ENV_X1 - 3, FLOOR1 + 1, ENV_Z0, ENV_X1, FLOOR1 + 2, ENV_Z1, graniteTrim, 'ashlar');
  for (const cx of [WEST_WHEEL_X, EAST_WHEEL_X]) {
    g.box(cx - 5, FLOOR1 + 1, ENV_Z0, cx + 5, 16, ENV_Z0 + 6, basaltMid, 'ashlar');
    g.box(cx - 4, 15, ENV_Z0 + 4, cx + 4, 16, ENV_Z0 + 8, copperRed, 'metal');
    g.clearBox(cx - 3, 16, ENV_Z0 + 2, cx + 3, 17, ENV_Z0 + 8);
  }

  // Four grounded bronze plaza fire-braziers flanking South & North carriageway approaches
  for (const [bx, bz] of [[52, 124], [107, 124], [52, 12], [107, 12]]) {
    buildBrazier(g, bx, bz, FLOOR1 + 1, basaltMid, copperRed, rivetIron);
  }

  // =========================================================================
  // 2. TWO-STORY TRIUMPHAL FURNACE ARCH GATEHOUSE & TWIN CHIMNEY TOWERS
  // =========================================================================
  // 1F Heavy Basalt Masonry Shell (y = FLOOR1 + 1..FLOOR2 - 1)
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + 3, basaltMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - 3, HALL_X1, FLOOR2 - 1, HALL_Z1, basaltMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + 3, FLOOR2 - 1, HALL_Z1, basaltMid, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, basaltMid, 'ashlar');

  // Interior carriageway flank walls dividing central arch (X=64..95) from West/East bellows chambers
  g.box(61, FLOOR1 + 1, HALL_Z0 + 4, 63, FLOOR2 - 1, HALL_Z1 - 4, basaltDark, 'ashlar');
  g.box(96, FLOOR1 + 1, HALL_Z0 + 4, 98, FLOOR2 - 1, HALL_Z1 - 4, basaltDark, 'ashlar');

  // 2F Dressed Granite & Riveted-Copper Bellows Transmission Gallery Shell (y = FLOOR2..EAVES)
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + 3, graniteTrim, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - 3, HALL_X1, EAVES, HALL_Z1, graniteTrim, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + 3, EAVES, HALL_Z1, graniteTrim, 'ashlar');
  g.box(HALL_X1 - 3, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, graniteTrim, 'ashlar');

  // 2F Full-Span Hydraulic Transmission Gallery Slab (y = FLOOR2 - 1..FLOOR2)
  g.box(HALL_X0 + 4, FLOOR2 - 1, HALL_Z0 + 4, HALL_X1 - 4, FLOOR2, HALL_Z1 - 4, darkOak, 'timber');

  // Heavy riveted-iron & brass horizontal stringcourses & stepped corner buttresses
  for (const [px, pz] of [
    [HALL_X0 - 2, HALL_Z0 - 2],
    [HALL_X1 - 3, HALL_Z0 - 2],
    [HALL_X0 - 2, HALL_Z1 - 3],
    [HALL_X1 - 3, HALL_Z1 - 3],
  ]) {
    g.box(px, FLOOR1 + 1, pz, px + 5, EAVES + 1, pz + 5, basaltDark, 'ashlar');
    g.box(px - 1, FLOOR2 - 1, pz - 1, px + 6, FLOOR2 + 1, pz + 6, brassGold, 'metal');
    g.box(px - 1, EAVES - 2, pz - 1, px + 6, EAVES, pz + 6, copperRed, 'metal');
  }
  for (const [by, matFn, matKind] of [
    [FLOOR2 - 1, paleStone, 'ashlar'],
    [FLOOR2 + 1, brassGold, 'metal'],
    [EAVES - 2, rivetIron, 'metal'],
    [EAVES, copperRed, 'metal'],
  ]) {
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by, HALL_Z0 + 1, matFn, matKind);
    g.box(HALL_X0 - 1, by, HALL_Z1 - 1, HALL_X1 + 1, by, HALL_Z1 + 1, matFn, matKind);
    g.box(HALL_X0 - 1, by, HALL_Z0 - 1, HALL_X0 + 1, by, HALL_Z1 + 1, matFn, matKind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 1, HALL_X1 + 1, by, HALL_Z1 + 1, matFn, matKind);
  }
  // Vertical exterior pilasters framing the triumphal arch bay on South & North facades
  for (const u of [59, 98]) {
    g.box(u, FLOOR1 + 1, HALL_Z1, u + 2, EAVES, HALL_Z1 + 2, paleStone, 'ashlar');
    g.box(u, FLOOR1 + 1, HALL_Z0 - 2, u + 2, EAVES, HALL_Z0, paleStone, 'ashlar');
  }

  // =========================================================================
  // 3. CENTRAL THROUGH-CARRIAGEWAY ARCH & SIDE CHAMBER PORTALS
  // =========================================================================
  // Clear 3.2m wide x 3.0m tall central through-passage (X = 64..95, y = 7..36)
  g.clearBox(64, FLOOR1 + 1, HALL_Z0 - 2, 95, 36, HALL_Z1 + 2);
  // Semicircular spandrel corners & 3D projecting bronze-and-stone voussoir arch rings
  for (let dx = -16; dx <= 15; dx += 1) {
    const gx = MID_X + dx;
    const archY = Math.round(24 + Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.78);
    if (archY < 37) {
      g.box(gx, archY + 1, HALL_Z1 - 3, gx, 37, HALL_Z1, basaltMid, 'ashlar');
      g.box(gx, archY + 1, HALL_Z0, gx, 37, HALL_Z0 + 3, basaltMid, 'ashlar');
    }
    const ringMat = (dx & 3) === 0 ? brassGold : paleStone;
    const ringKind = (dx & 3) === 0 ? 'metal' : 'ashlar';
    g.box(gx, archY, HALL_Z1, gx, archY + 2, HALL_Z1 + 2, ringMat, ringKind);
    g.box(gx, archY, HALL_Z0 - 2, gx, archY + 2, HALL_Z0, ringMat, ringKind);
  }
  // Raised forged-iron portcullis teeth tucked at arch crown (y = 34..36, well above 2.6m clearance)
  for (let px = 67; px <= 92; px += 5) {
    g.box(px, 34, HALL_Z1 - 1, px + 1, 36, HALL_Z1, rivetIron, 'metal');
    g.box(px, 34, HALL_Z0, px + 1, 36, HALL_Z0 + 1, rivetIron, 'metal');
  }
  // Wide interior arched doorways from central carriageway into West & East 1F Bellows Chambers
  g.clearBox(60, FLOOR1 + 1, 60, 64, FLOOR1 + 26, 78);
  g.clearBox(95, FLOOR1 + 1, 60, 99, FLOOR1 + 26, 78);

  // =========================================================================
  // 4. TWIN IRON-BANDED BLAST-FURNACE CHIMNEY TOWERS (TRUE HOLLOW FLUES)
  // =========================================================================
  for (const [cx0, cx1] of [[30, 45], [114, 129]]) {
    const cz0 = 24;
    const cz1 = 39;
    const fcx0 = cx0 + 6;
    const fcx1 = cx0 + 9;
    const fcz0 = cz0 + 6;
    const fcz1 = cz0 + 9;
    g.box(cx0, FLOOR1 + 1, cz0, cx1, CHIMNEY_TOP, cz1, basaltDark, 'ashlar');
    // Riveted forged-iron & copper reinforcement bands up the chimney shaft
    for (let by = EAVES + 4; by <= CHIMNEY_TOP - 4; by += 10) {
      g.box(cx0 - 1, by, cz0 - 1, cx1 + 1, by + 1, cz1 + 1, rivetIron, 'metal');
      g.box(cx0 - 1, by + 2, cz0 - 1, cx1 + 1, by + 2, cz1 + 1, copperRed, 'metal');
    }
    // Flared cast-iron chimney crown
    g.box(cx0 - 2, CHIMNEY_TOP - 2, cz0 - 2, cx1 + 2, CHIMNEY_TOP, cz1 + 2, rivetIron, 'metal');
    // Continuous unobstructed hollow vertical smoke flue (y = FLOOR1 + 2..CHIMNEY_TOP + 2)
    g.clearBox(fcx0, FLOOR1 + 2, fcz0, fcx1, CHIMNEY_TOP + 2, fcz1);
    // 1F Furnace Firebox arch opening facing South into the bellows chamber + glowing ember bed
    g.clearBox(fcx0 - 1, FLOOR1 + 1, cz1 - 5, fcx1 + 1, FLOOR1 + 14, cz1 + 1);
    g.box(fcx0, FLOOR1 + 1, fcz0, fcx1, FLOOR1 + 4, fcz1, PAL.emberOrange, 'emissive_glow');
    g.box(fcx0 + 1, FLOOR1 + 5, fcz0 + 1, fcx1 - 1, FLOOR1 + 6, fcz1 - 1, PAL.flameGold, 'emissive_glow');
  }

  // =========================================================================
  // 5. CONTINUOUS 17-STEP INTERIOR STONE-AND-IRON STAIRCASE (1F -> 2F)
  // =========================================================================
  // Located in East 1F Bellows Chamber (X = 111..122, Z = 100 -> 50, clear of East chimney Z=24..39)
  // Leaves wide 1F entry landing South of Z=100 (Z=101..109) and 2F landing North of Z=50 (Z=40..49)
  g.clearBox(111, FLOOR2 - 1, 50, 122, EAVES - 1, 102);
  for (let i = 0; i < 17; i += 1) {
    const sz1 = 100 - i * 3;
    const sz0 = sz1 - 2;
    const sy = FLOOR1 + 2 * (i + 1); // 8..40 (flush with FLOOR2)
    g.box(111, FLOOR1 + 1, sz0, 122, sy - 1, sz1, basaltDark, 'ashlar');
    g.box(111, sy, sz0, 122, sy, sz1, timberMid, 'timber');
  }
  // 2F stairwell forged-iron safety railing seated cleanly on uncut 2F slab (X = 110, Z = 50..102)
  g.box(110, FLOOR2 + 1, 50, 110, FLOOR2 + 8, 102, rivetIron, 'metal');
  g.box(110, FLOOR2 + 9, 50, 110, FLOOR2 + 9, 102, brassGold, 'metal');

  // =========================================================================
  // 6. WATERWHEEL AXLE PILLOW-BLOCKS & 2F BELLOWS TRANSMISSION SHAFTING
  // =========================================================================
  // Forged-iron drive axles bridging West & East waterwheels into 1F wall pillow-blocks
  g.box(WEST_WHEEL_X + 3, WHEEL_Y - 1, MID_Z - 1, HALL_X0 + 6, WHEEL_Y + 1, MID_Z + 1, rivetIron, 'metal');
  g.box(HALL_X0 - 2, WHEEL_Y - 3, MID_Z - 3, HALL_X0 + 1, WHEEL_Y + 3, MID_Z + 3, brassGold, 'metal');
  g.box(HALL_X1 - 6, WHEEL_Y - 1, MID_Z - 1, EAST_WHEEL_X - 3, WHEEL_Y + 1, MID_Z + 1, rivetIron, 'metal');
  g.box(HALL_X1 - 1, WHEEL_Y - 3, MID_Z - 3, HALL_X1 + 2, WHEEL_Y + 3, MID_Z + 3, brassGold, 'metal');
  // 2F overhead bellows drive shaft & brass flywheels (high above 2F head height, y = FLOOR2 + 24..30)
  g.box(HALL_X0 + 4, FLOOR2 + 25, MID_Z - 1, HALL_X1 - 4, FLOOR2 + 27, MID_Z + 1, rivetIron, 'metal');
  for (const gx of [48, 80, 110]) {
    g.box(gx - 1, FLOOR2 + 22, MID_Z - 4, gx + 1, FLOOR2 + 30, MID_Z + 4, brassGold, 'metal');
  }

  // =========================================================================
  // 7. FOUR-FACADE ARCHED INDUSTRIAL WINDOWS (ALL CLEANLY CUT THROUGH)
  // =========================================================================
  for (const wx of [46, 113]) {
    carveArchWindowZ(g, wx, FLOOR1 + 10, FLOOR1 + 24, HALL_Z1 - 1, 1, paleStone, copperRed, rivetIron, paneRecords);
    carveArchWindowZ(g, wx, FLOOR2 + 10, FLOOR2 + 24, HALL_Z1 - 1, 1, paleStone, copperRed, rivetIron, paneRecords);
    carveArchWindowZ(g, wx, FLOOR1 + 10, FLOOR1 + 24, HALL_Z0 + 1, -1, paleStone, copperRed, rivetIron, paneRecords);
    carveArchWindowZ(g, wx, FLOOR2 + 10, FLOOR2 + 24, HALL_Z0 + 1, -1, paleStone, copperRed, rivetIron, paneRecords);
  }
  // 2F Central Arch Gallery Windows above South & North Portals
  carveArchWindowZ(g, MID_X, FLOOR2 + 10, FLOOR2 + 24, HALL_Z1 - 1, 1, paleStone, copperRed, rivetIron, paneRecords);
  carveArchWindowZ(g, MID_X, FLOOR2 + 10, FLOOR2 + 24, HALL_Z0 + 1, -1, paleStone, copperRed, rivetIron, paneRecords);
  // West & East Side Gallery Windows (flanking the waterwheels at Z=48 and Z=88)
  for (const wz of [48, 88]) {
    carveArchWindowX(g, HALL_X0 + 1, FLOOR2 + 10, FLOOR2 + 24, wz, -1, paleStone, copperRed, rivetIron, paneRecords);
    carveArchWindowX(g, HALL_X1 - 1, FLOOR2 + 10, FLOOR2 + 24, wz, 1, paleStone, copperRed, rivetIron, paneRecords);
  }

  // =========================================================================
  // 8. SOLID COPPER-AND-SLATE ROOF & ROOFTOP RED-COPPER FIRE CAULDRON
  // =========================================================================
  // Solid full-slice hipped industrial roof (y = EAVES..ROOF_TOP, zero slat gaps)
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 1) {
    const gy = EAVES + ry;
    const inset = Math.floor(ry * 1.45);
    const rx0 = HALL_X0 - 3 + inset;
    const rx1 = HALL_X1 + 3 - inset;
    const rz0 = HALL_Z0 - 3 + inset;
    const rz1 = HALL_Z1 + 3 - inset;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 4 === 0 ? copperPatina : (ry % 2 === 0 ? slateDark : slateRoof);
    const rKind = ry % 4 === 0 ? 'metal' : 'tile';
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, rKind);
  }
  // Re-clear twin chimney hollow flues through the roof layers so flues remain 100% open to sky
  for (const [cx0, cx1] of [[30, 45], [114, 129]]) {
    g.box(cx0, EAVES, 24, cx1, ROOF_TOP + 2, 39, basaltDark, 'ashlar');
    g.clearBox(cx0 + 6, EAVES, 30, cx0 + 9, CHIMNEY_TOP + 2, 33);
  }

  // Monumental Rooftop Red-Copper Fire Cauldron (y = ROOF_TOP..ROOF_TOP + 16, centered at MID_X, MID_Z)
  g.box(MID_X - 11, ROOF_TOP, MID_Z - 11, MID_X + 11, ROOF_TOP + 3, MID_Z + 11, basaltDark, 'ashlar');
  g.box(MID_X - 9, ROOF_TOP + 4, MID_Z - 9, MID_X + 9, ROOF_TOP + 7, MID_Z + 9, copperRed, 'metal');
  g.box(MID_X - 11, ROOF_TOP + 8, MID_Z - 11, MID_X + 11, ROOF_TOP + 11, MID_Z + 11, copperRed, 'metal');
  g.box(MID_X - 12, ROOF_TOP + 10, MID_Z - 12, MID_X + 12, ROOF_TOP + 11, MID_Z + 12, brassGold, 'metal');
  g.clearBox(MID_X - 7, ROOF_TOP + 9, MID_Z - 7, MID_X + 7, ROOF_TOP + 12, MID_Z + 7);
  // Blazing nocturnal furnace cauldron fire core (`emissive_glow` >= 6x4x6)
  g.box(MID_X - 6, ROOF_TOP + 9, MID_Z - 6, MID_X + 6, ROOF_TOP + 12, MID_Z + 6, PAL.emberOrange, 'emissive_glow');
  g.box(MID_X - 3, ROOF_TOP + 13, MID_Z - 3, MID_X + 3, ROOF_TOP + 16, MID_Z + 3, PAL.flameGold, 'emissive_glow');

  // Bracketed wrought-iron banner crossbars on South & North facades (supporting 4 clothParts)
  for (const bx of [59, 99]) {
    g.box(bx - 3, FLOOR2 + 24, HALL_Z1 + 1, bx + 4, FLOOR2 + 24, HALL_Z1 + 4, rivetIron, 'metal');
    g.box(bx - 3, FLOOR2 + 24, HALL_Z0 - 4, bx + 4, FLOOR2 + 24, HALL_Z0 - 1, rivetIron, 'metal');
  }
  // Archway wall sconce lanterns (`emissive_glow` 2x2x2)
  for (const lx of [60, 99]) {
    g.box(lx, FLOOR1 + 20, HALL_Z1 + 1, lx + 1, FLOOR1 + 21, HALL_Z1 + 2, PAL.lanternWarm, 'emissive_glow');
    g.box(lx, FLOOR1 + 20, HALL_Z0 - 2, lx + 1, FLOOR1 + 21, HALL_Z0 - 1, PAL.lanternWarm, 'emissive_glow');
  }

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildWaterwheelSubGrid() {
  // Local grid 10 x 30 x 30 centered on axle (y=15, z=15) -> radius 1.4m, height 2.9m
  const wg = new VoxelCraftGrid(10, 30, 30, { voxelSizeMeters: VS });
  const darkOak = paint('timber', PAL.darkOak);
  const brassGold = paint('metal', PAL.brassGold);
  const copperRed = paint('metal', PAL.copperRed);
  const rivetIron = paint('metal', PAL.rivetIron);

  const cy = 15;
  const cz = 15;
  const rOuter = 14;
  const rInner = 11;

  // Central iron-banded oak hub
  wg.box(1, cy - 3, cz - 3, 8, cy + 3, cz + 3, rivetIron, 'metal');
  wg.box(0, cy - 2, cz - 2, 9, cy + 2, cz + 2, brassGold, 'metal');

  // Dual wooden rims + brass outer tire
  for (let y = 1; y < 29; y += 1) {
    for (let z = 1; z < 29; z += 1) {
      const dist = Math.hypot(y - cy, z - cz);
      if (dist >= rInner && dist <= rOuter) {
        const rimMat = dist >= rOuter - 1 ? brassGold : darkOak;
        const rimKind = dist >= rOuter - 1 ? 'metal' : 'timber';
        wg.set(2, y, z, rimMat(2, y, z), rimKind);
        wg.set(7, y, z, rimMat(7, y, z), rimKind);
      }
    }
  }
  // 4 cross spokes + 12 copper-and-brass paddle blades bridging the two rims
  for (let k = 0; k < 12; k += 1) {
    const ang = (k * Math.PI * 2) / 12;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let r = 3; r <= rOuter; r += 1) {
      const py = Math.round(cy + sa * r);
      const pz = Math.round(cz + ca * r);
      if (k % 3 === 0) {
        wg.box(3, py, pz, 6, py, pz, darkOak, 'timber');
      }
      if (r >= rInner) {
        wg.box(2, py, pz, 7, py, pz, r >= rOuter - 1 ? brassGold : copperRed, 'metal');
      }
    }
  }
  return wg;
}

function buildSluiceGateSubGrid() {
  // Forged-iron & brass ceremonial gate leaf (8 x 24 x 3 -> 0.8m wide x 2.4m tall x 0.3m thick)
  const gg = new VoxelCraftGrid(8, 24, 3, { voxelSizeMeters: VS });
  const rivetIron = paint('metal', PAL.rivetIron);
  const brassGold = paint('metal', PAL.brassGold);
  const copperRed = paint('metal', PAL.copperRed);

  gg.box(0, 0, 0, 7, 23, 2, rivetIron, 'metal');
  gg.clearBox(2, 13, 0, 5, 20, 2);
  gg.box(3, 13, 1, 4, 20, 1, brassGold, 'metal');
  gg.box(0, 11, 0, 7, 12, 2, brassGold, 'metal');
  gg.box(0, 22, 0, 7, 23, 2, copperRed, 'metal');
  gg.box(0, 0, 0, 0, 23, 2, brassGold, 'metal');
  return gg;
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
  const g = buildComplexGrid(paneRecords);

  const westWheelGrid = buildWaterwheelSubGrid();
  const eastWheelGrid = buildWaterwheelSubGrid();
  const gateGrid = buildSluiceGateSubGrid();

  ctx?.inspectGrid?.(g, 'root');
  ctx?.inspectGrid?.(westWheelGrid, WEST_WHEEL_NODE);
  ctx?.inspectGrid?.(eastWheelGrid, EAST_WHEEL_NODE);
  ctx?.inspectGrid?.(gateGrid, GATE_NODE);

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

  // Four Ironvein crimson war banners suspended from wrought-iron crossbars (pin: 'top')
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([lx(59.5), ly(FLOOR2 + 23.5), lz(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(99.5), ly(FLOOR2 + 23.5), lz(HALL_Z1 + 3.5)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([lx(59.5), ly(FLOOR2 + 23.5), lz(HALL_Z0 - 3.5)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([lx(99.5), ly(FLOOR2 + 23.5), lz(HALL_Z0 - 3.5)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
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
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout,
  });

  // Attach real separable movable child submeshes (local vertices, ZERO double offset)
  const westWheelPos = [lx(WEST_WHEEL_X), ly(WHEEL_Y - 14.5), lz(MID_Z)];
  const westWheelPivot = [lx(WEST_WHEEL_X), ly(WHEEL_Y), lz(MID_Z)];
  attachKineticChild(handle, WEST_WHEEL_NODE, westWheelGrid, westWheelPos, westWheelPivot, effectiveCtx.lodLevel);

  const eastWheelPos = [lx(EAST_WHEEL_X), ly(WHEEL_Y - 14.5), lz(MID_Z)];
  const eastWheelPivot = [lx(EAST_WHEEL_X), ly(WHEEL_Y), lz(MID_Z)];
  attachKineticChild(handle, EAST_WHEEL_NODE, eastWheelGrid, eastWheelPos, eastWheelPivot, effectiveCtx.lodLevel);

  const gateWorldPos = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  const gatePivot = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  attachKineticChild(handle, GATE_NODE, gateGrid, gateWorldPos, gatePivot, effectiveCtx.lodLevel);

  return handle;
}

export default build;
