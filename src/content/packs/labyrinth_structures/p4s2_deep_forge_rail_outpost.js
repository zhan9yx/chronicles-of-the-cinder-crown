/**
 * @file src/content/packs/labyrinth_structures/p4s2_deep_forge_rail_outpost.js
 * Unified Variant B (0.0625m + ArchitecturalRelief + paint()) Precision Upgrade:
 * `c1_lab_enclave_deep_forge_rail_outpost` - 深层锻炉矿轨哨站
 * (Deep-Forge Dwarven Guild Geothermal Mine-Rail Turntable Outpost).
 *
 * Complex Architecture & 0.0625m Upgrades:
 *  - Two-wing interlocking dwarven industrial precinct (15.0m x 13.5m x 12.1m, VS = 0.0625m):
 *      * West Wing: Through-going geothermal mine-rail hall (front +Z and rear -Z riveted
 *        iron-and-basalt arch portals via `archRing`), static ore minecart, overhead unloading
 *        hopper with operable `hopper_chute_gate` actuator, and South front rotating
 *        `rail_turntable_deck`.
 *      * East Wing (2-Story): Ground-floor deep forge smeltery, hollow iron-banded firebrick
 *        chimney with corbelled crown and operable `forge_chimney_damper_cap` actuator, glowing
 *        `emissive_glow` hearth ember bed, forging anvil, recessed dry-stone basalt quenching
 *        trough paired with v2 `waterLayout` (pool + cooling pipe pour), dwarven barter counter,
 *        and geothermal hearth rest nook.
 *      * Continuous 1.44m-wide interior stone-and-iron staircase rising cleanly from Floor 1
 *        (y=0.1875m) to Floor 2 Dispatch Loft & Steel-Truss Rail Inspection Catwalk
 *        (y=3.8125m, >= 3.0m clear headroom, `levels_disconnected = false`).
 *  - 6.25cm `ArchitecturalRelief` sculpting (`wallFrame`, `steppedPier`, `archRing`) + `paint()`
 *    with quantized elevation weathering across all walls, roofs, floors, piers, and ironwork.
 *  - Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *    `furnishingMeta`, `kineticParts`, `atomicSpec`) pass `readAtomicSpec(entry)` without
 *    invoking `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  lockRoof,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_lab_enclave_deep_forge_rail_outpost';

const VS = 0.0625; // 16 voxels/m
const S = 1.6;
const sc = (v) => Math.round(v * S);

const W = 256;
const H = 238;
const D = 206;

// Nominal symmetric canvas bounds (verified against tight occupied bounds in build())
const A = sc(12);       // 19: West outer wall x
const B = sc(148);      // 237: East outer wall x
const C = sc(16);       // 26: North rear wall z
const D_WALL = sc(104); // 166: South front wall z
const SPLIT_X = sc(72); // 115: Interior partition between West Rail Hall and East 2F Forge Wing
const MID_X = sc(80);   // 128
const MID_Z = sc(64);   // 102

const GRADE = sc(2);       // 3 (0.1875m)
const F2_Y = sc(38);       // 61 (3.8125m)
const WEST_PLATE = sc(54); // 86
const EAST_PLATE = sc(72); // 115
const EAST_RISE = sc(26);  // 42 (ridge at y=157)
const WEST_RISE = sc(20);  // 32 (ridge at y=118)

const RAIL_X = sc(42);        // 67
const FORGE_DOOR_X = sc(104); // 166
const CHIMNEY_Z = sc(60);     // 96

// Dry-stone recessed quenching trough bounds (zero static water voxels)
const BASIN_X0 = sc(116);
const BASIN_X1 = sc(130);
const BASIN_Z0 = sc(78);
const BASIN_Z1 = sc(90);
const BASIN_FLOOR_Y = GRADE;
const BASIN_LEVEL_Y = sc(6);
const BASIN_RIM_Y = sc(8);

const TURNTABLE_NODE = 'rail_turntable_deck';
const HOPPER_GATE_NODE = 'hopper_chute_gate';
const DAMPER_CAP_NODE = 'forge_chimney_damper_cap';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const TURNTABLE_PIVOT = Object.freeze([nToX(RAIL_X), nToY(GRADE), nToZ(sc(114))]);
const HOPPER_GATE_PIVOT = Object.freeze([nToX(RAIL_X), nToY(sc(32)), nToZ(CHIMNEY_Z)]);
const DAMPER_CAP_PIVOT = Object.freeze([nToX(B - 2), nToY(sc(134)), nToZ(CHIMNEY_Z)]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: GRADE,
  plate: EAST_PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: TURNTABLE_NODE,
    kind: 'mine_rail_turntable',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: TURNTABLE_PIVOT,
    speed: 0.28,
  }),
  Object.freeze({
    node: HOPPER_GATE_NODE,
    kind: 'ore_hopper_chute_gate',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: HOPPER_GATE_PIVOT,
    amplitude: 0.52,
  }),
  Object.freeze({
    node: DAMPER_CAP_NODE,
    kind: 'forge_chimney_damper',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: DAMPER_CAP_PIVOT,
    amplitude: 0.38,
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
  buildingRole: 'subterranean_faction_enclave_rail',
  storageProfile: Object.freeze({
    kind: 'dwarven_ore_and_ingot_vault',
    slots: 36,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'socket_forge_main_portal',
      'door',
      nToX(FORGE_DOOR_X), nToY(GRADE), nToZ(D_WALL + 13),
      nToX(FORGE_DOOR_X), nToY(GRADE), nToZ(D_WALL),
      nToX(FORGE_DOOR_X), nToY(GRADE), nToZ(D_WALL - 13),
    ),
    makeSocket(
      'socket_barter_counter',
      'counter',
      nToX(sc(92)), nToY(GRADE), nToZ(sc(44)),
      nToX(sc(92)), 1.1, nToZ(sc(36)),
      nToX(sc(92)), nToY(GRADE), nToZ(sc(46)),
    ),
    makeSocket(
      'socket_deep_forge_anvil',
      'station',
      nToX(sc(122)), nToY(GRADE), nToZ(CHIMNEY_Z + 13),
      nToX(sc(122)), 1.0, nToZ(CHIMNEY_Z),
      nToX(sc(120)), nToY(GRADE), nToZ(CHIMNEY_Z + 16),
    ),
    makeSocket(
      'socket_geothermal_rest_hearth',
      'rest',
      nToX(sc(88)), nToY(GRADE), nToZ(sc(84)),
      nToX(sc(84)), 0.7, nToZ(sc(88)),
      nToX(sc(90)), nToY(GRADE), nToZ(sc(82)),
    ),
    makeSocket(
      'socket_quenching_trough_water',
      'water',
      nToX(sc(112)), nToY(GRADE), nToZ(sc(84)),
      nToX(sc(123)), 0.7, nToZ(sc(84)),
      nToX(sc(110)), nToY(GRADE), nToZ(sc(84)),
    ),
    makeSocket(
      'socket_dispatch_loft_vault',
      'storage',
      nToX(sc(124)), nToY(F2_Y), nToZ(sc(36)),
      nToX(sc(132)), 4.4, nToZ(sc(32)),
      nToX(sc(122)), nToY(F2_Y), nToZ(sc(38)),
    ),
    makeSocket(
      'socket_rail_turntable_control',
      'control',
      nToX(RAIL_X + 19), nToY(GRADE), nToZ(sc(114)),
      TURNTABLE_PIVOT[0], TURNTABLE_PIVOT[1] + 0.4, TURNTABLE_PIVOT[2],
      nToX(RAIL_X + 22), nToY(GRADE), nToZ(sc(114)),
      TURNTABLE_NODE,
    ),
    makeSocket(
      'socket_hopper_gate_control',
      'control',
      nToX(RAIL_X + 22), nToY(F2_Y), nToZ(CHIMNEY_Z),
      HOPPER_GATE_PIVOT[0], HOPPER_GATE_PIVOT[1], HOPPER_GATE_PIVOT[2],
      nToX(RAIL_X + 26), nToY(F2_Y), nToZ(CHIMNEY_Z),
      HOPPER_GATE_NODE,
    ),
    makeSocket(
      'socket_chimney_damper_control',
      'control',
      nToX(sc(134)), nToY(F2_Y), nToZ(CHIMNEY_Z + 16),
      DAMPER_CAP_PIVOT[0], DAMPER_CAP_PIVOT[1], DAMPER_CAP_PIVOT[2],
      nToX(sc(132)), nToY(F2_Y), nToZ(CHIMNEY_Z + 19),
      DAMPER_CAP_NODE,
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_forge_main_south',
      kind: 'door',
      socket: 'socket_forge_main_portal',
      at: Object.freeze([nToX(FORGE_DOOR_X), nToY(GRADE), nToZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'counter_dwarven_barter',
      kind: 'counter',
      socket: 'socket_barter_counter',
      at: Object.freeze([nToX(sc(92)), 1.1, nToZ(sc(36))]),
    }),
    Object.freeze({
      id: 'station_deep_forge_smithing',
      kind: 'station',
      domain: 'smithing',
      socket: 'socket_deep_forge_anvil',
      at: Object.freeze([nToX(sc(122)), 1.0, nToZ(CHIMNEY_Z)]),
    }),
    Object.freeze({
      id: 'rest_geothermal_bunk_hearth',
      kind: 'rest',
      socket: 'socket_geothermal_rest_hearth',
      at: Object.freeze([nToX(sc(84)), 0.7, nToZ(sc(88))]),
    }),
    Object.freeze({
      id: 'water_forge_quenching_trough',
      kind: 'water',
      socket: 'socket_quenching_trough_water',
      at: Object.freeze([nToX(sc(123)), 0.7, nToZ(sc(84))]),
    }),
    Object.freeze({
      id: 'storage_dispatch_ore_vault',
      kind: 'storage',
      slots: 36,
      accepts: Object.freeze(['ore', 'ingot', 'coal', 'tool', 'coin']),
      socket: 'socket_dispatch_loft_vault',
      at: Object.freeze([nToX(sc(132)), 4.4, nToZ(sc(32))]),
    }),
    Object.freeze({
      id: 'control_rail_turntable',
      kind: 'control',
      node: TURNTABLE_NODE,
      socket: 'socket_rail_turntable_control',
      at: TURNTABLE_PIVOT,
    }),
    Object.freeze({
      id: 'control_hopper_chute_gate',
      kind: 'control',
      node: HOPPER_GATE_NODE,
      socket: 'socket_hopper_gate_control',
      at: HOPPER_GATE_PIVOT,
    }),
    Object.freeze({
      id: 'control_chimney_damper',
      kind: 'control',
      node: DAMPER_CAP_NODE,
      socket: 'socket_chimney_damper_control',
      at: DAMPER_CAP_PIVOT,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'deep_forge_rail_outpost',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: EAST_PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  levels: Object.freeze([nToY(GRADE), nToY(F2_Y)]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([nToY(GRADE), nToY(F2_Y)]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_minecart_rail_bay',
      name: '西翼双轨矿车卸料大厅',
      floor: 0,
      floorY: nToY(GRADE),
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 6), y: nToY(GRADE), z: nToZ(C + 6) }),
        max: Object.freeze({ x: nToX(SPLIT_X - 3), y: 5.2, z: nToZ(D_WALL - 6) }),
      }),
    }),
    Object.freeze({
      id: 'east_deep_forge_smeltery',
      name: '东翼深炉锻造与以物易物厅',
      floor: 0,
      floorY: nToY(GRADE),
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(SPLIT_X + 3), y: nToY(GRADE), z: nToZ(C + 6) }),
        max: Object.freeze({ x: nToX(B - 6), y: 3.6, z: nToZ(D_WALL - 6) }),
      }),
    }),
    Object.freeze({
      id: 'east_dispatch_loft_and_catwalk',
      name: '二层矿轨调度室与栈桥',
      floor: 1,
      floorY: nToY(F2_Y),
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(SPLIT_X - 19), y: nToY(F2_Y), z: nToZ(C + 6) }),
        max: Object.freeze({ x: nToX(B - 6), y: 7.0, z: nToZ(D_WALL - 6) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_rail_tunnel_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(RAIL_X), y: nToY(GRADE), z: nToZ(D_WALL) }),
      widthM: 3.2,
      heightM: 3.8,
    }),
    Object.freeze({
      id: 'north_rail_tunnel_portal',
      face: 'rear',
      position: Object.freeze({ x: nToX(RAIL_X), y: nToY(GRADE), z: nToZ(C) }),
      widthM: 3.2,
      heightM: 3.8,
    }),
    Object.freeze({
      id: 'south_forge_main_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(FORGE_DOOR_X), y: nToY(GRADE), z: nToZ(D_WALL) }),
      widthM: 2.6,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'east_west_connecting_arch',
      face: 'interior',
      position: Object.freeze({ x: nToX(SPLIT_X), y: nToY(GRADE), z: nToZ(sc(74)) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_forge_to_dispatch_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(sc(82)), y: nToY(GRADE), z: nToZ(sc(62)) }),
      end: Object.freeze({ x: nToX(sc(82)), y: nToY(F2_Y), z: nToZ(sc(26)) }),
      widthM: 1.5,
    }),
  ]),
});

// ---- Helper Builders ----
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

function addIndustrialWindow(g, face, plane, uCenter, vBase, halfW, winH, ironFn, rustFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 6, plane + dir * 3);
    const zOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    g.box(u0 - 2, vBase - 2, plane, u1 + 2, vBase + 1, plane + dir * 3, ironFn);
    g.box(u0 - 2, vTop - 1, plane, u1 + 2, vTop + 2, plane + dir * 3, ironFn);
    g.box(u0 - 2, vBase, plane, u0 + 1, vTop, plane + dir * 2, ironFn);
    g.box(u1 - 1, vBase, plane, u1 + 2, vTop, plane + dir * 2, ironFn);
    g.box(u0 - 2, vTop + 2, plane + dir * 1, u1 + 2, vTop + 3, plane + dir * 3, rustFn);
    g.box(uCenter, vBase + 2, plane, uCenter + 1, vTop - 2, plane, ironFn);
    const vm = Math.floor((vBase + vTop) * 0.5);
    g.box(u0 + 2, vm, plane, u1 - 2, vm + 1, plane, ironFn);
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
    g.box(plane, vBase - 2, u0 - 2, plane + dir * 3, vBase + 1, u1 + 2, ironFn);
    g.box(plane, vTop - 1, u0 - 2, plane + dir * 3, vTop + 2, u1 + 2, ironFn);
    g.box(plane, vBase, u0 - 2, plane + dir * 2, vTop, u0 + 1, ironFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 2, vTop, u1 + 2, ironFn);
    g.box(plane + dir * 1, vTop + 2, u0 - 2, plane + dir * 3, vTop + 3, u1 + 2, rustFn);
    g.box(plane, vBase + 2, uCenter, plane, vTop - 2, uCenter + 1, ironFn);
    const vm = Math.floor((vBase + vTop) * 0.5);
    g.box(plane, vm, u0 + 2, plane, vm + 1, u1 - 2, ironFn);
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

function addExplosionProofLamp(g, x, yTop, z, drop, ironFn, brassFn) {
  g.box(x, yTop - drop, z, x + 1, yTop, z + 1, ironFn);
  g.box(x - 3, yTop - drop - 2, z - 3, x + 3, yTop - drop, z + 3, brassFn);
  g.box(x - 3, yTop - drop - 6, z - 3, x + 3, yTop - drop - 6, z + 3, ironFn);
  g.box(x - 2, yTop - drop - 5, z - 2, x + 2, yTop - drop - 3, z + 2, 0xf5b14c, 'emissive_glow');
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

function tintHex(hex, dr, dg, db) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + dr));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + dg));
  const b = Math.max(0, Math.min(255, (hex & 255) + db));
  return (r << 16) | (g << 8) | b;
}

function q2Weather(fn) {
  return (x, y, z) => {
    const c = fn(x & ~1, y & ~1, z & ~1);
    if (y <= GRADE + 10) return tintHex(shadeColorHex(c, 0.88), -4, -1, 5);
    if (y <= GRADE + 24) return tintHex(shadeColorHex(c, 0.94), 5, 1, -3);
    if (y >= F2_Y - 6 && y <= F2_Y) return tintHex(shadeColorHex(c, 0.93), 4, -2, -4);
    if (y >= EAST_PLATE - 8 && y <= EAST_PLATE) return tintHex(shadeColorHex(c, 0.90), -3, 2, 4);
    if (y >= EAST_PLATE + 14) return tintHex(shadeColorHex(c, 0.96), 3, 2, -2);
    return (x > SPLIT_X) ? tintHex(c, 3, 0, -2) : tintHex(c, -2, 0, 3);
  };
}

function q4Weather(fn) {
  return (x, y, z) => {
    const c = fn(x & ~3, y & ~3, z & ~3);
    if (y <= GRADE + 10) return shadeColorHex(c, 0.88);
    if (y <= GRADE + 22) return shadeColorHex(c, 0.94);
    if (y >= EAST_PLATE - 8 && y <= EAST_PLATE) return shadeColorHex(c, 0.91);
    return c;
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "forge_quenching_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1021,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "forge_quenching_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.25,
          y: 0.8125,
          z: 2.0313,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.475,
      }),
      Object.freeze({
        id: "forge_quenching_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.25,
          y: 0.9625,
          z: 1.5875,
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
    id: "forge_quenching_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 4.25,
      y: 1.0625,
      z: 2.0313,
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

  // Immediately invoked paint() shaders quantized for optimal 0.0625m greedy meshing & rich color variety
  const basaltPlinth = q4Weather(paint('ashlar', 0x3b3d45));
  const basaltWall = q2Weather(paint('ashlar', 0x575c69));
  const basaltUpper = q2Weather(paint('ashlar', 0x6c7280));
  const trimStone = q2Weather(paint('ashlar', 0x7b8290));
  const floorStone = q4Weather(paint('ashlar', 0x4a4e59));
  const fireBrick = q2Weather(paint('ashlar', 0x744236));
  const rivetedIron = q2Weather(paint('metal', 0x2e3238));
  const steelBeam = q2Weather(paint('metal', 0x4b535e));
  const rustBronze = q2Weather(paint('metal', 0x9c6638));
  const brassGold = q2Weather(paint('metal', 0xc29340));
  const roofIron = q4Weather(paint('tile', 0x3e454f));
  const sleeperOak = q2Weather(paint('timber', 0x6b4c32));
  const timberFrame = q2Weather(paint('timber', 0x8a6838));
  const oreDark = q4Weather(paint('ashlar', 0x25282e));

  // 1. Grounded Solid Precinct Plinth & Rail Aprons (y = 0..GRADE, 100% grounded)
  g.box(A - 6, 0, C - 6, B + 6, GRADE, D_WALL + 6, basaltPlinth);
  g.box(sc(6), 0, CHIMNEY_Z - 19, A - 5, GRADE + 10, CHIMNEY_Z + 19, basaltPlinth);
  g.box(B + 5, 0, CHIMNEY_Z - 19, sc(154), GRADE + 10, CHIMNEY_Z + 19, basaltPlinth);
  // North rear rail apron & South front turntable rail apron
  g.box(RAIL_X - 29, 0, sc(4), RAIL_X + 29, GRADE, C, basaltPlinth);
  g.box(RAIL_X - 29, 0, D_WALL, RAIL_X + 29, GRADE, sc(124), basaltPlinth);
  // South front forge porch landing & wide stone entrance steps
  g.box(FORGE_DOOR_X - 29, 0, D_WALL + 6, FORGE_DOOR_X + 29, GRADE, D_WALL + 22, basaltPlinth);
  g.box(FORGE_DOOR_X - 22, 0, D_WALL + 22, FORGE_DOOR_X + 22, GRADE - 1, D_WALL + 29, trimStone);

  // 2. Two-Wing Interlocking Masonry & Iron-Framed Shells
  g.box(A, GRADE, C, SPLIT_X, GRADE + 22, D_WALL, basaltPlinth);
  g.box(A, GRADE + 23, C, SPLIT_X, WEST_PLATE, D_WALL, basaltWall);
  g.clearBox(A + 6, GRADE + 1, C + 6, SPLIT_X - 3, WEST_PLATE - 3, D_WALL - 6);
  g.box(A + 6, GRADE, C + 6, SPLIT_X - 3, GRADE, D_WALL - 6, floorStone);

  g.box(SPLIT_X, GRADE, C, B, GRADE + 22, D_WALL, basaltPlinth);
  g.box(SPLIT_X, GRADE + 23, C, B, F2_Y, D_WALL, basaltWall);
  g.box(SPLIT_X, F2_Y + 1, C, B, EAST_PLATE, D_WALL, basaltUpper);
  g.clearBox(SPLIT_X + 5, GRADE + 1, C + 6, B - 6, F2_Y - 3, D_WALL - 6);
  g.box(SPLIT_X + 5, GRADE, C + 6, B - 6, GRADE, D_WALL - 6, floorStone);
  g.clearBox(SPLIT_X + 5, F2_Y + 1, C + 6, B - 6, EAST_PLATE - 3, D_WALL - 6);
  g.box(SPLIT_X + 3, F2_Y - 3, C + 6, B - 6, F2_Y, D_WALL - 6, floorStone);
  g.box(SPLIT_X + 3, F2_Y - 3, C + 6, B - 6, F2_Y - 3, D_WALL - 6, sleeperOak);

  // Wide arched interior doorway linking West Rail Hall & East Forge Bay
  g.clearBox(SPLIT_X - 5, GRADE + 1, sc(74), SPLIT_X + 6, GRADE + 45, sc(96));
  g.box(SPLIT_X - 3, GRADE + 45, sc(73), SPLIT_X + 5, GRADE + 48, sc(97), rivetedIron);

  // 3. Continuous Interior Stone-and-Iron Staircase (Floor 1 y=3 -> Floor 2 y=61, 58 steps)
  const stX0 = sc(76); // 122
  const stX1 = sc(90); // 144
  g.clearBox(stX0 - 2, F2_Y - 4, 58, stX1 + 2, F2_Y + 46, 115);
  g.clearBox(stX0 - 2, F2_Y + 1, sc(20), stX1 + 2, F2_Y + 46, 58);
  for (let s = 0; s < 58; s += 1) {
    const syTop = GRADE + s + 1; // 4..61
    const sz = 115 - s;          // 115 down to 58
    g.box(stX0, GRADE + 1, sz, stX1, syTop, sz, basaltPlinth);
    g.box(stX0, syTop, sz, stX1, syTop, sz, (s & 1) ? trimStone : steelBeam);
  }
  for (let s = 0; s < 54; s += 6) {
    const syTop = GRADE + s + 1;
    const sz = 115 - s;
    g.box(stX1 + 1, syTop, sz, stX1 + 2, syTop + 14, sz, rivetedIron);
  }
  g.box(stX0 - 2, F2_Y + 1, 115, stX1 + 3, F2_Y + 14, 117, rivetedIron);
  g.clearBox(stX0, F2_Y + 3, 115, stX1 + 1, F2_Y + 11, 117);
  g.box(stX1 + 1, F2_Y + 1, 60, stX1 + 3, F2_Y + 14, 115, rivetedIron);
  g.clearBox(stX1 + 1, F2_Y + 3, 63, stX1 + 3, F2_Y + 11, 112);

  // Floor 2 Steel-Truss Rail Inspection Catwalk overlooking West Rail Hall
  g.clearBox(SPLIT_X - 5, F2_Y + 1, sc(50), SPLIT_X + 6, F2_Y + 38, sc(68));
  g.box(SPLIT_X - 3, F2_Y + 38, sc(49), SPLIT_X + 5, F2_Y + 41, sc(69), rivetedIron);
  g.box(sc(58), F2_Y - 2, sc(46), SPLIT_X + 3, F2_Y, sc(74), steelBeam);
  for (const cz of [sc(47), sc(73)]) {
    g.box(sc(58), GRADE, cz - 2, sc(60), F2_Y - 2, cz + 2, rivetedIron);
  }
  g.box(sc(58), F2_Y + 1, sc(46), sc(59), F2_Y + 14, sc(74), rivetedIron);
  g.clearBox(sc(58), F2_Y + 3, sc(48), sc(59), F2_Y + 11, sc(72));
  for (let cz = sc(50); cz <= sc(70); cz += 8) {
    g.box(sc(58), F2_Y + 1, cz, sc(59), F2_Y + 12, cz + 1, rustBronze);
  }

  // 4. Four-Sided 6.25cm ArchitecturalRelief: Stepped Basalt Buttresses, Riveted Iron I-Beams & Belt Courses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const westPiers = [A + 5, RAIL_X - 29, RAIL_X + 29, SPLIT_X];
  const eastPiers = [SPLIT_X, FORGE_DOOR_X - 26, FORGE_DOOR_X + 26, B - 5];
  const sidePiers = [C + 6, sc(44), sc(76), D_WALL - 6];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 3, 3, trimStone);
    stamp(A, GRADE + 21, 0, B, GRADE + 24, 4, rivetedIron);
    stamp(A, WEST_PLATE - 5, 0, SPLIT_X, WEST_PLATE, 4, rivetedIron);
    stamp(A, WEST_PLATE - 3, 0, SPLIT_X, WEST_PLATE - 2, 5, rustBronze);
    stamp(SPLIT_X, F2_Y - 2, 0, B, F2_Y + 2, 4, rivetedIron);
    stamp(SPLIT_X, EAST_PLATE - 5, 0, B, EAST_PLATE, 4, rivetedIron);
    stamp(SPLIT_X, EAST_PLATE - 3, 0, B, EAST_PLATE - 2, 5, rustBronze);
    for (const u of westPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 22, half: 4, stone: basaltPlinth, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 23, spring: WEST_PLATE - 5, half: 3, stone: rivetedIron, trim: steelBeam });
    }
    for (const u of eastPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 22, half: 4, stone: basaltPlinth, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 23, spring: EAST_PLATE - 5, half: 3, stone: rivetedIron, trim: steelBeam });
    }
  }
  for (const u of sidePiers) {
    steppedPier(leftStamp, { center: u, base: 0, spring: GRADE + 22, half: 4, stone: basaltPlinth, trim: trimStone });
    steppedPier(leftStamp, { center: u, base: GRADE + 23, spring: WEST_PLATE - 5, half: 3, stone: rivetedIron, trim: steelBeam });
    steppedPier(rightStamp, { center: u, base: 0, spring: GRADE + 22, half: 4, stone: basaltPlinth, trim: trimStone });
    steppedPier(rightStamp, { center: u, base: GRADE + 23, spring: EAST_PLATE - 5, half: 3, stone: rivetedIron, trim: steelBeam });
  }
  leftStamp(C, GRADE + 21, 0, D_WALL, GRADE + 24, 4, rivetedIron);
  leftStamp(C, WEST_PLATE - 5, 0, D_WALL, WEST_PLATE, 4, rivetedIron);
  rightStamp(C, GRADE + 21, 0, D_WALL, GRADE + 24, 4, rivetedIron);
  rightStamp(C, F2_Y - 2, 0, D_WALL, F2_Y + 2, 4, rivetedIron);
  rightStamp(C, EAST_PLATE - 5, 0, D_WALL, EAST_PLATE, 4, rivetedIron);

  // 5. Through-Going Minecart Iron Track, Static Ore Cart, Overhead Hopper & Front Turntable Rim
  g.clearBox(RAIL_X - 26, GRADE + 1, D_WALL - 8, RAIL_X + 26, GRADE + 61, D_WALL + 8);
  archRing(frontStamp, {
    center: RAIL_X, spring: GRADE + 35, radius: 26, thickness: 4, depth: 5,
    stone: rivetedIron, joint: rustBronze, key: brassGold,
  });
  g.clearBox(RAIL_X - 26, GRADE + 1, C - 8, RAIL_X + 26, GRADE + 61, C + 8);
  archRing(rearStamp, {
    center: RAIL_X, spring: GRADE + 35, radius: 26, thickness: 4, depth: 5,
    stone: rivetedIron, joint: rustBronze, key: brassGold,
  });

  // Oak sleepers & twin steel rails from rear apron through hall to front turntable pit
  for (let rz = sc(6); rz <= D_WALL; rz += 6) {
    g.box(RAIL_X - 14, GRADE, rz, RAIL_X + 14, GRADE + 1, rz + 2, sleeperOak);
  }
  g.box(RAIL_X - 10, GRADE + 1, sc(6), RAIL_X - 8, GRADE + 3, D_WALL + 2, steelBeam);
  g.box(RAIL_X + 8, GRADE + 1, sc(6), RAIL_X + 10, GRADE + 3, D_WALL + 2, steelBeam);

  // South front circular stone-and-iron turntable pit curb
  const ttCz = sc(114);
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 13.0 && r <= 16.2) {
        g.box(RAIL_X + dx, GRADE, ttCz + dz, RAIL_X + dx, GRADE + 3, ttCz + dz, trimStone);
      } else if (r < 13.0) {
        g.box(RAIL_X + dx, 0, ttCz + dz, RAIL_X + dx, GRADE - 1, ttCz + dz, basaltPlinth);
      }
    }
  }

  // Static riveted-iron ore minecart parked under hopper
  for (const [wx, wz] of [[RAIL_X - 10, sc(54)], [RAIL_X + 8, sc(54)], [RAIL_X - 10, sc(65)], [RAIL_X + 8, sc(65)]]) {
    g.box(wx, GRADE + 3, wz, wx + 2, GRADE + 6, wz + 3, rivetedIron);
  }
  g.box(RAIL_X - 11, GRADE + 8, sc(52), RAIL_X + 11, GRADE + 22, sc(68), steelBeam);
  g.clearBox(RAIL_X - 8, GRADE + 13, sc(54), RAIL_X + 8, GRADE + 24, sc(66));
  g.box(RAIL_X - 8, GRADE + 13, sc(54), RAIL_X + 8, GRADE + 21, sc(66), oreDark);

  // Overhead riveted-iron ore unloading hopper & 4 grounded gantry legs
  for (const [gx, gz] of [[RAIL_X - 18, sc(51)], [RAIL_X + 18, sc(51)], [RAIL_X - 18, sc(69)], [RAIL_X + 18, sc(69)]]) {
    g.box(gx - 2, 0, gz - 2, gx + 2, WEST_PLATE - 5, gz + 2, rivetedIron);
  }
  g.box(RAIL_X - 19, sc(38), sc(50), RAIL_X + 19, sc(48), sc(70), steelBeam);
  g.box(RAIL_X - 13, sc(33), sc(54), RAIL_X + 13, sc(38), sc(66), rivetedIron);

  // 6. South (+Z) Forge Main Portal, Covered Porch & 2F Watch Balcony
  g.clearBox(FORGE_DOOR_X - 21, GRADE + 1, D_WALL - 8, FORGE_DOOR_X + 21, GRADE + 45, D_WALL + 8);
  archRing(frontStamp, {
    center: FORGE_DOOR_X, spring: GRADE + 29, radius: 21, thickness: 4, depth: 5,
    stone: trimStone, joint: basaltPlinth, key: rustBronze,
  });
  for (const px of [FORGE_DOOR_X - 26, FORGE_DOOR_X + 26]) {
    g.box(px - 3, 0, D_WALL + 16, px + 3, GRADE + 8, D_WALL + 22, basaltPlinth);
    g.box(px - 2, GRADE + 8, D_WALL + 18, px + 2, F2_Y - 2, D_WALL + 21, rivetedIron);
  }
  g.box(FORGE_DOOR_X - 29, F2_Y - 3, D_WALL + 2, FORGE_DOOR_X + 29, F2_Y, D_WALL + 22, timberFrame);
  g.box(FORGE_DOOR_X - 29, F2_Y + 1, D_WALL + 20, FORGE_DOOR_X + 29, F2_Y + 13, D_WALL + 22, rivetedIron);
  g.clearBox(FORGE_DOOR_X - 26, F2_Y + 3, D_WALL + 20, FORGE_DOOR_X + 26, F2_Y + 10, D_WALL + 22);
  for (let bx = FORGE_DOOR_X - 22; bx <= FORGE_DOOR_X + 22; bx += 6) {
    g.box(bx, F2_Y + 1, D_WALL + 20, bx + 1, F2_Y + 11, D_WALL + 22, rustBronze);
  }
  g.clearBox(FORGE_DOOR_X - 13, F2_Y + 1, D_WALL - 8, FORGE_DOOR_X + 13, F2_Y + 35, D_WALL + 8);
  g.box(FORGE_DOOR_X - 14, F2_Y + 35, D_WALL, FORGE_DOOR_X + 14, F2_Y + 38, D_WALL + 3, rivetedIron);

  // 7. Industrial Iron-Framed Windows with Real Hollow Cutouts (`glassPanes = 18`)
  const glassRecords = [];
  addIndustrialWindow(g, 'front', D_WALL, sc(80), F2_Y + 10, 8, 26, rivetedIron, rustBronze, glassRecords);
  addIndustrialWindow(g, 'front', D_WALL, sc(132), F2_Y + 10, 8, 26, rivetedIron, rustBronze, glassRecords);
  addIndustrialWindow(g, 'front', D_WALL, sc(132), GRADE + 16, 8, 26, rivetedIron, rustBronze, glassRecords);
  addIndustrialWindow(g, 'front', D_WALL, sc(20), GRADE + 32, 6, 26, rivetedIron, rustBronze, glassRecords);
  for (const wx of [sc(22), sc(62), sc(102), sc(132)]) {
    addIndustrialWindow(g, 'rear', C, wx, GRADE + 19, 8, 26, rivetedIron, rustBronze, glassRecords);
  }
  for (const wx of [sc(102), sc(132)]) {
    addIndustrialWindow(g, 'rear', C, wx, F2_Y + 10, 8, 26, rivetedIron, rustBronze, glassRecords);
  }
  for (const wz of [sc(34), CHIMNEY_Z, sc(86)]) {
    addIndustrialWindow(g, 'left', A, wz, GRADE + 26, 8, 29, rivetedIron, rustBronze, glassRecords);
  }
  addIndustrialWindow(g, 'left', A, CHIMNEY_Z, WEST_PLATE + 5, 8, 18, rivetedIron, rustBronze, glassRecords);
  for (const wz of [sc(32), sc(88)]) {
    addIndustrialWindow(g, 'right', B, wz, GRADE + 16, 8, 26, rivetedIron, rustBronze, glassRecords);
    addIndustrialWindow(g, 'right', B, wz, F2_Y + 10, 8, 26, rivetedIron, rustBronze, glassRecords);
  }

  // 8. Heavy Watertight Multi-Tiered Corrugated Iron Gable Roofs (`lockRoof`) + Ridge Monitor
  lockRoof(g, {
    x0: A, x1: SPLIT_X + 3, z0: C, z1: D_WALL,
    plate: WEST_PLATE, rise: WEST_RISE, hip: false, kick: 2, sag: 0,
    cover: roofIron, wall: basaltWall, over: 8,
  });
  lockRoof(g, {
    x0: SPLIT_X, x1: B, z0: C, z1: D_WALL,
    plate: EAST_PLATE, rise: EAST_RISE, hip: false, kick: 3, sag: 0,
    cover: roofIron, wall: basaltUpper, over: 8,
  });
  g.clearBox(A - 3, WEST_PLATE + 7, CHIMNEY_Z - 6, A + 8, WEST_PLATE + 21, CHIMNEY_Z + 6);

  // Riveted Iron Ridge Ventilation Monitor on East Roof
  const eastRidgeY = EAST_PLATE + EAST_RISE; // 157
  g.box(SPLIT_X + 19, eastRidgeY - 5, MID_Z - 16, B - 26, eastRidgeY + 11, MID_Z + 16, rivetedIron);
  g.clearBox(SPLIT_X + 26, eastRidgeY, MID_Z - 18, B - 32, eastRidgeY + 8, MID_Z + 18);
  for (let lx = SPLIT_X + 32; lx <= B - 38; lx += 13) {
    g.box(lx, eastRidgeY - 2, MID_Z - 16, lx + 2, eastRidgeY + 10, MID_Z + 16, steelBeam);
  }
  g.box(SPLIT_X + 14, eastRidgeY + 11, MID_Z - 21, B - 21, eastRidgeY + 14, MID_Z + 21, roofIron);
  g.box(SPLIT_X + 19, eastRidgeY + 15, MID_Z - 13, B - 26, eastRidgeY + 17, MID_Z + 13, rustBronze);

  // 9. East Deep-Forge Hearth, Continuous Hollow Iron-Banded Chimney & Glowing Ember Bed
  const stackTop = sc(134); // 214
  g.box(B - 19, 0, CHIMNEY_Z - 16, B + 10, GRADE + 42, CHIMNEY_Z + 16, fireBrick);
  g.box(B - 21, GRADE + 38, CHIMNEY_Z - 18, B + 11, GRADE + 43, CHIMNEY_Z + 18, trimStone);
  g.box(B - 11, GRADE + 43, CHIMNEY_Z - 11, B + 8, stackTop, CHIMNEY_Z + 11, fireBrick);
  for (const cy of [GRADE + 61, F2_Y + 19, EAST_PLATE + 10, eastRidgeY + 13, eastRidgeY + 38, stackTop - 6]) {
    g.box(B - 13, cy, CHIMNEY_Z - 13, B + 10, cy + 3, CHIMNEY_Z + 13, rivetedIron);
  }
  g.clearBox(B - 22, GRADE + 6, CHIMNEY_Z - 10, B + 2, GRADE + 32, CHIMNEY_Z + 10);
  g.clearBox(B - 6, GRADE + 6, CHIMNEY_Z - 6, B + 3, stackTop + 3, CHIMNEY_Z + 6);
  g.box(B - 16, GRADE + 5, CHIMNEY_Z - 6, B - 8, GRADE + 10, CHIMNEY_Z + 6, 0xf06529, 'emissive_glow');

  // 10. Interior Craft & Enclave Stations (Anvil, Quenching Trough, Barter Counter, Rest Hearth, 2F Vault)
  g.box(sc(119), GRADE + 1, CHIMNEY_Z - 5, sc(125), GRADE + 11, CHIMNEY_Z + 5, sleeperOak);
  g.box(sc(118), GRADE + 6, CHIMNEY_Z - 6, sc(126), GRADE + 8, CHIMNEY_Z + 6, rivetedIron);
  g.box(sc(118), GRADE + 12, CHIMNEY_Z - 3, sc(126), GRADE + 17, CHIMNEY_Z + 3, steelBeam);

  g.box(BASIN_X0 - 3, 0, BASIN_Z0 - 3, BASIN_X1 + 3, BASIN_RIM_Y, BASIN_Z1 + 3, basaltPlinth);
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, BASIN_RIM_Y + 3, BASIN_Z1);
  g.box(BASIN_X0 - 3, BASIN_RIM_Y, BASIN_Z0 - 3, BASIN_X1 + 3, BASIN_RIM_Y, BASIN_Z0 - 1, trimStone);
  g.box(BASIN_X0 - 3, BASIN_RIM_Y, BASIN_Z1 + 1, BASIN_X1 + 3, BASIN_RIM_Y, BASIN_Z1 + 3, trimStone);
  g.box(BASIN_X1 - 3, BASIN_RIM_Y + 8, BASIN_Z0 + 8, B - 3, BASIN_RIM_Y + 11, BASIN_Z0 + 11, rustBronze);

  g.box(sc(86), GRADE + 1, sc(32), sc(108), GRADE + 14, sc(38), timberFrame);
  g.box(sc(85), GRADE + 15, sc(31), sc(109), GRADE + 16, sc(39), trimStone);

  g.box(sc(78), GRADE + 1, sc(84), sc(88), GRADE + 8, sc(92), basaltPlinth);
  g.box(sc(80), GRADE + 8, sc(86), sc(84), GRADE + 11, sc(90), 0xf06529, 'emissive_glow');

  g.box(sc(128), F2_Y + 1, sc(28), sc(138), F2_Y + 14, sc(36), rivetedIron);
  g.box(sc(128), F2_Y + 8, sc(27), sc(138), F2_Y + 10, sc(37), brassGold);

  // 11. Explosion-Proof Caged Mining Lamps (`emissive_glow`)
  g.box(RAIL_X - 29, GRADE + 62, D_WALL, RAIL_X - 29, GRADE + 64, D_WALL + 5, rivetedIron);
  addExplosionProofLamp(g, RAIL_X - 29, GRADE + 64, D_WALL + 5, 8, rivetedIron, brassGold);
  g.box(RAIL_X + 29, GRADE + 62, D_WALL, RAIL_X + 29, GRADE + 64, D_WALL + 5, rivetedIron);
  addExplosionProofLamp(g, RAIL_X + 29, GRADE + 64, D_WALL + 5, 8, rivetedIron, brassGold);
  addExplosionProofLamp(g, FORGE_DOOR_X - 19, F2_Y - 3, D_WALL + 18, 8, rivetedIron, brassGold);
  addExplosionProofLamp(g, FORGE_DOOR_X + 19, F2_Y - 3, D_WALL + 18, 8, rivetedIron, brassGold);
  g.box(RAIL_X, GRADE + 62, C - 5, RAIL_X, GRADE + 64, C, rivetedIron);
  addExplosionProofLamp(g, RAIL_X, GRADE + 64, C - 5, 8, rivetedIron, brassGold);
  addExplosionProofLamp(g, sc(112), F2_Y - 3, sc(54), 11, rivetedIron, brassGold);
  addExplosionProofLamp(g, sc(112), EAST_PLATE - 3, sc(54), 11, rivetedIron, brassGold);

  // 12. 10 Miner Canvas Wind Curtains & Rail Safety Signal Flags (`clothParts`, pin: 'top')
  const bannerAnchors = [
    { axis: 'z', x: RAIL_X - 29, y: GRADE + 54, z: D_WALL + 5, w: 0.65, h: 1.5, tint: 0xa63326, phase: 0.2 },
    { axis: 'z', x: RAIL_X + 29, y: GRADE + 54, z: D_WALL + 5, w: 0.65, h: 1.5, tint: 0xa63326, phase: 0.8 },
    { axis: 'z', x: FORGE_DOOR_X - 29, y: F2_Y + 42, z: D_WALL + 5, w: 0.72, h: 1.6, tint: 0xc28734, phase: 1.4 },
    { axis: 'z', x: FORGE_DOOR_X + 29, y: F2_Y + 42, z: D_WALL + 5, w: 0.72, h: 1.6, tint: 0xc28734, phase: 2.0 },
    { axis: 'z', x: RAIL_X - 29, y: GRADE + 54, z: C - 5, w: 0.65, h: 1.5, tint: 0xa63326, phase: 2.6 },
    { axis: 'z', x: FORGE_DOOR_X, y: F2_Y + 42, z: C - 5, w: 0.72, h: 1.6, tint: 0x7a7162, phase: 3.2 },
    { axis: 'x', x: A - 5, y: WEST_PLATE - 10, z: sc(44), w: 0.68, h: 1.5, tint: 0x7a7162, phase: 0.5 },
    { axis: 'x', x: A - 5, y: WEST_PLATE - 10, z: sc(76), w: 0.68, h: 1.5, tint: 0xc28734, phase: 1.9 },
    { axis: 'x', x: B + 5, y: EAST_PLATE - 13, z: sc(32), w: 0.68, h: 1.5, tint: 0xc28734, phase: 3.1 },
    { axis: 'x', x: B + 5, y: EAST_PLATE - 13, z: sc(88), w: 0.68, h: 1.5, tint: 0x7a7162, phase: 4.3 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > MID_Z ? D_WALL : C;
      g.box(b.x - 6, b.y, b.z - 1, b.x + 6, b.y + 2, b.z + 1, rivetedIron);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 2, Math.max(zWall, b.z), rivetedIron);
    } else {
      const xWall = b.x < MID_X ? A : B;
      g.box(b.x - 1, b.y, b.z - 6, b.x + 1, b.y + 2, b.z + 6, rivetedIron);
      g.box(Math.min(xWall, b.x), b.y, b.z - 1, Math.max(xWall, b.x), b.y + 2, b.z + 1, rivetedIron);
    }
  }

  // Compute exact tight occupied bounds matching meshWithBakedAO()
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
        tint: 0xc5d2d8,
        opacity: 0.42,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.axis === 'x' ? b.x + (b.x < cx ? -0.8 : 0.8) : b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.axis === 'z' ? b.z + (b.z > cz ? 0.8 : -0.8) : b.z),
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

  // WaterLayout v2 strictly matching WaterLayout.js (`pools` + `flows`)
  const pX0 = toX(BASIN_X0 + 0.5);
  const pX1 = toX(BASIN_X1 + 0.5);
  const pZ0 = toZ(BASIN_Z0 + 0.5);
  const pZ1 = toZ(BASIN_Z1 + 0.5);
  

  // 13. Build 3 Real Separable Kinetic Sub-Meshes (scaled to 0.0625m, minY === 0)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const ttGrid = new VoxelCraftGrid(26, 6, 26, { voxelSizeMeters: VS });
  for (let dz = 0; dz < 26; dz += 1) {
    for (let dx = 0; dx < 26; dx += 1) {
      if (Math.hypot(dx - 12.5, dz - 12.5) <= 12.2) {
        ttGrid.box(dx, 0, dz, dx, 2, dz, rivetedIron);
      }
    }
  }
  ttGrid.box(3, 3, 2, 5, 4, 23, steelBeam);
  ttGrid.box(20, 3, 2, 22, 4, 23, steelBeam);
  ttGrid.box(10, 3, 10, 15, 4, 15, brassGold);
  const ttPivot = Object.freeze([toX(RAIL_X), toY(GRADE), toZ(ttCz)]);

  const gateGrid = new VoxelCraftGrid(16, 10, 13, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 15, 7, 12, rustBronze);
  gateGrid.box(2, 8, 2, 13, 9, 10, rivetedIron);
  const gatePivot = Object.freeze([toX(RAIL_X), toY(sc(32)), toZ(CHIMNEY_Z)]);

  const damperGrid = new VoxelCraftGrid(26, 10, 26, { voxelSizeMeters: VS });
  for (const [px, pz] of [[2, 2], [21, 2], [2, 21], [21, 21]]) {
    damperGrid.box(px, 0, pz, px + 2, 5, pz + 2, rivetedIron);
  }
  damperGrid.box(0, 5, 0, 25, 7, 25, roofIron);
  damperGrid.box(3, 8, 3, 22, 9, 22, rustBronze);
  const damperPivot = Object.freeze([toX(B - 2), toY(stackTop), toZ(CHIMNEY_Z)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: ttPivot }),
    Object.freeze({ ...kineticParts[1], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[2], pivot: damperPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.28,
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

  const ttNode = buildKineticSubNode(TURNTABLE_NODE, ttGrid, ttPivot, lodLevel);
  const gateNode = buildKineticSubNode(HOPPER_GATE_NODE, gateGrid, gatePivot, lodLevel);
  const damperNode = buildKineticSubNode(DAMPER_CAP_NODE, damperGrid, damperPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    ttNode,
    gateNode,
    damperNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15,13.5,12.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":6,"hz":4.85,"floorY":0,"ceiling":11.475}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
