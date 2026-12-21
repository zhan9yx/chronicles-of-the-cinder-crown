/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_waterwheel_furnace_arch.js
 * Unified Variant B (VS = 0.0625m) Precision-Sculpted Complex Precinct Module:
 * `c9_cap_iv_waterwheel_furnace_arch` - 水力熔炉门
 * (Ironvein Waterwheel Bellows Furnace Arch Complex).
 *
 * In-place 6.25cm upgrade preserving 100% of original silhouette, twin dry-carved
 * waterwheel raceways (`fluidContainers`, `fluidSources`, `hydroRotors`), 2-story through-carriageway & bellows
 * gallery, continuous interior staircase, twin hollow-flue blast-furnace chimneys,
 * rooftop copper fire cauldron, 3 separable kinetic submeshes (`west_bellows_waterwheel`,
 * `east_bellows_waterwheel`, `furnace_sluice_gate`), 14 `glassPanes`, 4 `clothParts`,
 * and all top-level static exports.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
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

export const entryId = 'c9_cap_iv_waterwheel_furnace_arch';

const VS = 0.0625; // 62.5mm unified Variant B precision craft
const S = 1.6;
const sc = (n) => Math.round(n * S);

const GRID_W = sc(160); // 256 (16.0m)
const GRID_H = sc(144); // 230 (14.375m)
const GRID_D = sc(136); // 218 (13.625m)

// Symmetric occupied envelope
const ENV_X0 = sc(4); // 6
const ENV_X1 = sc(155); // 248
const ENV_Z0 = sc(4); // 6
const ENV_Z1 = sc(131); // 210
const OCC_CX = (ENV_X0 + ENV_X1 + 1) * 0.5;
const OCC_CZ = (ENV_Z0 + ENV_Z1 + 1) * 0.5;

// Elevations (62.5mm voxel units)
const GRADE = 0; // 0.00m solid basalt base (bufMinY === 0)
const CANAL_FLOOR = 2; // 0.1875m top of dry-carved raceway stone bed
const FLOOR1 = sc(6); // 10 (0.625m central carriageway & 1F furnace hall deck)
const FLOOR2 = sc(40); // 64 (4.00m 2F hydraulic bellows transmission gallery; rise = 54 = 18 x 3)
const EAVES = sc(74); // 118 (7.375m copper-and-slate roof eave plate)
const ROOF_TOP = sc(98); // 157 (9.8125m roof crown deck carrying rooftop copper fire cauldron)
const CHIMNEY_TOP = sc(134); // 214 (13.375m twin blast-furnace chimney crowns)

// Main Triumphal Furnace Arch Gatehouse footprint
const HALL_X0 = sc(30); // 48
const HALL_X1 = sc(129); // 206
const HALL_Z0 = sc(22); // 35
const HALL_Z1 = sc(113); // 181
const MID_X = sc(80); // 128
const MID_Z = sc(68); // 109

// Twin dry-carved masonry waterwheel raceways (zero baked water voxels)
const WEST_CANAL = Object.freeze({ x0: sc(8), x1: sc(25), z0: sc(8), z1: sc(127) });
const EAST_CANAL = Object.freeze({ x0: sc(134), x1: sc(151), z0: sc(8), z1: sc(127) });

// Movable child submesh anchors (grid coordinates)
const WEST_WHEEL_NODE = 'west_bellows_waterwheel';
const EAST_WHEEL_NODE = 'east_bellows_waterwheel';
const WHEEL_Y = sc(20); // 32 (2.00m axle height)
const WEST_WHEEL_X = sc(17); // 27
const EAST_WHEEL_X = sc(143); // 229

const GATE_NODE = 'furnace_sluice_gate';
const GATE_GX = sc(100); // 160
const GATE_GY = FLOOR1 + 2;
const GATE_GZ = HALL_Z1 + 5;

function toLocalX(gx, cx = OCC_CX) {
  return +((gx - cx) * VS).toFixed(4);
}
function toLocalY(gy, minY = GRADE) {
  return +((gy - minY) * VS).toFixed(4);
}
function toLocalZ(gz, cz = OCC_CZ) {
  return +((gz - cz) * VS).toFixed(4);
}

// Ironvein Royal Hold palette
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

function lowFreqWeather(baseFn, dampH = 26) {
  return (x, y, z) => {
    const qx = x & ~1;
    const qy = y & ~1;
    const qz = z & ~1;
    const hex = typeof baseFn === 'function' ? baseFn(qx, qy, qz) : baseFn;
    const by = qy >> 2;
    const damp = qy < dampH ? -0.07 * (1 - (by * 4) / dampH) : 0;
    const drift = (((((qx >> 3) * 3 + by * 5 + (qz >> 3) * 7) % 5) - 2) * 0.011);
    return shadeColorHex(hex, 1 + damp + drift);
  };
}

// =============================================================================
// TOP-LEVEL STATIC EXPORTS (readAtomicSpec & dry hydraulic metadata without build())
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_west_waterwheel_raceway',
    closedShell: true,
    initialMass: 0,
    capacityL: 10450,
    spillRimY: toLocalY(FLOOR1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'port_west_raceway_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLocalX(WEST_WHEEL_X), y: toLocalY(FLOOR1), z: toLocalZ(sc(14)) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
      Object.freeze({
        id: 'port_west_raceway_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(WEST_WHEEL_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: 'port_west_raceway_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toLocalX(WEST_WHEEL_X), y: toLocalY(CANAL_FLOOR + 2), z: toLocalZ(WEST_CANAL.z1) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.35,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_east_waterwheel_raceway',
    closedShell: true,
    initialMass: 0,
    capacityL: 10450,
    spillRimY: toLocalY(FLOOR1),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'port_east_raceway_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toLocalX(EAST_WHEEL_X), y: toLocalY(FLOOR1), z: toLocalZ(sc(14)) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.65,
      }),
      Object.freeze({
        id: 'port_east_raceway_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toLocalX(EAST_WHEEL_X), y: toLocalY(FLOOR1), z: toLocalZ(MID_Z) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: 'port_east_raceway_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toLocalX(EAST_WHEEL_X), y: toLocalY(CANAL_FLOOR + 2), z: toLocalZ(EAST_CANAL.z1) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.35,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_west_headrace_chute',
    kind: 'headrace_chute',
    targetContainerId: 'fc_west_waterwheel_raceway',
    localPos: Object.freeze({ x: toLocalX(WEST_WHEEL_X), y: 1.6, z: toLocalZ(sc(10)) }),
    direction: Object.freeze({ x: 0, y: -0.35, z: 0.9367 }),
    flowRateLs: 18.0,
    allowedKinds: Object.freeze(['water']),
  }),
  Object.freeze({
    id: 'fs_east_headrace_chute',
    kind: 'headrace_chute',
    targetContainerId: 'fc_east_waterwheel_raceway',
    localPos: Object.freeze({ x: toLocalX(EAST_WHEEL_X), y: 1.6, z: toLocalZ(sc(10)) }),
    direction: Object.freeze({ x: 0, y: -0.35, z: 0.9367 }),
    flowRateLs: 18.0,
    allowedKinds: Object.freeze(['water']),
  }),
]);

