/**
 * @file src/content/packs/settlement_layouts/p4s2_concentric_royal_capital.js
 * Session 2 Unified Variant B Micro-Voxel Upgrade (VS = 0.0625m):
 * `c1_settle_planner_concentric_royal_capital` - 同心王都枢密规划殿
 * (Concentric Royal Capital Chancery Sun-Dome Complex).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_settle_planner_concentric_royal_capital';

const VS = 0.0625; // 1/16m micro-voxel standard (S = 1.6 from 0.10m)
const s = (v) => Math.round(v * 1.6);

const W = s(160); // 256
const H = s(164); // 262
const D = s(140); // 224

// Symmetric outer precinct & hall coordinates around (MID_X=128, MID_Z=112)
const A = s(30);       // 48 Hall West outer wall x
const B = s(130);      // 208 Hall East outer wall x
const C = s(24);       // 38 Hall North rear wall z
const D_WALL = s(104); // 166 Hall South front wall z (+Z front)
const MID_X = s(80);   // 128
const MID_Z = s(70);   // 112
const HALL_CZ = s(64); // 102

const GRADE = s(2);    // 3 Plinth top at y=3 (0.1875m), solid to y=0
const F2_Y = s(38);    // 61 Floor 2 deck top at y=61 (3.8125m)
const PLATE = s(70);   // 112 Main hall roof eaves at y=112 (7.0m)
const RISE = s(24);    // 38 Hip roof apex at y=150

// Twin South reflecting pools flanking the ceremonial steps (zero static water voxels)
const WPOOL_X0 = s(36); // 58
const WPOOL_X1 = s(58); // 93
const EPOOL_X0 = s(102);// 163
const EPOOL_X1 = s(124);// 198
const POOL_Z0 = s(110); // 176
const POOL_Z1 = s(124); // 198
const POOL_FLOOR_Y = s(1); // 2
const POOL_LEVEL_Y = s(4); // 6
const POOL_RIM_Y = s(6);   // 10

const COMPASS_NODE = 'capital_sandtable_compass';
const FINIAL_NODE = 'sunburst_crown_finial';
const GATE_NODE = 'chancery_ceremonial_gate';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const COMPASS_PIVOT = Object.freeze([nToX(MID_X), nToY(s(16)), nToZ(HALL_CZ)]);
const FINIAL_PIVOT = Object.freeze([nToX(MID_X), nToY(s(144)), nToZ(HALL_CZ)]);
const GATE_PIVOT = Object.freeze([nToX(MID_X - s(14)), nToY(GRADE + 2), nToZ(D_WALL + 3)]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: COMPASS_NODE,
    kind: 'capital_orrery_compass',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: COMPASS_PIVOT,
    speed: 0.25,
  }),
  Object.freeze({
    node: FINIAL_NODE,
    kind: 'morningstar_crown_finial',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: FINIAL_PIVOT,
    speed: 0.18,
  }),
  Object.freeze({
    node: GATE_NODE,
    kind: 'ceremonial_bronze_gate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: GATE_PIVOT,
    amplitude: 1.35,
  }),
]);

function makeSocket(id, role, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id,
    role,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  buildingRole: 'concentric_royal_capital_chancery',
  storageProfile: Object.freeze({
    kind: 'royal_charter_archive_vault',
    slots: 32,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'socket_chancery_south_portal',
      'door',
      nToX(MID_X), 0.2, nToZ(D_WALL + s(10)),
      nToX(MID_X), 0.2, nToZ(D_WALL),
      nToX(MID_X), 0.2, nToZ(D_WALL - s(8)),
    ),
    makeSocket(
      'socket_capital_sandtable_study',
      'station',
      nToX(MID_X), 0.2, nToZ(HALL_CZ + s(16)),
      nToX(MID_X), 1.3, nToZ(HALL_CZ + s(10)),
      nToX(MID_X), 0.2, nToZ(HALL_CZ + s(18)),
    ),
    makeSocket(
      'socket_chancery_charter_counter',
      'counter',
      nToX(s(108)), 0.2, nToZ(s(44)),
      nToX(s(108)), 1.1, nToZ(s(36)),
      nToX(s(108)), 0.2, nToZ(s(46)),
    ),
    makeSocket(
      'socket_west_reflecting_pool',
      'water',
      nToX(s(64)), 0.2, nToZ(s(117)),
      nToX(s(56)), 0.5, nToZ(s(117)),
      nToX(s(66)), 0.2, nToZ(s(117)),
    ),
    makeSocket(
      'socket_east_reflecting_pool',
      'water',
      nToX(s(96)), 0.2, nToZ(s(117)),
      nToX(s(104)), 0.5, nToZ(s(117)),
      nToX(s(94)), 0.2, nToZ(s(117)),
    ),
    makeSocket(
      'socket_royal_archive_vault',
      'storage',
      nToX(s(106)), 3.8, nToZ(s(38)),
      nToX(s(114)), 4.4, nToZ(s(32)),
      nToX(s(104)), 3.8, nToZ(s(40)),
    ),
    makeSocket(
      'socket_compass_orrery_control',
      'control',
      nToX(MID_X + s(12)), 0.2, nToZ(HALL_CZ),
      COMPASS_PIVOT[0], COMPASS_PIVOT[1], COMPASS_PIVOT[2],
      nToX(MID_X + s(14)), 0.2, nToZ(HALL_CZ),
      COMPASS_NODE,
    ),
    makeSocket(
      'socket_finial_beacon_control',
      'control',
      nToX(MID_X), 3.8, nToZ(HALL_CZ + s(14)),
      FINIAL_PIVOT[0], FINIAL_PIVOT[1], FINIAL_PIVOT[2],
      nToX(MID_X), 3.8, nToZ(HALL_CZ + s(16)),
      FINIAL_NODE,
    ),
    makeSocket(
      'socket_ceremonial_gate_control',
      'control',
      nToX(MID_X - s(18)), 0.2, nToZ(D_WALL + s(6)),
      GATE_PIVOT[0], GATE_PIVOT[1] + 1.0, GATE_PIVOT[2],
      nToX(MID_X - s(20)), 0.2, nToZ(D_WALL + s(8)),
      GATE_NODE,
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_chancery_south_main',
      kind: 'door',
      socket: 'socket_chancery_south_portal',
      at: Object.freeze([nToX(MID_X), 0.2, nToZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'station_capital_urban_planning',
      kind: 'station',
      domain: 'cartography',
      socket: 'socket_capital_sandtable_study',
      at: Object.freeze([nToX(MID_X), 1.3, nToZ(HALL_CZ + s(10))]),
    }),
    Object.freeze({
      id: 'counter_royal_charter_clerk',
      kind: 'counter',
      socket: 'socket_chancery_charter_counter',
      at: Object.freeze([nToX(s(108)), 1.1, nToZ(s(36))]),
    }),
    Object.freeze({
      id: 'water_west_plaza_pool',
      kind: 'water',
      socket: 'socket_west_reflecting_pool',
      at: Object.freeze([nToX(s(56)), 0.5, nToZ(s(117))]),
    }),
    Object.freeze({
      id: 'water_east_plaza_pool',
      kind: 'water',
      socket: 'socket_east_reflecting_pool',
      at: Object.freeze([nToX(s(104)), 0.5, nToZ(s(117))]),
    }),
    Object.freeze({
      id: 'storage_royal_archive_vault',
      kind: 'storage',
      slots: 32,
      accepts: Object.freeze(['scroll', 'document', 'seal', 'coin', 'relic']),
      socket: 'socket_royal_archive_vault',
      at: Object.freeze([nToX(s(114)), 4.4, nToZ(s(32))]),
    }),
    Object.freeze({
      id: 'control_sandtable_compass',
      kind: 'control',
      node: COMPASS_NODE,
      socket: 'socket_compass_orrery_control',
      at: COMPASS_PIVOT,
    }),
    Object.freeze({
      id: 'control_sunburst_finial',
      kind: 'control',
      node: FINIAL_NODE,
      socket: 'socket_finial_beacon_control',
      at: FINIAL_PIVOT,
    }),
    Object.freeze({
      id: 'control_ceremonial_gate',
      kind: 'control',
      node: GATE_NODE,
      socket: 'socket_ceremonial_gate_control',
      at: GATE_PIVOT,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'concentric_royal_capital',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  levels: Object.freeze([0.2, 3.8]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([0.2, 3.8]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'royal_chancery_sandtable_hall',
      name: '一层同心王都沙盘枢密大厅',
      floor: 0,
      floorY: 0.2,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + s(4)), y: 0.2, z: nToZ(C + s(4)) }),
        max: Object.freeze({ x: nToX(B - s(4)), y: 3.6, z: nToZ(D_WALL - s(4)) }),
      }),
    }),
    Object.freeze({
      id: 'royal_archive_gallery_loft',
      name: '二层王室典籍回廊与观礼阳台',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + s(4)), y: 3.8, z: nToZ(C + s(4)) }),
        max: Object.freeze({ x: nToX(B - s(4)), y: 7.0, z: nToZ(D_WALL - s(4)) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_chancery_main_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(MID_X), y: 0.2, z: nToZ(D_WALL) }),
      widthM: 3.0,
      heightM: 3.0,
    }),
    Object.freeze({
      id: 'north_chancery_rear_portal',
      face: 'rear',
      position: Object.freeze({ x: nToX(MID_X), y: 0.2, z: nToZ(C) }),
      widthM: 2.6,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'west_colonnade_portal',
      face: 'left',
      position: Object.freeze({ x: nToX(A), y: 0.2, z: nToZ(HALL_CZ) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'east_colonnade_portal',
      face: 'right',
      position: Object.freeze({ x: nToX(B), y: 0.2, z: nToZ(HALL_CZ) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_chancery_marble_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(s(43)), y: 0.2, z: nToZ(s(74)) }),
      end: Object.freeze({ x: nToX(s(43)), y: 3.8, z: nToZ(s(39)) }),
      widthM: 1.5,
    }),
  ]),
});

// ---- Helpers ----
function qPaint(fn, q = 2) {
  return (x, y, z) => fn(Math.floor(x / q), Math.floor(y / q), Math.floor(z / q));
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX, maxX = -1, minY = dimY, maxY = -1, minZ = dimZ, maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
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
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

function fillOctagon(g, cx, cz, y0, y1, rad, innerRad, colorFn) {
  for (let dz = -rad; dz <= rad; dz += 1) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const oct = Math.max(adx, adz, (adx + adz) * 0.72);
      if (oct <= rad && (innerRad <= 0 || oct >= innerRad)) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, colorFn);
      }
    }
  }
}

function addChanceryWindow(g, face, plane, uCenter, vBase, halfW, winH, frameFn, goldFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 6, plane + dir * 3);
    const zOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    g.box(u0 - 2, vBase - 2, plane, u1 + 2, vBase + 1, plane + dir * 3, frameFn);
    g.box(u0 - 2, vTop - 1, plane, u1 + 2, vTop + 2, plane + dir * 3, frameFn);
    g.box(u0 - 2, vBase, plane, u0 + 1, vTop, plane + dir * 2, frameFn);
    g.box(u1 - 1, vBase, plane, u1 + 2, vTop, plane + dir * 2, frameFn);
    g.box(u0 - 2, vTop + 2, plane + dir * 1, u1 + 2, vTop + 3, plane + dir * 3, goldFn);
    g.box(uCenter, vBase + 2, plane, uCenter + 1, vTop - 2, plane, frameFn);
    glassRecords.push({
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 6, plane + dir * 3);
    const xOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(xIn, vBase + 2, u0 + 2, xOut, vTop - 2, u1 - 2);
    g.box(plane, vBase - 2, u0 - 2, plane + dir * 3, vBase + 1, u1 + 2, frameFn);
    g.box(plane, vTop - 1, u0 - 2, plane + dir * 3, vTop + 2, u1 + 2, frameFn);
    g.box(plane, vBase, u0 - 2, plane + dir * 2, vTop, u0 + 1, frameFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 2, vTop, u1 + 2, frameFn);
    g.box(plane + dir * 1, vTop + 2, u0 - 2, plane + dir * 3, vTop + 3, u1 + 2, goldFn);
    g.box(plane, vBase + 2, uCenter, plane, vTop - 2, uCenter + 1, frameFn);
    glassRecords.push({
      axis: 'x',
      x: plane,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 4) * VS).toFixed(4),
      h: +((winH - 4) * VS).toFixed(4),
    });
  }
}

function addMarbleLantern(g, x, yBase, z, stoneFn, goldFn) {
  g.box(x - 2, yBase, z - 2, x + 2, yBase + 10, z + 2, stoneFn);
  g.box(x - 3, yBase + 10, z - 3, x + 3, yBase + 11, z + 3, goldFn);
  g.box(x - 2, yBase + 12, z - 2, x + 2, yBase + 16, z + 2, 0xffe082, 'emissive_glow');
  g.box(x - 3, yBase + 17, z - 3, x + 3, yBase + 18, z + 3, goldFn);
  g.box(x - 1, yBase + 19, z - 1, x + 1, yBase + 21, z + 1, goldFn);
}

function buildKineticSubNode(name, subGrid, pivotWorld, lodLevel) {
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    lodLevel,
    pivotOrigin: 'bottom',
  });
  const rawBufs = subHandle.object3D?.buffers ?? [];
  let minY = Infinity;
  for (const b of rawBufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const shiftY = Number.isFinite(minY) && minY !== 0 ? -minY : 0;
  const bufs = rawBufs.map((b) => {
    if (shiftY !== 0 && b?.positions) {
      for (let i = 1; i < b.positions.length; i += 3) {
        b.positions[i] += shiftY;
      }
      if (b.bounds) {
        b.bounds = {
          min: { x: b.bounds.min.x, y: +(b.bounds.min.y + shiftY).toFixed(5), z: b.bounds.min.z },
          max: { x: b.bounds.max.x, y: +(b.bounds.max.y + shiftY).toFixed(5), z: b.bounds.max.z },
        };
      }
    }
    b.name = b.materialKey || name;
    return b;
  });
  return {
    isObject3D: true,
    isGroup: true,
    isBone: true,
    type: 'Group',
    name,
    position: Object.freeze([...pivotWorld]),
    pivot: Object.freeze([...pivotWorld]),
    rotation: Object.freeze([0, 0, 0]),
    buffers: bufs,
    bounds: subHandle.bounds,
    children: [],
    userData: { kineticNode: name },
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_reflecting_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 1504,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_reflecting_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3.2813,
          y: 0.625,
          z: 4.4688,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.55,
      }),
      Object.freeze({
        id: "west_reflecting_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -3.2813,
          y: 0.775,
          z: 3.9313,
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
    id: "east_reflecting_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 1504,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_reflecting_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.2813,
          y: 0.625,
          z: 4.4688,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.55,
      }),
      Object.freeze({
        id: "east_reflecting_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.2813,
          y: 0.775,
          z: 3.9313,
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
    id: "west_reflecting_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -3.2813,
      y: 0.875,
      z: 4.4688,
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
  const g = grid(W, H, D, VS);

  // Broad masonry/floor planes quantized at 2x2 (0.125m coursed blocks) to stay cleanly in vertex budget
  // while hero relief, tiles, gold, bronze & turrets use full 6.25cm micro-voxel craft
  const marblePlinthRaw = paint('ashlar', 0xc9c4b8);
  const alabasterWallRaw = paint('ashlar', 0xe6e1d5);
  const floorMarbleRaw = paint('ashlar', 0xdcd6c8);
  const darkOakRaw = paint('timber', 0x4f3826);

  const marblePlinth = qPaint(marblePlinthRaw, 2);
  const plinthGranite = qPaint(paint('ashlar', 0xb7b0a2), 2);
  const alabasterWall = qPaint(alabasterWallRaw, 2);
  const galleryMarble = qPaint(paint('ashlar', 0xeee9dd), 2);
  const floorMarble = qPaint(floorMarbleRaw, 2);
  const darkOak = qPaint(darkOakRaw, 2);
  const paleAshlar = paint('ashlar', 0xd4cec0);
  const paleAshlarBroad = qPaint(paleAshlar, 2);
  const warmSandstone = paint('ashlar', 0xcab48c);
  const royalBlueTile = qPaint(paint('tile', 0x254878), 2);
  const domeBlueTile = qPaint(paint('tile', 0x1c3a66), 2);
  const royalGold = paint('metal', 0xd4a63e);
  const bronzeMetal = paint('metal', 0x8a6434);
  const sageRelief = paint('ashlar', 0x8da17c);
  const crimsonTrim = paint('tile', 0x9c4636);
  const turretStone = qPaint(paint('ashlar', 0xdfd8c8), 2);
  const drumMarble = qPaint(paint('ashlar', 0xf2ede0), 2);
  const poolBasinStone = qPaint(paint('ashlar', 0x9fa6ab), 2);
  const balconyMarble = qPaint(paint('ashlar', 0xe2dbcc), 2);
  const stairStone = qPaint(paint('ashlar', 0xd6c39c), 2);

  // 1. Grounded Symmetric Marble Esplanade Plinth
  g.box(s(8), 0, s(8), s(152), GRADE, s(132), plinthGranite);
  g.box(s(12), GRADE, s(12), s(148), GRADE, s(128), floorMarble);
  // South ceremonial entry steps leading up to the esplanade
  g.box(MID_X - s(18), 0, s(132), MID_X + s(18), GRADE - 1, s(136), paleAshlar);

  // 2. Four Corner Concentric Octagonal Bastion Turrets (grounded solid to y = 0)
  for (const [tx, tz] of [[s(18), s(18)], [s(142), s(18)], [s(18), s(122)], [s(142), s(122)]]) {
    fillOctagon(g, tx, tz, 0, GRADE + s(10), s(9), 0, marblePlinth);
    fillOctagon(g, tx, tz, GRADE + s(10) + 1, s(56), s(8), 0, turretStone);
    fillOctagon(g, tx, tz, s(57), s(61), s(9), 0, paleAshlar);
    // Royal blue octagonal spire roof
    const spireSteps = s(12);
    for (let st = 0; st < spireSteps; st += 1) {
      const r = Math.max(3, Math.round(s(9) - (st * s(7)) / spireSteps));
      fillOctagon(g, tx, tz, s(62) + st, s(62) + st, r, 0, domeBlueTile);
    }
    lathe(g, tx, tz, [[s(74), 3], [s(79), 1]], royalGold);
    const ox = tx < MID_X ? tx - s(7) : tx + s(6);
    g.box(ox, s(40), tz - 2, ox + 2, s(44), tz + 2, 0xffe082, 'emissive_glow');
  }

  // Low marble precinct perimeter balustrades connecting corner turrets
  for (const px of [s(18), s(142)]) {
    g.box(px - 2, GRADE + 1, s(28), px + 2, GRADE + s(7), s(112), paleAshlarBroad);
    g.clearBox(px - 2, GRADE + 3, s(32), px + 2, GRADE + s(5), s(108));
    for (let pz = s(34); pz <= s(106); pz += s(8)) {
      g.box(px - 2, GRADE + 1, pz, px + 2, GRADE + s(7), pz + 2, alabasterWall);
    }
  }
  g.box(s(28), GRADE + 1, s(18), s(132), GRADE + s(7), s(19) + 1, paleAshlarBroad);
  g.clearBox(s(32), GRADE + 3, s(18), s(128), GRADE + s(5), s(19) + 1);
  for (let px = s(34); px <= s(126); px += s(8)) {
    g.box(px, GRADE + 1, s(18), px + 2, GRADE + s(7), s(19) + 1, alabasterWall);
  }

  // 3. Main 2-Story Grand Royal Chancery Hall
  g.box(A, GRADE, C, B, GRADE + s(12), D_WALL, marblePlinth);
  g.box(A, GRADE + s(12) + 1, C, B, F2_Y, D_WALL, alabasterWall);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, galleryMarble);
  // Carve Floor 1 and Floor 2 walkable interiors
  const wallT = s(4); // 6
  g.clearBox(A + wallT, GRADE + 1, C + wallT, B - wallT, F2_Y - 3, D_WALL - wallT);
  g.box(A + wallT, GRADE, C + wallT, B - wallT, GRADE, D_WALL - wallT, floorMarble);
  g.clearBox(A + wallT, F2_Y + 1, C + wallT, B - wallT, PLATE - 3, D_WALL - wallT);
  // Floor 2 marble slab
  g.box(A + wallT, F2_Y - 3, C + wallT, B - wallT, F2_Y, D_WALL - wallT, floorMarble);
  g.box(A + wallT, F2_Y - 3, C + wallT, B - wallT, F2_Y - 3, D_WALL - wallT, darkOak);

  // 4. Continuous Smooth 58-Step Interior Marble Staircase (Floor 1 y=3 -> Floor 2 y=61)
  const stairSteps = F2_Y - GRADE; // 58
  g.clearBox(s(35), F2_Y - 4, s(39), s(51), F2_Y + s(28), s(76));
  g.clearBox(s(35), F2_Y + 1, s(28), s(51), F2_Y + s(28), s(39));
  for (let st = 0; st < stairSteps; st += 1) {
    const syTop = GRADE + st + 1;
    const sz = s(74) - st;
    g.box(s(36), GRADE + 1, sz, s(50), syTop, sz, stairStone);
    g.box(s(36), syTop, sz, s(50), syTop, sz, (st & 1) ? floorMarble : warmSandstone);
  }
  // Stairwell marble-and-gold guardrail along East side
  g.box(s(35), F2_Y + 1, s(76), s(52), F2_Y + s(8), s(77), paleAshlar);
  g.clearBox(s(36), F2_Y + 3, s(76), s(51), F2_Y + s(6), s(77));
  g.box(s(51), F2_Y + 1, s(40), s(52), F2_Y + s(8), s(76), paleAshlar);
  g.clearBox(s(51), F2_Y + 3, s(42), s(52), F2_Y + s(6), s(74));
  g.box(s(51), F2_Y + s(8), s(40), s(52), F2_Y + s(8), s(77), royalGold);

  // 5. Four-Sided Classical Relief: Stepped Pilasters, Belt Courses & Four-Way Arched Portals
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 5, s(52), MID_X - s(18), MID_X + s(18), s(108), B - 5];
  const sidePiers = [C + 5, s(46), s(82), D_WALL - 5];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 3, 3, paleAshlar);
    stamp(A, F2_Y - 2, 0, B, F2_Y + 2, 4, paleAshlar);
    stamp(A, F2_Y, 0, B, F2_Y + 1, 5, royalGold);
    stamp(A, PLATE - 5, 0, B, PLATE, 4, paleAshlar);
    stamp(A, PLATE - 2, 0, B, PLATE - 1, 5, royalGold);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + s(12), half: 4, stone: marblePlinth, trim: paleAshlar });
      steppedPier(stamp, { center: u, base: GRADE + s(12) + 1, spring: PLATE - 5, half: 3, stone: alabasterWall, trim: royalGold });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 3, 3, paleAshlar);
    stamp(C, F2_Y - 2, 0, D_WALL, F2_Y + 2, 4, paleAshlar);
    stamp(C, F2_Y, 0, D_WALL, F2_Y + 1, 5, royalGold);
    stamp(C, PLATE - 5, 0, D_WALL, PLATE, 4, paleAshlar);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + s(12), half: 4, stone: marblePlinth, trim: paleAshlar });
      steppedPier(stamp, { center: u, base: GRADE + s(12) + 1, spring: PLATE - 5, half: 3, stone: alabasterWall, trim: royalGold });
    }
  }

  // Hollow 4-way arched portals
  g.clearBox(MID_X - s(15), GRADE + 1, D_WALL - 8, MID_X + s(15), GRADE + s(30), D_WALL + 8);
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + s(18), radius: s(15), thickness: 4, depth: 5,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });
  g.clearBox(MID_X - s(13), GRADE + 1, C - 8, MID_X + s(13), GRADE + s(28), C + 8);
  archRing(rearStamp, {
    center: MID_X, spring: GRADE + s(16), radius: s(13), thickness: 4, depth: 5,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });
  g.clearBox(A - 8, GRADE + 1, HALL_CZ - s(12), A + 8, GRADE + s(28), HALL_CZ + s(12));
  archRing(leftStamp, {
    center: HALL_CZ, spring: GRADE + s(16), radius: s(12), thickness: 4, depth: 5,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });
  g.clearBox(B - 8, GRADE + 1, HALL_CZ - s(12), B + 8, GRADE + s(28), HALL_CZ + s(12));
  archRing(rightStamp, {
    center: HALL_CZ, spring: GRADE + s(16), radius: s(12), thickness: 4, depth: 5,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });

  // South (+Z) Grand Ceremonial Portico Columns & 2F Royal Viewing Balcony
  for (const px of [MID_X - s(16), MID_X + s(16)]) {
    g.box(px - 3, 0, D_WALL + s(8), px + 3, GRADE + s(5), D_WALL + s(12), marblePlinth);
    lathe(g, px, D_WALL + s(10), [[GRADE + s(5), 3.5], [F2_Y - 3, 2.8], [F2_Y - 1, 4.0]], balconyMarble);
  }
  g.box(MID_X - s(19), F2_Y - 2, D_WALL + 1, MID_X + s(19), F2_Y, D_WALL + s(13), paleAshlar);
  g.box(MID_X - s(19), F2_Y + 1, D_WALL + s(12), MID_X + s(19), F2_Y + s(8), D_WALL + s(13), alabasterWall);
  g.clearBox(MID_X - s(17), F2_Y + 3, D_WALL + s(12), MID_X + s(17), F2_Y + s(6), D_WALL + s(13));
  for (let bx = MID_X - s(15); bx <= MID_X + s(15); bx += s(4)) {
    g.box(bx, F2_Y + 1, D_WALL + s(12), bx + 1, F2_Y + s(7), D_WALL + s(13), royalGold);
  }
  // Hollow 2F balcony doorway
  g.clearBox(MID_X - s(8), F2_Y + 1, D_WALL - 8, MID_X + s(8), F2_Y + s(22), D_WALL + 8);
  archRing(frontStamp, {
    center: MID_X, spring: F2_Y + s(14), radius: s(8), thickness: 3, depth: 4,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });

  // 6. Recessed Alabaster-and-Oak Framed Windows (`glassPanes = 16`)
  const glassRecords = [];
  for (const wx of [s(41), s(119)]) {
    addChanceryWindow(g, 'front', D_WALL, wx, GRADE + s(10), s(5), s(16), darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'front', D_WALL, wx, F2_Y + s(6), s(5), s(16), darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'rear', C, wx, GRADE + s(10), s(5), s(16), darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'rear', C, wx, F2_Y + s(6), s(5), s(16), darkOak, royalGold, glassRecords);
  }
  for (const wz of [s(35), s(93)]) {
    addChanceryWindow(g, 'left', A, wz, GRADE + s(10), s(5), s(16), darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'left', A, wz, F2_Y + s(6), s(5), s(16), darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'right', B, wz, GRADE + s(10), s(5), s(16), darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'right', B, wz, F2_Y + s(6), s(5), s(16), darkOak, royalGold, glassRecords);
  }

  // 7. Watertight Royal Blue Hip Roof + Octagonal Clerestory Drum + Gold-Ribbed Sunburst Dome
  lockRoof(g, {
    x0: A, x1: B, z0: C, z1: D_WALL,
    plate: PLATE, rise: RISE, hip: true, kick: 0, sag: 0,
    cover: royalBlueTile, wall: alabasterWall, over: 5,
  });
  // Octagonal Clerestory Drum
  fillOctagon(g, MID_X, HALL_CZ, s(88), s(116), s(22), 0, drumMarble);
  fillOctagon(g, MID_X, HALL_CZ, s(114), s(117), s(23), 0, royalGold);
  // 8 Glowing Clerestory Lantern Windows around the drum
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const wx = Math.round(MID_X + Math.cos(ang) * s(21));
    const wz = Math.round(HALL_CZ + Math.sin(ang) * s(21));
    g.box(wx - 3, s(98), wz - 3, wx + 3, s(108), wz + 3, 0xffe082, 'emissive_glow');
  }
  // Hemispherical Royal-Blue & Gold-Ribbed Sunburst Dome
  const domeH = s(27); // 43
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const rad = Math.max(4, Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * s(23)));
    const col = (dy % 9 === 0) ? royalGold : domeBlueTile;
    fillOctagon(g, MID_X, HALL_CZ, s(117) + dy, s(117) + dy, rad, 0, col);
  }
  fillOctagon(g, MID_X, HALL_CZ, s(142), s(144), s(5), 0, royalGold);

  // 8. Interior Concentric 3-Ring Royal Capital Sand-Table, Charter Counter & 2F Archive Vault
  g.box(s(68), GRADE + 1, HALL_CZ - s(12), s(92), GRADE + s(10), HALL_CZ + s(12), alabasterWall);
  g.box(s(67), GRADE + s(10), HALL_CZ - s(13), s(93), GRADE + s(11), HALL_CZ + s(13), royalGold);
  fillOctagon(g, MID_X, HALL_CZ, GRADE + s(12), GRADE + s(13), s(10), s(8), sageRelief);
  fillOctagon(g, MID_X, HALL_CZ, GRADE + s(12), GRADE + s(14), s(6), s(4), crimsonTrim);
  // Charter counter (North-East 1F)
  g.box(s(98), GRADE + 1, s(32), s(118), GRADE + s(9), s(38), darkOak);
  g.box(s(97), GRADE + s(10), s(31), s(119), GRADE + s(10) + 1, s(39), alabasterWall);
  // 2F Royal Archive Vault (North-East 2F)
  g.box(s(110), F2_Y + 1, s(29), s(120), F2_Y + s(9), s(36), darkOak);
  g.box(s(110), F2_Y + s(5), s(28), s(120), F2_Y + s(6), s(37), royalGold);

  // 9. Twin Recessed South Marble Reflecting Pools (zero static water voxels -> v2 waterLayout)
  for (const [x0, x1] of [[WPOOL_X0, WPOOL_X1], [EPOOL_X0, EPOOL_X1]]) {
    g.box(x0 - 3, 0, POOL_Z0 - 3, x1 + 3, POOL_RIM_Y, POOL_Z1 + 3, poolBasinStone);
    g.clearBox(x0, POOL_FLOOR_Y, POOL_Z0, x1, POOL_RIM_Y + 3, POOL_Z1);
    g.box(x0 - 3, POOL_RIM_Y, POOL_Z0 - 3, x1 + 3, POOL_RIM_Y, POOL_Z0 - 1, alabasterWall);
    g.box(x0 - 3, POOL_RIM_Y, POOL_Z1 + 1, x1 + 3, POOL_RIM_Y, POOL_Z1 + 3, alabasterWall);
    const fx = Math.round((x0 + x1) * 0.5);
    g.box(fx - 3, GRADE + 1, POOL_Z0 - 5, fx + 3, POOL_RIM_Y + s(6), POOL_Z0, alabasterWall);
    g.box(fx - 2, POOL_RIM_Y + s(4), POOL_Z0, fx + 2, POOL_RIM_Y + s(5), POOL_Z0 + 3, royalGold);
  }

  // 10. Perimeter Marble Lantern Bollards
  for (const [lx, lz] of [[MID_X - s(20), s(128)], [MID_X + s(20), s(128)], [s(26), HALL_CZ], [s(134), HALL_CZ]]) {
    addMarbleLantern(g, lx, GRADE + 1, lz, alabasterWall, royalGold);
  }

  // 11. 10 Royal Blue & Gold Silk Ceremonial Banners (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: s(52), y: F2_Y + s(24), z: D_WALL + 5, w: 0.72, h: 1.75, tint: 0x254878, phase: 0.2 },
    { axis: 'z', x: s(108), y: F2_Y + s(24), z: D_WALL + 5, w: 0.72, h: 1.75, tint: 0x254878, phase: 0.9 },
    { axis: 'z', x: MID_X - s(18), y: F2_Y + s(24), z: D_WALL + 5, w: 0.68, h: 1.65, tint: 0xd4a63e, phase: 1.6 },
    { axis: 'z', x: MID_X + s(18), y: F2_Y + s(24), z: D_WALL + 5, w: 0.68, h: 1.65, tint: 0xd4a63e, phase: 2.3 },
    { axis: 'z', x: s(52), y: F2_Y + s(24), z: C - 5, w: 0.72, h: 1.75, tint: 0x254878, phase: 3.0 },
    { axis: 'z', x: s(108), y: F2_Y + s(24), z: C - 5, w: 0.72, h: 1.75, tint: 0x254878, phase: 3.7 },
    { axis: 'x', x: A - 5, y: F2_Y + s(24), z: s(46), w: 0.70, h: 1.70, tint: 0xd4a63e, phase: 0.5 },
    { axis: 'x', x: A - 5, y: F2_Y + s(24), z: s(82), w: 0.70, h: 1.70, tint: 0x254878, phase: 1.8 },
    { axis: 'x', x: B + 5, y: F2_Y + s(24), z: s(46), w: 0.70, h: 1.70, tint: 0x254878, phase: 2.9 },
    { axis: 'x', x: B + 5, y: F2_Y + s(24), z: s(82), w: 0.70, h: 1.70, tint: 0xd4a63e, phase: 4.1 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > MID_Z ? D_WALL : C;
      g.box(b.x - 6, b.y, b.z - 1, b.x + 6, b.y + 1, b.z + 1, royalGold);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), royalGold);
    } else {
      const xWall = b.x < MID_X ? A : B;
      g.box(b.x - 1, b.y, b.z - 6, b.x + 1, b.y + 1, b.z + 6, royalGold);
      g.box(Math.min(xWall, b.x), b.y, b.z - 1, Math.max(xWall, b.x), b.y + 1, b.z + 1, royalGold);
    }
  }

  // Exact tight occupied bounds alignment matching meshWithBakedAO()
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (x) => +((x - cx) * VS).toFixed(4);
  const toY = (y) => +((y - occ.minY) * VS).toFixed(4);
  const toZ = (z) => +((z - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((w) =>
      Object.freeze({
        position: Object.freeze([toX(w.x), toY(w.y), toZ(w.z)]),
        size: Object.freeze([w.w, w.h]),
        rotation: Object.freeze(w.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: 0xbcd8ee,
        opacity: 0.42,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.axis === 'x' ? b.x + (b.x < cx ? -0.5 : 0.5) : b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.axis === 'z' ? b.z + (b.z > cz ? 0.5 : -0.5) : b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze(b.axis === 'x' ? [0, +(Math.PI * 0.5).toFixed(6), 0] : [0, 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // WaterLayout v2 strictly matching WaterLayout.js (2 pools + 2 lion-spout pour flows)
  const makePoolRect = (pid, x0, x1) => Object.freeze({
    id: pid,
    outlineXZ: Object.freeze([
      Object.freeze([toX(x0 + 0.5), toZ(POOL_Z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(POOL_Z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(POOL_Z1 + 0.5)]),
      Object.freeze([toX(x0 + 0.5), toZ(POOL_Z1 + 0.5)]),
    ]),
    bottomY: toY(POOL_FLOOR_Y),
    levelY: toY(POOL_LEVEL_Y),
    rimY: toY(POOL_RIM_Y),
    waveM: 0.02,
  });
  

  // 12. Build 3 Real Separable Kinetic Sub-Meshes (scaled 1.6x for VS = 0.0625)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Central Sand-Table Sunburst Compass Spire (13x16x13)
  const compGrid = new VoxelCraftGrid(13, 16, 13, { voxelSizeMeters: VS });
  compGrid.box(3, 0, 3, 9, 5, 9, royalGold);
  compGrid.box(5, 6, 5, 7, 15, 7, royalGold);
  compGrid.box(0, 6, 5, 12, 8, 7, bronzeMetal);
  compGrid.box(5, 6, 0, 7, 8, 12, bronzeMetal);
  const compPivot = Object.freeze([toX(MID_X), toY(s(16)), toZ(HALL_CZ)]);

  // Sub-mesh B: Rotating Dome Morningstar Sunburst Crown Finial (16x22x16)
  const finGrid = new VoxelCraftGrid(16, 22, 16, { voxelSizeMeters: VS });
  finGrid.box(5, 0, 5, 10, 6, 10, royalGold);
  finGrid.box(6, 7, 6, 9, 21, 9, royalGold);
  finGrid.box(2, 11, 6, 13, 13, 9, royalGold);
  finGrid.box(6, 11, 2, 9, 13, 13, royalGold);
  const finPivot = Object.freeze([toX(MID_X), toY(s(144)), toZ(HALL_CZ)]);

  // Sub-mesh C: Operable Ceremonial Bronze Gate Leaf beside South Portico (16x38x3)
  const gateGrid = new VoxelCraftGrid(16, 38, 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, 37, 2, bronzeMetal);
  gateGrid.box(13, 0, 0, 15, 37, 2, bronzeMetal);
  gateGrid.box(0, 0, 0, 15, 3, 2, bronzeMetal);
  gateGrid.box(0, 34, 0, 15, 37, 2, royalGold);
  gateGrid.box(6, 4, 0, 9, 33, 2, royalGold);
  gateGrid.box(3, 17, 0, 12, 20, 2, royalGold);
  const gatePivot = Object.freeze([toX(MID_X - s(14)), toY(GRADE + 2), toZ(D_WALL + 3)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: compPivot }),
    Object.freeze({ ...kineticParts[1], pivot: finPivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.74,
    metalness: 0.24,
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

  const compNode = buildKineticSubNode(COMPASS_NODE, compGrid, compPivot, lodLevel);
  const finNode = buildKineticSubNode(FINIAL_NODE, finGrid, finPivot, lodLevel);
  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    compNode,
    finNode,
    gateNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.5,14.5,13],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.8,"hz":5.2,"floorY":0,"ceiling":12.325}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
