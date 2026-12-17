/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_beast_hunt_monument.js
 * Phase 4 Wave P4B06 (Seat neon01) Building Upgrade:
 * `c9_cap_fg_beast_hunt_monument` - 猎兽纪念碑
 * (Northpass Apex Hunt Stele Cloister).
 *
 * Frostgate Monument Architecture & Upgrades:
 *  - Two-story snow-laden basalt and slate memorial cloister pavilion (12.8m x 12.4m x 12.8m,
 *    VS = 0.1m, front +Z):
 *      * Grounded stepped basalt plinth (`bufMinY = 0`, `groundOffsetY = 0`) with four cardinal
 *        triumphal arches, stepped corner bastion piers, four blazing eternal fire braziers
 *        (`emissive_glow` >= 2x2x2), and twin South recessed snowmelt purification basins paired
 *        with strict v2 `waterLayout` (2 pools + 2 wolf-spout `pour` flows, zero static water voxels).
 *      * Walkable Floor 1 Cruciform Memorial Hall (0.2m) encircling the central dark-iron &
 *        bronze expedition stele with oath lectern, connected by a continuous 36-step smooth
 *        basalt staircase (`levels_disconnected = false`) to the Floor 2 Upper Bone Trophy
 *        Gallery Ring (3.8m) and 20-slot hunter trophy relic vault.
 *      * Solid watertight snow-laden slate pavilion roof crowned by a colossal sculpted ivory
 *        megafauna skull with sweeping twin horns, crossed forged-iron hunting spears, rotating
 *        `stele_runic_crown`, oscillating `trophy_spear_banner_vane`, and operable wrought-iron
 *        `memorial_oath_gate` (`mode: 'actuator', travel: 'rotate'`).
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

export const entryId = 'c9_cap_fg_beast_hunt_monument';

const VS = 0.1; // 0.10m per voxel
const W = 128;
const H = 124;
const D = 128;

const MID = 64;
const A = 20;      // Cloister West wall x
const B = 108;     // Cloister East wall x
const C = 16;      // Cloister North wall z
const D_WALL = 96; // Cloister South front wall z (+Z)
const CLOISTER_CZ = 56;

const GRADE = 2;  // Plinth top at y=2 (0.2m), solid to y=0
const F2_Y = 38;  // Floor 2 trophy gallery ring top at y=38 (3.8m)
const PLATE = 66; // Pavilion roof eaves at y=66 (6.6m)
const RISE = 26;  // Pavilion roof peak at y=92

// Twin South recessed snowmelt purification basins (zero static water voxels)
const WBASIN_X0 = 24;
const WBASIN_X1 = 44;
const EBASIN_X0 = 84;
const EBASIN_X1 = 104;
const BASIN_Z0 = 102;
const BASIN_Z1 = 112;
const BASIN_FLOOR_Y = 1;
const BASIN_LEVEL_Y = 4;
const BASIN_RIM_Y = 6;

const CROWN_NODE = 'stele_runic_crown';
const VANE_NODE = 'trophy_spear_banner_vane';
const GATE_NODE = 'memorial_oath_gate';

const nToX = (x) => +((x - MID) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID) * VS).toFixed(4);