export const hydroRotors = Object.freeze([
  Object.freeze({
    id: 'hr_west_bellows_waterwheel',
    node: WEST_WHEEL_NODE,
    containerId: 'fc_west_waterwheel_raceway',
    pivot: Object.freeze({ x: toLocalX(WEST_WHEEL_X), y: toLocalY(WHEEL_Y), z: toLocalZ(MID_Z) }),
    axis: Object.freeze({ x: 1, y: 0, z: 0 }),
    bladeRadiusM: +(sc(14) * VS).toFixed(4),
    bucketCount: 12,
  }),
  Object.freeze({
    id: 'hr_east_bellows_waterwheel',
    node: EAST_WHEEL_NODE,
    containerId: 'fc_east_waterwheel_raceway',
    pivot: Object.freeze({ x: toLocalX(EAST_WHEEL_X), y: toLocalY(WHEEL_Y), z: toLocalZ(MID_Z) }),
    axis: Object.freeze({ x: 1, y: 0, z: 0 }),
    bladeRadiusM: +(sc(14) * VS).toFixed(4),
    bucketCount: 12,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '水力熔炉门',
  nameEn: 'Waterwheel Bellows Furnace Arch',
  capitalKey: 'ironvein',
  buildingRole: 'furnace_archway',
  throughPassage: true,
  stories: 2,
  voxelSizeMeters: VS,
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
  fluidContainers,
  fluidSources,
  hydroRotors,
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
      stepCount: 18,
      widthMeters: 1.2,
      start: Object.freeze([toLocalX(sc(116)), toLocalY(FLOOR1), toLocalZ(sc(100))]),
      end: Object.freeze([toLocalX(sc(116)), toLocalY(FLOOR2), toLocalZ(sc(55))]),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'furnace_arch_carriageway_and_chambers_1f',
      name: '熔炉拱道与双侧鼓风炉室',
      story: 1,
      floorY: toLocalY(FLOOR1),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 6),
        maxX: toLocalX(HALL_X1 - 6),
        minZ: toLocalZ(HALL_Z0 + 6),
        maxZ: toLocalZ(HALL_Z1 - 6),
      }),
    }),
    Object.freeze({
      id: 'hydraulic_bellows_transmission_gallery_2f',
      name: '二层水力鼓风传动长廊',
      story: 2,
      floorY: toLocalY(FLOOR2),
      bounds: Object.freeze({
        minX: toLocalX(HALL_X0 + 6),
        maxX: toLocalX(HALL_X1 - 6),
        minZ: toLocalZ(HALL_Z0 + 6),
        maxZ: toLocalZ(HALL_Z1 - 6),
      }),
    }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_blast_furnace_hearth',
        position: Object.freeze([toLocalX(sc(37)), toLocalY(FLOOR1 + 3), toLocalZ(sc(31))]),
        flueTopY: toLocalY(CHIMNEY_TOP),
      }),
      Object.freeze({
        id: 'east_blast_furnace_hearth',
        position: Object.freeze([toLocalX(sc(121)), toLocalY(FLOOR1 + 3), toLocalZ(sc(31))]),
        flueTopY: toLocalY(CHIMNEY_TOP),
      }),
    ]),
  }),
  furnitureZones: Object.freeze([]),
  fluidContainers,
  fluidSources,
  hydroRotors,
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
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(10)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 - sc(10)) }) }),
    }),
    Object.freeze({
      id: 'sock_west_smelting_hearth',
      label: '西侧高炉熔炼炉口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(46)), y: toLocalY(FLOOR1), z: toLocalZ(sc(46)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(38)), y: toLocalY(FLOOR1 + sc(4)), z: toLocalZ(sc(38)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(48)), y: toLocalY(FLOOR1), z: toLocalZ(sc(48)) }) }),
    }),
    Object.freeze({
      id: 'sock_east_smelting_hearth',
      label: '东侧高炉熔炼炉口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(113)), y: toLocalY(FLOOR1), z: toLocalZ(sc(46)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(121)), y: toLocalY(FLOOR1 + sc(4)), z: toLocalZ(sc(38)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(111)), y: toLocalY(FLOOR1), z: toLocalZ(sc(48)) }) }),
    }),
    Object.freeze({
      id: 'sock_west_raceway_water',
      label: '西侧水轮石渠取水口',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(28)), y: toLocalY(FLOOR1), z: toLocalZ(sc(118)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(24)), y: toLocalY(FLOOR1), z: toLocalZ(sc(118)) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(30)), y: toLocalY(FLOOR1), z: toLocalZ(sc(120)) }) }),
    }),
    Object.freeze({
      id: 'sock_bellows_ledger_plaque',
      label: '铁脉水力鼓风铭碑',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(60)), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(8)) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(60)), y: toLocalY(FLOOR1 + sc(12)), z: toLocalZ(HALL_Z1 + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(60)), y: toLocalY(FLOOR1), z: toLocalZ(HALL_Z1 + sc(10)) }) }),
    }),
    Object.freeze({
      id: 'sock_west_wheel_clutch',
      label: '西水轮鼓风离合闸',
      part: WEST_WHEEL_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(38)), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(34)), y: toLocalY(FLOOR2 + sc(10)), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(40)), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'sock_east_wheel_clutch',
      label: '东水轮鼓风离合闸',
      part: EAST_WHEEL_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(121)), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(125)), y: toLocalY(FLOOR2 + sc(10)), z: toLocalZ(MID_Z) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(sc(119)), y: toLocalY(FLOOR2), z: toLocalZ(MID_Z) }) }),
    }),
    Object.freeze({
      id: 'sock_south_gate_lever',
      label: '拱门锻铁闸扉绞柄',
      part: GATE_NODE,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 6), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX), y: toLocalY(FLOOR1 + sc(10)), z: toLocalZ(GATE_GZ) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(GATE_GX + 10), y: toLocalY(FLOOR1), z: toLocalZ(GATE_GZ + 13) }) }),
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
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + sc(14)), toLocalZ(HALL_Z1)]),
    }),
    Object.freeze({
      id: 'hearth_west_blast_furnace',
      kind: 'station',
      domain: 'smelting',
      socket: 'sock_west_smelting_hearth',
      at: Object.freeze([toLocalX(sc(38)), toLocalY(FLOOR1 + sc(4)), toLocalZ(sc(32))]),
    }),
    Object.freeze({
      id: 'hearth_east_blast_furnace',
      kind: 'station',
      domain: 'smelting',
      socket: 'sock_east_smelting_hearth',
      at: Object.freeze([toLocalX(sc(121)), toLocalY(FLOOR1 + sc(4)), toLocalZ(sc(32))]),
    }),
    Object.freeze({
      id: 'water_west_raceway_canal',
      kind: 'water',
      socket: 'sock_west_raceway_water',
      at: Object.freeze([toLocalX(WEST_WHEEL_X), 0.45, toLocalZ(sc(118))]),
    }),
    Object.freeze({
      id: 'text_furnace_chronicle_plaque',
      kind: 'text',
      socket: 'sock_bellows_ledger_plaque',
      at: Object.freeze([toLocalX(sc(60)), toLocalY(FLOOR1 + sc(12)), toLocalZ(HALL_Z1 + 3)]),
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
      at: Object.freeze([toLocalX(GATE_GX), toLocalY(FLOOR1 + sc(12)), toLocalZ(GATE_GZ)]),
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
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 10, cz + 3, basaltMat, 'ashlar');
  g.box(cx - 5, baseY + 10, cz - 5, cx + 5, baseY + 10, cz + 5, ironMat, 'metal');
  g.box(cx - 5, baseY + 11, cz - 5, cx + 5, baseY + 14, cz + 5, copperMat, 'metal');
  g.clearBox(cx - 2, baseY + 12, cz - 2, cx + 2, baseY + 14, cz + 2);
  g.box(cx - 2, baseY + 12, cz - 2, cx + 2, baseY + 16, cz + 2, PAL.emberOrange, 'emissive_glow');
}

