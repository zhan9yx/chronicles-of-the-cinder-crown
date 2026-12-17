/**
 * @file src/content/packs/labyrinth_structures/p4s2_deep_forge_rail_outpost.js
 * Phase 4 Wave P4B01 (Seat neon01) Complex Precinct Upgrade:
 * `c1_lab_enclave_deep_forge_rail_outpost` - 深层锻炉矿轨哨站
 * (Deep-Forge Dwarven Guild Geothermal Mine-Rail Turntable Outpost).
 *
 * Complex Architecture & Upgrades:
 *  - Two-wing interlocking dwarven industrial precinct (16.0m x 14.0m x 12.8m, VS = 0.1m):
 *      * West Wing: Through-going geothermal mine-rail hall (front +Z and rear -Z riveted
 *        iron-and-basalt arch portals), static ore minecart, overhead unloading hopper with
 *        operable `hopper_chute_gate` actuator, and South front rotating `rail_turntable_deck`.
 *      * East Wing (2-Story): Ground-floor deep forge smeltery, hollow iron-banded firebrick
 *        chimney with operable `forge_chimney_damper_cap` actuator, glowing `emissive_glow`
 *        hearth ember bed, forging anvil, recessed dry-stone basalt quenching trough paired
 *        with v2 `waterLayout` (pool + cooling pipe pour), dwarven barter counter, and
 *        geothermal hearth rest nook.
 *      * Continuous 1.6m-wide even-aligned interior stone-and-iron staircase rising cleanly
 *        from Floor 1 (y=0.2m) to Floor 2 Dispatch Loft & Steel-Truss Rail Inspection Catwalk
 *        (y=3.8m, >= 3.0m clear headroom, `levels_disconnected = false`).
 *  - Top-level static exports (`entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *    `furnishingMeta`, `kineticParts`, `atomicSpec`) pass `readAtomicSpec(entry)` without
 *    invoking `build()`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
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

const VS = 0.1; // 0.10m per voxel
const W = 160;
const H = 148;
const D = 128;

// Nominal symmetric canvas bounds (verified against tight occupied bounds in build())
const A = 12;      // West outer wall x
const B = 148;     // East outer wall x (chimney buttress reaches x=154; west buttress reaches x=6)
const C = 16;      // North rear wall z (rear rail apron reaches z=4)
const D_WALL = 104;// South front wall z (+Z front; turntable apron reaches z=124)
const SPLIT_X = 72;// Interior partition between West Rail Hall and East 2F Forge/Dispatch Wing
const MID_X = 80;
const MID_Z = 64;

const GRADE = 2;   // Interior floor top at y=2 (0.2m), plinth grounded solid from y=0
const F2_Y = 38;   // Floor 2 deck top at y=38 (3.8m; 18 even steps of 2 rise x 2 tread)
const WEST_PLATE = 54;
const EAST_PLATE = 72;
const EAST_RISE = 26; // Ridge at y=98
const WEST_RISE = 20; // Ridge at y=74

const RAIL_X = 42;
const FORGE_DOOR_X = 104;
const CHIMNEY_Z = 60;

// Dry-stone recessed quenching trough bounds (zero static water voxels)
const BASIN_X0 = 116;
const BASIN_X1 = 130;
const BASIN_Z0 = 78;
const BASIN_Z1 = 90;
const BASIN_FLOOR_Y = 2;
const BASIN_LEVEL_Y = 6;
const BASIN_RIM_Y = 8;

const TURNTABLE_NODE = 'rail_turntable_deck';
const HOPPER_GATE_NODE = 'hopper_chute_gate';
const DAMPER_CAP_NODE = 'forge_chimney_damper_cap';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const TURNTABLE_PIVOT = Object.freeze([nToX(RAIL_X), nToY(GRADE), nToZ(114)]);
const HOPPER_GATE_PIVOT = Object.freeze([nToX(RAIL_X), nToY(32), nToZ(60)]);
const DAMPER_CAP_PIVOT = Object.freeze([nToX(B - 1), nToY(134), nToZ(CHIMNEY_Z)]);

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
    mode: 'gear',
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
      nToX(FORGE_DOOR_X), 0.2, nToZ(D_WALL + 8),
      nToX(FORGE_DOOR_X), 0.2, nToZ(D_WALL),
      nToX(FORGE_DOOR_X), 0.2, nToZ(D_WALL - 8),
    ),
    makeSocket(
      'socket_barter_counter',
      'counter',
      nToX(92), 0.2, nToZ(44),
      nToX(92), 1.1, nToZ(36),
      nToX(92), 0.2, nToZ(46),
    ),
    makeSocket(
      'socket_deep_forge_anvil',
      'station',
      nToX(122), 0.2, nToZ(CHIMNEY_Z + 8),
      nToX(122), 1.0, nToZ(CHIMNEY_Z),
      nToX(120), 0.2, nToZ(CHIMNEY_Z + 10),
    ),
    makeSocket(
      'socket_geothermal_rest_hearth',
      'rest',
      nToX(88), 0.2, nToZ(84),
      nToX(84), 0.7, nToZ(88),
      nToX(90), 0.2, nToZ(82),
    ),
    makeSocket(
      'socket_quenching_trough_water',
      'water',
      nToX(112), 0.2, nToZ(84),
      nToX(123), 0.7, nToZ(84),
      nToX(110), 0.2, nToZ(84),
    ),
    makeSocket(
      'socket_dispatch_loft_vault',
      'storage',
      nToX(124), 3.8, nToZ(36),
      nToX(132), 4.4, nToZ(32),
      nToX(122), 3.8, nToZ(38),
    ),
    makeSocket(
      'socket_rail_turntable_control',
      'control',
      nToX(RAIL_X + 12), 0.2, nToZ(114),
      TURNTABLE_PIVOT[0], TURNTABLE_PIVOT[1] + 0.4, TURNTABLE_PIVOT[2],
      nToX(RAIL_X + 14), 0.2, nToZ(114),
      TURNTABLE_NODE,
    ),
    makeSocket(
      'socket_hopper_gate_control',
      'control',
      nToX(RAIL_X + 14), 3.8, nToZ(60),
      HOPPER_GATE_PIVOT[0], HOPPER_GATE_PIVOT[1], HOPPER_GATE_PIVOT[2],
      nToX(RAIL_X + 16), 3.8, nToZ(60),
      HOPPER_GATE_NODE,
    ),
    makeSocket(
      'socket_chimney_damper_control',
      'control',
      nToX(134), 3.8, nToZ(CHIMNEY_Z + 10),
      DAMPER_CAP_PIVOT[0], DAMPER_CAP_PIVOT[1], DAMPER_CAP_PIVOT[2],
      nToX(132), 3.8, nToZ(CHIMNEY_Z + 12),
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
      at: Object.freeze([nToX(FORGE_DOOR_X), 0.2, nToZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'counter_dwarven_barter',
      kind: 'counter',
      socket: 'socket_barter_counter',
      at: Object.freeze([nToX(92), 1.1, nToZ(36)]),
    }),
    Object.freeze({
      id: 'station_deep_forge_smithing',
      kind: 'station',
      domain: 'smithing',
      socket: 'socket_deep_forge_anvil',
      at: Object.freeze([nToX(122), 1.0, nToZ(CHIMNEY_Z)]),
    }),
    Object.freeze({
      id: 'rest_geothermal_bunk_hearth',
      kind: 'rest',
      socket: 'socket_geothermal_rest_hearth',
      at: Object.freeze([nToX(84), 0.7, nToZ(88)]),
    }),
    Object.freeze({
      id: 'water_forge_quenching_trough',
      kind: 'water',
      socket: 'socket_quenching_trough_water',
      at: Object.freeze([nToX(123), 0.7, nToZ(84)]),
    }),
    Object.freeze({
      id: 'storage_dispatch_ore_vault',
      kind: 'storage',
      slots: 36,
      accepts: Object.freeze(['ore', 'ingot', 'coal', 'tool', 'coin']),
      socket: 'socket_dispatch_loft_vault',
      at: Object.freeze([nToX(132), 4.4, nToZ(32)]),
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
  levels: Object.freeze([0.2, 3.8]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([0.2, 3.8]),
  storyHeightsMeters: Object.freeze([3.4, 3.2]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_minecart_rail_bay',
      name: '西翼双轨矿车卸料大厅',
      floor: 0,
      floorY: 0.2,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 4), y: 0.2, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(SPLIT_X - 2), y: 5.2, z: nToZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'east_deep_forge_smeltery',
      name: '东翼深炉锻造与以物易物厅',
      floor: 0,
      floorY: 0.2,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(SPLIT_X + 2), y: 0.2, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 3.6, z: nToZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'east_dispatch_loft_and_catwalk',
      name: '二层矿轨调度室与栈桥',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(SPLIT_X - 12), y: 3.8, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 7.0, z: nToZ(D_WALL - 4) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_rail_tunnel_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(RAIL_X), y: 0.2, z: nToZ(D_WALL) }),
      widthM: 3.2,
      heightM: 3.8,
    }),
    Object.freeze({
      id: 'north_rail_tunnel_portal',
      face: 'rear',
      position: Object.freeze({ x: nToX(RAIL_X), y: 0.2, z: nToZ(C) }),
      widthM: 3.2,
      heightM: 3.8,
    }),
    Object.freeze({
      id: 'south_forge_main_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(FORGE_DOOR_X), y: 0.2, z: nToZ(D_WALL) }),
      widthM: 2.6,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'east_west_connecting_arch',
      face: 'interior',
      position: Object.freeze({ x: nToX(SPLIT_X), y: 0.2, z: nToZ(74) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_forge_to_dispatch_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(82), y: 0.2, z: nToZ(62) }),
      end: Object.freeze({ x: nToX(82), y: 3.8, z: nToZ(26) }),
      widthM: 1.6,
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
    const zIn = Math.min(plane - dir * 4, plane + dir * 2);
    const zOut = Math.max(plane - dir * 4, plane + dir * 2);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 1, vBase - 1, plane, u1 + 1, vBase + 1, plane + dir * 2, ironFn);
    g.box(u0 - 1, vTop - 1, plane, u1 + 1, vTop + 1, plane + dir * 2, ironFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 1, ironFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 1, ironFn);
    g.box(u0 - 1, vTop + 1, plane + dir * 1, u1 + 1, vTop + 2, plane + dir * 2, rustFn);
    g.box(uCenter, vBase + 1, plane, uCenter, vTop - 1, plane, ironFn);
    const vm = Math.floor((vBase + vTop) * 0.5);
    g.box(u0 + 1, vm, plane, u1 - 1, vm, plane, ironFn);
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
    g.box(plane, vBase - 1, u0 - 1, plane + dir * 2, vBase + 1, u1 + 1, ironFn);
    g.box(plane, vTop - 1, u0 - 1, plane + dir * 2, vTop + 1, u1 + 1, ironFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 1, vTop, u0 + 1, ironFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 1, vTop, u1 + 1, ironFn);
    g.box(plane + dir * 1, vTop + 1, u0 - 1, plane + dir * 2, vTop + 2, u1 + 1, rustFn);
    g.box(plane, vBase + 1, uCenter, plane, vTop - 1, uCenter, ironFn);
    const vm = Math.floor((vBase + vTop) * 0.5);
    g.box(plane, vm, u0 + 1, plane, vm, u1 - 1, ironFn);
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

function addExplosionProofLamp(g, x, yTop, z, drop, ironFn, brassFn) {
  g.box(x, yTop - drop, z, x, yTop, z, ironFn);
  g.box(x - 2, yTop - drop - 1, z - 2, x + 2, yTop - drop, z + 2, brassFn);
  g.box(x - 2, yTop - drop - 4, z - 2, x + 2, yTop - drop - 4, z + 2, ironFn);
  // >= 2x2x2 warm emissive_glow core for night lighting
  g.box(x - 1, yTop - drop - 3, z - 1, x + 1, yTop - drop - 2, z + 1, 0xf5b14c, 'emissive_glow');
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

  // Immediately invoked paint() shaders with integer hex colors (rich dwarven palette)
  const basaltPlinth = paint('ashlar', 0x3b3d45);
  const basaltWall = paint('ashlar', 0x575c69);
  const basaltUpper = paint('ashlar', 0x6c7280);
  const trimStone = paint('ashlar', 0x7b8290);
  const floorStone = paint('ashlar', 0x4a4e59);
  const fireBrick = paint('ashlar', 0x744236);
  const rivetedIron = paint('metal', 0x2e3238);
  const steelBeam = paint('metal', 0x4b535e);
  const rustBronze = paint('metal', 0x9c6638);
  const brassGold = paint('metal', 0xc29340);
  const roofIron = paint('tile', 0x3e454f);
  const sleeperOak = paint('timber', 0x6b4c32);
  const timberFrame = paint('timber', 0x8a6838);
  const oreDark = paint('ashlar', 0x25282e);

  // 1. Grounded Solid Precinct Plinth & Rail Aprons (y = 0..GRADE, 100% grounded)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, basaltPlinth);
  // Symmetric outer buttress pads (keep occupied X symmetric around MID_X=80: 6..154)
  g.box(6, 0, CHIMNEY_Z - 12, A - 3, GRADE + 6, CHIMNEY_Z + 12, basaltPlinth);
  g.box(B + 3, 0, CHIMNEY_Z - 12, 154, GRADE + 6, CHIMNEY_Z + 12, basaltPlinth);
  // North rear rail apron (z = 4..16) and South front turntable rail apron (z = 104..124)
  g.box(RAIL_X - 18, 0, 4, RAIL_X + 18, GRADE, C, basaltPlinth);
  g.box(RAIL_X - 18, 0, D_WALL, RAIL_X + 18, GRADE, 124, basaltPlinth);
  // South front forge porch landing & wide stone entrance steps
  g.box(FORGE_DOOR_X - 18, 0, D_WALL + 4, FORGE_DOOR_X + 18, GRADE, D_WALL + 14, basaltPlinth);
  g.box(FORGE_DOOR_X - 14, 0, D_WALL + 14, FORGE_DOOR_X + 14, GRADE - 1, D_WALL + 18, trimStone);

  // 2. Two-Wing Interlocking Masonry & Iron-Framed Shells
  // West Wing: Mine-Rail Hall (x = A..SPLIT_X, y = GRADE..WEST_PLATE)
  g.box(A, GRADE, C, SPLIT_X, GRADE + 14, D_WALL, basaltPlinth);
  g.box(A, GRADE + 15, C, SPLIT_X, WEST_PLATE, D_WALL, basaltWall);
  g.clearBox(A + 4, GRADE + 1, C + 4, SPLIT_X - 2, WEST_PLATE - 2, D_WALL - 4);
  g.box(A + 4, GRADE, C + 4, SPLIT_X - 2, GRADE, D_WALL - 4, floorStone);

  // East Wing: 2-Story Deep Forge & Dispatch Loft (x = SPLIT_X..B, y = GRADE..EAST_PLATE)
  g.box(SPLIT_X, GRADE, C, B, GRADE + 14, D_WALL, basaltPlinth);
  g.box(SPLIT_X, GRADE + 15, C, B, F2_Y, D_WALL, basaltWall);
  g.box(SPLIT_X, F2_Y + 1, C, B, EAST_PLATE, D_WALL, basaltUpper);
  // Carve Floor 1 East Forge Hall (y = 3..35, 3.3m clear) and Floor 2 Dispatch Loft (y = 39..70, 3.2m clear)
  g.clearBox(SPLIT_X + 3, GRADE + 1, C + 4, B - 4, F2_Y - 2, D_WALL - 4);
  g.box(SPLIT_X + 3, GRADE, C + 4, B - 4, GRADE, D_WALL - 4, floorStone);
  g.clearBox(SPLIT_X + 3, F2_Y + 1, C + 4, B - 4, EAST_PLATE - 2, D_WALL - 4);
  // Solid Floor 2 slab (y = 36..38)
  g.box(SPLIT_X + 2, F2_Y - 2, C + 4, B - 4, F2_Y, D_WALL - 4, floorStone);
  g.box(SPLIT_X + 2, F2_Y - 2, C + 4, B - 4, F2_Y - 2, D_WALL - 4, sleeperOak);

  // Wide arched interior doorway linking West Rail Hall & East Forge Bay (x = SPLIT_X, z = 64..86)
  g.clearBox(SPLIT_X - 3, GRADE + 1, 74, SPLIT_X + 4, GRADE + 28, 96);
  g.box(SPLIT_X - 2, GRADE + 28, 73, SPLIT_X + 3, GRADE + 30, 97, rivetedIron);

  // 3. Continuous Even-Aligned Interior Staircase (Floor 1 y=2 -> Floor 2 y=38, 18 steps x 2 rise x 2 tread)
  // Located along West side of East Wing (x = 76..90, rising Northward from z = 70 to z = 35),
  // opening onto a generous 1.4m-deep North top landing (z = 20..34) with unobstructed East exit.
  g.clearBox(75, F2_Y - 3, 37, 91, F2_Y + 30, 72);
  g.clearBox(75, F2_Y + 1, 20, 91, F2_Y + 30, 37);
  for (let s = 0; s < 36; s += 1) {
    const syTop = GRADE + s + 1; // 3, 4, ..., 38 (smooth 0.10m rise x 0.10m tread)
    const sz = 72 - s;           // 72 down to 37
    // Solid riser stone-and-iron step seated all the way to GRADE
    g.box(76, GRADE + 1, sz, 90, syTop, sz, basaltPlinth);
    g.box(76, syTop, sz, 90, syTop, sz, (s & 1) ? trimStone : steelBeam);
  }
  // Staircase safety iron railing along East stairwell edge (z = 38..72) leaving z = 20..37 fully open
  for (let s = 0; s < 34; s += 4) {
    const syTop = GRADE + s + 1;
    const sz = 72 - s;
    g.box(91, syTop, sz, 91, syTop + 9, sz, rivetedIron);
  }
  g.box(75, F2_Y + 1, 72, 92, F2_Y + 9, 73, rivetedIron);
  g.clearBox(76, F2_Y + 2, 72, 91, F2_Y + 7, 73);
  g.box(91, F2_Y + 1, 38, 92, F2_Y + 9, 72, rivetedIron);
  g.clearBox(91, F2_Y + 2, 40, 92, F2_Y + 7, 70);

  // Floor 2 Steel-Truss Rail Inspection Catwalk overlooking West Rail Hall (x = 58..74, z = 44..76)
  g.clearBox(SPLIT_X - 3, F2_Y + 1, 50, SPLIT_X + 4, F2_Y + 24, 68);
  g.box(SPLIT_X - 2, F2_Y + 24, 49, SPLIT_X + 3, F2_Y + 26, 69, rivetedIron);
  g.box(58, F2_Y - 1, 46, SPLIT_X + 2, F2_Y, 74, steelBeam);
  // Grounded steel support columns under catwalk
  for (const cz of [47, 73]) {
    g.box(58, GRADE, cz - 1, 60, F2_Y - 1, cz + 1, rivetedIron);
  }
  // Catwalk safety balustrade
  g.box(58, F2_Y + 1, 46, 59, F2_Y + 9, 74, rivetedIron);
  g.clearBox(58, F2_Y + 2, 48, 59, F2_Y + 7, 72);
  for (let cz = 50; cz <= 70; cz += 5) {
    g.box(58, F2_Y + 1, cz, 59, F2_Y + 8, cz, rustBronze);
  }

  // 4. Four-Sided Wall Relief: Stepped Basalt Buttresses, Riveted Iron I-Beams & Belt Courses
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const westPiers = [A + 3, RAIL_X - 18, RAIL_X + 18, SPLIT_X];
  const eastPiers = [SPLIT_X, FORGE_DOOR_X - 16, FORGE_DOOR_X + 16, B - 3];
  const sidePiers = [C + 4, 44, 76, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE, 0, B, GRADE + 2, 2, trimStone);
    stamp(A, GRADE + 13, 0, B, GRADE + 15, 3, rivetedIron);
    stamp(A, WEST_PLATE - 3, 0, SPLIT_X, WEST_PLATE, 3, rivetedIron);
    stamp(A, WEST_PLATE - 2, 0, SPLIT_X, WEST_PLATE - 1, 4, rustBronze);
    stamp(SPLIT_X, F2_Y - 1, 0, B, F2_Y + 1, 3, rivetedIron);
    stamp(SPLIT_X, EAST_PLATE - 3, 0, B, EAST_PLATE, 3, rivetedIron);
    stamp(SPLIT_X, EAST_PLATE - 2, 0, B, EAST_PLATE - 1, 4, rustBronze);
    for (const u of westPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 14, half: 3, stone: basaltPlinth, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 15, spring: WEST_PLATE - 3, half: 2, stone: rivetedIron, trim: steelBeam });
    }
    for (const u of eastPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 14, half: 3, stone: basaltPlinth, trim: trimStone });
      steppedPier(stamp, { center: u, base: GRADE + 15, spring: EAST_PLATE - 3, half: 2, stone: rivetedIron, trim: steelBeam });
    }
  }
  for (const u of sidePiers) {
    steppedPier(leftStamp, { center: u, base: 0, spring: GRADE + 14, half: 3, stone: basaltPlinth, trim: trimStone });
    steppedPier(leftStamp, { center: u, base: GRADE + 15, spring: WEST_PLATE - 3, half: 2, stone: rivetedIron, trim: steelBeam });
    steppedPier(rightStamp, { center: u, base: 0, spring: GRADE + 14, half: 3, stone: basaltPlinth, trim: trimStone });
    steppedPier(rightStamp, { center: u, base: GRADE + 15, spring: EAST_PLATE - 3, half: 2, stone: rivetedIron, trim: steelBeam });
  }
  leftStamp(C, GRADE + 13, 0, D_WALL, GRADE + 15, 3, rivetedIron);
  leftStamp(C, WEST_PLATE - 3, 0, D_WALL, WEST_PLATE, 3, rivetedIron);
  rightStamp(C, GRADE + 13, 0, D_WALL, GRADE + 15, 3, rivetedIron);
  rightStamp(C, F2_Y - 1, 0, D_WALL, F2_Y + 1, 3, rivetedIron);
  rightStamp(C, EAST_PLATE - 3, 0, D_WALL, EAST_PLATE, 3, rivetedIron);

  // 5. Through-Going Minecart Iron Track, Static Ore Cart, Overhead Hopper & Front Turntable Rim
  // Carve wide South (+Z) and North (-Z) rail arch portals
  g.clearBox(RAIL_X - 16, GRADE + 1, D_WALL - 5, RAIL_X + 16, GRADE + 38, D_WALL + 5);
  archRing(frontStamp, {
    center: RAIL_X, spring: GRADE + 22, radius: 16, thickness: 3, depth: 4,
    stone: rivetedIron, joint: rustBronze, key: brassGold,
  });
  g.clearBox(RAIL_X - 16, GRADE + 1, C - 5, RAIL_X + 16, GRADE + 38, C + 5);
  archRing(rearStamp, {
    center: RAIL_X, spring: GRADE + 22, radius: 16, thickness: 3, depth: 4,
    stone: rivetedIron, joint: rustBronze, key: brassGold,
  });

  // Oak sleepers & twin steel rails from rear apron (z=6) through hall to front turntable pit (z=105)
  for (let rz = 6; rz <= 104; rz += 4) {
    g.box(RAIL_X - 9, GRADE, rz, RAIL_X + 9, GRADE + 1, rz + 1, sleeperOak);
  }
  g.box(RAIL_X - 6, GRADE + 1, 6, RAIL_X - 5, GRADE + 2, 105, steelBeam);
  g.box(RAIL_X + 5, GRADE + 1, 6, RAIL_X + 6, GRADE + 2, 105, steelBeam);

  // South front circular stone-and-iron turntable pit curb (centered at RAIL_X=42, z=114)
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 8.2 && r <= 10.2) {
        g.box(RAIL_X + dx, GRADE, 114 + dz, RAIL_X + dx, GRADE + 2, 114 + dz, trimStone);
      } else if (r < 8.2) {
        g.box(RAIL_X + dx, 0, 114 + dz, RAIL_X + dx, GRADE - 1, 114 + dz, basaltPlinth);
      }
    }
  }

  // Static riveted-iron ore minecart parked under hopper (z = 52..68)
  for (const [wx, wz] of [[RAIL_X - 6, 54], [RAIL_X + 5, 54], [RAIL_X - 6, 65], [RAIL_X + 5, 65]]) {
    g.box(wx, GRADE + 2, wz, wx + 1, GRADE + 4, wz + 2, rivetedIron);
  }
  g.box(RAIL_X - 7, GRADE + 5, 52, RAIL_X + 7, GRADE + 14, 68, steelBeam);
  g.clearBox(RAIL_X - 5, GRADE + 8, 54, RAIL_X + 5, GRADE + 15, 66);
  g.box(RAIL_X - 5, GRADE + 8, 54, RAIL_X + 5, GRADE + 13, 66, oreDark);

  // Overhead riveted-iron ore unloading hopper & 4 grounded gantry legs
  for (const [gx, gz] of [[RAIL_X - 11, 51], [RAIL_X + 11, 51], [RAIL_X - 11, 69], [RAIL_X + 11, 69]]) {
    g.box(gx - 1, 0, gz - 1, gx + 1, WEST_PLATE - 3, gz + 1, rivetedIron);
  }
  g.box(RAIL_X - 12, 38, 50, RAIL_X + 12, 48, 70, steelBeam);
  g.box(RAIL_X - 8, 33, 54, RAIL_X + 8, 38, 66, rivetedIron);

  // 6. South (+Z) Forge Main Portal, Covered Porch & 2F Watch Balcony
  g.clearBox(FORGE_DOOR_X - 13, GRADE + 1, D_WALL - 5, FORGE_DOOR_X + 13, GRADE + 28, D_WALL + 5);
  archRing(frontStamp, {
    center: FORGE_DOOR_X, spring: GRADE + 18, radius: 13, thickness: 3, depth: 4,
    stone: trimStone, joint: basaltPlinth, key: rustBronze,
  });
  // Porch columns grounded to y=0 + 2F Watch Balcony slab (z = D_WALL..D_WALL+14, y = F2_Y-1..F2_Y)
  for (const px of [FORGE_DOOR_X - 16, FORGE_DOOR_X + 16]) {
    g.box(px - 2, 0, D_WALL + 10, px + 2, GRADE + 5, D_WALL + 14, basaltPlinth);
    g.box(px - 1, GRADE + 5, D_WALL + 11, px + 1, F2_Y - 1, D_WALL + 13, rivetedIron);
  }
  g.box(FORGE_DOOR_X - 18, F2_Y - 2, D_WALL + 1, FORGE_DOOR_X + 18, F2_Y, D_WALL + 14, timberFrame);
  g.box(FORGE_DOOR_X - 18, F2_Y + 1, D_WALL + 13, FORGE_DOOR_X + 18, F2_Y + 8, D_WALL + 14, rivetedIron);
  g.clearBox(FORGE_DOOR_X - 16, F2_Y + 2, D_WALL + 13, FORGE_DOOR_X + 16, F2_Y + 6, D_WALL + 14);
  for (let bx = FORGE_DOOR_X - 14; bx <= FORGE_DOOR_X + 14; bx += 4) {
    g.box(bx, F2_Y + 1, D_WALL + 13, bx, F2_Y + 7, D_WALL + 14, rustBronze);
  }
  // 2F Balcony doorway (hollow!)
  g.clearBox(FORGE_DOOR_X - 8, F2_Y + 1, D_WALL - 5, FORGE_DOOR_X + 8, F2_Y + 22, D_WALL + 5);
  g.box(FORGE_DOOR_X - 9, F2_Y + 22, D_WALL, FORGE_DOOR_X + 9, F2_Y + 24, D_WALL + 2, rivetedIron);

  // 7. Industrial Iron-Framed Windows with Real Hollow Cutouts (`glassPanes = 18`)
  const glassRecords = [];
  // Front (+Z): 2F East flanking balcony + 1F/2F accents (4)
  addIndustrialWindow(g, 'front', D_WALL, 80, F2_Y + 6, 5, 16, rivetedIron, rustBronze, glassRecords);
  addIndustrialWindow(g, 'front', D_WALL, 132, F2_Y + 6, 5, 16, rivetedIron, rustBronze, glassRecords);
  addIndustrialWindow(g, 'front', D_WALL, 132, GRADE + 10, 5, 16, rivetedIron, rustBronze, glassRecords);
  addIndustrialWindow(g, 'front', D_WALL, 20, GRADE + 20, 4, 16, rivetedIron, rustBronze, glassRecords);
  // Rear (-Z): 1F + 2F across both wings (6)
  for (const wx of [22, 62, 102, 132]) {
    addIndustrialWindow(g, 'rear', C, wx, GRADE + 12, 5, 16, rivetedIron, rustBronze, glassRecords);
  }
  for (const wx of [102, 132]) {
    addIndustrialWindow(g, 'rear', C, wx, F2_Y + 6, 5, 16, rivetedIron, rustBronze, glassRecords);
  }
  // Left West Gable (-X): 4 windows
  for (const wz of [34, 60, 86]) {
    addIndustrialWindow(g, 'left', A, wz, GRADE + 16, 5, 18, rivetedIron, rustBronze, glassRecords);
  }
  addIndustrialWindow(g, 'left', A, 60, WEST_PLATE + 3, 5, 11, rivetedIron, rustBronze, glassRecords);
  // Right East Gable (+X, flanking chimney): 4 windows
  for (const wz of [32, 88]) {
    addIndustrialWindow(g, 'right', B, wz, GRADE + 10, 5, 16, rivetedIron, rustBronze, glassRecords);
    addIndustrialWindow(g, 'right', B, wz, F2_Y + 6, 5, 16, rivetedIron, rustBronze, glassRecords);
  }

  // 8. Heavy Watertight Multi-Tiered Corrugated Iron Gable Roofs (`lockRoof`) + Ridge Monitor
  lockRoof(g, {
    x0: A, x1: SPLIT_X + 2, z0: C, z1: D_WALL,
    plate: WEST_PLATE, rise: WEST_RISE, hip: false, kick: 1, sag: 0,
    cover: roofIron, wall: basaltWall, over: 5,
  });
  lockRoof(g, {
    x0: SPLIT_X, x1: B, z0: C, z1: D_WALL,
    plate: EAST_PLATE, rise: EAST_RISE, hip: false, kick: 2, sag: 0,
    cover: roofIron, wall: basaltUpper, over: 5,
  });
  // Re-cut West upper gable window through gable fill
  g.clearBox(A - 2, WEST_PLATE + 4, 56, A + 5, WEST_PLATE + 13, 64);

  // Riveted Iron Ridge Ventilation Monitor on East Roof (y = 96..108)
  const eastRidgeY = EAST_PLATE + EAST_RISE; // 98
  g.box(SPLIT_X + 12, eastRidgeY - 3, MID_Z - 10, B - 16, eastRidgeY + 7, MID_Z + 10, rivetedIron);
  g.clearBox(SPLIT_X + 16, eastRidgeY, MID_Z - 11, B - 20, eastRidgeY + 5, MID_Z + 11);
  for (let lx = SPLIT_X + 20; lx <= B - 24; lx += 8) {
    g.box(lx, eastRidgeY - 1, MID_Z - 10, lx + 1, eastRidgeY + 6, MID_Z + 10, steelBeam);
  }
  g.box(SPLIT_X + 9, eastRidgeY + 7, MID_Z - 13, B - 13, eastRidgeY + 9, MID_Z + 13, roofIron);
  g.box(SPLIT_X + 12, eastRidgeY + 10, MID_Z - 8, B - 16, eastRidgeY + 11, MID_Z + 8, rustBronze);

  // 9. East Deep-Forge Hearth, Continuous Hollow Iron-Banded Chimney (to y=134) & Glowing Ember Bed
  const stackTop = 134;
  g.box(B - 12, 0, CHIMNEY_Z - 10, B + 6, GRADE + 26, CHIMNEY_Z + 10, fireBrick);
  g.box(B - 13, GRADE + 24, CHIMNEY_Z - 11, B + 7, GRADE + 27, CHIMNEY_Z + 11, trimStone);
  g.box(B - 7, GRADE + 27, CHIMNEY_Z - 7, B + 5, stackTop, CHIMNEY_Z + 7, fireBrick);
  for (const cy of [GRADE + 38, F2_Y + 12, EAST_PLATE + 6, eastRidgeY + 8, eastRidgeY + 24]) {
    g.box(B - 8, cy, CHIMNEY_Z - 8, B + 6, cy + 2, CHIMNEY_Z + 8, rivetedIron);
  }
  // Carve open forge firebox + continuous hollow flue up to damper rim
  g.clearBox(B - 14, GRADE + 4, CHIMNEY_Z - 6, B + 1, GRADE + 20, CHIMNEY_Z + 6);
  g.clearBox(B - 4, GRADE + 4, CHIMNEY_Z - 4, B + 2, stackTop + 2, CHIMNEY_Z + 4);
  // Glowing forge ember core (>= 2x2x2 `emissive_glow`) seated on hearth bed
  g.box(B - 10, GRADE + 3, CHIMNEY_Z - 4, B - 5, GRADE + 6, CHIMNEY_Z + 4, 0xf06529, 'emissive_glow');

  // 10. Interior Craft & Enclave Stations (Anvil, Quenching Trough, Barter Counter, Rest Hearth, 2F Vault)
  // Forging anvil on hooped oak stump
  g.box(119, GRADE + 1, CHIMNEY_Z - 3, 125, GRADE + 7, CHIMNEY_Z + 3, sleeperOak);
  g.box(118, GRADE + 4, CHIMNEY_Z - 4, 126, GRADE + 5, CHIMNEY_Z + 4, rivetedIron);
  g.box(118, GRADE + 8, CHIMNEY_Z - 2, 126, GRADE + 11, CHIMNEY_Z + 2, steelBeam);

  // Recessed dry-stone basalt quenching trough (zero static water voxels -> v2 waterLayout)
  g.box(BASIN_X0 - 2, 0, BASIN_Z0 - 2, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, basaltPlinth);
  g.clearBox(BASIN_X0, BASIN_FLOOR_Y, BASIN_Z0, BASIN_X1, BASIN_RIM_Y + 2, BASIN_Z1);
  g.box(BASIN_X0 - 2, BASIN_RIM_Y, BASIN_Z0 - 2, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z0 - 1, trimStone);
  g.box(BASIN_X0 - 2, BASIN_RIM_Y, BASIN_Z1 + 1, BASIN_X1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, trimStone);
  // Iron cooling water supply pipe entering from East wall above quenching trough
  g.box(BASIN_X1 - 2, BASIN_RIM_Y + 5, BASIN_Z0 + 5, B - 2, BASIN_RIM_Y + 7, BASIN_Z0 + 7, rustBronze);

  // Dwarven Barter Counter (North-East 1F)
  g.box(86, GRADE + 1, 32, 108, GRADE + 9, 38, timberFrame);
  g.box(85, GRADE + 10, 31, 109, GRADE + 10, 39, trimStone);

  // Geothermal Hearth Rest Nook (South-West 1F of East Wing)
  g.box(78, GRADE + 1, 84, 88, GRADE + 5, 92, basaltPlinth);
  g.box(80, GRADE + 5, 86, 84, GRADE + 7, 90, 0xf06529, 'emissive_glow');

  // 2F Dispatch Vault Chest & Map Table
  g.box(128, F2_Y + 1, 28, 138, F2_Y + 9, 36, rivetedIron);
  g.box(128, F2_Y + 5, 27, 138, F2_Y + 6, 37, brassGold);

  // 11. Explosion-Proof Caged Mining Lamps (`emissive_glow` >= 2x2x2)
  g.box(RAIL_X - 18, GRADE + 39, D_WALL, RAIL_X - 18, GRADE + 40, D_WALL + 3, rivetedIron);
  addExplosionProofLamp(g, RAIL_X - 18, GRADE + 40, D_WALL + 3, 5, rivetedIron, brassGold);
  g.box(RAIL_X + 18, GRADE + 39, D_WALL, RAIL_X + 18, GRADE + 40, D_WALL + 3, rivetedIron);
  addExplosionProofLamp(g, RAIL_X + 18, GRADE + 40, D_WALL + 3, 5, rivetedIron, brassGold);
  addExplosionProofLamp(g, FORGE_DOOR_X - 12, F2_Y - 2, D_WALL + 11, 5, rivetedIron, brassGold);
  addExplosionProofLamp(g, FORGE_DOOR_X + 12, F2_Y - 2, D_WALL + 11, 5, rivetedIron, brassGold);
  g.box(RAIL_X, GRADE + 39, C - 3, RAIL_X, GRADE + 40, C, rivetedIron);
  addExplosionProofLamp(g, RAIL_X, GRADE + 40, C - 3, 5, rivetedIron, brassGold);
  addExplosionProofLamp(g, 112, F2_Y - 2, 54, 7, rivetedIron, brassGold);
  addExplosionProofLamp(g, 112, EAST_PLATE - 2, 54, 7, rivetedIron, brassGold);

  // 12. 10 Miner Canvas Wind Curtains & Rail Safety Signal Flags (`clothParts`, pin: 'top')
  const bannerAnchors = [
    { axis: 'z', x: RAIL_X - 18, y: GRADE + 34, z: D_WALL + 3, w: 0.65, h: 1.5, tint: 0xa63326, phase: 0.2 },
    { axis: 'z', x: RAIL_X + 18, y: GRADE + 34, z: D_WALL + 3, w: 0.65, h: 1.5, tint: 0xa63326, phase: 0.8 },
    { axis: 'z', x: FORGE_DOOR_X - 18, y: F2_Y + 26, z: D_WALL + 3, w: 0.72, h: 1.6, tint: 0xc28734, phase: 1.4 },
    { axis: 'z', x: FORGE_DOOR_X + 18, y: F2_Y + 26, z: D_WALL + 3, w: 0.72, h: 1.6, tint: 0xc28734, phase: 2.0 },
    { axis: 'z', x: RAIL_X - 18, y: GRADE + 34, z: C - 3, w: 0.65, h: 1.5, tint: 0xa63326, phase: 2.6 },
    { axis: 'z', x: FORGE_DOOR_X, y: F2_Y + 26, z: C - 3, w: 0.72, h: 1.6, tint: 0x7a7162, phase: 3.2 },
    { axis: 'x', x: A - 3, y: WEST_PLATE - 6, z: 44, w: 0.68, h: 1.5, tint: 0x7a7162, phase: 0.5 },
    { axis: 'x', x: A - 3, y: WEST_PLATE - 6, z: 76, w: 0.68, h: 1.5, tint: 0xc28734, phase: 1.9 },
    { axis: 'x', x: B + 3, y: EAST_PLATE - 8, z: 32, w: 0.68, h: 1.5, tint: 0xc28734, phase: 3.1 },
    { axis: 'x', x: B + 3, y: EAST_PLATE - 8, z: 88, w: 0.68, h: 1.5, tint: 0x7a7162, phase: 4.3 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > MID_Z ? D_WALL : C;
      g.box(b.x - 4, b.y, b.z - 1, b.x + 4, b.y + 1, b.z + 1, rivetedIron);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), rivetedIron);
    } else {
      const xWall = b.x < MID_X ? A : B;
      g.box(b.x - 1, b.y, b.z - 4, b.x + 1, b.y + 1, b.z + 4, rivetedIron);
      g.box(Math.min(xWall, b.x), b.y, b.z - 1, Math.max(xWall, b.x), b.y + 1, b.z + 1, rivetedIron);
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

  // WaterLayout v2 strictly matching WaterLayout.js (`pools` + `flows`)
  const pX0 = toX(BASIN_X0 + 0.5);
  const pX1 = toX(BASIN_X1 + 0.5);
  const pZ0 = toZ(BASIN_Z0 + 0.5);
  const pZ1 = toZ(BASIN_Z1 + 0.5);
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'forge_quenching_trough',
        outlineXZ: Object.freeze([
          Object.freeze([pX0, pZ0]),
          Object.freeze([pX1, pZ0]),
          Object.freeze([pX1, pZ1]),
          Object.freeze([pX0, pZ1]),
        ]),
        bottomY: toY(BASIN_FLOOR_Y),
        levelY: toY(BASIN_LEVEL_Y),
        rimY: toY(BASIN_RIM_Y),
        waveM: 0.02,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'quench_cooling_pipe_pour',
        kind: 'pour',
        source: Object.freeze([toX(BASIN_X1 - 2), toY(BASIN_RIM_Y + 5), toZ(BASIN_Z0 + 6)]),
        receiver: 'forge_quenching_trough',
        landingXZ: Object.freeze([toX(BASIN_X1 - 3), toZ(BASIN_Z0 + 6)]),
        widthM: 0.16,
      }),
    ]),
  });

  // 13. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Geothermal Mine-Rail Turntable Deck (16x3x16)
  const ttGrid = new VoxelCraftGrid(16, 4, 16, { voxelSizeMeters: VS });
  for (let dz = 0; dz < 16; dz += 1) {
    for (let dx = 0; dx < 16; dx += 1) {
      if (Math.hypot(dx - 7.5, dz - 7.5) <= 7.5) {
        ttGrid.box(dx, 0, dz, dx, 1, dz, rivetedIron);
      }
    }
  }
  ttGrid.box(2, 2, 1, 3, 2, 14, steelBeam);
  ttGrid.box(12, 2, 1, 13, 2, 14, steelBeam);
  ttGrid.box(6, 2, 6, 9, 2, 9, brassGold);
  const ttPivot = Object.freeze([toX(RAIL_X), toY(GRADE), toZ(114)]);

  // Sub-mesh B: Operable Overhead Ore Hopper Chute Gate (10x6x8)
  const gateGrid = new VoxelCraftGrid(10, 6, 8, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 9, 4, 7, rustBronze);
  gateGrid.box(1, 5, 1, 8, 5, 6, rivetedIron);
  const gatePivot = Object.freeze([toX(RAIL_X), toY(32), toZ(60)]);

  // Sub-mesh C: Operable Chimney Exhaust Damper Cap (16x6x16)
  const damperGrid = new VoxelCraftGrid(16, 6, 16, { voxelSizeMeters: VS });
  for (const [px, pz] of [[1, 1], [13, 1], [1, 13], [13, 13]]) {
    damperGrid.box(px, 0, pz, px + 1, 3, pz + 1, rivetedIron);
  }
  damperGrid.box(0, 3, 0, 15, 4, 15, roofIron);
  damperGrid.box(2, 5, 2, 13, 5, 13, rustBronze);
  const damperPivot = Object.freeze([toX(B - 1), toY(stackTop), toZ(CHIMNEY_Z)]);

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
    waterLayout,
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
