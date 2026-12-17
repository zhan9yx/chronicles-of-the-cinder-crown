/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_beast_tamer_paddock.js
 * Phase 4 Wave P4B03 (Seat neon01) Complex Precinct Upgrade:
 * `c6_guild_beast_tamer_paddock` - 驯兽围院
 * (Beast Tamer Paddock Guild Complex).
 *
 * Complex Architecture & Upgrades:
 *  - Frontier half-timbered 2-story beast barn, hayloft, and enclosed cedar-rail paddock
 *    training courtyard (16.0m x 12.0m x 14.0m, VS = 0.1m, front +Z):
 *      * Grounded fieldstone foundation plinth (`bufMinY = 0`, `groundOffsetY = 0`), packed-earth
 *        training arena, central stone-flagged walkway, and monumental South (`+Z`) stone-pier
 *        timber gatehouse with pitched shingle roof, storm lanterns (`emissive_glow` >= 2x2x2),
 *        and operable `paddock_corral_gate` actuator (`mode: 'actuator', travel: 'rotate'`).
 *      * Rear 2-story half-timbered beast barn & hayloft with 4-sided classical timber-and-stone
 *        relief, twin ground-floor stalls with straw bedding, saddlery ledger counter, continuous
 *        36-step smooth timber staircase (`levels_disconnected = false`) rising cleanly to Floor 2
 *        hayloft & 24-slot harness archive vault, pitched cedar-shingle roof, projecting 2F hoist
 *        beam with rotating `hayloft_hoist_pulley`, and ridge-mounted `paddock_wind_vane`.
 *      * West-flank raised wooden trainer observation deck with stairs and striped canvas sun
 *        canopy (`clothParts`), plus East-flank dry-laid stone drinking trough & timber pump spout
 *        paired with strict v2 `waterLayout` (1 pool + 1 `pour` flow, zero static water voxels).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_beast_tamer_paddock';

const VS = 0.1; // 0.10m per voxel
const W = 160;
const H = 120;
const D = 140;

const MID_X = 80;
const MID_Z = 70;

// Compound perimeter bounds
const YARD_X0 = 14;
const YARD_X1 = 146;
const YARD_Z0 = 14;
const YARD_Z1 = 126;

// Rear 2-story beast barn & hayloft bounds
const BARN_X0 = 20;
const BARN_X1 = 140;
const BARN_Z0 = 16;
const BARN_Z1 = 70;
const BARN_CZ = 43;

const GRADE = 2;  // Ground plinth top at y=2 (0.2m), solid down to y=0
const F2_Y = 38;  // Floor 2 hayloft deck top at y=38 (3.8m)
const PLATE = 68; // Barn eaves plate at y=68 (6.8m)
const RISE = 24;  // Pitched shingle gable apex at y=92

// East flank dry-laid stone drinking trough (zero static water voxels)
const TROUGH_X0 = 124;
const TROUGH_X1 = 138;
const TROUGH_Z0 = 84;
const TROUGH_Z1 = 108;
const TROUGH_FLOOR_Y = 2;
const TROUGH_LEVEL_Y = 6;
const TROUGH_RIM_Y = 8;

const PULLEY_NODE = 'hayloft_hoist_pulley';
const VANE_NODE = 'paddock_wind_vane';
const GATE_NODE = 'paddock_corral_gate';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const PULLEY_PIVOT = Object.freeze([nToX(MID_X), nToY(56), nToZ(BARN_Z1 + 6)]);
const VANE_PIVOT = Object.freeze([nToX(MID_X), nToY(PLATE + RISE), nToZ(BARN_CZ)]);
const GATE_PIVOT = Object.freeze([nToX(67), nToY(GRADE + 1), nToZ(122)]);

