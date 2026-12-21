/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_silvermirror_moon_pavilion.js
 * Session 2 Unified Variant B (VS = 0.0625m) Building Upgrade:
 * `c9_cap_wb_silvermirror_moon_pavilion` - 映月临湖亭
 * (Silvermirror Lakeside Moon Pavilion).
 *
 * Whitebirch Lakeside Pavilion Architecture & Upgrades:
 *  - Two-story double-eave whitebirch-and-marble lakeside moon-viewing pavilion scaled S = 1.6
 *    to VS = 0.0625m (1/16m), front +Z:
 *      * Grounded bluestone lakeside terrace plinth (`bufMinY = 0`, `groundOffsetY = 0`) with
 *        four cardinal causeway approaches, openwork crescent-moon arches (`archRing`),
 *        stepped piers (`steppedPier`), leaf-scroll balustrades, and 3 recessed dry-laid
 *        moon-mirror reflecting basins paired with dry `fluidContainers` + `fluidSources`
 *        (3 closed-shell basins + 3 silver-spout sources, zero static water voxels).
 *      * Walkable Floor 1 Moon-Viewing Court connected by a continuous 58-step smooth
 *        white-marble staircase (`levels_disconnected = false`) to Floor 2 Starlight Gallery
 *        and 24-slot moon-tea & incense archive chest.
 *      * Solid watertight double-eave silver-teal octagonal pavilion roof, glowing star-moon
 *        lantern cupola (`emissive_rune` + `emissive_glow` >= 2x2x2, 12 `glassPanes`), 8 silk
 *        moonlight veil banners (`clothParts`), rotating `moon_armillary_finial`, oscillating
 *        `lakeside_wind_chime`, and operable `pavilion_lattice_gate` (`mode: 'actuator'`).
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

export const entryId = 'c9_cap_wb_silvermirror_moon_pavilion';

const VS = 0.0625; // 1/16m per voxel (S = 1.6 from 0.10m)
const S = 1.6;
const sc = (v) => Math.round(v * S);

const W = 206;
const H = 218;
const D = 206;

const MID = sc(64); // 102
const A = sc(28); // 45 Pavilion West wall x
const B = sc(100); // 160 Pavilion East wall x
const C = sc(28); // 45 Pavilion North wall z
const D_WALL = sc(100); // 160 Pavilion South front wall z (+Z)

const GRADE = sc(2); // 3 Lakeside plinth top at y=3 (0.1875m), solid to y=0
const F2_Y = sc(38); // 61 Floor 2 starlight gallery top at y=61 (3.8125m)
const PLATE = sc(66); // 106 Upper roof eaves at y=106 (6.625m)

// 3 recessed dry-laid moon-mirror pools (zero static water voxels)
const CPOOL_X0 = sc(56); // 90
const CPOOL_X1 = sc(72); // 115
const CPOOL_Z0 = sc(56); // 90
const CPOOL_Z1 = sc(72); // 115

const WCANAL_X0 = sc(14); // 22
const WCANAL_X1 = sc(22); // 35
const ECANAL_X0 = sc(106); // 170
const ECANAL_X1 = sc(114); // 182
const CANAL_Z0 = sc(32); // 51
const CANAL_Z1 = sc(96); // 154

const POOL_FLOOR_Y = sc(1); // 2
const POOL_LEVEL_Y = sc(4); // 6
const POOL_RIM_Y = sc(6); // 10

const ARMILLARY_NODE = 'moon_armillary_finial';
const CHIME_NODE = 'lakeside_wind_chime';
const GATE_NODE = 'pavilion_lattice_gate';

const nToX = (x) => +((x - MID) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID) * VS).toFixed(4);

