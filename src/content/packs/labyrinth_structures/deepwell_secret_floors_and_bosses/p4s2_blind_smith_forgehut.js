/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_blind_smith_forgehut.js
 * Unified Variant B (0.0625m) Mastercraft Upgrade for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_enc_blind_smith_forgehut` (盲铁匠残炉坊 / Blind-Smith Geothermal Remnant Forge).
 *
 * Subterranean geothermal-rift smithy architecture:
 * - Solid grounded black-basalt ashlar plinth, stepped buttressed piers (`steppedPier`), and
 *   stepped south approach facing +Z from y = 0 (`groundOffsetY = 0`).
 * - Dark basalt stone walls banded with iron-strapped heavy timber beams, colossal stepped
 *   geothermal forge chimney with corbelled spark-arrestor crown, pitched riveted iron-tile roof
 *   with exposed eave rafters and raised heat-vent clerestory cupola, West acoustic bronze
 *   blade-testing bell frame, and East dry-carved basalt quenching trough.
 * - Strict v2 `waterLayout` (3 dry-carved pools + 1 quench pour flow, zero baked static water voxels).
 * - Walkable single-story smithy interior (`blind_smith_forge_hall`) with rear-east molten-iron
 *   geothermal hearth, double-horned anvil, dry-carved tempering basin, weapon-testing blade
 *   racks, acoustic guidance rune plaque, ingot storage chest, smith's tempering ledger, and
 *   flush-connected tie-beam forge lanterns.
 * - Eight iron-mullioned forge observation windows (`glassPanes`), eight spark-resistant heavy
 *   leather curtains and forgehouse banners (`clothParts`), plus 3 separable kinetic sub-meshes
 *   scaled to 0.0625m (`forge_leather_bellows`, `forge_trip_hammer`, `forge_hanging_sign`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_blind_smith_forgehut';

const VS = 0.0625; // 16 voxels/m
const S = 1.28;
const sc = (v) => Math.round(v * S);

const W = 190; // 11.875m
const H = 144; // 9.00m
const D = 164; // 10.25m

const A = sc(20); // 26
const B = sc(122); // 156
const C = sc(22); // 28
const D_WALL = sc(88); // 113
const PORCH_Z1 = sc(104); // 133
const MID_X = sc(71); // 91
const MID_Z = sc(55); // 70
const DOOR_X = sc(63); // 81

const FLOOR_Y = sc(10); // 13 (0.8125m grounded black-basalt plinth)
const PLATE_Y = sc(56); // 72 (4.50m smithy eave plate)
const RIDGE_Y = sc(78); // 100 (6.25m roof ridge)
const CUPOLA_TOP = sc(88); // 113
const CHIMNEY_TOP = sc(100); // 128 (8.00m stepped basalt chimney crown)

const CX = sc(74); // 95
const CZ = sc(63); // 81

const BELLOWS_NODE = 'forge_leather_bellows';
const HAMMER_NODE = 'forge_trip_hammer';
const SIGN_NODE = 'forge_hanging_sign';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: DOOR_X,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'blind_smith_forge_hall',
      name: '盲铁匠地热残炉与锻砧主坊',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({
        x0: A + 5,
        x1: B - 5,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 3,
        z0: C + 5,
        z1: D_WALL - 5,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'forgehut_front_portal',
      face: '+z',
      x0: DOOR_X - 13,
      x1: DOOR_X + 13,
      y0: FLOOR_Y,
      y1: FLOOR_Y + sc(30),
      z: D_WALL,
      widthMeters: r3(26 * VS),
      heightMeters: r3(sc(30) * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_anvil_smithing_station',
    role: 'station',
    label: '在双角残砧与熔铁炉前锤锻修补重兵',
    approachLocal: Object.freeze({ position: staticPos(sc(76), FLOOR_Y, sc(54)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(88), FLOOR_Y + sc(10), sc(52)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(72), FLOOR_Y, sc(60)) }),
  }),
  Object.freeze({
    id: 'sock_forge_bellows_control',
    role: 'control',
    label: '拉动皮质鼓风风箱催旺地热熔铁炉火',
    approachLocal: Object.freeze({ position: staticPos(sc(78), FLOOR_Y, sc(42)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(82), FLOOR_Y + sc(12), sc(32)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(74), FLOOR_Y, sc(46)) }),
  }),
  Object.freeze({
    id: 'sock_ingot_storage_chest',
    role: 'storage',
    label: '开启铁箍深井矿锭与锻材储物箱',
    approachLocal: Object.freeze({ position: staticPos(sc(42), FLOOR_Y, sc(72)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(32), FLOOR_Y + sc(6), sc(72)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(46), FLOOR_Y, sc(70)) }),
  }),
  Object.freeze({
    id: 'sock_quench_water_trough',
    role: 'water',
    label: '于玄武岩淬火水槽与回火水盆浸刃淬火',
    approachLocal: Object.freeze({ position: staticPos(sc(130), sc(2), sc(82)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(130), sc(11), sc(70)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(130), sc(2), sc(86)) }),
  }),
  Object.freeze({
    id: 'sock_acoustic_rune_lanterns',
    role: 'light',
    label: '轻敲引路声律符文并拨亮铁铺挂灯',
    approachLocal: Object.freeze({ position: staticPos(DOOR_X, FLOOR_Y, PORCH_Z1 - sc(6)) }),
    contactLocal: Object.freeze({ position: staticPos(DOOR_X, FLOOR_Y + sc(28), D_WALL) }),
    exitLocal: Object.freeze({ position: staticPos(DOOR_X, FLOOR_Y, PORCH_Z1) }),
  }),
  Object.freeze({
    id: 'sock_tempering_ledger',
    role: 'text',
    label: '触读盲铁匠刻录的听音辨火锻造手记',
    approachLocal: Object.freeze({ position: staticPos(sc(46), FLOOR_Y, sc(38)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(36), FLOOR_Y + sc(11), sc(32)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(50), FLOOR_Y, sc(42)) }),
  }),
  Object.freeze({
    id: 'sock_blade_testing_rack',
    role: 'display',
    label: '检视西墙试锋兵架上已回火的深井重兵',
    approachLocal: Object.freeze({ position: staticPos(sc(38), FLOOR_Y, sc(54)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(28), FLOOR_Y + sc(12), sc(54)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(44), FLOOR_Y, sc(54)) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_blind_smith_forgehut',
  variantId: 'p4s2_blind_smith_forgehut',
  storageProfile: Object.freeze({
    kind: 'forge_ingot_and_temper_chest',
    slots: 24,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: BELLOWS_NODE,
    node: BELLOWS_NODE,
    label: '地热锻炉旁鼓风皮质风箱上叶',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.22,
    speed: 1.85,
    phase: 0.0,
    pivot: staticVec3(sc(86), FLOOR_Y + sc(11), sc(31)),
  }),
  Object.freeze({
    id: HAMMER_NODE,
    node: HAMMER_NODE,
    label: '残砧侧机械锤锻铁锤杠杆臂',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.26,
    speed: 2.1,
    phase: 0.5,
    pivot: staticVec3(sc(94), FLOOR_Y + sc(14), sc(52)),
  }),
  Object.freeze({
    id: SIGN_NODE,
    node: SIGN_NODE,
    label: '铁铺门廊悬吊锻铁铁砧招牌',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.14,
    speed: 1.45,
    phase: 0.25,
    pivot: staticVec3(sc(114), FLOOR_Y + sc(32), PORCH_Z1 + 1),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_anvil_smithing_station',
      kind: 'station',
      domain: 'smithing',
      socket: 'sock_anvil_smithing_station',
      node: HAMMER_NODE,
      at: staticVec3(sc(88), FLOOR_Y + sc(10), sc(52)),
    }),
    Object.freeze({
      id: 'port_forge_bellows_control',
      kind: 'control',
      socket: 'sock_forge_bellows_control',
      node: BELLOWS_NODE,
      at: staticVec3(sc(86), FLOOR_Y + sc(11), sc(31)),
    }),
    Object.freeze({
      id: 'port_ingot_storage_chest',
      kind: 'storage',
      socket: 'sock_ingot_storage_chest',
      at: staticVec3(sc(32), FLOOR_Y + sc(6), sc(72)),
      slots: 24,
      accepts: Object.freeze(['iron_ingots', 'abyssal_ore', 'whetstones', 'coal_chunks']),
    }),
    Object.freeze({
      id: 'port_quench_water_trough',
      kind: 'water',
      socket: 'sock_quench_water_trough',
      at: staticVec3(sc(130), sc(11), sc(70)),
    }),
    Object.freeze({
      id: 'port_acoustic_rune_lanterns',
      kind: 'light',
      socket: 'sock_acoustic_rune_lanterns',
      node: SIGN_NODE,
      at: staticVec3(DOOR_X, FLOOR_Y + sc(28), D_WALL),
    }),
    Object.freeze({
      id: 'port_tempering_ledger',
      kind: 'text',
      socket: 'sock_tempering_ledger',
      at: staticVec3(sc(36), FLOOR_Y + sc(11), sc(32)),
    }),
    Object.freeze({
      id: 'port_blade_testing_rack',
      kind: 'display',
      socket: 'sock_blade_testing_rack',
      at: staticVec3(sc(28), FLOOR_Y + sc(12), sc(54)),
      accepts: Object.freeze(['weapons', 'blades', 'forged_gear', 'tailor_shears', 'lantern_small', 'wooden_bucket', 'rope_coil', 'crate']),
      clearanceM: Object.freeze([1.0, 1.6, 1.6]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '盲铁匠残炉坊',
  nameEn: 'Blind-Smith Geothermal Remnant Forge',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  familyId: 'deepwell_blind_smith_forgehut',
  variantId: 'p4s2_blind_smith_forgehut',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(26 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
        if (cells[zOff + x] !== 0) {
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

function buildKineticSubNode(name, subGrid, pivot, lodLevel, opts = {}) {
  const { alignY = 'bottom', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.74,
    metalness: 0.36,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    buf.name = buf.materialKey || name;
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function addForgeLantern(g, x, y, z, dxWall, dzWall, ironDark, bronzeBell, emberGlow) {
  const x0 = Math.min(x, x + dxWall);
  const x1 = Math.max(x, x + dxWall);
  const z0 = Math.min(z, z + dzWall);
  const z1 = Math.max(z, z + dzWall);
  g.box(x0, y + 4, z0, x1, y + 5, z1, ironDark);
  g.box(x - 1, y + 3, z - 1, x + 1, y + 3, z + 1, bronzeBell);
  g.box(x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironDark);
  g.box(x - 1, y - 1, z - 1, x - 1, y + 3, z - 1, ironDark);
  g.box(x + 1, y - 1, z + 1, x + 1, y + 3, z + 1, ironDark);
  g.box(x, y, z, x + 1, y + 2, z + 1, emberGlow, 'emissive_glow');
}

function carveForgeWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 4 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 4;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  g.box(wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zOut2, pal.basaltLight);
  g.box(wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut1, pal.ironDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut1, pal.ironDark);
  g.box(wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 3, zOut2, pal.ironDark);
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.ironMid);
  g.box(wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.ironMid);

  windowDefs.push({
    id,
    axis: 'z',
    x0: wx - halfW + 1,
    x1: wx + halfW - 1,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: zWall - dirZ,
    z1: zWall - dirZ,
  });
}

function carveForgeWindowX(g, wz, wy, xWall, dirX, halfW, height, pal, windowDefs, id) {
  const xIn0 = dirX > 0 ? xWall - 4 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 4;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  g.box(xWall, wy - 2, wz - halfW - 2, xOut2, wy - 1, wz + halfW + 2, pal.basaltLight);
  g.box(xWall, wy, wz - halfW - 2, xOut1, wy + height + 1, wz - halfW - 1, pal.ironDark);
  g.box(xWall, wy, wz + halfW + 1, xOut1, wy + height + 1, wz + halfW + 2, pal.ironDark);
  g.box(xWall, wy + height + 1, wz - halfW - 2, xOut2, wy + height + 3, wz + halfW + 2, pal.ironDark);
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.ironMid);
  g.box(xWall, wy + Math.floor(height * 0.5), wz - halfW, xOut1, wy + Math.floor(height * 0.5), wz + halfW, pal.ironMid);

  windowDefs.push({
    id,
    axis: 'x',
    x0: xWall - dirX,
    x1: xWall - dirX,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: wz - halfW + 1,
    z1: wz + halfW - 1,
  });
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "basalt_quench_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 940,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "basalt_quench_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.5625,
          y: 1.1875,
          z: -0.1563,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.275,
      }),
      Object.freeze({
        id: "basalt_quench_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.5625,
          y: 1.3375,
          z: -1.1,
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
    id: "quench_feed_spout",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "quench_feed_spout_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.1875,
          y: 2,
          z: -0.125,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "quench_feed_spout_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.1875,
          y: 2.15,
          z: -0.1,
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
    id: "interior_temper_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 119,
    spillRimY: 1.375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "interior_temper_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.9375,
          y: 1.375,
          z: -0.2188,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.225,
      }),
      Object.freeze({
        id: "interior_temper_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.9375,
          y: 1.525,
          z: -0.35,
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
    id: "basalt_quench_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.5625,
      y: 1.4375,
      z: -0.1563,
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
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  const basaltDark = paint('ashlar', 0x2c2f36);
  const basaltMid = paint('ashlar', 0x454952);
  const basaltLight = paint('ashlar', 0x676d78);
  const timberDark = paint('timber', 0x3d281c);
  const timberWarm = paint('timber', 0x765134);
  const ironDark = paint('metal', 0x23262c);
  const ironMid = paint('metal', 0x4a505c);
  const roofIron = paint('tile', 0x333944);
  const roofSeam = paint('tile', 0x4f5866);
  const bronzeBell = paint('metal', 0xb8843c);
  const bronzePatina = paint('glaze', 0x8f6230);
  const slagCopper = paint('glaze', 0x73422a);
  const forgeCharcoal = paint('ashlar', 0x3f3632);
  const verdigrisRoof = paint('tile', 0x3b5250);
  const leatherDark = paint('fur', 0x5c3724);
  const sootCrimson = paint('silk', 0x7c2a22);
  const parchmentTone = paint('plaster', 0xb8aa8e);
  const emberGlow = 0xff8c2b;
  const echoRune = 0x5ce6e6;

  const pal = {
    basaltDark,
    basaltMid,
    basaltLight,
    timberDark,
    timberWarm,
    ironDark,
    ironMid,
    roofIron,
    roofSeam,
    bronzeBell,
    bronzePatina,
    leatherDark,
    sootCrimson,
    parchmentTone,
  };

  const windowDefs = [];

  // 1. Solid Grounded Black-Basalt Plinth & Front Porch Deck (y = 0..FLOOR_Y-1)
  g.box(A - 5, 0, C - 5, B + 5, 4, PORCH_Z1 + 3, basaltDark);
  g.box(A - 3, 5, C - 3, B + 3, FLOOR_Y - 2, PORCH_Z1 + 2, basaltMid);
  g.box(A - 4, FLOOR_Y - 1, C - 4, B + 4, FLOOR_Y - 1, PORCH_Z1 + 3, basaltLight);
  g.box(A + 4, FLOOR_Y - 1, C + 4, B - 4, FLOOR_Y - 1, D_WALL - 4, forgeCharcoal);

  // Smooth 1:2 rise/run basalt approach steps on +Z
  for (let s = 0; s < 6; s += 1) {
    const stepTop = FLOOR_Y - 2 - s * 2;
    const z0 = PORCH_Z1 + 3 + s * 2;
    const z1 = z0 + 1;
    g.box(DOOR_X - 17, 0, z0, DOOR_X + 17, Math.max(0, stepTop), z1, s % 2 === 0 ? basaltLight : basaltMid);
  }
  g.box(DOOR_X - 20, 0, PORCH_Z1 + 3, DOOR_X - 18, FLOOR_Y + 3, PORCH_Z1 + 14, basaltDark);
  g.box(DOOR_X + 18, 0, PORCH_Z1 + 3, DOOR_X + 20, FLOOR_Y + 3, PORCH_Z1 + 14, basaltDark);

  // 2. Dark Basalt Ashlar Walls Banded with Iron-Strapped Heavy Timber Beams (4 facades)
  const WALL_T = 4;
  const dadoTop = FLOOR_Y + sc(14);
  g.box(A, FLOOR_Y, C, B, dadoTop, C + WALL_T, basaltDark);
  g.box(A, FLOOR_Y, D_WALL - WALL_T, B, dadoTop, D_WALL, basaltDark);
  g.box(A, FLOOR_Y, C, A + WALL_T, dadoTop, D_WALL, basaltDark);
  g.box(B - WALL_T, FLOOR_Y, C, B, dadoTop, D_WALL, basaltDark);

  // Iron-bolted belt course
  g.box(A - 2, dadoTop + 1, C - 2, B + 2, dadoTop + 3, C + WALL_T, basaltLight);
  g.box(A - 2, dadoTop + 1, D_WALL - WALL_T, B + 2, dadoTop + 3, D_WALL + 2, basaltLight);
  g.box(A - 2, dadoTop + 1, C - 2, A + WALL_T, dadoTop + 3, D_WALL + 2, basaltLight);
  g.box(B - WALL_T, dadoTop + 1, C - 2, B + 2, dadoTop + 3, D_WALL + 2, basaltLight);

  // Upper basalt walls
  g.box(A, dadoTop + 4, C, B, PLATE_Y, C + WALL_T, basaltMid);
  g.box(A, dadoTop + 4, D_WALL - WALL_T, B, PLATE_Y, D_WALL, basaltMid);
  g.box(A, dadoTop + 4, C, A + WALL_T, PLATE_Y, D_WALL, basaltMid);
  g.box(B - WALL_T, dadoTop + 4, C, B, PLATE_Y, D_WALL, basaltMid);

  // Heavy iron-strapped timber corner posts & eave ring beam
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 2, FLOOR_Y, cz - 2, cx + 2, PLATE_Y, cz + 2, timberDark);
    for (let sy = FLOOR_Y + 10; sy < PLATE_Y; sy += 16) {
      g.box(cx - 3, sy, cz - 3, cx + 3, sy + 2, cz + 3, ironDark);
    }
  }
  g.box(A - 2, PLATE_Y - 3, C - 2, B + 2, PLATE_Y, C + 2, timberDark);
  g.box(A - 2, PLATE_Y - 3, D_WALL - 2, B + 2, PLATE_Y, D_WALL + 2, timberDark);

  // ArchitecturalRelief: Rear & flank stepped stone buttress piers
  const rearFrame = wallFrame(g, 'rear', C);
  const leftFrame = wallFrame(g, 'left', A);
  const rightFrame = wallFrame(g, 'right', B);
  steppedPier(rearFrame, {
    center: A + sc(18),
    base: 0,
    spring: FLOOR_Y + sc(28),
    half: 4,
    stone: basaltDark,
    trim: basaltLight,
  });
  steppedPier(rearFrame, {
    center: MID_X - sc(8),
    base: 0,
    spring: FLOOR_Y + sc(28),
    half: 4,
    stone: basaltDark,
    trim: basaltLight,
  });
  steppedPier(leftFrame, {
    center: MID_Z,
    base: 0,
    spring: FLOOR_Y + sc(24),
    half: 3,
    stone: basaltDark,
    trim: basaltLight,
  });
  steppedPier(rightFrame, {
    center: MID_Z,
    base: 0,
    spring: FLOOR_Y + sc(24),
    half: 3,
    stone: basaltDark,
    trim: basaltLight,
  });

  // Colossal Stepped Geothermal Forge Chimney grounded to y = 0 rising to CHIMNEY_TOP (128)
  g.box(sc(92), 0, sc(10), sc(114), FLOOR_Y + sc(16), C + 3, basaltDark);
  g.box(sc(94), FLOOR_Y + sc(17), sc(12), sc(112), PLATE_Y + sc(8), C + 3, forgeCharcoal);
  g.box(sc(96), PLATE_Y + sc(9), sc(14), sc(110), CHIMNEY_TOP - 8, C + 2, basaltDark);
  g.box(sc(95), CHIMNEY_TOP - 7, sc(13), sc(111), CHIMNEY_TOP - 4, C + 3, basaltLight);
  // Forged-iron spark-arrestor crown atop chimney
  g.box(sc(96), CHIMNEY_TOP - 3, sc(14), sc(110), CHIMNEY_TOP, C + 2, slagCopper);
  g.box(sc(95), CHIMNEY_TOP + 1, sc(13), sc(111), CHIMNEY_TOP + 3, C + 3, bronzePatina);

  // 3. Front (+Z) Forge Porch Canopy, Arched Portal & Acoustic Guidance Rune Stele
  const frontFrame = wallFrame(g, 'front', D_WALL + 1);
  archRing(frontFrame, {
    center: DOOR_X,
    spring: FLOOR_Y + sc(22),
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: basaltLight,
    joint: basaltDark,
    key: bronzePatina,
  });
  g.box(DOOR_X - 4, FLOOR_Y + sc(34), D_WALL, DOOR_X + 4, FLOOR_Y + sc(40), D_WALL + 3, basaltDark);
  g.box(DOOR_X - 2, FLOOR_Y + sc(36), D_WALL + 1, DOOR_X + 2, FLOOR_Y + sc(38), D_WALL + 3, echoRune, 'emissive_rune');

  // Clear Main Entry Doorway (100% unobstructed)
  g.clearBox(DOOR_X - 13, FLOOR_Y, D_WALL - 8, DOOR_X + 13, FLOOR_Y + sc(30), D_WALL + 3);
  g.box(DOOR_X - 15, FLOOR_Y, D_WALL - 4, DOOR_X - 14, FLOOR_Y + sc(31), D_WALL + 2, ironDark);
  g.box(DOOR_X + 14, FLOOR_Y, D_WALL - 4, DOOR_X + 15, FLOOR_Y + sc(31), D_WALL + 2, ironDark);
  g.box(DOOR_X - 15, FLOOR_Y + sc(31), D_WALL - 4, DOOR_X + 15, FLOOR_Y + sc(33), D_WALL + 2, ironDark);

  // Front Porch Iron-Strapped Timber Posts with knee braces & Sloped Iron-Tile Canopy
  for (const px of [A + 5, DOOR_X - sc(15), DOOR_X + sc(15), B - 5]) {
    g.box(px - 3, FLOOR_Y, PORCH_Z1 - 4, px + 3, FLOOR_Y + 4, PORCH_Z1 + 2, basaltLight);
    g.box(px - 2, FLOOR_Y + 4, PORCH_Z1 - 3, px + 2, PLATE_Y - sc(12), PORCH_Z1 + 1, timberDark);
    for (let k = 0; k < 4; k += 1) {
      g.box(px - 1, PLATE_Y - sc(16) + k, PORCH_Z1 - 4 - k, px + 1, PLATE_Y - sc(15) + k, PORCH_Z1 - 3 - k, ironDark);
    }
  }
  g.box(A + 3, PLATE_Y - sc(13), PORCH_Z1 - 4, B - 3, PLATE_Y - sc(10), PORCH_Z1 + 2, ironDark);
  const porchSpan = PORCH_Z1 - D_WALL + 3;
  for (let dz = 0; dz <= porchSpan; dz += 1) {
    const ry = PLATE_Y - 5 - Math.round((dz / porchSpan) * 10);
    g.box(A, ry, D_WALL + dz, B, ry + 2, D_WALL + dz, dz % 5 === 0 ? verdigrisRoof : dz % 2 === 0 ? roofSeam : roofIron);
  }
  // Wrought-iron cantilevered signboard bracket on front-east porch post
  g.box(sc(112), FLOOR_Y + sc(32), PORCH_Z1 - 3, B - 5, FLOOR_Y + sc(34), PORCH_Z1 + 3, ironDark);

  // 4. Pitched Riveted Iron-Tile Roof with Exposed Eave Rafters & Heat-Vent Clerestory Cupola
  const halfSpanZ = Math.floor((D_WALL - C) / 2) + 5;
  for (let dz = 0; dz <= halfSpanZ; dz += 1) {
    const rise = Math.round(((halfSpanZ - dz) / halfSpanZ) * (RIDGE_Y - PLATE_Y));
    const ry = PLATE_Y + rise;
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const col = dz % 6 === 0 ? verdigrisRoof : dz % 3 === 0 ? roofSeam : roofIron;
    if (zN >= C - 5) g.box(A - 5, ry, zN, B + 5, ry + 3, zN, col);
    if (zS <= D_WALL + 5) g.box(A - 5, ry, zS, B + 5, ry + 3, zS, col);
  }
  // Exposed eave rafters under North & South roof overhangs
  for (let rx = A - 4; rx <= B + 4; rx += 8) {
    g.box(rx, PLATE_Y - 2, C - 4, rx + 1, PLATE_Y - 1, C, timberDark);
    g.box(rx, PLATE_Y - 2, D_WALL, rx + 1, PLATE_Y - 1, D_WALL + 4, timberDark);
  }
  // Fill East & West Gable Triangles
  for (let gy = PLATE_Y; gy <= RIDGE_Y; gy += 1) {
    const frac = (RIDGE_Y - gy) / (RIDGE_Y - PLATE_Y);
    const span = Math.max(1, Math.round(frac * (D_WALL - C) * 0.5));
    g.box(A, gy, MID_Z - span, A + 3, gy, MID_Z + span, basaltMid);
    g.box(B - 3, gy, MID_Z - span, B, gy, MID_Z + span, basaltMid);
  }
  // Raised Heat-Vent Clerestory Cupola along central ridge
  g.box(sc(42), RIDGE_Y - 3, MID_Z - 10, sc(90), CUPOLA_TOP - 4, MID_Z + 10, ironDark);
  g.clearBox(sc(45), RIDGE_Y, MID_Z - 8, sc(87), CUPOLA_TOP - 5, MID_Z + 8);
  for (let cx = sc(44); cx <= sc(88); cx += 8) {
    g.box(cx, RIDGE_Y - 1, MID_Z - 10, cx + 1, CUPOLA_TOP - 4, MID_Z - 9, bronzePatina);
    g.box(cx, RIDGE_Y - 1, MID_Z + 9, cx + 1, CUPOLA_TOP - 4, MID_Z + 10, bronzePatina);
  }
  g.box(sc(40), CUPOLA_TOP - 3, MID_Z - 13, sc(92), CUPOLA_TOP, MID_Z + 13, verdigrisRoof);

  // Interior Tie-Beams at exact X positions for flush-connected forge lanterns
  for (const bx of [A + sc(24), B - sc(32)]) {
    g.box(bx - 1, PLATE_Y - 4, C + 3, bx + 1, PLATE_Y - 1, D_WALL - 3, timberDark);
  }

  // 5. Eight Iron-Mullioned Forge Observation Windows Across All 4 Facades
  const winY = FLOOR_Y + sc(18);
  const winHW = sc(5);
  const winH = sc(11);
  carveForgeWindowZ(g, A + sc(18), winY, D_WALL, 1, winHW, winH, pal, windowDefs, 'win_front_w');
  carveForgeWindowZ(g, B - sc(18), winY, D_WALL, 1, winHW, winH, pal, windowDefs, 'win_front_e');
  carveForgeWindowZ(g, A + sc(26), winY, C, -1, winHW, winH, pal, windowDefs, 'win_rear_w');
  carveForgeWindowZ(g, MID_X, winY, C, -1, winHW, winH, pal, windowDefs, 'win_rear_e');
  carveForgeWindowX(g, C + sc(18), winY, A, -1, winHW, winH, pal, windowDefs, 'win_west_n');
  carveForgeWindowX(g, D_WALL - sc(18), winY, A, -1, winHW, winH, pal, windowDefs, 'win_west_s');
  carveForgeWindowX(g, C + sc(18), winY, B, 1, winHW, winH, pal, windowDefs, 'win_east_n');
  carveForgeWindowX(g, D_WALL - sc(18), winY, B, 1, winHW, winH, pal, windowDefs, 'win_east_s');

  // 6. Exterior West (-X): Grounded Acoustic Bronze Blade-Testing Bell & Chime Frame
  g.box(sc(8), 0, sc(38), sc(18), sc(4), sc(62), basaltDark);
  g.box(sc(12), sc(5), sc(40), sc(14), sc(30), sc(42), timberDark);
  g.box(sc(12), sc(5), sc(58), sc(14), sc(30), sc(60), timberDark);
  g.box(sc(11), sc(29), sc(39), sc(15), sc(31), sc(61), ironDark);
  g.box(sc(12), sc(24), sc(49), sc(14), sc(29), sc(51), ironDark);
  g.box(sc(11), sc(17), sc(48), sc(15), sc(24), sc(52), bronzeBell);
  g.box(sc(10), sc(15), sc(47), sc(16), sc(17), sc(53), bronzePatina);

  // 7. Exterior East (+X): Dry-Carved Basalt Blade-Quenching Trough & Bronze Feed Spout
  g.box(B + 1, 0, sc(44), sc(138), sc(5), sc(78), basaltDark);
  g.box(B + 1, sc(6), sc(44), sc(138), sc(14), sc(78), basaltMid);
  g.box(B + 1, sc(14), sc(44), sc(138), sc(15) + 1, sc(78), basaltLight);
  g.clearBox(B + 5, sc(7), sc(47), sc(135), sc(15) + 1, sc(75));
  g.box(B + 5, sc(6), sc(47), sc(135), sc(6) + 1, sc(75), ironDark);
  g.box(B, sc(21), sc(58), B + sc(7), sc(24), sc(64), bronzeBell);
  g.clearBox(B + 2, sc(23), sc(59), B + sc(7), sc(25) + 1, sc(63));

  // 8. Walkable Smithy Interior: Molten Geothermal Forge, Anvil, Dry Tempering Basin, Racks & Chest
  g.box(sc(92), FLOOR_Y, sc(25), sc(114), FLOOR_Y + sc(12), sc(38), basaltDark);
  g.box(sc(91), FLOOR_Y + sc(11), sc(24), sc(115), FLOOR_Y + sc(12) + 1, sc(39), basaltLight);
  g.box(sc(93), FLOOR_Y + sc(22), sc(25), sc(113), PLATE_Y, sc(37), slagCopper);
  g.box(sc(94), FLOOR_Y + sc(12), sc(25), sc(96), FLOOR_Y + sc(22), sc(27), ironDark);
  g.box(sc(110), FLOOR_Y + sc(12), sc(25), sc(112), FLOOR_Y + sc(22), sc(27), ironDark);
  g.box(sc(99), FLOOR_Y + sc(12), sc(29), sc(106), FLOOR_Y + sc(15), sc(34), emberGlow, 'emissive_glow');

  // Static Bellows Stand & Bronze Tuyere Nozzle beside Hearth
  g.box(sc(80), FLOOR_Y, sc(28), sc(86), FLOOR_Y + sc(10), sc(34), timberDark);
  g.box(sc(86), FLOOR_Y + sc(9), sc(30), sc(93), FLOOR_Y + sc(11), sc(32), bronzeBell);

  // Heavy Double-Horned Anvil on Oak Stump & Fulcrum Post for Kinetic Trip-Hammer
  g.box(sc(84), FLOOR_Y, sc(49), sc(90), FLOOR_Y + sc(7), sc(55), timberDark);
  g.box(sc(83), FLOOR_Y + sc(8), sc(50), sc(91), FLOOR_Y + sc(11), sc(54), ironDark);
  g.box(sc(81), FLOOR_Y + sc(10), sc(51), sc(93), FLOOR_Y + sc(11), sc(53), ironMid);
  g.box(sc(93), FLOOR_Y, sc(50), sc(96), FLOOR_Y + sc(15), sc(54), timberDark);

  // Interior Dry-Carved Basalt Tempering Water Basin
  g.box(sc(104), FLOOR_Y, sc(54), sc(116), FLOOR_Y + sc(7), sc(66), basaltMid);
  g.clearBox(sc(106), FLOOR_Y + sc(2), sc(56), sc(114), FLOOR_Y + sc(8), sc(64));
  g.box(sc(106), FLOOR_Y + 1, sc(56), sc(114), FLOOR_Y + 2, sc(64), basaltDark);

  // West Interior Weapon-Testing Blade Rack & Acoustic Resonance Rune Plaque
  g.box(sc(26), FLOOR_Y, sc(44), sc(32), FLOOR_Y + sc(22), sc(62), timberDark);
  g.clearBox(sc(27), FLOOR_Y + sc(2), sc(46), sc(32), FLOOR_Y + sc(20), sc(60));
  for (const bzRaw of [48, 54, 60]) {
    const bz = sc(bzRaw);
    g.box(sc(28), FLOOR_Y + sc(3), bz, sc(29), FLOOR_Y + sc(19), bz, ironMid);
    g.box(sc(27), FLOOR_Y + sc(6), bz - 1, sc(30), FLOOR_Y + sc(7), bz + 1, bronzeBell);
  }
  g.box(A + 4, FLOOR_Y + sc(24), sc(51), A + 6, FLOOR_Y + sc(28), sc(57), basaltDark);
  g.box(A + 5, FLOOR_Y + sc(25), sc(53), A + 6, FLOOR_Y + sc(27), sc(55), echoRune, 'emissive_rune');

  // North-West Smith's Acoustic Tempering Ledger Desk
  g.box(sc(30), FLOOR_Y, sc(26), sc(42), FLOOR_Y + sc(9), sc(36), timberDark);
  g.box(sc(29), FLOOR_Y + sc(10), sc(25), sc(43), FLOOR_Y + sc(11), sc(37), timberWarm);
  g.box(sc(33), FLOOR_Y + sc(12), sc(29), sc(39), FLOOR_Y + sc(13), sc(34), parchmentTone);

  // South-West Iron-Bound Ingot & Forge-Material Storage Chest
  g.box(sc(26), FLOOR_Y, sc(66), sc(38), FLOOR_Y + sc(8), sc(78), timberDark);
  g.box(sc(26), FLOOR_Y + sc(9), sc(66), sc(38), FLOOR_Y + sc(10), sc(78), timberWarm);
  g.box(sc(26), FLOOR_Y + sc(2), sc(66), sc(38), FLOOR_Y + sc(3), sc(78), ironDark);
  g.box(sc(37), FLOOR_Y + sc(6), sc(70), sc(39), FLOOR_Y + sc(9), sc(74), bronzeBell);

  // Flush-Connected Interior Hanging Forge Lanterns mounted directly on tie-beams
  for (const lx of [A + sc(24), B - sc(32)]) {
    g.box(lx, FLOOR_Y + sc(34), MID_Z + sc(10), lx, PLATE_Y - 1, MID_Z + sc(10), ironDark);
    g.box(lx - 2, FLOOR_Y + sc(33), MID_Z + sc(8), lx + 2, FLOOR_Y + sc(34), MID_Z + sc(12), bronzeBell);
    g.box(lx - 1, FLOOR_Y + sc(30), MID_Z + sc(9), lx + 1, FLOOR_Y + sc(32), MID_Z + sc(11), emberGlow, 'emissive_glow');
    g.box(lx - 2, FLOOR_Y + sc(28), MID_Z + sc(8), lx + 2, FLOOR_Y + sc(29), MID_Z + sc(12), ironDark);
  }

  // 9. Exterior Molten-Amber Forge Lanterns
  addForgeLantern(g, DOOR_X - sc(15), FLOOR_Y + sc(24), PORCH_Z1 + 2, 0, -3, ironDark, bronzeBell, emberGlow);
  addForgeLantern(g, DOOR_X + sc(15), FLOOR_Y + sc(24), PORCH_Z1 + 2, 0, -3, ironDark, bronzeBell, emberGlow);
  addForgeLantern(g, MID_X - sc(10), FLOOR_Y + sc(26), C - 3, 0, 3, ironDark, bronzeBell, emberGlow);
  addForgeLantern(g, A - 3, FLOOR_Y + sc(26), MID_Z, 3, 0, ironDark, bronzeBell, emberGlow);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 10. Eight Iron-Mullioned Forge Observation Window Glass Panes
  const glassPanes = Object.freeze(
    windowDefs.map((w) => {
      const mx = (w.x0 + w.x1 + 1) * 0.5;
      const my = (w.y0 + w.y1 + 1) * 0.5;
      const mz = (w.z0 + w.z1 + 1) * 0.5;
      const widthM = r4((w.axis === 'z' ? w.x1 - w.x0 + 1 : w.z1 - w.z0 + 1) * VS);
      const heightM = r4((w.y1 - w.y0 + 1) * VS);
      return Object.freeze({
        id: w.id,
        position: Object.freeze([toX(mx), toY(my), toZ(mz)]),
        size: Object.freeze([widthM, heightM]),
        rotation: Object.freeze([0, w.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xf0c990,
        opacity: 0.44,
      });
    })
  );

  // 11. Eight Spark-Resistant Heavy Leather Curtains & Forgehouse Banners
  const clothSpecs = [
    { id: 'porch_spark_curtain_w', x: DOOR_X - sc(15), y: PLATE_Y - sc(12), z: PORCH_Z1 + 1.0, w: 0.68, h: 1.55, tint: 0x7c2a22, pin: 'top', phase: 0.0 },
    { id: 'porch_spark_curtain_e', x: DOOR_X + sc(15), y: PLATE_Y - sc(12), z: PORCH_Z1 + 1.0, w: 0.68, h: 1.55, tint: 0x7c2a22, pin: 'top', phase: 0.7 },
    { id: 'portal_leather_curtain_w', x: DOOR_X - sc(6), y: FLOOR_Y + sc(29), z: D_WALL + 1.0, w: 0.54, h: 1.75, tint: 0x5c3724, pin: 'top', phase: 1.2 },
    { id: 'portal_leather_curtain_e', x: DOOR_X + sc(6), y: FLOOR_Y + sc(29), z: D_WALL + 1.0, w: 0.54, h: 1.75, tint: 0x5c3724, pin: 'top', phase: 1.9 },
    { id: 'front_forge_banner_w', x: A + sc(18), y: PLATE_Y - sc(4), z: D_WALL + 1.8, w: 0.62, h: 1.35, tint: 0x9c6827, pin: 'top', phase: 0.4 },
    { id: 'front_forge_banner_e', x: B - sc(18), y: PLATE_Y - sc(4), z: D_WALL + 1.8, w: 0.62, h: 1.35, tint: 0x9c6827, pin: 'top', phase: 1.4 },
    { id: 'rear_forge_banner_w', x: A + sc(26), y: PLATE_Y - sc(4), z: C - 1.8, w: 0.64, h: 1.3, tint: 0x7c2a22, pin: 'top', phase: 0.9 },
    { id: 'rear_forge_banner_e', x: MID_X, y: PLATE_Y - sc(4), z: C - 1.8, w: 0.64, h: 1.3, tint: 0x7c2a22, pin: 'top', phase: 2.1 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([toX(cp.x), r4(toY(cp.y) - cp.h * 0.5), toZ(cp.z)]),
        size: Object.freeze([cp.w, cp.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.075,
        phase: cp.phase,
      })
    )
  );

  // 12. Strict v2 waterLayout inside the dry-carved quenching trough, feed spout & interior temper basin
  

  // 13. Build 3 Separable Kinetic Sub-Meshes scaled to 0.0625m
  const bellowsGrid = new VoxelCraftGrid(16, 8, 10, { voxelSizeMeters: VS });
  bellowsGrid.box(0, 5, 0, 15, 7, 9, timberWarm);
  bellowsGrid.box(1, 0, 1, 12, 4, 8, leatherDark);
  bellowsGrid.box(0, 5, 4, 3, 7, 5, ironDark);
  const bellowsPivot = Object.freeze([toX(sc(86)), toY(FLOOR_Y + sc(11)), toZ(sc(31))]);

  const hammerGrid = new VoxelCraftGrid(18, 9, 6, { voxelSizeMeters: VS });
  hammerGrid.box(3, 3, 2, 17, 5, 3, timberWarm);
  hammerGrid.box(0, 0, 0, 5, 8, 5, ironDark);
  hammerGrid.box(1, 1, 0, 4, 7, 5, bronzeBell);
  const hammerPivot = Object.freeze([toX(sc(94)), toY(FLOOR_Y + sc(14)), toZ(sc(52))]);

  const signGrid = new VoxelCraftGrid(13, 13, 3, { voxelSizeMeters: VS });
  signGrid.box(3, 10, 1, 4, 12, 1, ironDark);
  signGrid.box(8, 10, 1, 9, 12, 1, ironDark);
  signGrid.box(0, 0, 0, 12, 9, 2, ironDark);
  signGrid.box(1, 1, 0, 11, 8, 2, timberDark);
  signGrid.box(4, 3, 0, 8, 6, 2, bronzeBell);
  signGrid.box(3, 5, 0, 9, 6, 2, bronzeBell);
  const signPivot = Object.freeze([toX(sc(114)), toY(FLOOR_Y + sc(32)), toZ(PORCH_Z1 + 1)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: bellowsPivot }),
    Object.freeze({ ...kineticParts[1], pivot: hammerPivot }),
    Object.freeze({ ...kineticParts[2], pivot: signPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.34,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  const bellowsNode = buildKineticSubNode(BELLOWS_NODE, bellowsGrid, bellowsPivot, lodLevel, {
    alignX: 'right',
    alignY: 'bottom',
  });
  const hammerNode = buildKineticSubNode(HAMMER_NODE, hammerGrid, hammerPivot, lodLevel, {
    alignX: 'right',
    alignY: 'center',
  });
  const signNode = buildKineticSubNode(SIGN_NODE, signGrid, signPivot, lodLevel, {
    alignY: 'top',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    bellowsNode,
    hammerNode,
    signNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,8.25,8.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.2,"hz":3.4,"floorY":0,"ceiling":7.0125}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