const CROWN_PIVOT = Object.freeze([nToX(MID), nToY(108), nToZ(CLOISTER_CZ)]);
const VANE_PIVOT = Object.freeze([nToX(MID), nToY(72), nToZ(D_WALL + 2)]);
const GATE_PIVOT = Object.freeze([nToX(MID - 12), nToY(GRADE + 1), nToZ(D_WALL + 1)]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID,
  grade: GRADE,
  plate: PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CROWN_NODE,
    kind: 'expedition_stele_runic_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: CROWN_PIVOT,
    speed: 0.24,
  }),
  Object.freeze({
    node: VANE_NODE,
    kind: 'hunting_horn_crest_vane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    speed: 0.36,
    amplitude: 0.55,
  }),
  Object.freeze({
    node: GATE_NODE,
    kind: 'iron_memorial_oath_gate',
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
  buildingRole: 'memorial_monument',
  storageProfile: Object.freeze({
    kind: 'frostgate_hunter_trophy_vault',
    slots: 20,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'socket_monument_south_arch',
      'door',
      nToX(MID), 0.2, nToZ(D_WALL + 12),
      nToX(MID), 0.2, nToZ(D_WALL),
      nToX(MID), 0.2, nToZ(D_WALL - 8),
    ),
    makeSocket(
      'socket_apex_hunt_stele_altar',
      'station',
      nToX(MID), 0.2, nToZ(CLOISTER_CZ + 14),
      nToX(MID), 1.1, nToZ(CLOISTER_CZ + 8),
      nToX(MID), 0.2, nToZ(CLOISTER_CZ + 16),
    ),
    makeSocket(
      'socket_oath_inscription_lectern',
      'counter',
      nToX(86), 0.2, nToZ(44),
      nToX(86), 1.1, nToZ(36),
      nToX(86), 0.2, nToZ(46),
    ),
    makeSocket(
      'socket_west_purification_basin',
      'water',
      nToX(48), 0.2, nToZ(107),
      nToX(42), 0.5, nToZ(107),
      nToX(50), 0.2, nToZ(107),
    ),
    makeSocket(
      'socket_east_purification_basin',
      'water',
      nToX(80), 0.2, nToZ(107),
      nToX(86), 0.5, nToZ(107),
      nToX(78), 0.2, nToZ(107),
    ),
    makeSocket(
      'socket_hunter_trophy_vault',
      'storage',
      nToX(84), 3.8, nToZ(34),
      nToX(92), 4.4, nToZ(26),
      nToX(82), 3.8, nToZ(36),
    ),
    makeSocket(
      'socket_stele_crown_control',
      'control',
      nToX(MID), 3.8, nToZ(CLOISTER_CZ + 14),
      CROWN_PIVOT[0], CROWN_PIVOT[1], CROWN_PIVOT[2],
      nToX(MID), 3.8, nToZ(CLOISTER_CZ + 16),
      CROWN_NODE,
    ),
    makeSocket(
      'socket_memorial_gate_control',
      'control',
      nToX(MID - 16), 0.2, nToZ(D_WALL + 6),
      GATE_PIVOT[0], GATE_PIVOT[1] + 1.0, GATE_PIVOT[2],
      nToX(MID - 18), 0.2, nToZ(D_WALL + 8),
      GATE_NODE,
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_monument_south_arch',
      kind: 'door',
      socket: 'socket_monument_south_arch',
      at: Object.freeze([nToX(MID), 0.2, nToZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'station_apex_hunt_stele_altar',
      kind: 'station',
      domain: 'commemoration',
      socket: 'socket_apex_hunt_stele_altar',
      at: Object.freeze([nToX(MID), 1.1, nToZ(CLOISTER_CZ + 8)]),
    }),
    Object.freeze({
      id: 'counter_oath_inscription_lectern',
      kind: 'counter',
      socket: 'socket_oath_inscription_lectern',
      at: Object.freeze([nToX(86), 1.1, nToZ(36)]),
    }),
    Object.freeze({
      id: 'water_west_purification_basin',
      kind: 'water',
      socket: 'socket_west_purification_basin',
      at: Object.freeze([nToX(42), 0.5, nToZ(107)]),
    }),
    Object.freeze({
      id: 'water_east_purification_basin',
      kind: 'water',
      socket: 'socket_east_purification_basin',
      at: Object.freeze([nToX(86), 0.5, nToZ(107)]),
    }),
    Object.freeze({
      id: 'storage_hunter_trophy_vault',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['trophy', 'horn', 'fang', 'banner', 'relic']),
      socket: 'socket_hunter_trophy_vault',
      at: Object.freeze([nToX(92), 4.4, nToZ(26)]),
    }),
    Object.freeze({
      id: 'control_stele_runic_crown',
      kind: 'control',
      node: CROWN_NODE,
      socket: 'socket_stele_crown_control',
      at: CROWN_PIVOT,
    }),
    Object.freeze({
      id: 'control_memorial_oath_gate',
      kind: 'control',
      node: GATE_NODE,
      socket: 'socket_memorial_gate_control',
      at: GATE_PIVOT,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'beast_hunt_monument',
  category: 'building',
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
  storyHeightsMeters: Object.freeze([3.4, 2.8]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_apex_stele_memorial_hall',
      name: '一层玄铁方碑圣坛回廊',
      floor: 0,
      floorY: 0.2,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 4), y: 0.2, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 3.6, z: nToZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_bone_trophy_gallery_ring',
      name: '二层巨兽白骨战利品环廊',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 4), y: 3.8, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 6.6, z: nToZ(D_WALL - 4) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_arch',
      face: 'front',
      position: Object.freeze({ x: nToX(MID), y: 0.2, z: nToZ(D_WALL) }),
      widthM: 2.6,
      heightM: 3.0,
    }),
    Object.freeze({
      id: 'north_triumphal_arch',
      face: 'rear',
      position: Object.freeze({ x: nToX(MID), y: 0.2, z: nToZ(C) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'west_triumphal_arch',
      face: 'left',
      position: Object.freeze({ x: nToX(A), y: 0.2, z: nToZ(CLOISTER_CZ) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'east_triumphal_arch',
      face: 'right',
      position: Object.freeze({ x: nToX(B), y: 0.2, z: nToZ(CLOISTER_CZ) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_cloister_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(32), y: 0.2, z: nToZ(76) }),
      end: Object.freeze({ x: nToX(32), y: 3.8, z: nToZ(41) }),
      widthM: 1.3,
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

function addLancetHousing(g, face, plane, uCenter, vBase, halfW, winH, ironFn, bronzeFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 4, plane + dir * 2);
    const zOut = Math.max(plane - dir * 4, plane + dir * 2);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 1, vBase - 1, plane, u1 + 1, vBase + 1, plane + dir * 2, ironFn);
    g.box(u0 - 1, vTop - 1, plane, u1 + 1, vTop + 1, plane + dir * 2, bronzeFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 1, ironFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 1, ironFn);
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
    g.box(plane, vTop - 1, u0 - 1, plane + dir * 2, vTop + 1, u1 + 1, bronzeFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 1, vTop, u0 + 1, ironFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 1, vTop, u1 + 1, ironFn);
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

function addEternalBrazier(g, x, yBase, z, basaltFn, ironFn, bronzeFn) {
  g.box(x - 3, 0, z - 3, x + 3, yBase + 6, z + 3, basaltFn);
  g.box(x - 2, yBase + 7, z - 2, x + 2, yBase + 10, z + 2, ironFn);
  g.box(x - 3, yBase + 10, z - 3, x + 3, yBase + 11, z + 3, bronzeFn);
  // >= 2x2x2 warm blazing fire core
  g.box(x - 2, yBase + 12, z - 2, x + 2, yBase + 15, z + 2, 0xff7a2e, 'emissive_glow');
  g.box(x - 1, yBase + 15, z - 1, x + 1, yBase + 17, z + 1, 0xffb85c, 'emissive_glow');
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

  // Immediately evaluated paint() shaders using Frostgate Northpass basalt-slate-ivory palette
  const basaltDark = paint('ashlar', 0x2d3540);
  const basaltWall = paint('ashlar', 0x525e6e);
  const quoinSlate = paint('ashlar', 0x79889c);
  const snowCap = paint('plaster', 0xeaf2f8);
  const slateRoof = paint('tile', 0x2c3847);
  const ironDark = paint('metal', 0x282d34);
  const ironMid = paint('metal', 0x525b68);
  const bronzeMetal = paint('metal', 0xc99c46);
  const ivoryBone = paint('ashlar', 0xe6dec8);
  const darkTimber = paint('timber', 0x3b2b22);

  // 1. Grounded Stepped Basalt Memorial Plinth (x = 8..120, z = 8..120, y = 0..GRADE)
  g.box(8, 0, 8, 120, GRADE, 120, basaltDark);
  g.box(12, GRADE, 12, 116, GRADE, 116, basaltWall);
  // Snow drift trim along North & East plinth edges
  g.box(8, GRADE, 8, 120, GRADE, 10, snowCap);
  g.box(118, GRADE, 8, 120, GRADE, 120, snowCap);

  // 2. Two-Story Basalt Memorial Cloister Pavilion (x = A..B, z = C..D_WALL, y = GRADE..PLATE)
  g.box(A, GRADE, C, B, GRADE + 14, D_WALL, basaltDark);
  g.box(A, GRADE + 15, C, B, F2_Y, D_WALL, basaltWall);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, basaltWall);
  // Carve Floor 1 Memorial Hall (y = 3..35) & Floor 2 Upper Trophy Gallery Ring (y = 39..64)
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, F2_Y - 2, D_WALL - 4);
  g.box(A + 4, GRADE, C + 4, B - 4, GRADE, D_WALL - 4, quoinSlate);
  g.clearBox(A + 4, F2_Y + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4);
  // Floor 2 stone gallery slab (y = 36..38)
  g.box(A + 4, F2_Y - 2, C + 4, B - 4, F2_Y, D_WALL - 4, quoinSlate);
  g.box(A + 4, F2_Y - 2, C + 4, B - 4, F2_Y - 2, D_WALL - 4, basaltDark);

  // 3. Continuous Smooth 36-Step Basalt Staircase (Floor 1 y=2 -> Floor 2 y=38)
  // West interior bay x = 26..38, rising Northward z = 76..41 -> open North landing z = 22..40
  g.clearBox(25, F2_Y - 3, 41, 39, F2_Y + 26, 78);
  g.clearBox(25, F2_Y + 1, 22, 39, F2_Y + 26, 41);
  for (let s = 0; s < 36; s += 1) {
    const syTop = GRADE + s + 1; // 3..38
    const sz = 76 - s;           // 76 down to 41
    g.box(26, GRADE + 1, sz, 38, syTop, sz, basaltDark);
    g.box(26, syTop, sz, 38, syTop, sz, (s & 1) ? quoinSlate : basaltWall);
  }
  // Stairwell wrought-iron guardrail on East & South edges (z = 42..78), leaving North landing open
  g.box(25, F2_Y + 1, 78, 40, F2_Y + 7, 79, ironDark);
  g.clearBox(26, F2_Y + 2, 78, 39, F2_Y + 5, 79);
  g.box(39, F2_Y + 1, 42, 40, F2_Y + 7, 78, ironDark);
  g.clearBox(39, F2_Y + 2, 44, 40, F2_Y + 5, 76);

  // 4. Four-Sided Triumphal Arch Relief & Stepped Corner Bastion Piers
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + 3, MID - 16, MID + 16, B - 3];
  const sidePiers = [C + 3, CLOISTER_CZ - 16, CLOISTER_CZ + 16, D_WALL - 3];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE + 13, 0, B, GRADE + 14, 2, quoinSlate);
    stamp(A, F2_Y - 1, 0, B, F2_Y + 1, 3, quoinSlate);
    stamp(A, PLATE - 3, 0, B, PLATE, 3, quoinSlate);
    stamp(A, PLATE, 0, B, PLATE, 4, snowCap);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 14, half: 3, stone: basaltDark, trim: quoinSlate });
      steppedPier(stamp, { center: u, base: GRADE + 15, spring: PLATE - 3, half: 2, stone: basaltWall, trim: bronzeMetal });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE + 13, 0, D_WALL, GRADE + 14, 2, quoinSlate);
    stamp(C, F2_Y - 1, 0, D_WALL, F2_Y + 1, 3, quoinSlate);
    stamp(C, PLATE - 3, 0, D_WALL, PLATE, 3, quoinSlate);
    stamp(C, PLATE, 0, D_WALL, PLATE, 4, snowCap);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 14, half: 3, stone: basaltDark, trim: quoinSlate });
      steppedPier(stamp, { center: u, base: GRADE + 15, spring: PLATE - 3, half: 2, stone: basaltWall, trim: bronzeMetal });
    }
  }

  // Hollow 4 cardinal triumphal arches
  g.clearBox(MID - 13, GRADE + 1, D_WALL - 5, MID + 13, GRADE + 30, D_WALL + 5);
  archRing(frontStamp, {
    center: MID, spring: GRADE + 17, radius: 13, thickness: 3, depth: 4,
    stone: quoinSlate, joint: basaltDark, key: bronzeMetal,
  });
  g.clearBox(MID - 12, GRADE + 1, C - 5, MID + 12, GRADE + 28, C + 5);
  archRing(rearStamp, {
    center: MID, spring: GRADE + 16, radius: 12, thickness: 3, depth: 4,
    stone: quoinSlate, joint: basaltDark, key: bronzeMetal,
  });
  g.clearBox(A - 5, GRADE + 1, CLOISTER_CZ - 12, A + 5, GRADE + 28, CLOISTER_CZ + 12);
  archRing(leftStamp, {
    center: CLOISTER_CZ, spring: GRADE + 16, radius: 12, thickness: 3, depth: 4,
    stone: quoinSlate, joint: basaltDark, key: bronzeMetal,
  });
  g.clearBox(B - 5, GRADE + 1, CLOISTER_CZ - 12, B + 5, GRADE + 28, CLOISTER_CZ + 12);
  archRing(rightStamp, {
    center: CLOISTER_CZ, spring: GRADE + 16, radius: 12, thickness: 3, depth: 4,
    stone: quoinSlate, joint: basaltDark, key: bronzeMetal,
  });
  // South triumphal gable pediment supporting oscillating trophy crest vane
  g.box(MID - 10, PLATE - 2, D_WALL, MID + 10, PLATE + 5, D_WALL + 4, quoinSlate);
  g.box(MID - 4, PLATE + 4, D_WALL + 1, MID + 4, PLATE + 6, D_WALL + 3, bronzeMetal);

  // 5. 8 Windproof Glazed Eternal Lantern Housings (`glassPanes = 8`)
  const glassRecords = [];
  for (const wx of [34, 94]) {
    addLancetHousing(g, 'front', D_WALL, wx, F2_Y + 6, 4, 15, ironDark, bronzeMetal, glassRecords);
    addLancetHousing(g, 'rear', C, wx, F2_Y + 6, 4, 15, ironDark, bronzeMetal, glassRecords);
  }
  for (const wz of [30, 82]) {
    addLancetHousing(g, 'left', A, wz, F2_Y + 6, 4, 15, ironDark, bronzeMetal, glassRecords);
    addLancetHousing(g, 'right', B, wz, F2_Y + 6, 4, 15, ironDark, bronzeMetal, glassRecords);
  }

  // 6. Central Dark-Iron & Bronze Expedition Stele (rises from Floor 1 through Roof to y=108)
  g.box(MID - 8, GRADE, CLOISTER_CZ - 8, MID + 8, GRADE + 8, CLOISTER_CZ + 8, basaltDark);
  g.box(MID - 6, GRADE + 8, CLOISTER_CZ - 6, MID + 6, GRADE + 10, CLOISTER_CZ + 6, bronzeMetal);
  g.box(MID - 5, GRADE + 10, CLOISTER_CZ - 5, MID + 5, 107, CLOISTER_CZ + 5, ironDark);
  // Bronze runic bands & glowing expedition oath core on the stele (>= 2x2x2 emissive_glow)
  for (const ry of [24, 52, 96, 106]) {
    g.box(MID - 6, ry, CLOISTER_CZ - 6, MID + 6, ry + 1, CLOISTER_CZ + 6, bronzeMetal);
  }
  g.box(MID - 2, 16, CLOISTER_CZ + 4, MID + 2, 22, CLOISTER_CZ + 6, 0xffb85c, 'emissive_glow');
  g.box(MID - 2, 16, CLOISTER_CZ - 6, MID + 2, 22, CLOISTER_CZ - 4, 0xffb85c, 'emissive_glow');

  // 7. Solid Watertight Snow-Laden Slate Pavilion Pyramid Roof (y = PLATE..92) + Colossal Ivory Megafauna Skull & Horns
  const halfX = Math.floor((B - A) * 0.5);
  const halfZ = Math.floor((D_WALL - C) * 0.5);
  for (let dy = 0; dy <= RISE; dy += 1) {
    const t = dy / RISE;
    const ix = Math.round(t * (halfX - 8));
    const iz = Math.round(t * (halfZ - 8));
    const x0 = A - 3 + ix;
    const x1 = B + 3 - ix;
    const z0 = C - 3 + iz;
    const z1 = D_WALL + 3 - iz;
    const col = (dy % 6 === 0) ? snowCap : slateRoof;
    g.box(x0, PLATE + dy, z0, x1, PLATE + dy + 1, z1, col);
    // Iron-ribbed corner hips
    g.box(x0, PLATE + dy, z0, x0 + 2, PLATE + dy + 1, z0 + 2, ironMid);
    g.box(x1 - 2, PLATE + dy, z0, x1, PLATE + dy + 1, z0 + 2, ironMid);
    g.box(x0, PLATE + dy, z1 - 2, x0 + 2, PLATE + dy + 1, z1, ironMid);
    g.box(x1 - 2, PLATE + dy, z1 - 2, x1, PLATE + dy + 1, z1, ironMid);
  }
  // Colossal Sculpted Ivory Megafauna Skull & Sweeping Twin Horns facing +Z atop the stele roof plinth
  g.box(MID - 6, 93, CLOISTER_CZ + 5, MID + 6, 101, CLOISTER_CZ + 13, ivoryBone);
  g.box(MID - 4, 92, CLOISTER_CZ + 13, MID + 4, 97, CLOISTER_CZ + 17, ivoryBone);
  g.box(MID - 5, 97, CLOISTER_CZ + 12, MID - 3, 99, CLOISTER_CZ + 14, basaltDark); // left eye socket
  g.box(MID + 3, 97, CLOISTER_CZ + 12, MID + 5, 99, CLOISTER_CZ + 14, basaltDark); // right eye socket
  // Sweeping twin ivory horns curving outward & upward
  for (let h = 0; h < 12; h += 1) {
    const hx = 6 + h;
    const hy = 98 + Math.round(h * 0.85);
    const hz = CLOISTER_CZ + 9 + Math.round(Math.sin(h * 0.25) * 4);
    g.box(MID - hx - 1, hy, hz - 1, MID - hx + 1, hy + 2, hz + 1, ivoryBone);
    g.box(MID + hx - 1, hy, hz - 1, MID + hx + 1, hy + 2, hz + 1, ivoryBone);
  }
  // Crossed giant forged-iron hunting spears behind the skull
  for (let s = -12; s <= 12; s += 1) {
    g.box(MID + s, 96 + Math.round(s * 0.5), CLOISTER_CZ - 7, MID + s + 1, 97 + Math.round(s * 0.5), CLOISTER_CZ - 6, ironMid);
    g.box(MID + s, 96 - Math.round(s * 0.5), CLOISTER_CZ - 7, MID + s + 1, 97 - Math.round(s * 0.5), CLOISTER_CZ - 6, ironMid);
  }

  // 8. Interior Oath Lectern (1F) & Hunter Trophy Relic Vault (2F)
  g.box(80, GRADE + 1, 32, 92, GRADE + 9, 39, basaltDark);
  g.box(79, GRADE + 10, 31, 93, GRADE + 10, 40, bronzeMetal);
  g.box(86, F2_Y + 1, 22, 98, F2_Y + 9, 30, darkTimber);
  g.box(86, F2_Y + 5, 21, 98, F2_Y + 6, 31, bronzeMetal);

  // 9. Four Corner Blazing Eternal Fire Braziers & Twin South Snowmelt Purification Basins
  for (const [bx, bz] of [[14, 14], [114, 14], [14, 106], [114, 106]]) {
    addEternalBrazier(g, bx, GRADE, bz, basaltDark, ironDark, bronzeMetal);
  }
  for (const [x0, x1] of [[WBASIN_X0, WBASIN_X1], [EBASIN_X0, EBASIN_X1]]) {
    g.box(x0 - 2, 0, BASIN_Z0 - 2, x1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, basaltDark);
    g.clearBox(x0, BASIN_FLOOR_Y, BASIN_Z0, x1, BASIN_RIM_Y + 2, BASIN_Z1);
    g.box(x0 - 2, BASIN_RIM_Y, BASIN_Z0 - 2, x1 + 2, BASIN_RIM_Y, BASIN_Z0 - 1, quoinSlate);
    g.box(x0 - 2, BASIN_RIM_Y, BASIN_Z1 + 1, x1 + 2, BASIN_RIM_Y, BASIN_Z1 + 2, quoinSlate);
    const fx = Math.round((x0 + x1) * 0.5);
    g.box(fx - 2, GRADE + 1, BASIN_Z0 - 4, fx + 2, BASIN_RIM_Y + 6, BASIN_Z0 - 1, basaltWall);
    g.box(fx - 1, BASIN_RIM_Y + 4, BASIN_Z0 - 1, fx + 1, BASIN_RIM_Y + 5, BASIN_Z0 + 2, bronzeMetal);
  }

  // 10. 8 Ironthorn Crimson & Frost-Silver Hunt Banners (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: MID - 16, y: F2_Y + 20, z: D_WALL + 3, w: 0.68, h: 1.65, tint: 0x8e2428, phase: 0.2 },
    { axis: 'z', x: MID + 16, y: F2_Y + 20, z: D_WALL + 3, w: 0.68, h: 1.65, tint: 0xcad8e6, phase: 1.0 },
    { axis: 'z', x: MID - 16, y: F2_Y + 20, z: C - 3, w: 0.68, h: 1.65, tint: 0xcad8e6, phase: 1.8 },
    { axis: 'z', x: MID + 16, y: F2_Y + 20, z: C - 3, w: 0.68, h: 1.65, tint: 0x8e2428, phase: 2.6 },
    { axis: 'x', x: A - 3, y: F2_Y + 20, z: CLOISTER_CZ - 16, w: 0.68, h: 1.65, tint: 0x8e2428, phase: 0.6 },
    { axis: 'x', x: A - 3, y: F2_Y + 20, z: CLOISTER_CZ + 16, w: 0.68, h: 1.65, tint: 0xcad8e6, phase: 1.4 },
    { axis: 'x', x: B + 3, y: F2_Y + 20, z: CLOISTER_CZ - 16, w: 0.68, h: 1.65, tint: 0xcad8e6, phase: 2.2 },
    { axis: 'x', x: B + 3, y: F2_Y + 20, z: CLOISTER_CZ + 16, w: 0.68, h: 1.65, tint: 0x8e2428, phase: 3.1 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > CLOISTER_CZ ? D_WALL : C;
      g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z + 1, ironDark);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), ironDark);
    } else {
      const xWall = b.x < MID ? A : B;
      g.box(b.x - 1, b.y, b.z - 3, b.x + 1, b.y + 1, b.z + 3, ironDark);
      g.box(Math.min(xWall, b.x), b.y, b.z - 1, Math.max(xWall, b.x), b.y + 1, b.z + 1, ironDark);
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
        tint: 0xffd28a,
        opacity: 0.44,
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

  // Strict v2 waterLayout (2 snowmelt purification basins + 2 bronze wolf-spout pour flows)
  const makeBasin = (pid, x0, x1) => Object.freeze({
    id: pid,
    outlineXZ: Object.freeze([
      Object.freeze([toX(x0 + 0.5), toZ(BASIN_Z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(BASIN_Z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(BASIN_Z1 + 0.5)]),
      Object.freeze([toX(x0 + 0.5), toZ(BASIN_Z1 + 0.5)]),
    ]),
    bottomY: toY(BASIN_FLOOR_Y),
    levelY: toY(BASIN_LEVEL_Y),
    rimY: toY(BASIN_RIM_Y),
    waveM: 0.02,
  });
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      makeBasin('west_purification_basin', WBASIN_X0, WBASIN_X1),
      makeBasin('east_purification_basin', EBASIN_X0, EBASIN_X1),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'west_wolf_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(34), toY(BASIN_RIM_Y + 4), toZ(BASIN_Z0 + 1)]),
        receiver: 'west_purification_basin',
        landingXZ: Object.freeze([toX(34), toZ(BASIN_Z0 + 3)]),
        widthM: 0.16,
      }),
      Object.freeze({
        id: 'east_wolf_spout_pour',
        kind: 'pour',
        source: Object.freeze([toX(94), toY(BASIN_RIM_Y + 4), toZ(BASIN_Z0 + 1)]),
        receiver: 'east_purification_basin',
        landingXZ: Object.freeze([toX(94), toZ(BASIN_Z0 + 3)]),
        widthM: 0.16,
      }),
    ]),
  });

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Stele Runic Iron-and-Bronze Crown (10x12x10)
  const crownGrid = new VoxelCraftGrid(10, 12, 10, { voxelSizeMeters: VS });
  crownGrid.box(3, 0, 3, 6, 4, 6, ironDark);
  crownGrid.box(4, 5, 4, 5, 11, 5, bronzeMetal);
  crownGrid.box(1, 5, 4, 8, 6, 5, bronzeMetal);
  crownGrid.box(4, 5, 1, 5, 6, 8, bronzeMetal);
  const crownPivot = Object.freeze([toX(MID), toY(108), toZ(CLOISTER_CZ)]);

  // Sub-mesh B: Oscillating South Pediment Hunting-Horn Crest Vane (10x10x4)
  const vaneGrid = new VoxelCraftGrid(10, 10, 4, { voxelSizeMeters: VS });
  vaneGrid.box(4, 0, 1, 5, 9, 2, ironDark);
  vaneGrid.box(1, 5, 1, 8, 6, 2, bronzeMetal);
  vaneGrid.box(0, 7, 1, 1, 9, 2, ivoryBone);
  vaneGrid.box(8, 7, 1, 9, 9, 2, ivoryBone);
  const vanePivot = Object.freeze([toX(MID), toY(PLATE + 6), toZ(D_WALL + 2)]);

  // Sub-mesh C: Operable Wrought-Iron & Bronze Memorial Oath Gate Leaf (10x24x2)
  const gateGrid = new VoxelCraftGrid(10, 24, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 1, 23, 1, ironDark);
  gateGrid.box(8, 0, 0, 9, 23, 1, ironDark);
  gateGrid.box(0, 0, 0, 9, 2, 1, ironDark);
  gateGrid.box(0, 21, 0, 9, 23, 1, bronzeMetal);
  gateGrid.box(4, 3, 0, 5, 20, 1, ironMid);
  gateGrid.box(2, 11, 0, 7, 12, 1, bronzeMetal);
  const gatePivot = Object.freeze([toX(MID - 12), toY(GRADE + 1), toZ(D_WALL + 1)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: crownPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.76,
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

  const crownNode = buildKineticSubNode(CROWN_NODE, crownGrid, crownPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);
  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    crownNode,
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