const ARMILLARY_PIVOT = Object.freeze([nToX(MID), nToY(sc(114)), nToZ(MID)]);
const CHIME_PIVOT = Object.freeze([nToX(MID + sc(14)), nToY(sc(24)), nToZ(D_WALL + sc(4))]);
const GATE_PIVOT = Object.freeze([nToX(MID - sc(12)), nToY(GRADE + 1), nToZ(D_WALL + 2)]);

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
    node: ARMILLARY_NODE,
    kind: 'crescent_moon_armillary',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: ARMILLARY_PIVOT,
    speed: 0.22,
  }),
  Object.freeze({
    node: CHIME_NODE,
    kind: 'silver_moon_wind_chime',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: CHIME_PIVOT,
    speed: 0.9,
    amplitude: 0.16,
  }),
  Object.freeze({
    node: GATE_NODE,
    kind: 'birch_silver_lattice_gate',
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
  buildingRole: 'lakeside_pavilion',
  storageProfile: Object.freeze({
    kind: 'moon_tea_and_incense_archive',
    slots: 24,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'socket_pavilion_south_arch',
      'door',
      nToX(MID), 0.2, nToZ(D_WALL + sc(12)),
      nToX(MID), 0.2, nToZ(D_WALL),
      nToX(MID), 0.2, nToZ(D_WALL - sc(8)),
    ),
    makeSocket(
      'socket_moon_viewing_tea_seat',
      'station',
      nToX(MID), 0.2, nToZ(sc(84)),
      nToX(MID), 0.9, nToZ(sc(76)),
      nToX(MID), 0.2, nToZ(sc(86)),
    ),
    makeSocket(
      'socket_lakeside_tea_bar',
      'counter',
      nToX(sc(82)), 0.2, nToZ(sc(50)),
      nToX(sc(82)), 1.1, nToZ(sc(42)),
      nToX(sc(82)), 0.2, nToZ(sc(52)),
    ),
    makeSocket(
      'socket_central_moon_mirror_basin',
      'water',
      nToX(MID), 0.2, nToZ(sc(78)),
      nToX(MID), 0.5, nToZ(sc(72)),
      nToX(MID), 0.2, nToZ(sc(80)),
    ),
    makeSocket(
      'socket_west_lakeside_canal',
      'water',
      nToX(sc(26)), 0.2, nToZ(MID),
      nToX(sc(20)), 0.5, nToZ(MID),
      nToX(sc(27)), 0.2, nToZ(MID),
    ),
    makeSocket(
      'socket_moon_tea_archive',
      'storage',
      nToX(sc(78)), 3.8, nToZ(sc(44)),
      nToX(sc(84)), 4.4, nToZ(sc(36)),
      nToX(sc(76)), 3.8, nToZ(sc(46)),
    ),
    makeSocket(
      'socket_armillary_control',
      'control',
      nToX(MID), 3.8, nToZ(MID + sc(12)),
      ARMILLARY_PIVOT[0], ARMILLARY_PIVOT[1], ARMILLARY_PIVOT[2],
      nToX(MID), 3.8, nToZ(MID + sc(14)),
      ARMILLARY_NODE,
    ),
    makeSocket(
      'socket_lattice_gate_control',
      'control',
      nToX(MID - sc(16)), 0.2, nToZ(D_WALL + sc(6)),
      GATE_PIVOT[0], GATE_PIVOT[1] + 1.0, GATE_PIVOT[2],
      nToX(MID - sc(18)), 0.2, nToZ(D_WALL + sc(8)),
      GATE_NODE,
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_pavilion_south_arch',
      kind: 'door',
      socket: 'socket_pavilion_south_arch',
      at: Object.freeze([nToX(MID), 0.2, nToZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'station_moon_viewing_tea_seat',
      kind: 'station',
      domain: 'tea_ceremony',
      socket: 'socket_moon_viewing_tea_seat',
      at: Object.freeze([nToX(MID), 0.9, nToZ(sc(76))]),
    }),
    Object.freeze({
      id: 'counter_lakeside_tea_bar',
      kind: 'counter',
      socket: 'socket_lakeside_tea_bar',
      at: Object.freeze([nToX(sc(82)), 1.1, nToZ(sc(42))]),
    }),
    Object.freeze({
      id: 'water_central_moon_mirror_basin',
      kind: 'water',
      socket: 'socket_central_moon_mirror_basin',
      at: Object.freeze([nToX(MID), 0.5, nToZ(sc(72))]),
    }),
    Object.freeze({
      id: 'water_west_lakeside_canal',
      kind: 'water',
      socket: 'socket_west_lakeside_canal',
      at: Object.freeze([nToX(sc(20)), 0.5, nToZ(MID)]),
    }),
    Object.freeze({
      id: 'storage_moon_tea_archive',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['tea', 'incense', 'scroll', 'lantern', 'relic']),
      socket: 'socket_moon_tea_archive',
      at: Object.freeze([nToX(sc(84)), 4.4, nToZ(sc(36))]),
    }),
    Object.freeze({
      id: 'control_moon_armillary_finial',
      kind: 'control',
      node: ARMILLARY_NODE,
      socket: 'socket_armillary_control',
      at: ARMILLARY_PIVOT,
    }),
    Object.freeze({
      id: 'control_pavilion_lattice_gate',
      kind: 'control',
      node: GATE_NODE,
      socket: 'socket_lattice_gate_control',
      at: GATE_PIVOT,
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'central_moon_mirror_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 1225,
    spillRimY: nToY(POOL_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'central_moon_mirror_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: nToX(MID), y: nToY(POOL_RIM_Y), z: nToZ(MID) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.8125,
      }),
      Object.freeze({
        id: 'central_lotus_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nToX(MID), y: nToY(POOL_RIM_Y + sc(6)), z: nToZ(MID + 2) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
  Object.freeze({
    id: 'west_lakeside_canal',
    closedShell: true,
    initialMass: 0,
    capacityL: 2844,
    spillRimY: nToY(POOL_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'west_lakeside_canal_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: nToX((WCANAL_X0 + WCANAL_X1) * 0.5),
          y: nToY(POOL_RIM_Y),
          z: nToZ((CANAL_Z0 + CANAL_Z1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4375,
      }),
      Object.freeze({
        id: 'west_canal_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nToX(sc(18)), y: nToY(POOL_RIM_Y + sc(4)), z: nToZ(CANAL_Z0 + 2) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
  Object.freeze({
    id: 'east_lakeside_canal',
    closedShell: true,
    initialMass: 0,
    capacityL: 2641,
    spillRimY: nToY(POOL_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_lakeside_canal_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: nToX((ECANAL_X0 + ECANAL_X1) * 0.5),
          y: nToY(POOL_RIM_Y),
          z: nToZ((CANAL_Z0 + CANAL_Z1) * 0.5),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.4063,
      }),
      Object.freeze({
        id: 'east_canal_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: nToX(sc(110)), y: nToY(POOL_RIM_Y + sc(4)), z: nToZ(CANAL_Z0 + 2) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'central_lotus_pour',
    kind: 'water',
    containerId: 'central_moon_mirror_basin',
    localPos: Object.freeze({ x: nToX(MID), y: nToY(POOL_RIM_Y + sc(6)), z: nToZ(MID + 2) }),
    direction: Object.freeze({ x: 0, y: -0.9, z: 0.4359 }),
    flowRateLs: 1.5,
    radiusM: 0.08,
  }),
  Object.freeze({
    id: 'west_canal_pour',
    kind: 'water',
    containerId: 'west_lakeside_canal',
    localPos: Object.freeze({ x: nToX(sc(18)), y: nToY(POOL_RIM_Y + sc(4)), z: nToZ(CANAL_Z0 + 2) }),
    direction: Object.freeze({ x: 0, y: -0.85, z: 0.5268 }),
    flowRateLs: 1.5,
    radiusM: 0.08,
  }),
  Object.freeze({
    id: 'east_canal_pour',
    kind: 'water',
    containerId: 'east_lakeside_canal',
    localPos: Object.freeze({ x: nToX(sc(110)), y: nToY(POOL_RIM_Y + sc(4)), z: nToZ(CANAL_Z0 + 2) }),
    direction: Object.freeze({ x: 0, y: -0.85, z: 0.5268 }),
    flowRateLs: 1.5,
    radiusM: 0.08,
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  shortName: 'silvermirror_moon_pavilion',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: 0,
  levels: Object.freeze([0.1875, 3.8125]),
  fluidContainers,
  fluidSources,
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([0.1875, 3.8125]),
  storyHeightsMeters: Object.freeze([3.4, 2.8]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'silvermirror_moon_viewing_court',
      name: '一层映月临湖清茶中庭',
      floor: 0,
      floorY: 0.1875,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + sc(4)), y: 0.1875, z: nToZ(C + sc(4)) }),
        max: Object.freeze({ x: nToX(B - sc(4)), y: 3.6, z: nToZ(D_WALL - sc(4)) }),
      }),
    }),
    Object.freeze({
      id: 'upper_starlight_moon_gallery',
      name: '二层星月花窗观湖阁',
      floor: 1,
      floorY: 3.8125,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + sc(4)), y: 3.8125, z: nToZ(C + sc(4)) }),
        max: Object.freeze({ x: nToX(B - sc(4)), y: 6.625, z: nToZ(D_WALL - sc(4)) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_skiff_pier_arch',
      face: 'front',
      position: Object.freeze({ x: nToX(MID), y: 0.1875, z: nToZ(D_WALL) }),
      widthM: 2.6,
      heightM: 3.0,
    }),
    Object.freeze({
      id: 'north_garden_bridge_arch',
      face: 'rear',
      position: Object.freeze({ x: nToX(MID), y: 0.1875, z: nToZ(C) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'west_lakeside_arch',
      face: 'left',
      position: Object.freeze({ x: nToX(A), y: 0.1875, z: nToZ(MID) }),
      widthM: 2.2,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'east_lakeside_arch',
      face: 'right',
      position: Object.freeze({ x: nToX(B), y: 0.1875, z: nToZ(MID) }),
      widthM: 2.2,
      heightM: 2.8,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_moon_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(sc(39)), y: 0.1875, z: nToZ(sc(78)) }),
      end: Object.freeze({ x: nToX(sc(39)), y: 3.8125, z: nToZ(sc(43)) }),
      widthM: 1.1,
    }),
  ]),
  fluidContainers,
  fluidSources,
});

// ---- Helpers ----
function qPaint(surface, hex) {
  const fn = paint(surface, hex);
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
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

function addMoonTransomWindow(g, face, plane, uCenter, vBase, halfW, winH, birchFn, silverFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 6, plane + dir * 3);
    const zOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(u0 + 2, vBase + 2, zIn, u1 - 2, vTop - 2, zOut);
    g.box(u0 - 2, vBase - 1, plane, u1 + 2, vBase + 1, plane + dir * 3, birchFn);
    g.box(u0 - 2, vTop - 1, plane, u1 + 2, vTop + 2, plane + dir * 3, silverFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 2, birchFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 2, birchFn);
    g.box(uCenter, vBase + 2, plane, uCenter, vTop - 2, plane, silverFn);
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
    g.box(plane, vBase - 1, u0 - 2, plane + dir * 3, vBase + 1, u1 + 2, birchFn);
    g.box(plane, vTop - 1, u0 - 2, plane + dir * 3, vTop + 2, u1 + 2, silverFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 2, vTop, u0 + 1, birchFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 2, vTop, u1 + 1, birchFn);
    g.box(plane, vBase + 2, uCenter, plane, vTop - 2, uCenter, silverFn);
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

function addLakesideLantern(g, x, yBase, z, marbleFn, silverFn) {
  g.box(x - 2, yBase, z - 2, x + 2, yBase + sc(7), z + 2, marbleFn);
  g.box(x - 3, yBase + sc(7), z - 3, x + 3, yBase + sc(8), z + 3, silverFn);
  // >= 2x2x2 warm moonlight lantern core
  g.box(x - 2, yBase + sc(9), z - 2, x + 2, yBase + sc(11), z + 2, 0xffe8a8, 'emissive_glow');
  g.box(x - 3, yBase + sc(12), z - 3, x + 3, yBase + sc(12) + 1, z + 3, silverFn);
  g.box(x - 1, yBase + sc(13), z - 1, x + 1, yBase + sc(14), z + 1, silverFn);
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);

  // Immediately evaluated paint() shaders using Whitebirch Silvermirror Moon Pavilion palette
  const bluestone = qPaint('ashlar', 0x7b8994);
  const bluestoneDark = qPaint('ashlar', 0x62707c);
  const whiteMarble = qPaint('ashlar', 0xe2e8ee);
  const marbleWarm = qPaint('ashlar', 0xd6dfe6);
  const palePlaster = qPaint('plaster', 0xf0f4f7);
  const whiteBirch = qPaint('timber', 0xd9d2c4);
  const birchCream = paint('timber', 0xe6dfd2);
  const warmBirch = qPaint('timber', 0x9b866d);
  const moonTile = qPaint('tile', 0x3e6674);
  const moonTileLight = qPaint('tile', 0x558494);
  const moonTileDeep = qPaint('tile', 0x2e515e);
  const silverMetal = paint('metal', 0xb8c8d4);
  const silverBright = paint('metal', 0xcfe0ec);
  const paleGold = paint('metal', 0xc7b278);
  const goldMuted = paint('metal', 0xa8925a);

  // 1. Grounded Lakeside Bluestone Terrace Plinth (y = 0..GRADE)
  g.box(sc(10), 0, sc(10), sc(118), GRADE, sc(118), bluestone);
  g.box(sc(12), GRADE, sc(12), sc(116), GRADE, sc(116), whiteMarble);
  // South skiff-pier mooring steps leading up from the lake
  g.box(MID - sc(14), 0, sc(118), MID + sc(14), GRADE - 1, sc(122), bluestoneDark);

  // 2. Two-Story Whitebirch & Marble Moon Pavilion Shell (x = A..B, z = C..D_WALL)
  const wallT = sc(4); // 6
  g.box(A, GRADE, C, B, GRADE + sc(12), D_WALL, bluestone);
  g.box(A, GRADE + sc(12) + 1, C, B, F2_Y, D_WALL, palePlaster);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, palePlaster);
  // Carve Floor 1 Moon-Viewing Court & Floor 2 Starlight Gallery
  g.clearBox(A + wallT, GRADE + 1, C + wallT, B - wallT, F2_Y - 3, D_WALL - wallT);
  g.box(A + wallT, GRADE, C + wallT, B - wallT, GRADE, D_WALL - wallT, whiteMarble);
  g.clearBox(A + wallT, F2_Y + 1, C + wallT, B - wallT, PLATE - 3, D_WALL - wallT);
  // Floor 2 marble-and-birch deck
  g.box(A + wallT, F2_Y - 3, C + wallT, B - wallT, F2_Y, D_WALL - wallT, whiteMarble);
  g.box(A + wallT, F2_Y - 3, C + wallT, B - wallT, F2_Y - 3, D_WALL - wallT, warmBirch);

  // 3. Continuous Smooth 58-Step White-Marble Staircase (Floor 1 y=3 -> Floor 2 y=61)
  // West interior bay rising Northward z = 125..68 -> open North landing z = 51..67
  const stX0 = sc(34); // 54
  const stX1 = sc(44); // 70
  const stStartZ = sc(78); // 125
  const totalSteps = F2_Y - GRADE; // 58
  const stEndZ = stStartZ - totalSteps + 1; // 68
  g.clearBox(stX0 - 1, F2_Y - 4, stEndZ, stX1 + 1, F2_Y + sc(26), stStartZ + 3);
  g.clearBox(stX0 - 1, F2_Y + 1, C + wallT, stX1 + 1, F2_Y + sc(26), stEndZ);
  for (let s = 0; s < totalSteps; s += 1) {
    const syTop = GRADE + s + 1; // 4..61
    const sz = stStartZ - s; // 125 down to 68
    g.box(stX0, GRADE + 1, sz, stX1, syTop, sz, bluestoneDark);
    g.box(stX0, syTop, sz, stX1, syTop, sz, (s & 1) ? whiteMarble : birchCream);
  }
  // Stairwell silver-and-birch guardrail on East & South edges, leaving North landing open
  const railZ1 = stStartZ + 3;
  const railX = stX1 + 1;
  g.box(stX0 - 1, F2_Y + 1, railZ1, railX + 1, F2_Y + 11, railZ1 + 1, whiteBirch);
  g.clearBox(stX0 + 1, F2_Y + 3, railZ1, railX - 1, F2_Y + 8, railZ1 + 1);
  g.box(railX, F2_Y + 1, stEndZ + 1, railX + 1, F2_Y + 11, railZ1, whiteBirch);
  g.clearBox(railX, F2_Y + 3, stEndZ + 4, railX + 1, F2_Y + 8, railZ1 - 3);
  g.box(railX, F2_Y + 11, stEndZ + 1, railX + 1, F2_Y + 11, railZ1 + 1, silverBright);

  // 4. Four-Sided Crescent-Moon Arch Relief, Stepped Whitebirch Piers & Lower Double-Eave Skirt
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const piers = [A + 5, MID - sc(15), MID + sc(15), B - 5];
  for (const stamp of [frontStamp, rearStamp, leftStamp, rightStamp]) {
    stamp(A, GRADE + sc(11), 0, B, GRADE + sc(12) + 1, 3, marbleWarm);
    stamp(A, F2_Y - 2, 0, B, F2_Y + 2, 4, birchCream);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, birchCream);
    for (const u of piers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + sc(13), half: 4, stone: bluestoneDark, trim: whiteMarble });
      steppedPier(stamp, { center: u, base: GRADE + sc(14), spring: PLATE - 3, half: 3, stone: whiteBirch, trim: silverBright });
    }
  }

  // Hollow 4 cardinal crescent-moon arches
  const sRad = sc(13); // 21
  const nRad = sc(12); // 19
  const sideRad = sc(11); // 18
  g.clearBox(MID - sRad, GRADE + 1, D_WALL - 7, MID + sRad, GRADE + sc(30), D_WALL + 7);
  archRing(frontStamp, {
    center: MID, spring: GRADE + sc(17), radius: sRad, thickness: 4, depth: 4,
    stone: whiteMarble, joint: birchCream, key: silverBright,
  });
  g.clearBox(MID - nRad, GRADE + 1, C - 7, MID + nRad, GRADE + sc(28), C + 7);
  archRing(rearStamp, {
    center: MID, spring: GRADE + sc(16), radius: nRad, thickness: 4, depth: 4,
    stone: whiteMarble, joint: birchCream, key: silverBright,
  });
  g.clearBox(A - 7, GRADE + 1, MID - sideRad, A + 7, GRADE + sc(28), MID + sideRad);
  archRing(leftStamp, {
    center: MID, spring: GRADE + sc(16), radius: sideRad, thickness: 4, depth: 4,
    stone: whiteMarble, joint: birchCream, key: silverBright,
  });
  g.clearBox(B - 7, GRADE + 1, MID - sideRad, B + 7, GRADE + sc(28), MID + sideRad);
  archRing(rightStamp, {
    center: MID, spring: GRADE + sc(16), radius: sideRad, thickness: 4, depth: 4,
    stone: whiteMarble, joint: birchCream, key: silverBright,
  });

  // Sweeping Lower Double-Eave Skirt around the 2F perimeter
  for (let s = 0; s < 8; s += 1) {
    const out = 10 - s;
    const col = s === 0 ? silverBright : (s === 4 ? moonTileDeep : moonTile);
    g.box(A - out, F2_Y - 2 + s, D_WALL + 1, B + out, F2_Y - 1 + s, D_WALL + out, col);
    g.box(A - out, F2_Y - 2 + s, C - out, B + out, F2_Y - 1 + s, C - 1, col);
    g.box(A - out, F2_Y - 2 + s, C - out, A - 1, F2_Y - 1 + s, D_WALL + out, col);
    g.box(B + 1, F2_Y - 2 + s, C - out, B + out, F2_Y - 1 + s, D_WALL + out, col);
  }
  // Projecting silver chime bracket under South eave
  g.box(MID + sc(13), sc(33), D_WALL, MID + sc(15), sc(34), D_WALL + sc(5), silverMetal);
  g.box(MID + sc(14), sc(31), D_WALL + sc(4), MID + sc(14) + 1, sc(33), D_WALL + sc(4) + 1, silverMetal);

  // 5. Recessed Star-Moon Glazed Transom Windows (`glassPanes = 8` on 2F + 4 on Cupola = 12)
  const glassRecords = [];
  for (const u of [sc(40), sc(88)]) {
    addMoonTransomWindow(g, 'front', D_WALL, u, F2_Y + sc(7), sc(4), sc(15), whiteBirch, silverMetal, glassRecords);
    addMoonTransomWindow(g, 'rear', C, u, F2_Y + sc(7), sc(4), sc(15), whiteBirch, silverMetal, glassRecords);
    addMoonTransomWindow(g, 'left', A, u, F2_Y + sc(7), sc(4), sc(15), whiteBirch, silverMetal, glassRecords);
    addMoonTransomWindow(g, 'right', B, u, F2_Y + sc(7), sc(4), sc(15), whiteBirch, silverMetal, glassRecords);
  }

  // 6. Solid Watertight Upper Double-Eave Octagonal Moon Roof + Starlight Lantern Cupola
  const roofH = sc(26); // 42
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    const rad = Math.max(sc(14), Math.round(sc(42) - t * sc(28)));
    const col = (dy % 10 === 0) ? moonTileLight : (dy % 5 === 0 ? moonTileDeep : moonTile);
    fillOctagon(g, MID, MID, PLATE + dy, PLATE + dy + 1, rad, 0, col);
    if (dy === 0 || dy === roofH) {
      fillOctagon(g, MID, MID, PLATE + dy, PLATE + dy + 1, rad + 2, rad - 1, silverBright);
    }
  }
  // Starlight Lantern Cupola with 4 glowing moonlight-cyan rune cores & 4 glass panes
  const cupY0 = PLATE + roofH; // 148
  const cupY1 = sc(106); // 170
  fillOctagon(g, MID, MID, cupY0, cupY1, sc(13), 0, whiteMarble);
  fillOctagon(g, MID, MID, cupY1 - 3, cupY1, sc(14), 0, silverMetal);
  const cupR = sc(12);
  for (const [lx, lz, axis] of [
    [MID, MID + cupR, 'z'],
    [MID, MID - cupR, 'z'],
    [MID - cupR, MID, 'x'],
    [MID + cupR, MID, 'x'],
  ]) {
    g.box(lx - 3, cupY0 + 4, lz - 3, lx + 3, cupY1 - 5, lz + 3, 0x9eeeff, 'emissive_rune');
    glassRecords.push({ axis, x: lx, y: (cupY0 + cupY1) * 0.5, z: lz, w: 0.4, h: 0.7 });
  }
  // Solid Cupola Cap supporting rotating silver crescent armillary finial
  const capH = sc(7); // 11
  for (let dy = 0; dy <= capH; dy += 1) {
    const rad = Math.max(5, Math.round(sc(14) - dy * 1.5));
    fillOctagon(g, MID, MID, cupY1 + 1 + dy, cupY1 + 1 + dy, rad, 0, dy % 4 === 0 ? silverBright : moonTile);
  }
  const finTop = cupY1 + 1 + capH; // 182
  fillOctagon(g, MID, MID, finTop - 1, finTop, 5, 0, paleGold);

  // 7. 3 Dry-Laid Moon-Mirror Reflecting Basins (closed-shell dry fluidContainers, zero static water voxels)
  g.box(CPOOL_X0 - 3, 0, CPOOL_Z0 - 3, CPOOL_X1 + 3, POOL_RIM_Y, CPOOL_Z1 + 3, whiteMarble);
  g.clearBox(CPOOL_X0, POOL_FLOOR_Y, CPOOL_Z0, CPOOL_X1, POOL_RIM_Y + 3, CPOOL_Z1);
  // Central silver lotus fountain plinth rising out of the center of the moon-mirror basin
  g.box(MID - 3, 0, MID - 3, MID + 3, POOL_RIM_Y + sc(5), MID + 3, marbleWarm);
  g.box(MID - 2, POOL_RIM_Y + sc(5), MID - 2, MID + 2, POOL_RIM_Y + sc(7), MID + 2, silverBright);
  // Twin West & East Lakeside Reflecting Canals
  for (const [x0, x1] of [[WCANAL_X0, WCANAL_X1], [ECANAL_X0, ECANAL_X1]]) {
    g.box(x0 - 3, 0, CANAL_Z0 - 3, x1 + 3, POOL_RIM_Y, CANAL_Z1 + 3, bluestone);
    g.clearBox(x0, POOL_FLOOR_Y, CANAL_Z0, x1, POOL_RIM_Y + 3, CANAL_Z1);
    g.box(x0 - 3, POOL_RIM_Y, CANAL_Z0 - 3, x1 + 3, POOL_RIM_Y, CANAL_Z0 - 1, whiteMarble);
    g.box(x0 - 3, POOL_RIM_Y, CANAL_Z1 + 1, x1 + 3, POOL_RIM_Y, CANAL_Z1 + 3, whiteMarble);
    const fx = Math.round((x0 + x1) * 0.5);
    g.box(fx - 3, GRADE + 1, CANAL_Z0 - sc(4), fx + 3, POOL_RIM_Y + sc(6), CANAL_Z0 - 1, whiteMarble);
    g.box(fx - 2, POOL_RIM_Y + sc(4), CANAL_Z0 - 1, fx + 2, POOL_RIM_Y + sc(5), CANAL_Z0 + 3, silverMetal);
  }

  // 8. Interior Lakeside Tea Bar, Moon-Viewing Bench & 2F Tea Archive Chest
  g.box(sc(76), GRADE + 1, sc(38), sc(88), GRADE + sc(9), sc(45), warmBirch);
  g.box(sc(75), GRADE + sc(10), sc(37), sc(89), GRADE + sc(10) + 1, sc(46), whiteMarble);
  g.box(MID - sc(7), GRADE + 1, sc(76), MID + sc(7), GRADE + sc(6), sc(80), birchCream);
  g.box(sc(78), F2_Y + 1, sc(33), sc(90), F2_Y + sc(9), sc(40), warmBirch);
  g.box(sc(78), F2_Y + sc(5), sc(32), sc(90), F2_Y + sc(6), sc(41), goldMuted);

  // 9. Four Corner Lakeside Moonlight Lantern Bollards (`emissive_glow` >= 2x2x2)
  for (const [lx, lz] of [[sc(18), sc(18)], [sc(110), sc(18)], [sc(18), sc(110)], [sc(110), sc(110)]]) {
    addLakesideLantern(g, lx, GRADE + 1, lz, whiteMarble, silverMetal);
  }

  // 10. 8 Silver-Blue & Moonlight-Cream Ceremonial Veil Banners (`clothParts`, pin: 'top')
  const bannerAnchors = [
    { axis: 'z', x: MID - sc(15), y: F2_Y + sc(21), z: D_WALL + 5, w: 0.66, h: 1.60, tint: 0x4d82a8, phase: 0.2 },
    { axis: 'z', x: MID + sc(15), y: F2_Y + sc(21), z: D_WALL + 5, w: 0.66, h: 1.60, tint: 0xe4eef6, phase: 1.0 },
    { axis: 'z', x: MID - sc(15), y: F2_Y + sc(21), z: C - 5, w: 0.66, h: 1.60, tint: 0xe4eef6, phase: 1.8 },
    { axis: 'z', x: MID + sc(15), y: F2_Y + sc(21), z: C - 5, w: 0.66, h: 1.60, tint: 0x4d82a8, phase: 2.6 },
    { axis: 'x', x: A - 5, y: F2_Y + sc(21), z: MID - sc(15), w: 0.66, h: 1.60, tint: 0x4d82a8, phase: 0.6 },
    { axis: 'x', x: A - 5, y: F2_Y + sc(21), z: MID + sc(15), w: 0.66, h: 1.60, tint: 0xe4eef6, phase: 1.4 },
    { axis: 'x', x: B + 5, y: F2_Y + sc(21), z: MID - sc(15), w: 0.66, h: 1.60, tint: 0xe4eef6, phase: 2.2 },
    { axis: 'x', x: B + 5, y: F2_Y + sc(21), z: MID + sc(15), w: 0.66, h: 1.60, tint: 0x4d82a8, phase: 3.1 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > MID ? D_WALL : C;
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 1, b.z + 1, silverMetal);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), silverMetal);
    } else {
      const xWall = b.x < MID ? A : B;
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 1, b.z + 5, silverMetal);
      g.box(Math.min(xWall, b.x), b.y, b.z - 1, Math.max(xWall, b.x), b.y + 1, b.z + 1, silverMetal);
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
        tint: 0xbae6ff,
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

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (scaled S = 1.6)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Silver & Pale-Gold Crescent Moon Armillary Finial
  const armGrid = new VoxelCraftGrid(sc(10), sc(16), sc(10), { voxelSizeMeters: VS });
  armGrid.box(sc(4), 0, sc(4), sc(5), sc(13), sc(5), silverMetal);
  armGrid.box(sc(1), sc(7), sc(4), sc(8), sc(8), sc(5), paleGold);
  armGrid.box(sc(4), sc(7), sc(1), sc(5), sc(8), sc(8), paleGold);
  armGrid.box(sc(2), sc(12), sc(4), sc(7), sc(13), sc(5), silverBright);
  armGrid.box(sc(2), sc(13), sc(4), sc(3), sc(15), sc(5), silverBright);
  armGrid.box(sc(6), sc(13), sc(4), sc(7), sc(15), sc(5), silverBright);
  const armPivot = Object.freeze([toX(MID), toY(finTop), toZ(MID)]);

  // Sub-mesh B: Oscillating Silver Moonlight Wind-Chime under South Eave
  const chimeGrid = new VoxelCraftGrid(sc(4), sc(8), sc(4), { voxelSizeMeters: VS });
  chimeGrid.box(sc(1), sc(6), sc(1), sc(2), sc(7), sc(2), silverMetal);
  chimeGrid.box(0, sc(1), sc(1), 1, sc(5), sc(2), paleGold);
  chimeGrid.box(sc(3) - 1, sc(1), sc(1), sc(3), sc(5), sc(2), paleGold);
  chimeGrid.box(sc(1), 0, sc(1), sc(2), sc(5), sc(2), silverBright);
  const chimePivot = Object.freeze([toX(MID + sc(14)), toY(sc(24)), toZ(D_WALL + sc(4))]);

  // Sub-mesh C: Operable Whitebirch & Silver Lattice Gate Leaf
  const gateGrid = new VoxelCraftGrid(sc(10), sc(24), sc(2), { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, sc(23), sc(2) - 1, whiteBirch);
  gateGrid.box(sc(8), 0, 0, sc(10) - 1, sc(23), sc(2) - 1, whiteBirch);
  gateGrid.box(0, 0, 0, sc(10) - 1, 3, sc(2) - 1, whiteBirch);
  gateGrid.box(0, sc(21), 0, sc(10) - 1, sc(23), sc(2) - 1, silverMetal);
  gateGrid.box(sc(4), 4, 0, sc(5), sc(20), sc(2) - 1, silverMetal);
  gateGrid.box(sc(2), sc(11), 0, sc(7), sc(12), sc(2) - 1, paleGold);
  const gatePivot = Object.freeze([toX(MID - sc(12)), toY(GRADE + 1), toZ(D_WALL + 2)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: armPivot }),
    Object.freeze({ ...kineticParts[1], pivot: chimePivot }),
    Object.freeze({ ...kineticParts[2], pivot: gatePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.26,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    fluidContainers,
    fluidSources,
    kineticParts: resolvedKineticParts,
  });

  const armNode = buildKineticSubNode(ARMILLARY_NODE, armGrid, armPivot, lodLevel);
  const chimeNode = buildKineticSubNode(CHIME_NODE, chimeGrid, chimePivot, lodLevel);
  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    armNode,
    chimeNode,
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
  fluidContainers,
  fluidSources,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,11.5,11.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.092,0,-2.544],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.092,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.544],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.092,"z":0,"hx":2.2455,"hz":4.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.2655,"z":-2.0915,"hx":2.072,"hz":2.4335,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.2655,"z":2.4535,"hx":2.072,"hz":2.0715,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.092,"z":0,"hx":2.2455,"hz":4.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.2655,"z":0,"hx":2.072,"hz":4.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.7447,0,-2.0915],[1.0223,0,-2.0915]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.2655,0,-0.6314],[2.2655,0,1.2106]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.7447,4.2,0],[1.0223,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.092,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.2655,0,-2.0915]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.2655,0,2.4535]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.092,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.2655,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.544,"hx":4.3375,"hz":1.981,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.3523,"z":2.001,"hx":1.9853,"hz":2.524,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.0053,"z":2.001,"hx":2.3323,"hz":2.524,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.544,"hx":4.3375,"hz":1.981,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.001,"hx":4.3375,"hz":2.524,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.3523,0,-1.3554],[-2.3523,0,0.4866]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.1611,0,2.001],[0.6059,0,2.001]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.3554],[0,4.2,0.4866]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.544]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.3523,0,2.001]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.0053,0,2.001]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.544]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.001]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
