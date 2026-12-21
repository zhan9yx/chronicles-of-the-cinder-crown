/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_beast_tamer_paddock.js
 * Phase 4 Wave U1F08 (Seat 5) Variant B 0.0625m Mastercraft Upgrade:
 * `c6_guild_beast_tamer_paddock` - 驯兽围院
 * (Beast Tamer Paddock Guild Complex).
 *
 * Complex Architecture & Upgrades (upgraded from 0.10m to 0.0625m, S = 1.6):
 *  - Frontier half-timbered 2-story beast barn, hayloft, and enclosed cedar-rail paddock
 *    training courtyard (~13.3m x 9.4m x 11.9m, VS = 0.0625m, front +Z):
 *      * Grounded fieldstone foundation plinth (`bufMinY = 0`, `groundOffsetY = 0`), packed-earth
 *        training arena, central stone-flagged walkway, and monumental South (`+Z`) stone-pier
 *        timber gatehouse with pitched shingle roof, storm lanterns (`emissive_glow` >= 2x2x2),
 *        and operable `paddock_corral_gate` actuator (`mode: 'actuator', travel: 'rotate'`).
 *      * Rear 2-story half-timbered beast barn & hayloft with 6.25cm 4-sided timber-and-stone
 *        relief, alternating corner quoins, corbelled jetty beams, louvered shuttered windows,
 *        twin ground-floor stalls with straw bedding, saddlery ledger counter, continuous
 *        smooth timber staircase rising cleanly to Floor 2 hayloft & 24-slot harness archive vault,
 *        pitched cedar-shingle roof, projecting 2F hoist beam with rotating `hayloft_hoist_pulley`,
 *        and ridge-mounted `paddock_wind_vane`.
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

const VS = 0.0625; // 1/16m (upgraded from 0.10m, scale S = 1.6)
const S = 1.6;
const sc = (n) => Math.round(n * S);

const W = sc(160); // 256
const H = sc(120); // 192
const D = sc(140); // 224

const MID_X = sc(80); // 128
const MID_Z = sc(70); // 112

// Compound perimeter bounds
const YARD_X0 = sc(14); // 22
const YARD_X1 = sc(146); // 234
const YARD_Z0 = sc(14); // 22
const YARD_Z1 = sc(126); // 202

// Rear 2-story beast barn & hayloft bounds
const BARN_X0 = sc(20); // 32
const BARN_X1 = sc(140); // 224
const BARN_Z0 = sc(16); // 26
const BARN_Z1 = sc(70); // 112
const BARN_CZ = sc(43); // 69

const GRADE = sc(2); // 3 (0.1875m), solid down to y=0
const F2_Y = sc(38); // 61 (3.8125m)
const PLATE = sc(68); // 109 (6.8125m)
const RISE = sc(24); // 38 (gable apex y=147)

// East flank dry-laid stone drinking trough (zero static water voxels)
const TROUGH_X0 = sc(124); // 198
const TROUGH_X1 = sc(138); // 221
const TROUGH_Z0 = sc(84); // 134
const TROUGH_Z1 = sc(108); // 173
const TROUGH_FLOOR_Y = sc(2); // 3
const TROUGH_LEVEL_Y = sc(6); // 10
const TROUGH_RIM_Y = sc(8); // 13