export const facadePlan = Object.freeze({
  a: BARN_X0,
  b: BARN_X1,
  c: BARN_Z0,
  d: BARN_Z1,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: PULLEY_NODE,
    kind: 'hayloft_hoist_wheel',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: PULLEY_PIVOT,
    speed: 0.42,
  }),
  Object.freeze({
    node: VANE_NODE,
    kind: 'beast_horn_weathervane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    speed: 0.35,
    amplitude: 0.65,
  }),
  Object.freeze({
    node: GATE_NODE,
    kind: 'corral_timber_gate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: GATE_PIVOT,
    amplitude: 1.4,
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
  buildingRole: 'guild_beast_tamer_paddock',
  storageProfile: Object.freeze({
    kind: 'hayloft_saddlery_harness_vault',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'socket_paddock_south_gatehouse',
      'door',
      nToX(MID_X), 0.2, nToZ(130),
      nToX(MID_X), 0.2, nToZ(122),
      nToX(MID_X), 0.2, nToZ(114),
    ),
    makeSocket(
      'socket_barn_main_portal',
      'door',
      nToX(MID_X), 0.2, nToZ(BARN_Z1 + 8),
      nToX(MID_X), 0.2, nToZ(BARN_Z1),
      nToX(MID_X), 0.2, nToZ(BARN_Z1 - 8),
    ),
    makeSocket(
      'socket_beast_taming_ring',
      'station',
      nToX(MID_X), 0.2, nToZ(106),
      nToX(MID_X), 0.9, nToZ(96),
      nToX(MID_X), 0.2, nToZ(108),
    ),
    makeSocket(
      'socket_saddlery_ledger_counter',
      'counter',
      nToX(106), 0.2, nToZ(44),
      nToX(106), 1.1, nToZ(34),
      nToX(106), 0.2, nToZ(46),
    ),
    makeSocket(
      'socket_east_paddock_trough',
      'water',
      nToX(116), 0.2, nToZ(96),
      nToX(124), 0.7, nToZ(96),
      nToX(114), 0.2, nToZ(96),
    ),
    makeSocket(
      'socket_hayloft_harness_vault',
      'storage',
      nToX(110), 3.8, nToZ(36),
      nToX(118), 4.4, nToZ(28),
      nToX(108), 3.8, nToZ(38),
    ),
    makeSocket(
      'socket_hayloft_hoist_control',
      'control',
      nToX(MID_X), 3.8, nToZ(BARN_Z1 - 8),
      PULLEY_PIVOT[0], PULLEY_PIVOT[1], PULLEY_PIVOT[2],
      nToX(MID_X), 3.8, nToZ(BARN_Z1 - 10),
      PULLEY_NODE,
    ),
    makeSocket(
      'socket_paddock_gate_control',
      'control',
      nToX(64), 0.2, nToZ(128),
      GATE_PIVOT[0], GATE_PIVOT[1] + 0.9, GATE_PIVOT[2],
      nToX(62), 0.2, nToZ(130),
      GATE_NODE,
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_paddock_south_gatehouse',
      kind: 'door',
      socket: 'socket_paddock_south_gatehouse',
      at: Object.freeze([nToX(MID_X), 0.2, nToZ(122)]),
    }),
    Object.freeze({
      id: 'door_barn_main_portal',
      kind: 'door',
      socket: 'socket_barn_main_portal',
      at: Object.freeze([nToX(MID_X), 0.2, nToZ(BARN_Z1)]),
    }),
    Object.freeze({
      id: 'station_beast_taming_ring',
      kind: 'station',
      domain: 'beast_taming',
      socket: 'socket_beast_taming_ring',
      at: Object.freeze([nToX(MID_X), 0.9, nToZ(96)]),
    }),
    Object.freeze({
      id: 'counter_saddlery_ledger',
      kind: 'counter',
      socket: 'socket_saddlery_ledger_counter',
      at: Object.freeze([nToX(106), 1.1, nToZ(34)]),
    }),
    Object.freeze({
      id: 'water_east_paddock_trough',
      kind: 'water',
      socket: 'socket_east_paddock_trough',
      at: Object.freeze([nToX(124), 0.7, nToZ(96)]),
    }),
    Object.freeze({
      id: 'storage_hayloft_harness_vault',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['saddle', 'harness', 'feed', 'herb', 'tool']),
      socket: 'socket_hayloft_harness_vault',
      at: Object.freeze([nToX(118), 4.4, nToZ(28)]),
    }),
    Object.freeze({
      id: 'control_hayloft_hoist_pulley',
      kind: 'control',
      node: PULLEY_NODE,
      socket: 'socket_hayloft_hoist_control',
      at: PULLEY_PIVOT,
    }),
    Object.freeze({
      id: 'control_paddock_corral_gate',
      kind: 'control',
      node: GATE_NODE,
      socket: 'socket_paddock_gate_control',
      at: GATE_PIVOT,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'beast_tamer_paddock',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([BARN_X0, BARN_X1, BARN_Z0, BARN_Z1]),
  minY: 0,
  levels: Object.freeze([0.2, 3.8]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([0.2, 3.8]),
  storyHeightsMeters: Object.freeze([3.4, 3.0]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'barn_ground_stables_and_saddlery',
      name: '一层驯兽厩舍与鞍具登记厅',
      floor: 0,
      floorY: 0.2,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(BARN_X0 + 4), y: 0.2, z: nToZ(BARN_Z0 + 4) }),
        max: Object.freeze({ x: nToX(BARN_X1 - 4), y: 3.6, z: nToZ(BARN_Z1 - 4) }),
      }),
    }),
    Object.freeze({
      id: 'barn_hayloft_and_harness_vault',
      name: '二层干草吊装阁楼与鞍具库',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(BARN_X0 + 4), y: 3.8, z: nToZ(BARN_Z0 + 4) }),
        max: Object.freeze({ x: nToX(BARN_X1 - 4), y: 6.8, z: nToZ(BARN_Z1 - 4) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'paddock_south_gatehouse_arch',
      face: 'front',
      position: Object.freeze({ x: nToX(MID_X), y: 0.2, z: nToZ(122) }),
      widthM: 2.6,
      heightM: 3.0,
    }),
    Object.freeze({
      id: 'barn_south_main_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(MID_X), y: 0.2, z: nToZ(BARN_Z1) }),
      widthM: 2.8,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'barn_north_service_portal',
      face: 'rear',
      position: Object.freeze({ x: nToX(MID_X), y: 0.2, z: nToZ(BARN_Z0) }),
      widthM: 2.2,
      heightM: 2.6,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'barn_west_hayloft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(33), y: 0.2, z: nToZ(62) }),
      end: Object.freeze({ x: nToX(33), y: 3.8, z: nToZ(27) }),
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

function addShutteredWindow(g, face, plane, uCenter, vBase, halfW, winH, timberFn, shutterFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 4, plane + dir * 2);
    const zOut = Math.max(plane - dir * 4, plane + dir * 2);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 1, vBase - 1, plane, u1 + 1, vBase + 1, plane + dir * 2, timberFn);
    g.box(u0 - 1, vTop - 1, plane, u1 + 1, vTop + 1, plane + dir * 2, timberFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 1, timberFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 1, timberFn);
    // Forest-green open side shutters
    g.box(u0 - 4, vBase, plane + dir * 1, u0 - 2, vTop, plane + dir * 1, shutterFn);
    g.box(u1 + 2, vBase, plane + dir * 1, u1 + 4, vTop, plane + dir * 1, shutterFn);
    g.box(uCenter, vBase + 1, plane, uCenter, vTop - 1, plane, timberFn);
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
    g.box(plane, vBase - 1, u0 - 1, plane + dir * 2, vBase + 1, u1 + 1, timberFn);
    g.box(plane, vTop - 1, u0 - 1, plane + dir * 2, vTop + 1, u1 + 1, timberFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 1, vTop, u0 + 1, timberFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 1, vTop, u1 + 1, timberFn);
    g.box(plane + dir * 1, vBase, u0 - 4, plane + dir * 1, vTop, u0 - 2, shutterFn);
    g.box(plane + dir * 1, vBase, u1 + 2, plane + dir * 1, vTop, u1 + 4, shutterFn);
    g.box(plane, vBase + 1, uCenter, plane, vTop - 1, uCenter, timberFn);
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

function addStormLanternPost(g, x, yBase, z, timberFn, ironFn) {
  g.box(x - 1, yBase, z - 1, x + 1, yBase + 12, z + 1, timberFn);
  g.box(x - 2, yBase + 12, z - 2, x + 2, yBase + 13, z + 2, ironFn);
  // >= 2x2x2 warm emissive_glow core
  g.box(x - 1, yBase + 14, z - 1, x + 1, yBase + 16, z + 1, 0xffc24f, 'emissive_glow');
  g.box(x - 2, yBase + 17, z - 2, x + 2, yBase + 17, z + 2, ironFn);
  g.box(x, yBase + 18, z, x, yBase + 19, z, ironFn);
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

  // Immediately evaluated paint() shaders using the frontier beast-tamer palette
  const fieldstone = paint('ashlar', 0x59534a);
  const quoinStone = paint('ashlar', 0x857b6d);
  const stuccoWall = paint('plaster', 0xcfb898);
  const timberDark = paint('timber', 0x4c331f);
  const cedarTimber = paint('timber', 0x6b4a2e);
  const plankFloor = paint('timber', 0x8a6944);
  const yardEarth = paint('ashlar', 0xa8875e);
  const roofShingle = paint('tile', 0x634b37);
  const shutterGreen = paint('timber', 0x4d6644);
  const strawGold = paint('thatch', 0xd9b862);
  const ironDark = paint('metal', 0x332f2a);
  const brassMetal = paint('metal', 0xc49a48);

  // 1. Grounded Fieldstone Plinth, Packed-Earth Training Arena & Flagged Entry Walkway
  g.box(YARD_X0, 0, YARD_Z0, YARD_X1, GRADE, YARD_Z1, fieldstone);
  g.box(YARD_X0 + 2, GRADE, BARN_Z1, YARD_X1 - 2, GRADE, YARD_Z1 - 2, yardEarth);
  g.box(BARN_X0, GRADE, BARN_Z0, BARN_X1, GRADE, BARN_Z1, quoinStone);
  g.box(MID_X - 14, GRADE, BARN_Z1, MID_X + 14, GRADE, YARD_Z1, quoinStone);

  // 2. Rear 2-Story Half-Timbered Beast Barn & Hayloft (x = BARN_X0..BARN_X1, z = BARN_Z0..BARN_Z1)
  g.box(BARN_X0, GRADE, BARN_Z0, BARN_X1, GRADE + 13, BARN_Z1, fieldstone);
  g.box(BARN_X0, GRADE + 14, BARN_Z0, BARN_X1, F2_Y, BARN_Z1, stuccoWall);
  g.box(BARN_X0, F2_Y + 1, BARN_Z0, BARN_X1, PLATE, BARN_Z1, stuccoWall);
  // Carve Floor 1 (y = 3..35, 3.3m clear) and Floor 2 Hayloft (y = 39..66, 2.8m clear)
  g.clearBox(BARN_X0 + 4, GRADE + 1, BARN_Z0 + 4, BARN_X1 - 4, F2_Y - 2, BARN_Z1 - 4);
  g.box(BARN_X0 + 4, GRADE, BARN_Z0 + 4, BARN_X1 - 4, GRADE, BARN_Z1 - 4, quoinStone);
  g.clearBox(BARN_X0 + 4, F2_Y + 1, BARN_Z0 + 4, BARN_X1 - 4, PLATE - 2, BARN_Z1 - 4);
  // Floor 2 heavy timber hayloft deck (y = 36..38)
  g.box(BARN_X0 + 4, F2_Y - 2, BARN_Z0 + 4, BARN_X1 - 4, F2_Y, BARN_Z1 - 4, plankFloor);
  g.box(BARN_X0 + 4, F2_Y - 2, BARN_Z0 + 4, BARN_X1 - 4, F2_Y - 2, BARN_Z1 - 4, timberDark);

  // 3. Continuous Smooth 36-Step Interior Timber Staircase (Floor 1 y=2 -> Floor 2 y=38)
  // West interior bay x = 26..40, rising Northward z = 62..27 -> open North landing z = 20..26
  g.clearBox(25, F2_Y - 3, 27, 41, F2_Y + 26, 64);
  g.clearBox(25, F2_Y + 1, 20, 41, F2_Y + 26, 27);
  for (let s = 0; s < 36; s += 1) {
    const syTop = GRADE + s + 1; // 3..38
    const sz = 62 - s;           // 62 down to 27
    g.box(26, GRADE + 1, sz, 40, syTop, sz, timberDark);
    g.box(26, syTop, sz, 40, syTop, sz, (s & 1) ? plankFloor : cedarTimber);
  }
  // Hayloft stairwell guardrail on East side (z = 28..64), leaving North landing z = 20..26 open
  g.box(25, F2_Y + 1, 64, 42, F2_Y + 7, 65, cedarTimber);
  g.clearBox(26, F2_Y + 2, 64, 41, F2_Y + 5, 65);
  g.box(41, F2_Y + 1, 28, 42, F2_Y + 7, 64, cedarTimber);
  g.clearBox(41, F2_Y + 2, 30, 42, F2_Y + 5, 62);
  g.box(41, F2_Y + 7, 28, 42, F2_Y + 7, 65, timberDark);

  // 4. Four-Sided Frontier Half-Timber & Quoin Relief + Arched Barn Portals
  const frontStamp = wallFrame(g, 'front', BARN_Z1);
  const rearStamp = wallFrame(g, 'rear', BARN_Z0);
  const leftStamp = wallFrame(g, 'left', BARN_X0);
  const rightStamp = wallFrame(g, 'right', BARN_X1);

  const longPiers = [BARN_X0 + 3, 46, MID_X - 16, MID_X + 16, 114, BARN_X1 - 3];
  const sidePiers = [BARN_Z0 + 3, BARN_CZ, BARN_Z1 - 3];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(BARN_X0, GRADE + 12, 0, BARN_X1, GRADE + 13, 2, quoinStone);
    stamp(BARN_X0, F2_Y - 1, 0, BARN_X1, F2_Y + 1, 3, timberDark);
    stamp(BARN_X0, PLATE - 2, 0, BARN_X1, PLATE, 3, timberDark);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 13, half: 3, stone: quoinStone, trim: fieldstone });
      steppedPier(stamp, { center: u, base: GRADE + 14, spring: PLATE - 2, half: 2, stone: timberDark, trim: cedarTimber });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(BARN_Z0, GRADE + 12, 0, BARN_Z1, GRADE + 13, 2, quoinStone);
    stamp(BARN_Z0, F2_Y - 1, 0, BARN_Z1, F2_Y + 1, 3, timberDark);
    stamp(BARN_Z0, PLATE - 2, 0, BARN_Z1, PLATE, 3, timberDark);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 13, half: 3, stone: quoinStone, trim: fieldstone });
      steppedPier(stamp, { center: u, base: GRADE + 14, spring: PLATE - 2, half: 2, stone: timberDark, trim: cedarTimber });
    }
  }

  // Hollow South (+Z) main barn portal and North (-Z) rear service portal
  g.clearBox(MID_X - 14, GRADE + 1, BARN_Z1 - 5, MID_X + 14, GRADE + 28, BARN_Z1 + 5);
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 16, radius: 14, thickness: 3, depth: 3,
    stone: quoinStone, joint: timberDark, key: brassMetal,
  });
  g.clearBox(MID_X - 11, GRADE + 1, BARN_Z0 - 5, MID_X + 11, GRADE + 26, BARN_Z0 + 5);
  archRing(rearStamp, {
    center: MID_X, spring: GRADE + 15, radius: 11, thickness: 3, depth: 3,
    stone: quoinStone, joint: timberDark, key: brassMetal,
  });

  // 2F South Hayloft Loading Doorway & Projecting Hoist Timber Beam (supports rotating pulley)
  g.clearBox(MID_X - 8, F2_Y + 1, BARN_Z1 - 5, MID_X + 8, F2_Y + 21, BARN_Z1 + 5);
  g.box(MID_X - 9, F2_Y + 1, BARN_Z1, MID_X - 8, F2_Y + 22, BARN_Z1 + 2, timberDark);
  g.box(MID_X + 8, F2_Y + 1, BARN_Z1, MID_X + 9, F2_Y + 22, BARN_Z1 + 2, timberDark);
  g.box(MID_X - 10, F2_Y + 21, BARN_Z1, MID_X + 10, F2_Y + 23, BARN_Z1 + 3, timberDark);
  // Projecting hoist beam anchored deep into the barn gable
  g.box(MID_X - 2, 62, BARN_Z1 - 4, MID_X + 2, 65, BARN_Z1 + 10, timberDark);
  g.box(MID_X - 1, 61, BARN_Z1 + 5, MID_X + 1, 62, BARN_Z1 + 7, ironDark);

  // 5. Recessed Shuttered Windows (`glassPanes = 10`)
  const glassRecords = [];
  for (const wx of [34, 126]) {
    addShutteredWindow(g, 'front', BARN_Z1, wx, GRADE + 14, 5, 14, timberDark, shutterGreen, glassRecords);
    addShutteredWindow(g, 'front', BARN_Z1, wx, F2_Y + 6, 5, 14, timberDark, shutterGreen, glassRecords);
    addShutteredWindow(g, 'rear', BARN_Z0, wx, GRADE + 14, 5, 14, timberDark, shutterGreen, glassRecords);
    addShutteredWindow(g, 'rear', BARN_Z0, wx, F2_Y + 6, 5, 14, timberDark, shutterGreen, glassRecords);
  }
  addShutteredWindow(g, 'left', BARN_X0, BARN_CZ, F2_Y + 6, 5, 14, timberDark, shutterGreen, glassRecords);
  addShutteredWindow(g, 'right', BARN_X1, BARN_CZ, F2_Y + 6, 5, 14, timberDark, shutterGreen, glassRecords);

  // 6. Solid Watertight Steep Pitched Cedar-Shingle Gable Roof (zero daylight slits)
  const halfSpan = Math.floor((BARN_Z1 - BARN_Z0) * 0.5);
  for (let dy = 0; dy <= RISE; dy += 1) {
    const t = dy / RISE;
    const zInset = Math.round(t * halfSpan);
    const zMin = BARN_Z0 - 3 + zInset;
    const zMax = BARN_Z1 + 3 - zInset;
    // Solid gable end stucco triangles inside the eaves
    if (zMin + 3 <= zMax - 3) {
      g.box(BARN_X0, PLATE + dy, zMin + 3, BARN_X0 + 3, PLATE + dy, zMax - 3, stuccoWall);
      g.box(BARN_X1 - 3, PLATE + dy, zMin + 3, BARN_X1, PLATE + dy, zMax - 3, stuccoWall);
    }
    // Thick watertight shingle slopes (4 voxels deep in Z per course -> zero gaps)
    if (zMin <= zMax) {
      const zS1 = Math.min(zMax, zMin + 4);
      const zN0 = Math.max(zMin, zMax - 4);
      g.box(BARN_X0 - 3, PLATE + dy, zMin, BARN_X1 + 3, PLATE + dy + 1, zS1, roofShingle);
      g.box(BARN_X0 - 3, PLATE + dy, zN0, BARN_X1 + 3, PLATE + dy + 1, zMax, roofShingle);
      // Dark timber bargeboard trim on West & East gable eaves
      g.box(BARN_X0 - 3, PLATE + dy, zMin, BARN_X0 - 2, PLATE + dy + 1, zS1, timberDark);
      g.box(BARN_X0 - 3, PLATE + dy, zN0, BARN_X0 - 2, PLATE + dy + 1, zMax, timberDark);
      g.box(BARN_X1 + 2, PLATE + dy, zMin, BARN_X1 + 3, PLATE + dy + 1, zS1, timberDark);
      g.box(BARN_X1 + 2, PLATE + dy, zN0, BARN_X1 + 3, PLATE + dy + 1, zMax, timberDark);
    }
  }
  // Solid ridge cap beam & weathervane plinth
  g.box(BARN_X0 - 2, PLATE + RISE - 1, BARN_CZ - 1, BARN_X1 + 2, PLATE + RISE, BARN_CZ + 1, cedarTimber);
  g.box(MID_X - 2, PLATE + RISE - 1, BARN_CZ - 2, MID_X + 2, PLATE + RISE, BARN_CZ + 2, ironDark);

  // 7. Interior Stalls, Straw Bedding, Saddlery Ledger Counter & 2F Hayloft Vault
  // Floor 1 East beast stall partition + golden straw bedding
  g.box(106, GRADE + 1, 52, 134, GRADE + 14, 54, cedarTimber);
  g.box(106, GRADE + 1, 52, 108, GRADE + 16, 64, timberDark);
  g.box(112, GRADE + 1, 56, 132, GRADE + 4, 64, strawGold);
  // Floor 1 West beast stall straw bedding south of staircase
  g.box(46, GRADE + 1, 56, 62, GRADE + 4, 64, strawGold);
  // Floor 1 North-East Saddlery Ledger Counter
  g.box(96, GRADE + 1, 30, 116, GRADE + 9, 36, timberDark);
  g.box(95, GRADE + 10, 29, 117, GRADE + 10, 37, plankFloor);
  // Floor 2 Hayloft golden hay bales & North-East Harness Vault chest
  g.box(50, F2_Y + 1, 24, 66, F2_Y + 10, 36, strawGold);
  g.box(112, F2_Y + 1, 24, 124, F2_Y + 9, 32, timberDark);
  g.box(112, F2_Y + 5, 23, 124, F2_Y + 6, 33, brassMetal);

  // 8. Front (+Z) Monumental Stone-Pier Timber Gatehouse & Three-Sided Corral Fence
  // Twin grounded stone gate piers (x = 58..66, x = 94..102, z = 118..126)
  for (const gx0 of [58, 94]) {
    g.box(gx0, 0, 118, gx0 + 8, 36, 126, fieldstone);
    g.box(gx0 - 1, 35, 117, gx0 + 9, 37, 127, quoinStone);
    // Warm storm lanterns mounted on front pier faces (>= 2x2x2 emissive_glow)
    const lx = gx0 + 4;
    g.box(lx - 1, 22, 126, lx + 1, 23, 128, ironDark);
    g.box(lx - 1, 24, 126, lx + 1, 26, 128, 0xffc24f, 'emissive_glow');
    g.box(lx - 2, 27, 125, lx + 2, 27, 129, ironDark);
  }
  // Heavy timber gatehouse lintel & pitched cedar-shingle gate roof (y = 36..50)
  g.box(56, 36, 119, 104, 39, 125, timberDark);
  g.box(MID_X - 10, 32, 121, MID_X + 10, 35, 123, brassMetal); // beast-crest guild plaque
  for (let s = 0; s < 10; s += 1) {
    const z0 = 115 + Math.floor(s * 0.6);
    const z1 = 129 - Math.floor(s * 0.6);
    g.box(54, 40 + s, z0, 106, 41 + s, z1, roofShingle);
  }
  g.box(56, 50, 121, 104, 51, 123, cedarTimber);

  // Three-sided corral dwarf stone walls & double cedar rails (West x=16, East x=144, South z=122)
  for (const fx of [16, 144]) {
    g.box(fx - 1, 0, BARN_Z1, fx + 1, GRADE + 6, 123, fieldstone);
    for (let fz = BARN_Z1 + 4; fz <= 122; fz += 12) {
      g.box(fx - 1, GRADE + 6, fz - 1, fx + 1, GRADE + 16, fz + 1, timberDark);
    }
    g.box(fx, GRADE + 10, BARN_Z1, fx, GRADE + 11, 122, cedarTimber);
    g.box(fx, GRADE + 14, BARN_Z1, fx, GRADE + 15, 122, cedarTimber);
  }
  for (const [sx0, sx1] of [[16, 58], [102, 144]]) {
    g.box(sx0, 0, 121, sx1, GRADE + 6, 123, fieldstone);
    for (let sx = sx0 + 8; sx <= sx1 - 6; sx += 12) {
      g.box(sx - 1, GRADE + 6, 121, sx + 1, GRADE + 16, 123, timberDark);
    }
    g.box(sx0, GRADE + 10, 122, sx1, GRADE + 11, 122, cedarTimber);
    g.box(sx0, GRADE + 14, 122, sx1, GRADE + 15, 122, cedarTimber);
  }

  // 9. West-Flank Raised Trainer Observation Deck & Canopy Frame (x = 18..34, z = 78..112)
  g.box(18, GRADE, 78, 34, GRADE + 10, 112, timberDark);
  g.clearBox(20, GRADE + 1, 80, 32, GRADE + 8, 110);
  g.box(18, GRADE + 10, 78, 34, GRADE + 11, 112, plankFloor);
  // Steps climbing from courtyard up onto the West observation deck
  for (let st = 0; st < 5; st += 1) {
    g.box(35 + st * 2, GRADE, 90, 36 + st * 2, GRADE + 10 - st * 2, 100, cedarTimber);
  }
  // Four corner canopy posts + top ridge tie-beams supporting the striped canvas canopy
  for (const [px, pz] of [[19, 80], [33, 80], [19, 110], [33, 110]]) {
    g.box(px, GRADE + 12, pz, px + 1, GRADE + 32, pz + 1, timberDark);
  }
  g.box(19, GRADE + 31, 80, 34, GRADE + 32, 81, cedarTimber);
  g.box(19, GRADE + 31, 110, 34, GRADE + 32, 111, cedarTimber);
  g.box(19, GRADE + 32, 80, 20, GRADE + 33, 111, cedarTimber);
  g.box(33, GRADE + 30, 80, 34, GRADE + 31, 111, cedarTimber);

  // 10. East-Flank Dry-Laid Stone Drinking Trough, Timber Pump & Saddlery Awning Frame
  // Zero static water voxels inside trough -> strict v2 waterLayout
  g.box(TROUGH_X0 - 2, 0, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_RIM_Y, TROUGH_Z1 + 2, fieldstone);
  g.clearBox(TROUGH_X0, TROUGH_FLOOR_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 2, TROUGH_Z1);
  g.box(TROUGH_X0 - 2, TROUGH_RIM_Y, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_RIM_Y, TROUGH_Z0 - 1, quoinStone);
  g.box(TROUGH_X0 - 2, TROUGH_RIM_Y, TROUGH_Z1 + 1, TROUGH_X1 + 2, TROUGH_RIM_Y, TROUGH_Z1 + 2, quoinStone);
  // Timber water-pump tower on North end of trough with brass spout pouring into basin
  const pxPump = Math.round((TROUGH_X0 + TROUGH_X1) * 0.5);
  g.box(pxPump - 2, GRADE, TROUGH_Z0 - 5, pxPump + 2, TROUGH_RIM_Y + 10, TROUGH_Z0 - 1, timberDark);
  g.box(pxPump - 1, TROUGH_RIM_Y + 6, TROUGH_Z0 - 1, pxPump + 1, TROUGH_RIM_Y + 7, TROUGH_Z0 + 2, brassMetal);
  // East saddlery awning posts along East fence (x = 126..142, z = 78..112)
  for (const pz of [80, 110]) {
    g.box(126, GRADE + 1, pz, 127, GRADE + 26, pz + 1, timberDark);
    g.box(142, GRADE + 1, pz, 143, GRADE + 28, pz + 1, timberDark);
    g.box(126, GRADE + 26, pz, 143, GRADE + 27, pz + 1, cedarTimber);
  }
  g.box(142, GRADE + 27, 80, 143, GRADE + 28, 111, cedarTimber);
  g.box(126, GRADE + 25, 80, 127, GRADE + 26, 111, cedarTimber);

  // 11. Central Paddock Training Hurdle & Taming Post + Courtyard Storm Lanterns
  g.box(62, GRADE + 1, 95, 64, GRADE + 10, 97, timberDark);
  g.box(96, GRADE + 1, 95, 98, GRADE + 10, 97, timberDark);
  g.box(62, GRADE + 7, 96, 98, GRADE + 8, 96, cedarTimber);
  g.box(MID_X - 2, GRADE + 1, 86, MID_X + 2, GRADE + 9, 90, timberDark);
  g.box(MID_X - 1, GRADE + 9, 87, MID_X + 1, GRADE + 10, 89, brassMetal);
  for (const [lx, lz] of [[44, 116], [116, 116], [48, 76], [112, 76]]) {
    addStormLanternPost(g, lx, GRADE + 1, lz, timberDark, ironDark);
  }

  // 12. 10 Silk Banners & Striped Canvas Canopies (`clothParts`, pin: 'top')
  const bannerAnchors = [
    // 2 Gatehouse guild banners (+Z front)
    { axis: 'z', x: 62, y: 34, z: 127, w: 0.72, h: 1.60, tint: 0x527344, phase: 0.2 },
    { axis: 'z', x: 98, y: 34, z: 127, w: 0.72, h: 1.60, tint: 0xb86f2c, phase: 1.1 },
    // 4 Barn facade pennants (South & North)
    { axis: 'z', x: 46, y: F2_Y + 22, z: BARN_Z1 + 3, w: 0.68, h: 1.55, tint: 0x527344, phase: 0.7 },
    { axis: 'z', x: 114, y: F2_Y + 22, z: BARN_Z1 + 3, w: 0.68, h: 1.55, tint: 0xb86f2c, phase: 1.9 },
    { axis: 'z', x: 46, y: F2_Y + 22, z: BARN_Z0 - 3, w: 0.68, h: 1.55, tint: 0xb86f2c, phase: 2.6 },
    { axis: 'z', x: 114, y: F2_Y + 22, z: BARN_Z0 - 3, w: 0.68, h: 1.55, tint: 0x527344, phase: 3.4 },
    // 2 West Trainer Deck sun-canopy valance drapes
    { axis: 'x', x: 34, y: GRADE + 30, z: 88, w: 1.30, h: 0.75, tint: 0x527344, phase: 0.5 },
    { axis: 'x', x: 34, y: GRADE + 30, z: 102, w: 1.30, h: 0.75, tint: 0xe8d9be, phase: 1.6 },
    // 2 East Saddlery shade awning valance drapes
    { axis: 'x', x: 126, y: GRADE + 25, z: 88, w: 1.30, h: 0.75, tint: 0xe8d9be, phase: 2.3 },
    { axis: 'x', x: 126, y: GRADE + 25, z: 102, w: 1.30, h: 0.75, tint: 0x527344, phase: 3.1 },
  ];
  // Solid crossbars for the 6 hanging banners (canopy drapes hang from already-built deck/awning beams)
  for (let i = 0; i < 6; i += 1) {
    const b = bannerAnchors[i];
    const zWall = i < 2 ? 126 : (b.z > MID_Z ? BARN_Z1 : BARN_Z0);
    g.box(b.x - 4, b.y, b.z - 1, b.x + 4, b.y + 1, b.z + 1, timberDark);
    g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), timberDark);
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
        tint: 0xe3ba70,
        opacity: 0.44,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.axis === 'x' ? b.x + (b.x < cx ? 0.5 : -0.5) : b.x),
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

  // Strict v2 waterLayout (1 pool + 1 pump-spout pour flow, no extra fields)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'east_paddock_trough',
        outlineXZ: Object.freeze([
          Object.freeze([toX(TROUGH_X0 + 0.5), toZ(TROUGH_Z0 + 0.5)]),
          Object.freeze([toX(TROUGH_X1 + 0.5), toZ(TROUGH_Z0 + 0.5)]),
          Object.freeze([toX(TROUGH_X1 + 0.5), toZ(TROUGH_Z1 + 0.5)]),
          Object.freeze([toX(TROUGH_X0 + 0.5), toZ(TROUGH_Z1 + 0.5)]),
        ]),
        bottomY: toY(TROUGH_FLOOR_Y),
        levelY: toY(TROUGH_LEVEL_Y),
        rimY: toY(TROUGH_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'trough_pump_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(pxPump), toY(TROUGH_RIM_Y + 6), toZ(TROUGH_Z0 + 2)]),
        receiver: 'east_paddock_trough',
        landingXZ: Object.freeze([toX(pxPump), toZ(TROUGH_Z0 + 4)]),
        widthM: 0.16,
      }),
    ]),
  });

  // 13. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating 2F Hayloft Hoist Pulley Wheel (4x8x8)
  const pulleyGrid = new VoxelCraftGrid(4, 8, 8, { voxelSizeMeters: VS });
  pulleyGrid.box(1, 0, 2, 2, 7, 5, ironDark);
  pulleyGrid.box(1, 2, 0, 2, 5, 7, ironDark);
  pulleyGrid.clearBox(1, 2, 2, 2, 5, 5);
  pulleyGrid.box(0, 3, 3, 3, 4, 4, brassMetal);
  const pulleyPivot = Object.freeze([toX(MID_X), toY(54), toZ(BARN_Z1 + 6)]);

  // Sub-mesh B: Oscillating Ridge Beast-Horn Weathervane (10x12x4)
  const vaneGrid = new VoxelCraftGrid(10, 12, 4, { voxelSizeMeters: VS });
  vaneGrid.box(4, 0, 1, 5, 11, 2, ironDark);
  vaneGrid.box(0, 7, 1, 9, 8, 2, brassMetal);
  vaneGrid.box(0, 9, 1, 1, 11, 2, brassMetal);
  vaneGrid.box(8, 9, 1, 9, 11, 2, brassMetal);
  const vanePivot = Object.freeze([toX(MID_X), toY(PLATE + RISE), toZ(BARN_CZ)]);

  // Sub-mesh C: Operable Iron-Banded Cedar Corral Gate Leaf (12x22x2)
  const gateGrid = new VoxelCraftGrid(12, 22, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 1, 21, 1, timberDark);
  gateGrid.box(10, 0, 0, 11, 21, 1, timberDark);
  gateGrid.box(0, 2, 0, 11, 4, 1, cedarTimber);
  gateGrid.box(0, 10, 0, 11, 12, 1, cedarTimber);
  gateGrid.box(0, 18, 0, 11, 20, 1, cedarTimber);
  gateGrid.box(0, 3, 0, 11, 3, 1, ironDark);
  gateGrid.box(0, 19, 0, 11, 19, 1, ironDark);
  gateGrid.box(5, 4, 0, 6, 18, 1, cedarTimber);
  const gatePivot = Object.freeze([toX(67), toY(GRADE + 1), toZ(122)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: pulleyPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.18,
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

  const pulleyNode = buildKineticSubNode(PULLEY_NODE, pulleyGrid, pulleyPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);
  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    pulleyNode,
    vaneNode,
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