function carveArchWindowZ(g, cx, y0, y1, zWall, normalZ, trimMat, copperMat, ironMat, paneRecords) {
  const hw = 6;
  g.clearBox(cx - hw, y0, zWall - 3, cx + hw, y1, zWall + 3);
  g.box(cx - hw - 2, y0 - 2, zWall - 3, cx + hw + 2, y0 - 1, zWall + 3, trimMat, 'ashlar');
  g.box(cx - hw - 2, y1 + 1, zWall - 3, cx + hw + 2, y1 + 2, zWall + 3, copperMat, 'metal');
  g.box(cx - hw - 2, y0, zWall - 2, cx - hw - 1, y1, zWall + 2, trimMat, 'ashlar');
  g.box(cx + hw + 1, y0, zWall - 2, cx + hw + 2, y1, zWall + 2, trimMat, 'ashlar');
  g.box(cx, y0, zWall, cx, y1, zWall, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(cx - hw, midY, zWall, cx + hw, midY, zWall, ironMat, 'metal');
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
  const hw = 6;
  g.clearBox(xWall - 3, y0, cz - hw, xWall + 3, y1, cz + hw);
  g.box(xWall - 3, y0 - 2, cz - hw - 2, xWall + 3, y0 - 1, cz + hw + 2, trimMat, 'ashlar');
  g.box(xWall - 3, y1 + 1, cz - hw - 2, xWall + 3, y1 + 2, cz + hw + 2, copperMat, 'metal');
  g.box(xWall - 2, y0, cz - hw - 2, xWall + 2, y1, cz - hw - 1, trimMat, 'ashlar');
  g.box(xWall - 2, y0, cz + hw + 1, xWall + 2, y1, cz + hw + 2, trimMat, 'ashlar');
  g.box(xWall, y0, cz, xWall, y1, cz, ironMat, 'metal');
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(xWall, midY, cz - hw, xWall, midY, cz + hw, ironMat, 'metal');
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

  const basaltDark = lowFreqWeather(paint('ashlar', PAL.basaltDark), 28);
  const basaltMid = lowFreqWeather(paint('ashlar', PAL.basaltMid), 26);
  const graniteTrim = lowFreqWeather(paint('ashlar', PAL.graniteTrim), 22);
  const paleStone = lowFreqWeather(paint('ashlar', PAL.paleStone), 20);
  const rivetIron = lowFreqWeather(paint('metal', PAL.rivetIron), 18);
  const darkOak = lowFreqWeather(paint('timber', PAL.darkOak), 18);
  const timberMid = lowFreqWeather(paint('timber', PAL.timberMid), 18);
  const copperRed = lowFreqWeather(paint('metal', PAL.copperRed), 16);
  const copperPatina = lowFreqWeather(paint('metal', PAL.copperPatina), 14);
  const brassGold = lowFreqWeather(paint('metal', PAL.brassGold), 14);
  const slateRoof = lowFreqWeather(paint('tile', PAL.slateRoof), 14);
  const slateDark = lowFreqWeather(paint('tile', PAL.slateDark), 14);

  // =========================================================================
  // 1. GROUNDED BASALT APRON & TWIN DRY-CARVED WATERWHEEL RACEWAYS (minY = 0)
  // =========================================================================
  g.box(ENV_X0, GRADE, ENV_Z0, ENV_X1, FLOOR1, ENV_Z1, basaltDark, 'ashlar');
  g.box(HALL_X0, FLOOR1, ENV_Z0, HALL_X1, FLOOR1, ENV_Z1, basaltMid, 'ashlar');
  g.box(sc(64), FLOOR1, ENV_Z0, sc(95), FLOOR1, ENV_Z1, graniteTrim, 'ashlar');

  // Dry-carved West & East Waterwheel Raceway Canals
  g.clearBox(WEST_CANAL.x0, CANAL_FLOOR + 1, WEST_CANAL.z0, WEST_CANAL.x1, FLOOR1, WEST_CANAL.z1);
  g.clearBox(EAST_CANAL.x0, CANAL_FLOOR + 1, EAST_CANAL.z0, EAST_CANAL.x1, FLOOR1, EAST_CANAL.z1);

  // Outer stone quay parapets & north headrace intake chutes
  g.box(ENV_X0, FLOOR1 + 1, ENV_Z0, ENV_X0 + 5, FLOOR1 + 3, ENV_Z1, graniteTrim, 'ashlar');
  g.box(ENV_X1 - 5, FLOOR1 + 1, ENV_Z0, ENV_X1, FLOOR1 + 3, ENV_Z1, graniteTrim, 'ashlar');
  for (const cx of [WEST_WHEEL_X, EAST_WHEEL_X]) {
    g.box(cx - 8, FLOOR1 + 1, ENV_Z0, cx + 8, sc(16), ENV_Z0 + 10, basaltMid, 'ashlar');
    g.box(cx - 6, sc(15), ENV_Z0 + 6, cx + 6, sc(16), ENV_Z0 + 13, copperRed, 'metal');
    g.clearBox(cx - 5, sc(16), ENV_Z0 + 3, cx + 5, sc(17) + 1, ENV_Z0 + 13);
  }

  // Four grounded bronze plaza fire-braziers flanking South & North carriageway approaches
  for (const [bx, bz] of [[sc(52), sc(124)], [sc(107), sc(124)], [sc(52), sc(12)], [sc(107), sc(12)]]) {
    buildBrazier(g, bx, bz, FLOOR1 + 1, basaltMid, copperRed, rivetIron);
  }

  // =========================================================================
  // 2. TWO-STORY TRIUMPHAL FURNACE ARCH GATEHOUSE & TWIN CHIMNEY TOWERS
  // =========================================================================
  const wallT = 5;
  // 1F Heavy Basalt Masonry Shell
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z0 + wallT, basaltMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z1 - wallT, HALL_X1, FLOOR2 - 1, HALL_Z1, basaltMid, 'ashlar');
  g.box(HALL_X0, FLOOR1 + 1, HALL_Z0, HALL_X0 + wallT, FLOOR2 - 1, HALL_Z1, basaltMid, 'ashlar');
  g.box(HALL_X1 - wallT, FLOOR1 + 1, HALL_Z0, HALL_X1, FLOOR2 - 1, HALL_Z1, basaltMid, 'ashlar');

  // Interior carriageway flank walls
  g.box(sc(61), FLOOR1 + 1, HALL_Z0 + 6, sc(63), FLOOR2 - 1, HALL_Z1 - 6, basaltDark, 'ashlar');
  g.box(sc(96), FLOOR1 + 1, HALL_Z0 + 6, sc(98), FLOOR2 - 1, HALL_Z1 - 6, basaltDark, 'ashlar');

  // 2F Dressed Granite & Riveted-Copper Bellows Transmission Gallery Shell
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z0 + wallT, graniteTrim, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z1 - wallT, HALL_X1, EAVES, HALL_Z1, graniteTrim, 'ashlar');
  g.box(HALL_X0, FLOOR2, HALL_Z0, HALL_X0 + wallT, EAVES, HALL_Z1, graniteTrim, 'ashlar');
  g.box(HALL_X1 - wallT, FLOOR2, HALL_Z0, HALL_X1, EAVES, HALL_Z1, graniteTrim, 'ashlar');

  // 2F Full-Span Hydraulic Transmission Gallery Slab
  g.box(HALL_X0 + 6, FLOOR2 - 2, HALL_Z0 + 6, HALL_X1 - 6, FLOOR2, HALL_Z1 - 6, darkOak, 'timber');

  // Heavy riveted-iron & brass horizontal stringcourses & stepped corner buttresses
  for (const [px, pz] of [
    [HALL_X0 - 3, HALL_Z0 - 3],
    [HALL_X1 - 5, HALL_Z0 - 3],
    [HALL_X0 - 3, HALL_Z1 - 5],
    [HALL_X1 - 5, HALL_Z1 - 5],
  ]) {
    g.box(px, FLOOR1 + 1, pz, px + 8, EAVES + 2, pz + 8, basaltDark, 'ashlar');
    g.box(px - 1, FLOOR2 - 2, pz - 1, px + 9, FLOOR2 + 2, pz + 9, brassGold, 'metal');
    g.box(px - 1, EAVES - 3, pz - 1, px + 9, EAVES, pz + 9, copperRed, 'metal');
  }
  for (const [by, matFn, matKind] of [
    [FLOOR2 - 2, paleStone, 'ashlar'],
    [FLOOR2 + 1, brassGold, 'metal'],
    [EAVES - 3, rivetIron, 'metal'],
    [EAVES, copperRed, 'metal'],
  ]) {
    g.box(HALL_X0 - 2, by, HALL_Z0 - 2, HALL_X1 + 2, by + 1, HALL_Z0 + 1, matFn, matKind);
    g.box(HALL_X0 - 2, by, HALL_Z1 - 1, HALL_X1 + 2, by + 1, HALL_Z1 + 2, matFn, matKind);
    g.box(HALL_X0 - 2, by, HALL_Z0 - 2, HALL_X0 + 1, by + 1, HALL_Z1 + 2, matFn, matKind);
    g.box(HALL_X1 - 1, by, HALL_Z0 - 2, HALL_X1 + 2, by + 1, HALL_Z1 + 2, matFn, matKind);
  }

  // ArchitecturalRelief steppedPiers & archRings on all 4 facades
  const southFrame = wallFrame(g, 'front', HALL_Z1);
  const northFrame = wallFrame(g, 'rear', HALL_Z0);
  const westFrame = wallFrame(g, 'left', HALL_X0);
  const eastFrame = wallFrame(g, 'right', HALL_X1);

  for (const u of [sc(59), sc(98)]) {
    steppedPier(southFrame, { center: u + 1, base: FLOOR1 + 1, spring: EAVES - 3, half: 4, stone: paleStone, trim: brassGold });
    steppedPier(northFrame, { center: u + 1, base: FLOOR1 + 1, spring: EAVES - 3, half: 4, stone: paleStone, trim: brassGold });
  }
  for (const cz of [sc(58), sc(78)]) {
    steppedPier(westFrame, { center: cz, base: FLOOR1 + 1, spring: EAVES - 3, half: 3, stone: basaltDark, trim: brassGold });
    steppedPier(eastFrame, { center: cz, base: FLOOR1 + 1, spring: EAVES - 3, half: 3, stone: basaltDark, trim: brassGold });
  }

  // =========================================================================
  // 3. CENTRAL THROUGH-CARRIAGEWAY ARCH & SIDE CHAMBER PORTALS
  // =========================================================================
  const archX0 = sc(64);
  const archX1 = sc(95);
  const archTopY = sc(36);
  g.clearBox(archX0, FLOOR1 + 1, HALL_Z0 - 3, archX1, archTopY, HALL_Z1 + 3);
  // Monumental 6.25cm archRing crowning South & North triumphal carriageway portals
  archRing(southFrame, {
    center: MID_X,
    spring: sc(24),
    radius: 26,
    thickness: 5,
    depth: 5,
    stone: paleStone,
    joint: basaltDark,
    key: brassGold,
  });
  archRing(northFrame, {
    center: MID_X,
    spring: sc(24),
    radius: 26,
    thickness: 5,
    depth: 5,
    stone: paleStone,
    joint: basaltDark,
    key: brassGold,
  });
  // Re-clear lower rectangular carriageway so passage stays 100% unobstructed
  g.clearBox(archX0, FLOOR1 + 1, HALL_Z0 - 4, archX1, sc(24), HALL_Z1 + 4);

  // Raised forged-iron portcullis teeth tucked at arch crown
  for (let px = sc(67); px <= sc(92); px += 8) {
    g.box(px, sc(34), HALL_Z1 - 2, px + 2, archTopY, HALL_Z1, rivetIron, 'metal');
    g.box(px, sc(34), HALL_Z0, px + 2, archTopY, HALL_Z0 + 2, rivetIron, 'metal');
  }
  // Wide interior arched doorways from central carriageway into West & East 1F Bellows Chambers
  g.clearBox(sc(60), FLOOR1 + 1, sc(60), sc(64), FLOOR1 + sc(26), sc(78));
  g.clearBox(sc(95), FLOOR1 + 1, sc(60), sc(99), FLOOR1 + sc(26), sc(78));

  // =========================================================================
  // 4. TWIN IRON-BANDED BLAST-FURNACE CHIMNEY TOWERS (TRUE HOLLOW FLUES)
  // =========================================================================
  for (const [cx0, cx1] of [[sc(30), sc(45)], [sc(114), sc(129)]]) {
    const cz0 = sc(24);
    const cz1 = sc(39);
    const fcx0 = cx0 + sc(6);
    const fcx1 = cx0 + sc(9);
    const fcz0 = cz0 + sc(6);
    const fcz1 = cz0 + sc(9);
    g.box(cx0, FLOOR1 + 1, cz0, cx1, CHIMNEY_TOP, cz1, basaltDark, 'ashlar');
    for (let by = EAVES + 6; by <= CHIMNEY_TOP - 6; by += 16) {
      g.box(cx0 - 2, by, cz0 - 2, cx1 + 2, by + 2, cz1 + 2, rivetIron, 'metal');
      g.box(cx0 - 2, by + 3, cz0 - 2, cx1 + 2, by + 4, cz1 + 2, copperRed, 'metal');
    }
    // Stepped flared cast-iron chimney crown
    g.box(cx0 - 2, CHIMNEY_TOP - 6, cz0 - 2, cx1 + 2, CHIMNEY_TOP - 4, cz1 + 2, copperRed, 'metal');
    g.box(cx0 - 3, CHIMNEY_TOP - 3, cz0 - 3, cx1 + 3, CHIMNEY_TOP, cz1 + 3, rivetIron, 'metal');
    g.clearBox(fcx0, FLOOR1 + 3, fcz0, fcx1, CHIMNEY_TOP + 3, fcz1);
    // 1F Furnace Firebox arch opening facing South + glowing ember bed
    g.clearBox(fcx0 - 2, FLOOR1 + 1, cz1 - 8, fcx1 + 2, FLOOR1 + sc(14), cz1 + 2);
    g.box(fcx0, FLOOR1 + 1, fcz0, fcx1, FLOOR1 + 6, fcz1, PAL.emberOrange, 'emissive_glow');
    g.box(fcx0 + 1, FLOOR1 + 7, fcz0 + 1, fcx1 - 1, FLOOR1 + 9, fcz1 - 1, PAL.flameGold, 'emissive_glow');
  }

  // =========================================================================
  // 5. CONTINUOUS 18-STEP INTERIOR STONE-AND-IRON STAIRCASE (1F -> 2F)
  // =========================================================================
  const stX0 = sc(111); // 178
  const stX1 = sc(122); // 195
  const stZStart = sc(100); // 160
  const stZEnd = stZStart - 18 * 4 + 1; // 89
  g.clearBox(stX0, FLOOR2 - 2, stZEnd, stX1, EAVES - 2, stZStart + 3);
  for (let i = 0; i < 18; i += 1) {
    const sz1 = stZStart - i * 4;
    const sz0 = sz1 - 3;
    const sy = FLOOR1 + 3 * (i + 1); // 13..64 (flush with FLOOR2)
    g.box(stX0, FLOOR1 + 1, sz0, stX1, sy - 1, sz1, basaltDark, 'ashlar');
    g.box(stX0, sy, sz0, stX1, sy, sz1, timberMid, 'timber');
  }
  // 2F stairwell forged-iron safety railing seated cleanly on uncut 2F slab
  g.box(stX0 - 2, FLOOR2 + 1, stZEnd, stX0 - 1, FLOOR2 + 13, stZStart + 3, rivetIron, 'metal');
  g.box(stX0 - 2, FLOOR2 + 14, stZEnd, stX0 - 1, FLOOR2 + 15, stZStart + 3, brassGold, 'metal');

  // =========================================================================
  // 6. WATERWHEEL AXLE PILLOW-BLOCKS & 2F BELLOWS TRANSMISSION SHAFTING
  // =========================================================================
  g.box(WEST_WHEEL_X + 5, WHEEL_Y - 2, MID_Z - 2, HALL_X0 + 10, WHEEL_Y + 2, MID_Z + 2, rivetIron, 'metal');
  g.box(HALL_X0 - 3, WHEEL_Y - 5, MID_Z - 5, HALL_X0 + 2, WHEEL_Y + 5, MID_Z + 5, brassGold, 'metal');
  g.box(HALL_X1 - 10, WHEEL_Y - 2, MID_Z - 2, EAST_WHEEL_X - 5, WHEEL_Y + 2, MID_Z + 2, rivetIron, 'metal');
  g.box(HALL_X1 - 2, WHEEL_Y - 5, MID_Z - 5, HALL_X1 + 3, WHEEL_Y + 5, MID_Z + 5, brassGold, 'metal');
  // 2F overhead bellows drive shaft & brass flywheels
  g.box(HALL_X0 + 6, FLOOR2 + sc(25), MID_Z - 2, HALL_X1 - 6, FLOOR2 + sc(27), MID_Z + 2, rivetIron, 'metal');
  for (const gx of [sc(48), MID_X, sc(110)]) {
    g.box(gx - 2, FLOOR2 + sc(22), MID_Z - 6, gx + 2, FLOOR2 + sc(30), MID_Z + 6, brassGold, 'metal');
  }

  // =========================================================================
  // 7. FOUR-FACADE ARCHED INDUSTRIAL WINDOWS (ALL CLEANLY CUT THROUGH)
  // =========================================================================
  for (const wx of [sc(46), sc(113)]) {
    carveArchWindowZ(g, wx, FLOOR1 + sc(10), FLOOR1 + sc(24), HALL_Z1 - 2, 1, paleStone, copperRed, rivetIron, paneRecords);
    carveArchWindowZ(g, wx, FLOOR2 + sc(10), FLOOR2 + sc(24), HALL_Z1 - 2, 1, paleStone, copperRed, rivetIron, paneRecords);
    carveArchWindowZ(g, wx, FLOOR1 + sc(10), FLOOR1 + sc(24), HALL_Z0 + 2, -1, paleStone, copperRed, rivetIron, paneRecords);
    carveArchWindowZ(g, wx, FLOOR2 + sc(10), FLOOR2 + sc(24), HALL_Z0 + 2, -1, paleStone, copperRed, rivetIron, paneRecords);
  }
  carveArchWindowZ(g, MID_X, FLOOR2 + sc(10), FLOOR2 + sc(24), HALL_Z1 - 2, 1, paleStone, copperRed, rivetIron, paneRecords);
  carveArchWindowZ(g, MID_X, FLOOR2 + sc(10), FLOOR2 + sc(24), HALL_Z0 + 2, -1, paleStone, copperRed, rivetIron, paneRecords);
  for (const wz of [sc(48), sc(88)]) {
    carveArchWindowX(g, HALL_X0 + 2, FLOOR2 + sc(10), FLOOR2 + sc(24), wz, -1, paleStone, copperRed, rivetIron, paneRecords);
    carveArchWindowX(g, HALL_X1 - 2, FLOOR2 + sc(10), FLOOR2 + sc(24), wz, 1, paleStone, copperRed, rivetIron, paneRecords);
  }

  // =========================================================================
  // 8. SOLID COPPER-AND-SLATE ROOF & ROOFTOP RED-COPPER FIRE CAULDRON
  // =========================================================================
  // Corbelled iron eave brackets around roofline
  for (let rx = HALL_X0 + 8; rx <= HALL_X1 - 8; rx += 14) {
    g.box(rx, EAVES - 4, HALL_Z1 + 1, rx + 2, EAVES - 1, HALL_Z1 + 4, rivetIron, 'metal');
    g.box(rx, EAVES - 4, HALL_Z0 - 4, rx + 2, EAVES - 1, HALL_Z0 - 1, rivetIron, 'metal');
  }
  for (let ry = 0; ry <= ROOF_TOP - EAVES; ry += 1) {
    const gy = EAVES + ry;
    const inset = Math.floor(ry * 1.45);
    const rx0 = HALL_X0 - 5 + inset;
    const rx1 = HALL_X1 + 5 - inset;
    const rz0 = HALL_Z0 - 5 + inset;
    const rz1 = HALL_Z1 + 5 - inset;
    if (rx0 > rx1 || rz0 > rz1) break;
    const rMat = ry % 6 === 0 ? copperPatina : (ry % 3 === 0 ? slateDark : slateRoof);
    const rKind = ry % 6 === 0 ? 'metal' : 'tile';
    g.box(rx0, gy, rz0, rx1, gy, rz1, rMat, rKind);
  }
  // Re-clear twin chimney hollow flues through the roof layers
  for (const [cx0, cx1] of [[sc(30), sc(45)], [sc(114), sc(129)]]) {
    g.box(cx0, EAVES, sc(24), cx1, ROOF_TOP + 3, sc(39), basaltDark, 'ashlar');
    g.clearBox(cx0 + sc(6), EAVES, sc(30), cx0 + sc(9), CHIMNEY_TOP + 3, sc(33));
  }

  // Monumental Rooftop Red-Copper Fire Cauldron
  g.box(MID_X - 18, ROOF_TOP, MID_Z - 18, MID_X + 18, ROOF_TOP + 5, MID_Z + 18, basaltDark, 'ashlar');
  g.box(MID_X - 14, ROOF_TOP + 6, MID_Z - 14, MID_X + 14, ROOF_TOP + 11, MID_Z + 14, copperRed, 'metal');
  g.box(MID_X - 18, ROOF_TOP + 12, MID_Z - 18, MID_X + 18, ROOF_TOP + 17, MID_Z + 18, copperRed, 'metal');
  g.box(MID_X - 19, ROOF_TOP + 16, MID_Z - 19, MID_X + 19, ROOF_TOP + 18, MID_Z + 19, brassGold, 'metal');
  g.clearBox(MID_X - 11, ROOF_TOP + 14, MID_Z - 11, MID_X + 11, ROOF_TOP + 19, MID_Z + 11);
  g.box(MID_X - 10, ROOF_TOP + 14, MID_Z - 10, MID_X + 10, ROOF_TOP + 19, MID_Z + 10, PAL.emberOrange, 'emissive_glow');
  g.box(MID_X - 5, ROOF_TOP + 20, MID_Z - 5, MID_X + 5, ROOF_TOP + 25, MID_Z + 5, PAL.flameGold, 'emissive_glow');

  // Bracketed wrought-iron banner crossbars on South & North facades
  for (const bx of [sc(59), sc(99)]) {
    g.box(bx - 5, FLOOR2 + sc(24), HALL_Z1 + 1, bx + 6, FLOOR2 + sc(24) + 1, HALL_Z1 + 6, rivetIron, 'metal');
    g.box(bx - 5, FLOOR2 + sc(24), HALL_Z0 - 6, bx + 6, FLOOR2 + sc(24) + 1, HALL_Z0 - 1, rivetIron, 'metal');
  }
  // Archway wall sconce lanterns
  for (const lx of [sc(60), sc(99)]) {
    g.box(lx, FLOOR1 + sc(20), HALL_Z1 + 1, lx + 2, FLOOR1 + sc(20) + 2, HALL_Z1 + 3, PAL.lanternWarm, 'emissive_glow');
    g.box(lx, FLOOR1 + sc(20), HALL_Z0 - 3, lx + 2, FLOOR1 + sc(20) + 2, HALL_Z0 - 1, PAL.lanternWarm, 'emissive_glow');
  }

  return g;
}