const PULLEY_NODE = 'hayloft_hoist_pulley';
const VANE_NODE = 'paddock_wind_vane';
const GATE_NODE = 'paddock_corral_gate';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const PULLEY_PIVOT = Object.freeze([nToX(MID_X), nToY(sc(56)), nToZ(BARN_Z1 + sc(6))]);
const VANE_PIVOT = Object.freeze([nToX(MID_X), nToY(PLATE + RISE), nToZ(BARN_CZ)]);
const GATE_PIVOT = Object.freeze([nToX(sc(67)), nToY(GRADE + 2), nToZ(sc(122))]);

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
      nToX(MID_X), 0.2, nToZ(sc(130)),
      nToX(MID_X), 0.2, nToZ(sc(122)),
      nToX(MID_X), 0.2, nToZ(sc(114)),
    ),
    makeSocket(
      'socket_barn_main_portal',
      'door',
      nToX(MID_X), 0.2, nToZ(BARN_Z1 + sc(8)),
      nToX(MID_X), 0.2, nToZ(BARN_Z1),
      nToX(MID_X), 0.2, nToZ(BARN_Z1 - sc(8)),
    ),
    makeSocket(
      'socket_beast_taming_ring',
      'station',
      nToX(MID_X), 0.2, nToZ(sc(106)),
      nToX(MID_X), 0.9, nToZ(sc(96)),
      nToX(MID_X), 0.2, nToZ(sc(108)),
    ),
    makeSocket(
      'socket_saddlery_ledger_counter',
      'counter',
      nToX(sc(106)), 0.2, nToZ(sc(44)),
      nToX(sc(106)), 1.1, nToZ(sc(34)),
      nToX(sc(106)), 0.2, nToZ(sc(46)),
    ),
    makeSocket(
      'socket_east_paddock_trough',
      'water',
      nToX(sc(116)), 0.2, nToZ(sc(96)),
      nToX(sc(124)), 0.7, nToZ(sc(96)),
      nToX(sc(114)), 0.2, nToZ(sc(96)),
    ),
    makeSocket(
      'socket_hayloft_harness_vault',
      'storage',
      nToX(sc(110)), 3.8, nToZ(sc(36)),
      nToX(sc(118)), 4.4, nToZ(sc(28)),
      nToX(sc(108)), 3.8, nToZ(sc(38)),
    ),
    makeSocket(
      'socket_hayloft_hoist_control',
      'control',
      nToX(MID_X), 3.8, nToZ(BARN_Z1 - sc(8)),
      PULLEY_PIVOT[0], PULLEY_PIVOT[1], PULLEY_PIVOT[2],
      nToX(MID_X), 3.8, nToZ(BARN_Z1 - sc(10)),
      PULLEY_NODE,
    ),
    makeSocket(
      'socket_paddock_gate_control',
      'control',
      nToX(sc(64)), 0.2, nToZ(sc(128)),
      GATE_PIVOT[0], GATE_PIVOT[1] + 0.9, GATE_PIVOT[2],
      nToX(sc(62)), 0.2, nToZ(sc(130)),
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
      at: Object.freeze([nToX(MID_X), 0.2, nToZ(sc(122))]),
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
      at: Object.freeze([nToX(MID_X), 0.9, nToZ(sc(96))]),
    }),
    Object.freeze({
      id: 'counter_saddlery_ledger',
      kind: 'counter',
      socket: 'socket_saddlery_ledger_counter',
      at: Object.freeze([nToX(sc(106)), 1.1, nToZ(sc(34))]),
    }),
    Object.freeze({
      id: 'water_east_paddock_trough',
      kind: 'water',
      socket: 'socket_east_paddock_trough',
      at: Object.freeze([nToX(sc(124)), 0.7, nToZ(sc(96))]),
    }),
    Object.freeze({
      id: 'storage_hayloft_harness_vault',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['saddle', 'harness', 'feed', 'herb', 'tool']),
      socket: 'socket_hayloft_harness_vault',
      at: Object.freeze([nToX(sc(118)), 4.4, nToZ(sc(28))]),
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
        min: Object.freeze({ x: nToX(BARN_X0 + 6), y: 0.2, z: nToZ(BARN_Z0 + 6) }),
        max: Object.freeze({ x: nToX(BARN_X1 - 6), y: 3.6, z: nToZ(BARN_Z1 - 6) }),
      }),
    }),
    Object.freeze({
      id: 'barn_hayloft_and_harness_vault',
      name: '二层干草吊装阁楼与鞍具库',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(BARN_X0 + 6), y: 3.8, z: nToZ(BARN_Z0 + 6) }),
        max: Object.freeze({ x: nToX(BARN_X1 - 6), y: 6.8, z: nToZ(BARN_Z1 - 6) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'paddock_south_gatehouse_arch',
      face: 'front',
      position: Object.freeze({ x: nToX(MID_X), y: 0.2, z: nToZ(sc(122)) }),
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
      start: Object.freeze({ x: nToX(sc(33)), y: 0.2, z: nToZ(sc(62)) }),
      end: Object.freeze({ x: nToX(sc(33)), y: 3.8, z: nToZ(sc(27)) }),
      widthM: 1.5,
    }),
  ]),
});

// ---- Helpers ----
function coarsePaint(kind, baseHex, step = 4) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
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

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, quoinFn, stoneFn) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? quoinFn : stoneFn);
  }
}

function addShutteredWindow(g, stamp, face, plane, uCenter, vBase, halfW, winH, timberFn, shutterFn, ironFn, glassRecords) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const vTop = vBase + winH;
  const vMid = Math.round((vBase + vTop) * 0.5);

  const c0 = side ? [plane + sign * -6, vBase + 1, u0 + 1] : [u0 + 1, vBase + 1, plane + sign * -6];
  const c1 = side ? [plane + sign * 3, vTop - 1, u1 - 1] : [u1 - 1, vTop - 1, plane + sign * 3];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Projecting sill with corbels, timber jambs & drip lintel hood
  stamp(u0 - 2, vBase - 2, -1, u1 + 2, vBase, 3, timberFn);
  stamp(u0 - 1, vBase - 4, 1, u0, vBase - 3, 2, timberFn);
  stamp(u1, vBase - 4, 1, u1 + 1, vBase - 3, 2, timberFn);
  stamp(u0 - 2, vTop, -1, u1 + 2, vTop + 2, 3, timberFn);
  stamp(u0 - 2, vBase, -1, u0, vTop, 2, timberFn);
  stamp(u1, vBase, -1, u1 + 2, vTop, 2, timberFn);
  // Cross-mullion glazing bars
  stamp(uCenter, vBase + 1, -1, uCenter, vTop - 1, -1, timberFn);
  stamp(u0 + 1, vMid, -1, u1 - 1, vMid, -1, timberFn);
  // Louvered forest-green open side shutters with forged-iron hinges
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 7 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 7;
    stamp(su0, vBase, 1, su1, vTop, 2, shutterFn);
    for (let lv = vBase + 3; lv <= vTop - 3; lv += 4) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, shutterFn);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, ironFn);
    stamp(dir < 0 ? su1 - 1 : su0, vTop - 4, 3, dir < 0 ? su1 : su0 + 1, vTop - 3, 3, ironFn);
  }

  glassRecords.push({
    axis: side ? 'x' : 'z',
    x: side ? plane : uCenter,
    y: (vBase + vTop) * 0.5,
    z: side ? uCenter : plane,
    w: +((halfW * 2 - 2) * VS).toFixed(4),
    h: +((winH - 2) * VS).toFixed(4),
  });
}

