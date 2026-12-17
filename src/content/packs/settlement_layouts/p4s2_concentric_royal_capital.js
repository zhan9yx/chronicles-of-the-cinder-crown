/**
 * @file src/content/packs/settlement_layouts/p4s2_concentric_royal_capital.js
 * Phase 4 Wave P4B02 (Seat neon01) Complex Precinct Upgrade:
 * `c1_settle_planner_concentric_royal_capital` - 同心王都枢密规划殿
 * (Concentric Royal Capital Chancery Sun-Dome Complex).
 *
 * Complex Architecture & Upgrades:
 *  - Grand 2-story marble-and-royal-blue concentric royal capital chancery precinct
 *    (16.0m x 15.8m x 14.0m, VS = 0.1m, front +Z):
 *      * Grounded marble esplanade plinth with four corner octagonal bastion turrets
 *        capped by royal-blue conical roofs and gilded finials.
 *      * Floor 1 Grand Chancery Hall (3.4m clear headroom) with +Z triple-arch portico,
 *        four-way colonnade doorways, central 3-ring Concentric Royal Capital Relief
 *        Sand-Table crowned by a rotating `capital_sandtable_compass` kinetic orrery,
 *        chancery charter desk, and twin front marble reflecting pools paired with v2
 *        `waterLayout` (2 pools + 2 lion-spout `pour` flows, zero static water voxels).
 *      * Continuous 36-step smooth marble staircase (0.10m rise x 0.10m tread, 1.5m wide,
 *        >= 3.0m clear headroom) ascending cleanly to Floor 2 Royal Archive Gallery &
 *        South Ceremonial Viewing Balcony (`levels_disconnected = false`).
 *      * Watertight royal-blue hip roof, glowing octagonal clerestory drum (`emissive_glow`
 *        >= 2x2x2), gold-ribbed hemispherical sunburst dome, rotating `sunburst_crown_finial`,
 *        and operable `chancery_ceremonial_gate` actuator (`mode: 'actuator', travel: 'rotate'`).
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

const VS = 0.1; // 0.10m per voxel
const W = 160;
const H = 164;
const D = 140;

// Symmetric outer precinct & hall coordinates around (MID_X=80, MID_Z=70)
const A = 30;      // Hall West outer wall x
const B = 130;     // Hall East outer wall x
const C = 24;      // Hall North rear wall z
const D_WALL = 104;// Hall South front wall z (+Z front)
const MID_X = 80;
const MID_Z = 70;
const HALL_CZ = 64;

const GRADE = 2;   // Plinth top at y=2 (0.2m), solid to y=0
const F2_Y = 38;   // Floor 2 deck top at y=38 (3.8m)
const PLATE = 70;  // Main hall roof eaves at y=70 (7.0m)
const RISE = 24;   // Hip roof apex at y=94

// Twin South reflecting pools flanking the ceremonial steps (zero static water voxels)
const WPOOL_X0 = 36;
const WPOOL_X1 = 58;
const EPOOL_X0 = 102;
const EPOOL_X1 = 124;
const POOL_Z0 = 110;
const POOL_Z1 = 124;
const POOL_FLOOR_Y = 1;
const POOL_LEVEL_Y = 4;
const POOL_RIM_Y = 6;

const COMPASS_NODE = 'capital_sandtable_compass';
const FINIAL_NODE = 'sunburst_crown_finial';
const GATE_NODE = 'chancery_ceremonial_gate';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const COMPASS_PIVOT = Object.freeze([nToX(MID_X), nToY(16), nToZ(HALL_CZ)]);
const FINIAL_PIVOT = Object.freeze([nToX(MID_X), nToY(144), nToZ(HALL_CZ)]);
const GATE_PIVOT = Object.freeze([nToX(MID_X - 14), nToY(GRADE + 1), nToZ(D_WALL + 2)]);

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
      nToX(MID_X), 0.2, nToZ(D_WALL + 10),
      nToX(MID_X), 0.2, nToZ(D_WALL),
      nToX(MID_X), 0.2, nToZ(D_WALL - 8),
    ),
    makeSocket(
      'socket_capital_sandtable_study',
      'station',
      nToX(MID_X), 0.2, nToZ(HALL_CZ + 16),
      nToX(MID_X), 1.3, nToZ(HALL_CZ + 10),
      nToX(MID_X), 0.2, nToZ(HALL_CZ + 18),
    ),
    makeSocket(
      'socket_chancery_charter_counter',
      'counter',
      nToX(108), 0.2, nToZ(44),
      nToX(108), 1.1, nToZ(36),
      nToX(108), 0.2, nToZ(46),
    ),
    makeSocket(
      'socket_west_reflecting_pool',
      'water',
      nToX(64), 0.2, nToZ(117),
      nToX(56), 0.5, nToZ(117),
      nToX(66), 0.2, nToZ(117),
    ),
    makeSocket(
      'socket_east_reflecting_pool',
      'water',
      nToX(96), 0.2, nToZ(117),
      nToX(104), 0.5, nToZ(117),
      nToX(94), 0.2, nToZ(117),
    ),
    makeSocket(
      'socket_royal_archive_vault',
      'storage',
      nToX(106), 3.8, nToZ(38),
      nToX(114), 4.4, nToZ(32),
      nToX(104), 3.8, nToZ(40),
    ),
    makeSocket(
      'socket_compass_orrery_control',
      'control',
      nToX(MID_X + 12), 0.2, nToZ(HALL_CZ),
      COMPASS_PIVOT[0], COMPASS_PIVOT[1], COMPASS_PIVOT[2],
      nToX(MID_X + 14), 0.2, nToZ(HALL_CZ),
      COMPASS_NODE,
    ),
    makeSocket(
      'socket_finial_beacon_control',
      'control',
      nToX(MID_X), 3.8, nToZ(HALL_CZ + 14),
      FINIAL_PIVOT[0], FINIAL_PIVOT[1], FINIAL_PIVOT[2],
      nToX(MID_X), 3.8, nToZ(HALL_CZ + 16),
      FINIAL_NODE,
    ),
    makeSocket(
      'socket_ceremonial_gate_control',
      'control',
      nToX(MID_X - 18), 0.2, nToZ(D_WALL + 6),
      GATE_PIVOT[0], GATE_PIVOT[1] + 1.0, GATE_PIVOT[2],
      nToX(MID_X - 20), 0.2, nToZ(D_WALL + 8),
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
      at: Object.freeze([nToX(MID_X), 1.3, nToZ(HALL_CZ + 10)]),
    }),
    Object.freeze({
      id: 'counter_royal_charter_clerk',
      kind: 'counter',
      socket: 'socket_chancery_charter_counter',
      at: Object.freeze([nToX(108), 1.1, nToZ(36)]),
    }),
    Object.freeze({
      id: 'water_west_plaza_pool',
      kind: 'water',
      socket: 'socket_west_reflecting_pool',
      at: Object.freeze([nToX(56), 0.5, nToZ(117)]),
    }),
    Object.freeze({
      id: 'water_east_plaza_pool',
      kind: 'water',
      socket: 'socket_east_reflecting_pool',
      at: Object.freeze([nToX(104), 0.5, nToZ(117)]),
    }),
    Object.freeze({
      id: 'storage_royal_archive_vault',
      kind: 'storage',
      slots: 32,
      accepts: Object.freeze(['scroll', 'document', 'seal', 'coin', 'relic']),
      socket: 'socket_royal_archive_vault',
      at: Object.freeze([nToX(114), 4.4, nToZ(32)]),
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
        min: Object.freeze({ x: nToX(A + 4), y: 0.2, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 3.6, z: nToZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'royal_archive_gallery_loft',
      name: '二层王室典籍回廊与观礼阳台',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 4), y: 3.8, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 7.0, z: nToZ(D_WALL - 4) }),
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
      start: Object.freeze({ x: nToX(43), y: 0.2, z: nToZ(74) }),
      end: Object.freeze({ x: nToX(43), y: 3.8, z: nToZ(39) }),
      widthM: 1.5,
    }),
  ]),
});

// ---- Helpers ----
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
    const zIn = Math.min(plane - dir * 4, plane + dir * 2);
    const zOut = Math.max(plane - dir * 4, plane + dir * 2);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 1, vBase - 1, plane, u1 + 1, vBase + 1, plane + dir * 2, frameFn);
    g.box(u0 - 1, vTop - 1, plane, u1 + 1, vTop + 1, plane + dir * 2, frameFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 1, frameFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 1, frameFn);
    g.box(u0 - 1, vTop + 1, plane + dir * 1, u1 + 1, vTop + 2, plane + dir * 2, goldFn);
    g.box(uCenter, vBase + 1, plane, uCenter, vTop - 1, plane, frameFn);
    glassRecords.push({
      axis: 'z',
      x: uCenter,
      y: (vBase + vTop) * 0.5,
      z: plane,
      w: +((halfW * 2 - 2) * VS).toFixed(4),
      h: +((winH - 2) * VS).toFixed(4),
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    const xIn = Math.min(plane - dir * 4, plane + dir * 2);
    const xOut = Math.max(plane - dir * 4, plane + dir * 2);
    g.clearBox(xIn, vBase + 1, u0 + 1, xOut, vTop - 1, u1 - 1);
    g.box(plane, vBase - 1, u0 - 1, plane + dir * 2, vBase + 1, u1 + 1, frameFn);
    g.box(plane, vTop - 1, u0 - 1, plane + dir * 2, vTop + 1, u1 + 1, frameFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 1, vTop, u0 + 1, frameFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 1, vTop, u1 + 1, frameFn);
    g.box(plane + dir * 1, vTop + 1, u0 - 1, plane + dir * 2, vTop + 2, u1 + 1, goldFn);
    g.box(plane, vBase + 1, uCenter, plane, vTop - 1, uCenter, frameFn);
    glassRecords.push({
      axis: 'x',
      x: plane,
      y: (vBase + vTop) * 0.5,
      z: uCenter,
      w: +((halfW * 2 - 2) * VS).toFixed(4),
      h: +((winH - 2) * VS).toFixed(4),
    });
  }
}

function addMarbleLantern(g, x, yBase, z, stoneFn, goldFn) {
  g.box(x - 1, yBase, z - 1, x + 1, yBase + 6, z + 1, stoneFn);
  g.box(x - 2, yBase + 6, z - 2, x + 2, yBase + 7, z + 2, goldFn);
  // >= 2x2x2 warm emissive_glow core
  g.box(x - 1, yBase + 8, z - 1, x + 1, yBase + 10, z + 1, 0xffe082, 'emissive_glow');
  g.box(x - 2, yBase + 11, z - 2, x + 2, yBase + 11, z + 2, goldFn);
  g.box(x, yBase + 12, z, x, yBase + 13, z, goldFn);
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

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately invoked paint() shaders with integer hex colors (Royal Capital alabaster, royal blue, gold)
  const marblePlinth = paint('ashlar', 0xc9c4b8);
  const alabasterWall = paint('ashlar', 0xe6e1d5);
  const paleAshlar = paint('ashlar', 0xd4cec0);
  const warmSandstone = paint('ashlar', 0xcab48c);
  const royalBlueTile = paint('tile', 0x254878);
  const royalGold = paint('metal', 0xd4a63e);
  const bronzeMetal = paint('metal', 0x8a6434);
  const darkOak = paint('timber', 0x4f3826);
  const floorMarble = paint('ashlar', 0xdcd6c8);

  // 1. Grounded Symmetric Marble Esplanade Plinth (x = 8..152, z = 8..132, y = 0..GRADE)
  g.box(8, 0, 8, 152, GRADE, 132, marblePlinth);
  g.box(12, GRADE, 12, 148, GRADE, 128, floorMarble);
  // South ceremonial entry steps leading up to the esplanade
  g.box(MID_X - 18, 0, 132, MID_X + 18, GRADE - 1, 136, paleAshlar);

  // 2. Four Corner Concentric Octagonal Bastion Turrets (grounded solid to y = 0)
  for (const [tx, tz] of [[18, 18], [142, 18], [18, 122], [142, 122]]) {
    fillOctagon(g, tx, tz, 0, GRADE + 10, 9, 0, marblePlinth);
    fillOctagon(g, tx, tz, GRADE + 11, 56, 8, 0, alabasterWall);
    fillOctagon(g, tx, tz, 57, 61, 9, 0, paleAshlar);
    // Royal blue octagonal spire roof
    for (let s = 0; s < 12; s += 1) {
      fillOctagon(g, tx, tz, 62 + s, 62 + s, Math.max(2, 9 - Math.floor(s * 0.7)), 0, royalBlueTile);
    }
    lathe(g, tx, tz, [[74, 2], [79, 1]], royalGold);
    // Turret glowing lantern slits (>= 2x2x2 emissive_glow on outer faces)
    const ox = tx < MID_X ? tx - 7 : tx + 6;
    g.box(ox, 40, tz - 1, ox + 1, 44, tz + 1, 0xffe082, 'emissive_glow');
  }

  // Low marble precinct perimeter balustrades connecting corner turrets on West/East/North edges
  for (const px of [18, 142]) {
    g.box(px - 1, GRADE + 1, 28, px + 1, GRADE + 7, 112, paleAshlar);
    g.clearBox(px - 1, GRADE + 2, 32, px + 1, GRADE + 5, 108);
    for (let pz = 34; pz <= 106; pz += 8) {
      g.box(px - 1, GRADE + 1, pz, px + 1, GRADE + 7, pz + 1, alabasterWall);
    }
  }
  g.box(28, GRADE + 1, 18, 132, GRADE + 7, 19, paleAshlar);
  g.clearBox(32, GRADE + 2, 18, 128, GRADE + 5, 19);
  for (let px = 34; px <= 126; px += 8) {
    g.box(px, GRADE + 1, 18, px + 1, GRADE + 7, 19, alabasterWall);
  }

  // 3. Main 2-Story Grand Royal Chancery Hall (x = A..B, z = C..D_WALL, y = GRADE..PLATE)
  g.box(A, GRADE, C, B, GRADE + 12, D_WALL, marblePlinth);
  g.box(A, GRADE + 13, C, B, F2_Y, D_WALL, alabasterWall);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, alabasterWall);
  // Carve Floor 1 (y = 3..35, 3.3m clear) and Floor 2 (y = 39..68, 3.0m clear)
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, F2_Y - 2, D_WALL - 4);
  g.box(A + 4, GRADE, C + 4, B - 4, GRADE, D_WALL - 4, floorMarble);
  g.clearBox(A + 4, F2_Y + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4);
  // Floor 2 marble slab (y = 36..38)
  g.box(A + 4, F2_Y - 2, C + 4, B - 4, F2_Y, D_WALL - 4, floorMarble);
  g.box(A + 4, F2_Y - 2, C + 4, B - 4, F2_Y - 2, D_WALL - 4, darkOak);

  // 4. Continuous Smooth 36-Step Interior Marble Staircase (Floor 1 y=2 -> Floor 2 y=38)
  // West interior bay x = 36..50, rising Northward z = 74..39 -> generous North landing z = 28..38
  g.clearBox(35, F2_Y - 3, 39, 51, F2_Y + 28, 76);
  g.clearBox(35, F2_Y + 1, 28, 51, F2_Y + 28, 39);
  for (let s = 0; s < 36; s += 1) {
    const syTop = GRADE + s + 1; // 3..38
    const sz = 74 - s;           // 74 down to 39
    g.box(36, GRADE + 1, sz, 50, syTop, sz, marblePlinth);
    g.box(36, syTop, sz, 50, syTop, sz, (s & 1) ? floorMarble : warmSandstone);
  }
  // Stairwell marble-and-gold guardrail along East side (z = 40..76), leaving z = 28..39 completely open
  g.box(35, F2_Y + 1, 76, 52, F2_Y + 8, 77, paleAshlar);
  g.clearBox(36, F2_Y + 2, 76, 51, F2_Y + 6, 77);
  g.box(51, F2_Y + 1, 40, 52, F2_Y + 8, 76, paleAshlar);
  g.clearBox(51, F2_Y + 2, 42, 52, F2_Y + 6, 74);
  g.box(51, F2_Y + 8, 40, 52, F2_Y + 8, 77, royalGold);

  // 5. Four-Sided Classical Relief: Stepped Pilasters, Belt Courses & Four-Way Arched Portals
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 3, 52, MID_X - 18, MID_X + 18, 108, B - 3];
  const sidePiers = [C + 3, 46, 82, D_WALL - 3];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 2, paleAshlar);
    stamp(A, F2_Y - 1, 0, B, F2_Y + 1, 3, paleAshlar);
    stamp(A, F2_Y, 0, B, F2_Y, 4, royalGold);
    stamp(A, PLATE - 3, 0, B, PLATE, 3, paleAshlar);
    stamp(A, PLATE - 1, 0, B, PLATE - 1, 4, royalGold);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 12, half: 3, stone: marblePlinth, trim: paleAshlar });
      steppedPier(stamp, { center: u, base: GRADE + 13, spring: PLATE - 3, half: 2, stone: alabasterWall, trim: royalGold });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE, 0, D_WALL, GRADE + 2, 2, paleAshlar);
    stamp(C, F2_Y - 1, 0, D_WALL, F2_Y + 1, 3, paleAshlar);
    stamp(C, F2_Y, 0, D_WALL, F2_Y, 4, royalGold);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 3, paleAshlar);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 12, half: 3, stone: marblePlinth, trim: paleAshlar });
      steppedPier(stamp, { center: u, base: GRADE + 13, spring: PLATE - 3, half: 2, stone: alabasterWall, trim: royalGold });
    }
  }

  // Hollow 4-way arched portals (South +Z main, North -Z rear, West -X, East +X)
  g.clearBox(MID_X - 15, GRADE + 1, D_WALL - 5, MID_X + 15, GRADE + 30, D_WALL + 5);
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 18, radius: 15, thickness: 3, depth: 4,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });
  g.clearBox(MID_X - 13, GRADE + 1, C - 5, MID_X + 13, GRADE + 28, C + 5);
  archRing(rearStamp, {
    center: MID_X, spring: GRADE + 16, radius: 13, thickness: 3, depth: 4,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });
  g.clearBox(A - 5, GRADE + 1, HALL_CZ - 12, A + 5, GRADE + 28, HALL_CZ + 12);
  archRing(leftStamp, {
    center: HALL_CZ, spring: GRADE + 16, radius: 12, thickness: 3, depth: 4,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });
  g.clearBox(B - 5, GRADE + 1, HALL_CZ - 12, B + 5, GRADE + 28, HALL_CZ + 12);
  archRing(rightStamp, {
    center: HALL_CZ, spring: GRADE + 16, radius: 12, thickness: 3, depth: 4,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });

  // South (+Z) Grand Ceremonial Portico Columns & 2F Royal Viewing Balcony
  for (const px of [MID_X - 16, MID_X + 16]) {
    g.box(px - 2, 0, D_WALL + 8, px + 2, GRADE + 5, D_WALL + 12, marblePlinth);
    lathe(g, px, D_WALL + 10, [[GRADE + 5, 2.2], [F2_Y - 2, 1.8], [F2_Y - 1, 2.6]], alabasterWall);
  }
  g.box(MID_X - 19, F2_Y - 1, D_WALL + 1, MID_X + 19, F2_Y, D_WALL + 13, paleAshlar);
  g.box(MID_X - 19, F2_Y + 1, D_WALL + 12, MID_X + 19, F2_Y + 8, D_WALL + 13, alabasterWall);
  g.clearBox(MID_X - 17, F2_Y + 2, D_WALL + 12, MID_X + 17, F2_Y + 6, D_WALL + 13);
  for (let bx = MID_X - 15; bx <= MID_X + 15; bx += 4) {
    g.box(bx, F2_Y + 1, D_WALL + 12, bx, F2_Y + 7, D_WALL + 13, royalGold);
  }
  // Hollow 2F balcony doorway
  g.clearBox(MID_X - 8, F2_Y + 1, D_WALL - 5, MID_X + 8, F2_Y + 22, D_WALL + 5);
  archRing(frontStamp, {
    center: MID_X, spring: F2_Y + 14, radius: 8, thickness: 2, depth: 3,
    stone: paleAshlar, joint: warmSandstone, key: royalGold,
  });

  // 6. Recessed Alabaster-and-Oak Framed Windows (`glassPanes = 16`)
  const glassRecords = [];
  for (const wx of [41, 119]) {
    addChanceryWindow(g, 'front', D_WALL, wx, GRADE + 10, 5, 16, darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'front', D_WALL, wx, F2_Y + 6, 5, 16, darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'rear', C, wx, GRADE + 10, 5, 16, darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'rear', C, wx, F2_Y + 6, 5, 16, darkOak, royalGold, glassRecords);
  }
  for (const wz of [35, 93]) {
    addChanceryWindow(g, 'left', A, wz, GRADE + 10, 5, 16, darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'left', A, wz, F2_Y + 6, 5, 16, darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'right', B, wz, GRADE + 10, 5, 16, darkOak, royalGold, glassRecords);
    addChanceryWindow(g, 'right', B, wz, F2_Y + 6, 5, 16, darkOak, royalGold, glassRecords);
  }

  // 7. Watertight Royal Blue Hip Roof + Octagonal Clerestory Drum + Gold-Ribbed Sunburst Dome
  lockRoof(g, {
    x0: A, x1: B, z0: C, z1: D_WALL,
    plate: PLATE, rise: RISE, hip: true, kick: 0, sag: 0,
    cover: royalBlueTile, wall: alabasterWall, over: 3,
  });
  // Octagonal Clerestory Drum (y = 88..116)
  fillOctagon(g, MID_X, HALL_CZ, 88, 116, 22, 0, alabasterWall);
  fillOctagon(g, MID_X, HALL_CZ, 114, 117, 23, 0, royalGold);
  // 8 Glowing Clerestory Lantern Windows around the drum (`emissive_glow` >= 2x2x2)
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const wx = Math.round(MID_X + Math.cos(ang) * 21);
    const wz = Math.round(HALL_CZ + Math.sin(ang) * 21);
    g.box(wx - 2, 98, wz - 2, wx + 2, 108, wz + 2, 0xffe082, 'emissive_glow');
  }
  // Hemispherical Royal-Blue & Gold-Ribbed Sunburst Dome (y = 117..144)
  for (let dy = 0; dy <= 27; dy += 1) {
    const t = dy / 27;
    const rad = Math.max(3, Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 23));
    const col = (dy % 6 === 0) ? royalGold : royalBlueTile;
    fillOctagon(g, MID_X, HALL_CZ, 117 + dy, 117 + dy, rad, 0, col);
  }
  // Cap dome crown solidly under the rotating finial
  fillOctagon(g, MID_X, HALL_CZ, 142, 144, 5, 0, royalGold);

  // 8. Interior Concentric 3-Ring Royal Capital Sand-Table, Charter Counter & 2F Archive Vault
  // Central marble dais & three-ring concentric capital relief (x = 68..92, z = 52..76)
  g.box(68, GRADE + 1, HALL_CZ - 12, 92, GRADE + 10, HALL_CZ + 12, alabasterWall);
  g.box(67, GRADE + 10, HALL_CZ - 13, 93, GRADE + 11, HALL_CZ + 13, royalGold);
  fillOctagon(g, MID_X, HALL_CZ, GRADE + 12, GRADE + 13, 10, 8, paleAshlar);
  fillOctagon(g, MID_X, HALL_CZ, GRADE + 12, GRADE + 14, 6, 4, warmSandstone);
  // Charter counter (North-East 1F)
  g.box(98, GRADE + 1, 32, 118, GRADE + 9, 38, darkOak);
  g.box(97, GRADE + 10, 31, 119, GRADE + 10, 39, alabasterWall);
  // 2F Royal Archive Vault (North-East 2F)
  g.box(110, F2_Y + 1, 29, 120, F2_Y + 9, 36, darkOak);
  g.box(110, F2_Y + 5, 28, 120, F2_Y + 6, 37, royalGold);

  // 9. Twin Recessed South Marble Reflecting Pools (zero static water voxels -> v2 waterLayout)
  for (const [x0, x1] of [[WPOOL_X0, WPOOL_X1], [EPOOL_X0, EPOOL_X1]]) {
    g.box(x0 - 2, 0, POOL_Z0 - 2, x1 + 2, POOL_RIM_Y, POOL_Z1 + 2, marblePlinth);
    g.clearBox(x0, POOL_FLOOR_Y, POOL_Z0, x1, POOL_RIM_Y + 2, POOL_Z1);
    g.box(x0 - 2, POOL_RIM_Y, POOL_Z0 - 2, x1 + 2, POOL_RIM_Y, POOL_Z0 - 1, alabasterWall);
    g.box(x0 - 2, POOL_RIM_Y, POOL_Z1 + 1, x1 + 2, POOL_RIM_Y, POOL_Z1 + 2, alabasterWall);
    // Lion-head marble fountain pedestal on North edge of each pool
    const fx = Math.round((x0 + x1) * 0.5);
    g.box(fx - 2, GRADE + 1, POOL_Z0 - 3, fx + 2, POOL_RIM_Y + 6, POOL_Z0, alabasterWall);
    g.box(fx - 1, POOL_RIM_Y + 4, POOL_Z0, fx + 1, POOL_RIM_Y + 5, POOL_Z0 + 2, royalGold);
  }

  // 10. Perimeter Marble Lantern Bollards (`emissive_glow` >= 2x2x2)
  for (const [lx, lz] of [[MID_X - 20, 128], [MID_X + 20, 128], [26, 64], [134, 64]]) {
    addMarbleLantern(g, lx, GRADE + 1, lz, alabasterWall, royalGold);
  }

  // 11. 10 Royal Blue & Gold Silk Ceremonial Banners (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: 52, y: F2_Y + 24, z: D_WALL + 3, w: 0.72, h: 1.75, tint: 0x254878, phase: 0.2 },
    { axis: 'z', x: 108, y: F2_Y + 24, z: D_WALL + 3, w: 0.72, h: 1.75, tint: 0x254878, phase: 0.9 },
    { axis: 'z', x: MID_X - 18, y: F2_Y + 24, z: D_WALL + 3, w: 0.68, h: 1.65, tint: 0xd4a63e, phase: 1.6 },
    { axis: 'z', x: MID_X + 18, y: F2_Y + 24, z: D_WALL + 3, w: 0.68, h: 1.65, tint: 0xd4a63e, phase: 2.3 },
    { axis: 'z', x: 52, y: F2_Y + 24, z: C - 3, w: 0.72, h: 1.75, tint: 0x254878, phase: 3.0 },
    { axis: 'z', x: 108, y: F2_Y + 24, z: C - 3, w: 0.72, h: 1.75, tint: 0x254878, phase: 3.7 },
    { axis: 'x', x: A - 3, y: F2_Y + 24, z: 46, w: 0.70, h: 1.70, tint: 0xd4a63e, phase: 0.5 },
    { axis: 'x', x: A - 3, y: F2_Y + 24, z: 82, w: 0.70, h: 1.70, tint: 0x254878, phase: 1.8 },
    { axis: 'x', x: B + 3, y: F2_Y + 24, z: 46, w: 0.70, h: 1.70, tint: 0x254878, phase: 2.9 },
    { axis: 'x', x: B + 3, y: F2_Y + 24, z: 82, w: 0.70, h: 1.70, tint: 0xd4a63e, phase: 4.1 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > MID_Z ? D_WALL : C;
      g.box(b.x - 4, b.y, b.z - 1, b.x + 4, b.y + 1, b.z + 1, royalGold);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), royalGold);
    } else {
      const xWall = b.x < MID_X ? A : B;
      g.box(b.x - 1, b.y, b.z - 4, b.x + 1, b.y + 1, b.z + 4, royalGold);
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
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      makePoolRect('west_reflecting_pool', WPOOL_X0, WPOOL_X1),
      makePoolRect('east_reflecting_pool', EPOOL_X0, EPOOL_X1),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'west_lion_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(47), toY(POOL_RIM_Y + 4), toZ(POOL_Z0 + 2)]),
        receiver: 'west_reflecting_pool',
        landingXZ: Object.freeze([toX(47), toZ(POOL_Z0 + 4)]),
        widthM: 0.18,
      }),
      Object.freeze({
        id: 'east_lion_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(113), toY(POOL_RIM_Y + 4), toZ(POOL_Z0 + 2)]),
        receiver: 'east_reflecting_pool',
        landingXZ: Object.freeze([toX(113), toZ(POOL_Z0 + 4)]),
        widthM: 0.18,
      }),
    ]),
  });

  // 12. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Central Sand-Table Sunburst Compass Spire (8x10x8)
  const compGrid = new VoxelCraftGrid(8, 10, 8, { voxelSizeMeters: VS });
  compGrid.box(2, 0, 2, 5, 3, 5, royalGold);
  compGrid.box(3, 4, 3, 4, 9, 4, royalGold);
  compGrid.box(0, 4, 3, 7, 5, 4, bronzeMetal);
  compGrid.box(3, 4, 0, 4, 5, 7, bronzeMetal);
  const compPivot = Object.freeze([toX(MID_X), toY(16), toZ(HALL_CZ)]);

  // Sub-mesh B: Rotating Dome Morningstar Sunburst Crown Finial (10x14x10)
  const finGrid = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  finGrid.box(3, 0, 3, 6, 4, 6, royalGold);
  finGrid.box(4, 5, 4, 5, 13, 5, royalGold);
  finGrid.box(1, 7, 4, 8, 8, 5, royalGold);
  finGrid.box(4, 7, 1, 5, 8, 8, royalGold);
  const finPivot = Object.freeze([toX(MID_X), toY(144), toZ(HALL_CZ)]);

  // Sub-mesh C: Operable Ceremonial Bronze Gate Leaf beside South Portico (10x24x2)
  const gateGrid = new VoxelCraftGrid(10, 24, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 1, 23, 1, bronzeMetal);
  gateGrid.box(8, 0, 0, 9, 23, 1, bronzeMetal);
  gateGrid.box(0, 0, 0, 9, 2, 1, bronzeMetal);
  gateGrid.box(0, 21, 0, 9, 23, 1, royalGold);
  gateGrid.box(4, 3, 0, 5, 20, 1, royalGold);
  gateGrid.box(2, 11, 0, 7, 12, 1, royalGold);
  const gatePivot = Object.freeze([toX(MID_X - 14), toY(GRADE + 1), toZ(D_WALL + 2)]);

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
    waterLayout,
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