// =============================================================================
// REAL SEPARABLE MOVABLE CHILD SUBMESH GRIDS (LOCAL COORDS, ZERO DOUBLE OFFSET)
// =============================================================================

function buildWaterwheelSubGrid() {
  const wX = sc(10); // 16
  const wY = sc(30); // 48
  const wZ = sc(30); // 48
  const wg = new VoxelCraftGrid(wX, wY, wZ, { voxelSizeMeters: VS });
  const darkOak = lowFreqWeather(paint('timber', PAL.darkOak), 10);
  const brassGold = lowFreqWeather(paint('metal', PAL.brassGold), 10);
  const copperRed = lowFreqWeather(paint('metal', PAL.copperRed), 10);
  const rivetIron = lowFreqWeather(paint('metal', PAL.rivetIron), 10);

  const cy = Math.floor(wY * 0.5);
  const cz = Math.floor(wZ * 0.5);
  const rOuter = sc(14); // 22
  const rInner = sc(11); // 18

  wg.box(2, cy - 5, cz - 5, wX - 3, cy + 5, cz + 5, rivetIron, 'metal');
  wg.box(0, cy - 3, cz - 3, wX - 1, cy + 3, cz + 3, brassGold, 'metal');

  for (let y = 1; y < wY - 1; y += 1) {
    for (let z = 1; z < wZ - 1; z += 1) {
      const dist = Math.hypot(y - cy, z - cz);
      if (dist >= rInner && dist <= rOuter) {
        const rimMat = dist >= rOuter - 2 ? brassGold : darkOak;
        const rimKind = dist >= rOuter - 2 ? 'metal' : 'timber';
        wg.box(3, y, z, 4, y, z, rimMat, rimKind);
        wg.box(wX - 5, y, z, wX - 4, y, z, rimMat, rimKind);
      }
    }
  }
  for (let k = 0; k < 12; k += 1) {
    const ang = (k * Math.PI * 2) / 12;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let r = 5; r <= rOuter; r += 1) {
      const py = Math.round(cy + sa * r);
      const pz = Math.round(cz + ca * r);
      if (py < 0 || py >= wY || pz < 0 || pz >= wZ) continue;
      if (k % 3 === 0) {
        wg.box(5, py, pz, wX - 6, py, pz, darkOak, 'timber');
      }
      if (r >= rInner) {
        wg.box(3, py, pz, wX - 4, py, pz, r >= rOuter - 2 ? brassGold : copperRed, 'metal');
      }
    }
  }
  return wg;
}