function addStormLanternPost(g, x, yBase, z, timberFn, ironFn) {
  clampBox(g, x - 1, yBase, z - 1, x + 1, yBase + 19, z + 1, timberFn);
  clampBox(g, x - 3, yBase + 19, z - 3, x + 3, yBase + 21, z + 3, ironFn);
  // >= 2x2x2 warm emissive_glow core
  clampBox(g, x - 2, yBase + 22, z - 2, x + 2, yBase + 26, z + 2, 0xffc24f, 'emissive_glow');
  clampBox(g, x - 3, yBase + 27, z - 3, x + 3, yBase + 28, z + 3, ironFn);
  clampBox(g, x - 1, yBase + 29, z - 1, x + 1, yBase + 30, z + 1, ironFn);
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
    id: "east_paddock_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 2190,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "east_paddock_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 5.0938,
          y: 0.8125,
          z: 2.5313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.575,
      }),
      Object.freeze({
        id: "east_paddock_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 5.0938,
          y: 0.9625,
          z: 1.4625,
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
    id: "east_paddock_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 5.0938,
      y: 1.0625,
      z: 2.5313,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = entryId, maybeCtx = {}) {
  const isCtxFirst = idOrCtx && typeof idOrCtx === 'object';
  const id = isCtxFirst ? (idOrCtx.id || entryId) : (idOrCtx || entryId);
  const ctx = isCtxFirst ? idOrCtx : (maybeCtx || {});

  const g = grid(W, H, D, VS);

  // Rich paint() shaders with selective quantization for 6.25cm grain & vertex budget balance
  const fieldstone = coarsePaint('ashlar', 0x59534a, 3);
  const quoinStone = coarsePaint('ashlar', 0x857b6d, 2);
  const stuccoWall = coarsePaint('plaster', 0xcfb898, 3);
  const timberDark = coarsePaint('timber', 0x4c331f, 2);
  const cedarTimber = coarsePaint('timber', 0x6b4a2e, 2);
  const plankFloor = coarsePaint('timber', 0x8a6944, 3);
  const yardEarth = coarsePaint('ashlar', 0xa8875e, 5);
  const roofShingle = coarsePaint('tile', 0x634b37, 3);
  const roofShingleAlt = coarsePaint('tile', 0x755941, 3);
  const shutterGreen = paint('timber', 0x4d6644);
  const strawGold = paint('thatch', 0xd9b862);
  const ironDark = paint('metal', 0x332f2a);
  const brassMetal = paint('metal', 0xc49a48);
  const saddleLeather = paint('timber', 0x7d3e24);
  const ropeHemp = paint('thatch', 0xc8a974);
  const mossStone = coarsePaint('ashlar', 0x5b6952, 2);
  const copperTrim = paint('metal', 0xb3643b);

  // 1. Grounded Fieldstone Plinth, Packed-Earth Training Arena & Flagged Entry Walkway
  clampBox(g, YARD_X0, 0, YARD_Z0, YARD_X1, GRADE, YARD_Z1, fieldstone);
  clampBox(g, YARD_X0 + 3, GRADE, BARN_Z1, YARD_X1 - 3, GRADE, YARD_Z1 - 3, yardEarth);
  clampBox(g, BARN_X0, GRADE, BARN_Z0, BARN_X1, GRADE, BARN_Z1, quoinStone);
  clampBox(g, MID_X - 22, GRADE, BARN_Z1, MID_X + 22, GRADE, YARD_Z1, quoinStone);

  // 2. Rear 2-Story Half-Timbered Beast Barn & Hayloft (x = BARN_X0..BARN_X1, z = BARN_Z0..BARN_Z1)
  clampBox(g, BARN_X0, GRADE, BARN_Z0, BARN_X1, GRADE + 21, BARN_Z1, fieldstone);
  clampBox(g, BARN_X0, GRADE + 22, BARN_Z0, BARN_X1, F2_Y, BARN_Z1, stuccoWall);
  clampBox(g, BARN_X0, F2_Y + 1, BARN_Z0, BARN_X1, PLATE, BARN_Z1, stuccoWall);
  // Carve Floor 1 (y = 4..57) and Floor 2 Hayloft (y = 62..106)
  g.clearBox(BARN_X0 + 6, GRADE + 1, BARN_Z0 + 6, BARN_X1 - 6, F2_Y - 3, BARN_Z1 - 6);
  clampBox(g, BARN_X0 + 6, GRADE, BARN_Z0 + 6, BARN_X1 - 6, GRADE, BARN_Z1 - 6, quoinStone);
  g.clearBox(BARN_X0 + 6, F2_Y + 1, BARN_Z0 + 6, BARN_X1 - 6, PLATE - 3, BARN_Z1 - 6);
  // Floor 2 heavy timber hayloft deck (y = 58..61)
  clampBox(g, BARN_X0 + 6, F2_Y - 3, BARN_Z0 + 6, BARN_X1 - 6, F2_Y, BARN_Z1 - 6, plankFloor);
  clampBox(g, BARN_X0 + 6, F2_Y - 3, BARN_Z0 + 6, BARN_X1 - 6, F2_Y - 2, BARN_Z1 - 6, timberDark);

  // 3. Continuous Smooth Interior Timber Staircase (Floor 1 y=3 -> Floor 2 y=61)
  // West interior bay x = 42..64, rising Northward z = 99..43 -> open North landing z = 32..42
  g.clearBox(40, F2_Y - 4, 43, 66, F2_Y + 38, 102);
  g.clearBox(40, F2_Y + 1, 32, 66, F2_Y + 38, 43);
  const stairSteps = 29; // 29 steps x 2 voxels rise = 58 voxels (3 -> 61)
  for (let s = 0; s < stairSteps; s += 1) {
    const syTop = GRADE + (s + 1) * 2; // 5..61
    const sz1 = 99 - s * 2;
    const sz0 = sz1 - 1;
    clampBox(g, 42, GRADE + 1, sz0, 64, syTop - 1, sz1, timberDark);
    clampBox(g, 42, syTop, sz0, 64, syTop, sz1, (s & 1) ? plankFloor : cedarTimber);
  }
  // Hayloft stairwell guardrail on East side (z = 44..102), leaving North landing z = 32..42 open
  clampBox(g, 40, F2_Y + 1, 102, 67, F2_Y + 11, 104, cedarTimber);
  g.clearBox(42, F2_Y + 3, 102, 65, F2_Y + 9, 104);
  clampBox(g, 65, F2_Y + 1, 44, 67, F2_Y + 11, 102, cedarTimber);
  g.clearBox(65, F2_Y + 3, 47, 67, F2_Y + 9, 99);
  clampBox(g, 65, F2_Y + 11, 44, 67, F2_Y + 12, 104, timberDark);

  // 4. Four-Sided 6.25cm Frontier Half-Timber, Corbels & Quoin Relief + Arched Barn Portals
  const frontStamp = wallFrame(g, 'front', BARN_Z1);
  const rearStamp = wallFrame(g, 'rear', BARN_Z0);
  const leftStamp = wallFrame(g, 'left', BARN_X0);
  const rightStamp = wallFrame(g, 'right', BARN_X1);

  const longPiers = [BARN_X0 + 4, sc(46), MID_X - sc(16), MID_X + sc(16), sc(114), BARN_X1 - 4];
  const sidePiers = [BARN_Z0 + 4, BARN_CZ, BARN_Z1 - 4];

  for (const [stamp, u0, u1, piers] of [
    [frontStamp, BARN_X0, BARN_X1, longPiers],
    [rearStamp, BARN_X0, BARN_X1, longPiers],
    [leftStamp, BARN_Z0, BARN_Z1, sidePiers],
    [rightStamp, BARN_Z0, BARN_Z1, sidePiers],
  ]) {
    // Stone dado coping & corner quoins
    stamp(u0, GRADE + 19, 1, u1, GRADE + 21, 3, quoinStone);
    addCornerQuoins(stamp, u0, 1, GRADE + 2, GRADE + 18, quoinStone, fieldstone);
    addCornerQuoins(stamp, u1, -1, GRADE + 2, GRADE + 18, quoinStone, fieldstone);
    // Projecting timber jetty bressummer beams & eave plate with corbel brackets
    stamp(u0, F2_Y - 2, 1, u1, F2_Y + 1, 4, timberDark);
    stamp(u0, PLATE - 3, 1, u1, PLATE, 4, timberDark);
    for (let cu = u0 + 8; cu <= u1 - 8; cu += 14) {
      stamp(cu - 1, F2_Y - 5, 1, cu + 1, F2_Y - 2, 3, cedarTimber);
      stamp(cu - 1, PLATE - 6, 1, cu + 1, PLATE - 3, 3, cedarTimber);
    }
    // Mid-rail timber belt across 2F half-timber zone
    stamp(u0, F2_Y + 22, 1, u1, F2_Y + 24, 2, timberDark);
    // Stepped stone bases & upper timber pilasters
    for (const u of piers) {
      steppedPier(stamp, { center: u, base: 1, spring: GRADE + 21, half: 4, stone: quoinStone, trim: fieldstone });
      steppedPier(stamp, { center: u, base: GRADE + 22, spring: PLATE - 3, half: 3, stone: timberDark, trim: cedarTimber });
    }
  }

  // Hollow South (+Z) main barn portal and North (-Z) rear service portal with 6.25cm stone archRings
  g.clearBox(MID_X - 22, GRADE + 1, BARN_Z1 - 7, MID_X + 22, GRADE + 44, BARN_Z1 + 7);
  archRing(frontStamp, {
    center: MID_X, spring: GRADE + 25, radius: 22, thickness: 4, depth: 5,
    stone: quoinStone, joint: timberDark, key: brassMetal,
  });
  g.clearBox(MID_X - 18, GRADE + 1, BARN_Z0 - 7, MID_X + 18, GRADE + 41, BARN_Z0 + 7);
  archRing(rearStamp, {
    center: MID_X, spring: GRADE + 24, radius: 18, thickness: 4, depth: 5,
    stone: quoinStone, joint: timberDark, key: brassMetal,
  });

  // 2F South Hayloft Loading Doorway & Projecting Hoist Timber Beam (supports rotating pulley)
  g.clearBox(MID_X - 13, F2_Y + 1, BARN_Z1 - 7, MID_X + 13, F2_Y + 34, BARN_Z1 + 7);
  clampBox(g, MID_X - 15, F2_Y + 1, BARN_Z1, MID_X - 13, F2_Y + 35, BARN_Z1 + 3, timberDark);
  clampBox(g, MID_X + 13, F2_Y + 1, BARN_Z1, MID_X + 15, F2_Y + 35, BARN_Z1 + 3, timberDark);
  clampBox(g, MID_X - 16, F2_Y + 34, BARN_Z1, MID_X + 16, F2_Y + 37, BARN_Z1 + 4, timberDark);
  // Projecting hoist beam anchored deep into the barn gable
  clampBox(g, MID_X - 3, sc(62), BARN_Z1 - 6, MID_X + 3, sc(65), BARN_Z1 + 16, timberDark);
  clampBox(g, MID_X - 2, sc(61), BARN_Z1 + 8, MID_X + 2, sc(62), BARN_Z1 + 11, ironDark);

  // 5. Recessed Shuttered Windows (`glassPanes = 10`)
  const glassRecords = [];
  for (const wx of [sc(34), sc(126)]) {
    addShutteredWindow(g, frontStamp, 'front', BARN_Z1, wx, GRADE + 23, 8, 22, timberDark, shutterGreen, ironDark, glassRecords);
    addShutteredWindow(g, frontStamp, 'front', BARN_Z1, wx, F2_Y + 10, 8, 22, timberDark, shutterGreen, ironDark, glassRecords);
    addShutteredWindow(g, rearStamp, 'rear', BARN_Z0, wx, GRADE + 23, 8, 22, timberDark, shutterGreen, ironDark, glassRecords);
    addShutteredWindow(g, rearStamp, 'rear', BARN_Z0, wx, F2_Y + 10, 8, 22, timberDark, shutterGreen, ironDark, glassRecords);
  }
  addShutteredWindow(g, leftStamp, 'left', BARN_X0, BARN_CZ, F2_Y + 10, 8, 22, timberDark, shutterGreen, ironDark, glassRecords);
  addShutteredWindow(g, rightStamp, 'right', BARN_X1, BARN_CZ, F2_Y + 10, 8, 22, timberDark, shutterGreen, ironDark, glassRecords);

  // 6. Solid Watertight Steep Pitched Cedar-Shingle Gable Roof (zero daylight slits)
  const halfSpan = Math.floor((BARN_Z1 - BARN_Z0) * 0.5);
  for (let dy = 0; dy <= RISE; dy += 1) {
    const t = dy / RISE;
    const zInset = Math.round(t * halfSpan);
    const zMin = BARN_Z0 - 5 + zInset;
    const zMax = BARN_Z1 + 5 - zInset;
    if (zMin + 5 <= zMax - 5) {
      clampBox(g, BARN_X0, PLATE + dy, zMin + 5, BARN_X0 + 5, PLATE + dy, zMax - 5, stuccoWall);
      clampBox(g, BARN_X1 - 5, PLATE + dy, zMin + 5, BARN_X1, PLATE + dy, zMax - 5, stuccoWall);
    }
    if (zMin <= zMax) {
      const zS1 = Math.min(zMax, zMin + 6);
      const zN0 = Math.max(zMin, zMax - 6);
      const shCol = (Math.floor(dy / 4) % 2 === 0) ? roofShingle : roofShingleAlt;
      clampBox(g, BARN_X0 - 5, PLATE + dy, zMin, BARN_X1 + 5, PLATE + dy + 1, zS1, shCol);
      clampBox(g, BARN_X0 - 5, PLATE + dy, zN0, BARN_X1 + 5, PLATE + dy + 1, zMax, shCol);
      // Dark timber bargeboard trim on West & East gable eaves
      clampBox(g, BARN_X0 - 5, PLATE + dy, zMin, BARN_X0 - 3, PLATE + dy + 1, zS1, timberDark);
      clampBox(g, BARN_X0 - 5, PLATE + dy, zN0, BARN_X0 - 3, PLATE + dy + 1, zMax, timberDark);
      clampBox(g, BARN_X1 + 3, PLATE + dy, zMin, BARN_X1 + 5, PLATE + dy + 1, zS1, timberDark);
      clampBox(g, BARN_X1 + 3, PLATE + dy, zN0, BARN_X1 + 5, PLATE + dy + 1, zMax, timberDark);
    }
  }
  // Solid ridge cap beam & weathervane plinth
  clampBox(g, BARN_X0 - 3, PLATE + RISE - 1, BARN_CZ - 2, BARN_X1 + 3, PLATE + RISE + 1, BARN_CZ + 2, cedarTimber);
  clampBox(g, MID_X - 3, PLATE + RISE - 1, BARN_CZ - 3, MID_X + 3, PLATE + RISE + 2, BARN_CZ + 3, ironDark);

  // 7. Interior Stalls, Straw Bedding, Saddlery Ledger Counter & 2F Hayloft Vault
  clampBox(g, sc(106), GRADE + 1, sc(52), sc(134), GRADE + 22, sc(54), cedarTimber);
  clampBox(g, sc(106), GRADE + 1, sc(52), sc(108), GRADE + 25, sc(64), timberDark);
  clampBox(g, sc(112), GRADE + 1, sc(56), sc(132), GRADE + 6, sc(64), strawGold);
  clampBox(g, sc(46), GRADE + 1, sc(56), sc(62), GRADE + 6, sc(64), strawGold);
  // Floor 1 North-East Saddlery Ledger Counter with leather saddles & coiled hemp rope
  clampBox(g, sc(96), GRADE + 1, sc(30), sc(116), GRADE + 14, sc(36), timberDark);
  clampBox(g, sc(95), GRADE + 15, sc(29), sc(117), GRADE + 16, sc(37), plankFloor);
  clampBox(g, sc(98), GRADE + 17, sc(31), sc(104), GRADE + 20, sc(35), saddleLeather);
  clampBox(g, sc(108), GRADE + 17, sc(31), sc(113), GRADE + 19, sc(35), ropeHemp);
  // Floor 2 Hayloft golden hay bales & North-East Harness Vault chest
  clampBox(g, sc(50), F2_Y + 1, sc(24), sc(66), F2_Y + 16, sc(36), strawGold);
  clampBox(g, sc(112), F2_Y + 1, sc(24), sc(124), F2_Y + 14, sc(32), timberDark);
  clampBox(g, sc(112), F2_Y + 8, sc(23), sc(124), F2_Y + 10, sc(33), brassMetal);

  // 8. Front (+Z) Monumental Stone-Pier Timber Gatehouse & Three-Sided Corral Fence
  for (const gx0 of [sc(58), sc(94)]) {
    clampBox(g, gx0, 0, sc(118), gx0 + 13, sc(36), sc(126), fieldstone);
    clampBox(g, gx0 - 2, sc(35), sc(117), gx0 + 15, sc(37), sc(127), quoinStone);
    const lx = gx0 + 6;
    clampBox(g, lx - 2, sc(22), sc(126), lx + 2, sc(23), sc(128), ironDark);
    clampBox(g, lx - 2, sc(24), sc(126), lx + 2, sc(26), sc(128), 0xffc24f, 'emissive_glow');
    clampBox(g, lx - 3, sc(27), sc(125), lx + 3, sc(27) + 1, sc(129), ironDark);
  }
  // Heavy timber gatehouse lintel & pitched cedar-shingle gate roof (y = 58..81)
  clampBox(g, sc(56), sc(36), sc(119), sc(104), sc(39), sc(125), timberDark);
  clampBox(g, MID_X - 16, sc(32), sc(121), MID_X + 16, sc(35), sc(123), brassMetal);
  for (let s = 0; s < 16; s += 1) {
    const z0 = sc(115) + Math.floor(s * 0.65);
    const z1 = sc(129) - Math.floor(s * 0.65);
    clampBox(g, sc(54), sc(40) + s, z0, sc(106), sc(40) + s + 1, z1, roofShingle);
  }
  clampBox(g, sc(56), sc(50), sc(121), sc(104), sc(51), sc(123), cedarTimber);

  // Three-sided corral dwarf stone walls & double cedar rails
  for (const fx of [sc(16), sc(144)]) {
    clampBox(g, fx - 2, 0, BARN_Z1, fx + 2, GRADE + 10, sc(123), fieldstone);
    for (let fz = BARN_Z1 + 6; fz <= sc(122); fz += 19) {
      clampBox(g, fx - 2, GRADE + 10, fz - 2, fx + 2, GRADE + 26, fz + 2, timberDark);
    }
    clampBox(g, fx - 1, GRADE + 16, BARN_Z1, fx + 1, GRADE + 18, sc(122), cedarTimber);
    clampBox(g, fx - 1, GRADE + 22, BARN_Z1, fx + 1, GRADE + 24, sc(122), cedarTimber);
  }
  for (const [sx0, sx1] of [[sc(16), sc(58)], [sc(102), sc(144)]]) {
    clampBox(g, sx0, 0, sc(121), sx1, GRADE + 10, sc(123), fieldstone);
    for (let sx = sx0 + 13; sx <= sx1 - 10; sx += 19) {
      clampBox(g, sx - 2, GRADE + 10, sc(121), sx + 2, GRADE + 26, sc(123), timberDark);
    }
    clampBox(g, sx0, GRADE + 16, sc(122) - 1, sx1, GRADE + 18, sc(122) + 1, cedarTimber);
    clampBox(g, sx0, GRADE + 22, sc(122) - 1, sx1, GRADE + 24, sc(122) + 1, cedarTimber);
  }

  // 9. West-Flank Raised Trainer Observation Deck & Canopy Frame
  clampBox(g, sc(18), GRADE, sc(78), sc(34), GRADE + 16, sc(112), timberDark);
  g.clearBox(sc(20), GRADE + 2, sc(80), sc(32), GRADE + 13, sc(110));
  clampBox(g, sc(18), GRADE + 16, sc(78), sc(34), GRADE + 18, sc(112), plankFloor);
  for (let st = 0; st < 8; st += 1) {
    clampBox(g, sc(35) + st * 2, GRADE, sc(90), sc(35) + st * 2 + 1, GRADE + 16 - st * 2, sc(100), cedarTimber);
  }
  for (const [px, pz] of [[sc(19), sc(80)], [sc(33), sc(80)], [sc(19), sc(110)], [sc(33), sc(110)]]) {
    clampBox(g, px, GRADE + 19, pz, px + 2, GRADE + 51, pz + 2, timberDark);
  }
  clampBox(g, sc(19), GRADE + 50, sc(80), sc(34), GRADE + 52, sc(81), cedarTimber);
  clampBox(g, sc(19), GRADE + 50, sc(110), sc(34), GRADE + 52, sc(111), cedarTimber);
  clampBox(g, sc(19), GRADE + 51, sc(80), sc(20), GRADE + 53, sc(111), cedarTimber);
  clampBox(g, sc(33), GRADE + 48, sc(80), sc(34), GRADE + 50, sc(111), cedarTimber);

  // 10. East-Flank Dry-Laid Stone Drinking Trough, Timber Pump & Saddlery Awning Frame
  clampBox(g, TROUGH_X0 - 3, 0, TROUGH_Z0 - 3, TROUGH_X1 + 3, TROUGH_RIM_Y, TROUGH_Z1 + 3, mossStone);
  g.clearBox(TROUGH_X0, TROUGH_FLOOR_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 3, TROUGH_Z1);
  clampBox(g, TROUGH_X0 - 3, TROUGH_RIM_Y, TROUGH_Z0 - 3, TROUGH_X1 + 3, TROUGH_RIM_Y + 1, TROUGH_Z0 - 1, quoinStone);
  clampBox(g, TROUGH_X0 - 3, TROUGH_RIM_Y, TROUGH_Z1 + 1, TROUGH_X1 + 3, TROUGH_RIM_Y + 1, TROUGH_Z1 + 3, quoinStone);
  const pxPump = Math.round((TROUGH_X0 + TROUGH_X1) * 0.5);
  clampBox(g, pxPump - 3, GRADE, TROUGH_Z0 - 8, pxPump + 3, TROUGH_RIM_Y + 16, TROUGH_Z0 - 1, timberDark);
  clampBox(g, pxPump - 2, TROUGH_RIM_Y + 10, TROUGH_Z0 - 1, pxPump + 2, TROUGH_RIM_Y + 12, TROUGH_Z0 + 3, brassMetal);
  for (const pz of [sc(80), sc(110)]) {
    clampBox(g, sc(126), GRADE + 1, pz, sc(126) + 2, GRADE + 42, pz + 2, timberDark);
    clampBox(g, sc(142), GRADE + 1, pz, sc(142) + 2, GRADE + 45, pz + 2, timberDark);
    clampBox(g, sc(126), GRADE + 42, pz, sc(143), GRADE + 44, pz + 2, cedarTimber);
  }
  clampBox(g, sc(142), GRADE + 44, sc(80), sc(143), GRADE + 46, sc(111), cedarTimber);
  clampBox(g, sc(126), GRADE + 40, sc(80), sc(127), GRADE + 42, sc(111), cedarTimber);

  // 11. Central Paddock Training Hurdle & Taming Post + Courtyard Storm Lanterns
  clampBox(g, sc(62), GRADE + 1, sc(95), sc(64), GRADE + 16, sc(97), timberDark);
  clampBox(g, sc(96), GRADE + 1, sc(95), sc(98), GRADE + 16, sc(97), timberDark);
  clampBox(g, sc(62), GRADE + 11, sc(96) - 1, sc(98), GRADE + 13, sc(96) + 1, cedarTimber);
  clampBox(g, MID_X - 3, GRADE + 1, sc(86), MID_X + 3, GRADE + 14, sc(90), timberDark);
  clampBox(g, MID_X - 4, GRADE + 7, sc(86), MID_X + 4, GRADE + 9, sc(90), ropeHemp);
  clampBox(g, MID_X - 2, GRADE + 15, sc(87), MID_X + 2, GRADE + 16, sc(89), copperTrim);
  for (const [lx, lz] of [[sc(44), sc(116)], [sc(116), sc(116)], [sc(48), sc(76)], [sc(112), sc(76)]]) {
    addStormLanternPost(g, lx, GRADE + 1, lz, timberDark, ironDark);
  }

  // 12. 10 Silk Banners & Striped Canvas Canopies (`clothParts`, pin: 'top')
  const bannerAnchors = [
    { axis: 'z', x: sc(62), y: sc(34), z: sc(127), w: 0.72, h: 1.60, tint: 0x527344, phase: 0.2 },
    { axis: 'z', x: sc(98), y: sc(34), z: sc(127), w: 0.72, h: 1.60, tint: 0xb86f2c, phase: 1.1 },
    { axis: 'z', x: sc(46), y: F2_Y + sc(22), z: BARN_Z1 + 5, w: 0.68, h: 1.55, tint: 0x527344, phase: 0.7 },
    { axis: 'z', x: sc(114), y: F2_Y + sc(22), z: BARN_Z1 + 5, w: 0.68, h: 1.55, tint: 0xb86f2c, phase: 1.9 },
    { axis: 'z', x: sc(46), y: F2_Y + sc(22), z: BARN_Z0 - 5, w: 0.68, h: 1.55, tint: 0xb86f2c, phase: 2.6 },
    { axis: 'z', x: sc(114), y: F2_Y + sc(22), z: BARN_Z0 - 5, w: 0.68, h: 1.55, tint: 0x527344, phase: 3.4 },
    { axis: 'x', x: sc(34), y: GRADE + sc(30), z: sc(88), w: 1.30, h: 0.75, tint: 0x527344, phase: 0.5 },
    { axis: 'x', x: sc(34), y: GRADE + sc(30), z: sc(102), w: 1.30, h: 0.75, tint: 0xe8d9be, phase: 1.6 },
    { axis: 'x', x: sc(126), y: GRADE + sc(25), z: sc(88), w: 1.30, h: 0.75, tint: 0xe8d9be, phase: 2.3 },
    { axis: 'x', x: sc(126), y: GRADE + sc(25), z: sc(102), w: 1.30, h: 0.75, tint: 0x527344, phase: 3.1 },
  ];
  for (let i = 0; i < 6; i += 1) {
    const b = bannerAnchors[i];
    const zWall = i < 2 ? sc(126) : (b.z > MID_Z ? BARN_Z1 : BARN_Z0);
    clampBox(g, b.x - 6, b.y, b.z - 1, b.x + 6, b.y + 2, b.z + 1, timberDark);
    clampBox(g, b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 2, Math.max(zWall, b.z), timberDark);
  }

  // Re-assert clear portals
  g.clearBox(MID_X - 22, GRADE + 1, BARN_Z1 - 7, MID_X + 22, GRADE + 44, BARN_Z1 + 7);
  g.clearBox(MID_X - 18, GRADE + 1, BARN_Z0 - 7, MID_X + 18, GRADE + 41, BARN_Z0 + 7);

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
  

  // 13. Build 3 Real Separable Kinetic Sub-Meshes at 0.0625m (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating 2F Hayloft Hoist Pulley Wheel (6x13x13)
  const pulleyGrid = new VoxelCraftGrid(6, 13, 13, { voxelSizeMeters: VS });
  pulleyGrid.box(2, 0, 3, 3, 12, 9, ironDark);
  pulleyGrid.box(2, 3, 0, 3, 9, 12, ironDark);
  pulleyGrid.clearBox(2, 3, 3, 3, 9, 9);
  pulleyGrid.box(0, 5, 5, 5, 7, 7, brassMetal);
  const pulleyPivot = Object.freeze([toX(MID_X), toY(sc(54)), toZ(BARN_Z1 + 10)]);

  // Sub-mesh B: Oscillating Ridge Beast-Horn Weathervane (16x19x6)
  const vaneGrid = new VoxelCraftGrid(16, 19, 6, { voxelSizeMeters: VS });
  vaneGrid.box(7, 0, 2, 8, 18, 3, ironDark);
  vaneGrid.box(0, 11, 2, 15, 13, 3, brassMetal);
  vaneGrid.box(0, 14, 2, 2, 18, 3, brassMetal);
  vaneGrid.box(13, 14, 2, 15, 18, 3, brassMetal);
  const vanePivot = Object.freeze([toX(MID_X), toY(PLATE + RISE), toZ(BARN_CZ)]);

  // Sub-mesh C: Operable Iron-Banded Cedar Corral Gate Leaf (19x35x3)
  const gateGrid = new VoxelCraftGrid(19, 35, 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, 34, 2, timberDark);
  gateGrid.box(16, 0, 0, 18, 34, 2, timberDark);
  gateGrid.box(0, 3, 0, 18, 6, 2, cedarTimber);
  gateGrid.box(0, 16, 0, 18, 19, 2, cedarTimber);
  gateGrid.box(0, 29, 0, 18, 32, 2, cedarTimber);
  gateGrid.box(0, 4, 0, 18, 5, 2, ironDark);
  gateGrid.box(0, 30, 0, 18, 31, 2, ironDark);
  gateGrid.box(8, 6, 0, 10, 29, 2, cedarTimber);
  const gatePivot = Object.freeze([toX(sc(67)), toY(GRADE + 2), toZ(sc(122))]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: pulleyPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.18,
    voxelSizeMeters: VS,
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.375,9.375,11.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.692,0,-2.684],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.692,0,0],"yaw":0,"sizeM":[0.99,3.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.684],"yaw":0,"sizeM":[3.27,3.95,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.75,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.692,"z":0,"hx":2.8955,"hz":4.775,"floorY":0,"ceiling":3.57},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.9155,"z":-2.2065,"hx":2.672,"hz":2.5685,"floorY":0,"ceiling":3.57},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.9155,"z":2.5885,"hx":2.672,"hz":2.1865,"floorY":0,"ceiling":3.57},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.692,"z":0,"hx":2.8955,"hz":4.775,"floorY":3.75,"ceiling":3.57},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.9155,"z":0,"hx":2.672,"hz":4.775,"floorY":3.75,"ceiling":3.57}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.9547,0,-2.2065],[1.3123,0,-2.2065]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.9155,0,-0.6654],[2.9155,0,1.2766]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.9547,3.75,0],[1.3123,3.75,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.692,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.9155,0,-2.2065]},{"id":"target_f0_goods_vault","kind":"room","at":[2.9155,0,2.5885]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.692,3.75,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.9155,3.75,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,3.75,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":0,"z":-2.684,"hx":5.5875,"hz":2.091,"floorY":0,"ceiling":3.57},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":-3.0273,"z":2.111,"hx":2.5603,"hz":2.664,"floorY":0,"ceiling":3.57},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.5803,"z":2.111,"hx":3.0073,"hz":2.664,"floorY":0,"ceiling":3.57},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":0,"z":-2.684,"hx":5.5875,"hz":2.091,"floorY":3.75,"ceiling":3.57},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":0,"z":2.111,"hx":5.5875,"hz":2.664,"floorY":3.75,"ceiling":3.57}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-3.0273,0,-1.4294],[-3.0273,0,0.5126]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[-1.4911,0,2.111],[0.7759,0,2.111]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[0,3.75,-1.4294],[0,3.75,0.5126]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[0,0,-2.684]},{"id":"target_f0_ledger_counter","kind":"room","at":[-3.0273,0,2.111]},{"id":"target_f0_goods_vault","kind":"room","at":[2.5803,0,2.111]},{"id":"target_f1_merchant_office","kind":"room","at":[0,3.75,-2.684]},{"id":"target_f1_sample_gallery","kind":"room","at":[0,3.75,2.111]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