function buildSluiceGateSubGrid() {
  const gX = sc(8); // 13
  const gY = sc(24); // 38
  const gZ = sc(3); // 5
  const gg = new VoxelCraftGrid(gX, gY, gZ, { voxelSizeMeters: VS });
  const rivetIron = lowFreqWeather(paint('metal', PAL.rivetIron), 10);
  const brassGold = lowFreqWeather(paint('metal', PAL.brassGold), 10);
  const copperRed = lowFreqWeather(paint('metal', PAL.copperRed), 10);

  gg.box(0, 0, 0, gX - 1, gY - 1, gZ - 1, rivetIron, 'metal');
  gg.clearBox(3, sc(13), 0, gX - 4, sc(20), gZ - 1);
  gg.box(5, sc(13), 1, gX - 6, sc(20), gZ - 2, brassGold, 'metal');
  gg.box(0, sc(11), 0, gX - 1, sc(12), gZ - 1, brassGold, 'metal');
  gg.box(0, gY - 3, 0, gX - 1, gY - 1, gZ - 1, copperRed, 'metal');
  gg.box(0, 0, 0, 1, gY - 1, gZ - 1, brassGold, 'metal');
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
    position: { x: px, y: py, z: pz },
    pivot: Object.freeze([...pivotLocal]),
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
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
      position: Object.freeze([lx(sc(59.5)), ly(FLOOR2 + sc(23.5)), lz(HALL_Z1 + 5.5)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([lx(sc(99.5)), ly(FLOOR2 + sc(23.5)), lz(HALL_Z1 + 5.5)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([lx(sc(59.5)), ly(FLOOR2 + sc(23.5)), lz(HALL_Z0 - 5.5)]),
      size: Object.freeze([0.85, 2.2]),
      rotation: Object.freeze([0, +Math.PI.toFixed(5), 0]),
      pin: 'top',
      tint: PAL.crimsonBanner,
      amplitude: 0.08,
      phase: 1.6,
    }),
    Object.freeze({
      position: Object.freeze([lx(sc(99.5)), ly(FLOOR2 + sc(23.5)), lz(HALL_Z0 - 5.5)]),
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
    fluidContainers,
    fluidSources,
    hydroRotors,
  });

  // Attach real separable movable child submeshes (local vertices, ZERO double offset)
  const wheelHalf = sc(14.5);
  const westWheelPos = [lx(WEST_WHEEL_X), ly(WHEEL_Y - wheelHalf), lz(MID_Z)];
  const westWheelPivot = [lx(WEST_WHEEL_X), ly(WHEEL_Y), lz(MID_Z)];
  attachKineticChild(handle, WEST_WHEEL_NODE, westWheelGrid, westWheelPos, westWheelPivot, effectiveCtx.lodLevel);

  const eastWheelPos = [lx(EAST_WHEEL_X), ly(WHEEL_Y - wheelHalf), lz(MID_Z)];
  const eastWheelPivot = [lx(EAST_WHEEL_X), ly(WHEEL_Y), lz(MID_Z)];
  attachKineticChild(handle, EAST_WHEEL_NODE, eastWheelGrid, eastWheelPos, eastWheelPivot, effectiveCtx.lodLevel);

  const gateWorldPos = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  const gatePivot = [lx(GATE_GX), ly(GATE_GY), lz(GATE_GZ)];
  attachKineticChild(handle, GATE_NODE, gateGrid, gateWorldPos, gatePivot, effectiveCtx.lodLevel);

  handle.fluidContainers = fluidContainers;
  handle.fluidSources = fluidSources;
  handle.hydroRotors = hydroRotors;

  return handle;
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.25,13.5,12.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.664,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.142,0,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-3.142,3.6,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.664,0,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.664,3.6,0],"yaw":0,"sizeM":[0.99,3.8,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.142,"z":0,"hx":3.383,"hz":5.3375,"floorY":0,"ceiling":3.42},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":3.403,"z":-2.4652,"hx":3.122,"hz":2.8723,"floorY":0,"ceiling":3.42},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":3.403,"z":2.8923,"hx":3.122,"hz":2.4453,"floorY":0,"ceiling":3.42},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.142,"z":0,"hx":3.383,"hz":5.3375,"floorY":3.6,"ceiling":3.42},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":3.403,"z":0,"hx":3.122,"hz":5.3375,"floorY":3.6,"ceiling":3.42},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-3.142,"z":0,"hx":3.383,"hz":5.3375,"floorY":7.2,"ceiling":3.42},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":3.403,"z":0,"hx":3.122,"hz":5.3375,"floorY":7.2,"ceiling":3.42}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.1122,0,-2.4652],[1.5298,0,-2.4652]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[3.403,0,-0.7418],[3.403,0,1.4251]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.1122,3.6,0],[1.5298,3.6,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.1122,7.2,0],[1.5298,7.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.142,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[3.403,0,-2.4652]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[3.403,0,2.8923]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.142,3.6,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[3.403,3.6,0]},{"id":"target_f2_study_loft","kind":"room","at":[-3.142,7.2,0]},{"id":"target_f2_garret_store","kind":"room","at":[3.403,7.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.6,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-3.664,"z":0,"hx":2.861,"hz":5.3375,"floorY":0,"ceiling":3.42},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.881,"z":-2.8923,"hx":3.644,"hz":2.4453,"floorY":0,"ceiling":3.42},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.881,"z":2.4653,"hx":3.644,"hz":2.8723,"floorY":0,"ceiling":3.42},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-3.664,"z":0,"hx":2.861,"hz":5.3375,"floorY":3.6,"ceiling":3.42},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.881,"z":0,"hx":3.644,"hz":5.3375,"floorY":3.6,"ceiling":3.42},{"roomId":"f2_study_loft","floorId":2,"kind":"office","x":-3.664,"z":0,"hx":2.861,"hz":5.3375,"floorY":7.2,"ceiling":3.42},{"roomId":"f2_garret_store","floorId":2,"kind":"storage","x":2.881,"z":0,"hx":3.644,"hz":5.3375,"floorY":7.2,"ceiling":3.42}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.9474,0,-2.8923],[0.6946,0,-2.8923]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.881,0,-1.4251],[2.881,0,0.7419]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.9474,3.6,0],[0.6946,3.6,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_study_loft","to":"f2_garret_store","points":[[-1.9474,7.2,0],[0.6946,7.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_landing_hall","to":"f2_study_loft"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-3.664,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.881,0,-2.8923]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.881,0,2.4653]},{"id":"target_f1_landing_hall","kind":"room","at":[-3.664,3.6,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.881,3.6,0]},{"id":"target_f2_study_loft","kind":"room","at":[-3.664,7.2,0]},{"id":"target_f2_garret_store","kind":"room","at":[2.881,7.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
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
