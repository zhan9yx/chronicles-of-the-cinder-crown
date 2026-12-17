/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_silvermirror_moon_pavilion.js
 * Phase 4 Wave P4B07 (Seat neon01) Building Upgrade:
 * `c9_cap_wb_silvermirror_moon_pavilion` - 映月临湖亭
 * (Silvermirror Lakeside Moon Pavilion).
 *
 * Whitebirch Lakeside Pavilion Architecture & Upgrades:
 *  - Two-story double-eave whitebirch-and-marble lakeside moon-viewing pavilion (12.8m x 13.6m
 *    x 12.8m, VS = 0.1m, front +Z):
 *      * Grounded bluestone lakeside terrace plinth (`bufMinY = 0`, `groundOffsetY = 0`) with
 *        four cardinal causeway approaches, openwork crescent-moon arches, leaf-scroll balustrades,
 *        and 3 recessed dry-laid moon-mirror water pools (central reflecting basin + twin lakeside
 *        flanking canals) paired with strict v2 `waterLayout` (3 pools + 3 silver-spout `pour`
 *        flows, zero static water voxels).
 *      * Walkable Floor 1 Moon-Viewing Court (0.2m) with lakeside tea counter and viewing alcove,
 *        connected by a continuous 36-step smooth white-marble staircase (`levels_disconnected = false`)
 *        to Floor 2 Starlight Gallery (3.8m) and 24-slot moon-tea & incense archive chest.
 *      * Solid watertight double-eave silver-teal octagonal pavilion roof, glowing star-moon
 *        lantern cupola (`emissive_rune` + `emissive_glow` >= 2x2x2, 12 `glassPanes`), 8 silk
 *        moonlight veil banners (`clothParts`), rotating `moon_armillary_finial`, oscillating
 *        `lakeside_wind_chime`, and operable `pavilion_lattice_gate` (`mode: 'actuator', travel: 'rotate'`).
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

const VS = 0.1; // 0.10m per voxel
const W = 128;
const H = 136;
const D = 128;

const MID = 64;
const A = 28;      // Pavilion West wall x
const B = 100;     // Pavilion East wall x
const C = 28;      // Pavilion North wall z
const D_WALL = 100;// Pavilion South front wall z (+Z)

const GRADE = 2;  // Lakeside plinth top at y=2 (0.2m), solid to y=0
const F2_Y = 38;  // Floor 2 starlight gallery top at y=38 (3.8m)
const PLATE = 66; // Upper roof eaves at y=66 (6.6m)

// 3 recessed dry-laid moon-mirror pools (zero static water voxels)
const CPOOL_X0 = 56;
const CPOOL_X1 = 72;
const CPOOL_Z0 = 56;
const CPOOL_Z1 = 72;

const WCANAL_X0 = 14;
const WCANAL_X1 = 22;
const ECANAL_X0 = 106;
const ECANAL_X1 = 114;
const CANAL_Z0 = 32;
const CANAL_Z1 = 96;

const POOL_FLOOR_Y = 1;
const POOL_LEVEL_Y = 4;
const POOL_RIM_Y = 6;

const ARMILLARY_NODE = 'moon_armillary_finial';
const CHIME_NODE = 'lakeside_wind_chime';
const GATE_NODE = 'pavilion_lattice_gate';

const nToX = (x) => +((x - MID) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID) * VS).toFixed(4);

const ARMILLARY_PIVOT = Object.freeze([nToX(MID), nToY(114), nToZ(MID)]);
const CHIME_PIVOT = Object.freeze([nToX(MID + 14), nToY(24), nToZ(D_WALL + 4)]);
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
      nToX(MID), 0.2, nToZ(D_WALL + 12),
      nToX(MID), 0.2, nToZ(D_WALL),
      nToX(MID), 0.2, nToZ(D_WALL - 8),
    ),
    makeSocket(
      'socket_moon_viewing_tea_seat',
      'station',
      nToX(MID), 0.2, nToZ(84),
      nToX(MID), 0.9, nToZ(76),
      nToX(MID), 0.2, nToZ(86),
    ),
    makeSocket(
      'socket_lakeside_tea_bar',
      'counter',
      nToX(82), 0.2, nToZ(50),
      nToX(82), 1.1, nToZ(42),
      nToX(82), 0.2, nToZ(52),
    ),
    makeSocket(
      'socket_central_moon_mirror_basin',
      'water',
      nToX(MID), 0.2, nToZ(78),
      nToX(MID), 0.5, nToZ(72),
      nToX(MID), 0.2, nToZ(80),
    ),
    makeSocket(
      'socket_west_lakeside_canal',
      'water',
      nToX(26), 0.2, nToZ(MID),
      nToX(20), 0.5, nToZ(MID),
      nToX(27), 0.2, nToZ(MID),
    ),
    makeSocket(
      'socket_moon_tea_archive',
      'storage',
      nToX(78), 3.8, nToZ(44),
      nToX(84), 4.4, nToZ(36),
      nToX(76), 3.8, nToZ(46),
    ),
    makeSocket(
      'socket_armillary_control',
      'control',
      nToX(MID), 3.8, nToZ(MID + 12),
      ARMILLARY_PIVOT[0], ARMILLARY_PIVOT[1], ARMILLARY_PIVOT[2],
      nToX(MID), 3.8, nToZ(MID + 14),
      ARMILLARY_NODE,
    ),
    makeSocket(
      'socket_lattice_gate_control',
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
      at: Object.freeze([nToX(MID), 0.9, nToZ(76)]),
    }),
    Object.freeze({
      id: 'counter_lakeside_tea_bar',
      kind: 'counter',
      socket: 'socket_lakeside_tea_bar',
      at: Object.freeze([nToX(82), 1.1, nToZ(42)]),
    }),
    Object.freeze({
      id: 'water_central_moon_mirror_basin',
      kind: 'water',
      socket: 'socket_central_moon_mirror_basin',
      at: Object.freeze([nToX(MID), 0.5, nToZ(72)]),
    }),
    Object.freeze({
      id: 'water_west_lakeside_canal',
      kind: 'water',
      socket: 'socket_west_lakeside_canal',
      at: Object.freeze([nToX(20), 0.5, nToZ(MID)]),
    }),
    Object.freeze({
      id: 'storage_moon_tea_archive',
      kind: 'storage',
      slots: 24,
      accepts: Object.freeze(['tea', 'incense', 'scroll', 'lantern', 'relic']),
      socket: 'socket_moon_tea_archive',
      at: Object.freeze([nToX(84), 4.4, nToZ(36)]),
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
  levels: Object.freeze([0.2, 3.8]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([0.2, 3.8]),
  storyHeightsMeters: Object.freeze([3.4, 2.8]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'silvermirror_moon_viewing_court',
      name: '一层映月临湖清茶中庭',
      floor: 0,
      floorY: 0.2,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 4), y: 0.2, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 3.6, z: nToZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'upper_starlight_moon_gallery',
      name: '二层星月花窗观湖阁',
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
      id: 'south_skiff_pier_arch',
      face: 'front',
      position: Object.freeze({ x: nToX(MID), y: 0.2, z: nToZ(D_WALL) }),
      widthM: 2.6,
      heightM: 3.0,
    }),
    Object.freeze({
      id: 'north_garden_bridge_arch',
      face: 'rear',
      position: Object.freeze({ x: nToX(MID), y: 0.2, z: nToZ(C) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'west_lakeside_arch',
      face: 'left',
      position: Object.freeze({ x: nToX(A), y: 0.2, z: nToZ(MID) }),
      widthM: 2.2,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'east_lakeside_arch',
      face: 'right',
      position: Object.freeze({ x: nToX(B), y: 0.2, z: nToZ(MID) }),
      widthM: 2.2,
      heightM: 2.8,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_moon_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(39), y: 0.2, z: nToZ(78) }),
      end: Object.freeze({ x: nToX(39), y: 3.8, z: nToZ(43) }),
      widthM: 1.1,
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

function addMoonTransomWindow(g, face, plane, uCenter, vBase, halfW, winH, birchFn, silverFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 4, plane + dir * 2);
    const zOut = Math.max(plane - dir * 4, plane + dir * 2);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 1, vBase - 1, plane, u1 + 1, vBase + 1, plane + dir * 2, birchFn);
    g.box(u0 - 1, vTop - 1, plane, u1 + 1, vTop + 1, plane + dir * 2, silverFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 1, birchFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 1, birchFn);
    g.box(uCenter, vBase + 1, plane, uCenter, vTop - 1, plane, silverFn);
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
    g.box(plane, vBase - 1, u0 - 1, plane + dir * 2, vBase + 1, u1 + 1, birchFn);
    g.box(plane, vTop - 1, u0 - 1, plane + dir * 2, vTop + 1, u1 + 1, silverFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 1, vTop, u0 + 1, birchFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 1, vTop, u1 + 1, birchFn);
    g.box(plane, vBase + 1, uCenter, plane, vTop - 1, uCenter, silverFn);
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

function addLakesideLantern(g, x, yBase, z, marbleFn, silverFn) {
  g.box(x - 1, yBase, z - 1, x + 1, yBase + 7, z + 1, marbleFn);
  g.box(x - 2, yBase + 7, z - 2, x + 2, yBase + 8, z + 2, silverFn);
  // >= 2x2x2 warm moonlight lantern core
  g.box(x - 1, yBase + 9, z - 1, x + 1, yBase + 11, z + 1, 0xffe8a8, 'emissive_glow');
  g.box(x - 2, yBase + 12, z - 2, x + 2, yBase + 12, z + 2, silverFn);
  g.box(x, yBase + 13, z, x, yBase + 14, z, silverFn);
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

  // Immediately evaluated paint() shaders using Whitebirch Silvermirror Moon Pavilion palette
  const bluestone = paint('ashlar', 0x7b8994);
  const whiteMarble = paint('ashlar', 0xe2e8ee);
  const palePlaster = paint('plaster', 0xf0f4f7);
  const whiteBirch = paint('timber', 0xd9d2c4);
  const warmBirch = paint('timber', 0x9b866d);
  const moonTile = paint('tile', 0x3e6674);
  const moonTileLight = paint('tile', 0x558494);
  const silverMetal = paint('metal', 0xb8c8d4);
  const paleGold = paint('metal', 0xc7b278);

  // 1. Grounded Lakeside Bluestone Terrace Plinth (x = 10..118, z = 10..118, y = 0..GRADE)
  g.box(10, 0, 10, 118, GRADE, 118, bluestone);
  g.box(12, GRADE, 12, 116, GRADE, 116, whiteMarble);
  // South skiff-pier mooring steps leading up from the lake
  g.box(MID - 14, 0, 118, MID + 14, GRADE - 1, 122, bluestone);

  // 2. Two-Story Whitebirch & Marble Moon Pavilion Shell (x = A..B, z = C..D_WALL)
  g.box(A, GRADE, C, B, GRADE + 12, D_WALL, bluestone);
  g.box(A, GRADE + 13, C, B, F2_Y, D_WALL, palePlaster);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, palePlaster);
  // Carve Floor 1 Moon-Viewing Court (y = 3..35) & Floor 2 Starlight Gallery (y = 39..64)
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, F2_Y - 2, D_WALL - 4);
  g.box(A + 4, GRADE, C + 4, B - 4, GRADE, D_WALL - 4, whiteMarble);
  g.clearBox(A + 4, F2_Y + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4);
  // Floor 2 marble-and-birch deck (y = 36..38)
  g.box(A + 4, F2_Y - 2, C + 4, B - 4, F2_Y, D_WALL - 4, whiteMarble);
  g.box(A + 4, F2_Y - 2, C + 4, B - 4, F2_Y - 2, D_WALL - 4, warmBirch);

  // 3. Continuous Smooth 36-Step White-Marble Staircase (Floor 1 y=2 -> Floor 2 y=38)
  // West interior bay x = 34..44, rising Northward z = 78..43 -> open North landing z = 32..42
  g.clearBox(33, F2_Y - 3, 43, 45, F2_Y + 26, 80);
  g.clearBox(33, F2_Y + 1, 32, 45, F2_Y + 26, 43);
  for (let s = 0; s < 36; s += 1) {
    const syTop = GRADE + s + 1; // 3..38
    const sz = 78 - s;           // 78 down to 43
    g.box(34, GRADE + 1, sz, 44, syTop, sz, bluestone);
    g.box(34, syTop, sz, 44, syTop, sz, (s & 1) ? whiteMarble : whiteBirch);
  }
  // Stairwell silver-and-birch guardrail on East & South edges (z = 44..80), leaving North landing open
  g.box(33, F2_Y + 1, 80, 46, F2_Y + 7, 81, whiteBirch);
  g.clearBox(34, F2_Y + 2, 80, 45, F2_Y + 5, 81);
  g.box(45, F2_Y + 1, 44, 46, F2_Y + 7, 80, whiteBirch);
  g.clearBox(45, F2_Y + 2, 46, 46, F2_Y + 5, 78);
  g.box(45, F2_Y + 7, 44, 46, F2_Y + 7, 81, silverMetal);

  // 4. Four-Sided Crescent-Moon Arch Relief, Stepped Whitebirch Piers & Lower Double-Eave Skirt
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const piers = [A + 3, MID - 15, MID + 15, B - 3];
  for (const stamp of [frontStamp, rearStamp, leftStamp, rightStamp]) {
    stamp(A, GRADE + 11, 0, B, GRADE + 12, 2, whiteMarble);
    stamp(A, F2_Y - 1, 0, B, F2_Y + 1, 3, whiteBirch);
    stamp(A, PLATE - 2, 0, B, PLATE, 3, whiteBirch);
    for (const u of piers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 13, half: 3, stone: bluestone, trim: whiteMarble });
      steppedPier(stamp, { center: u, base: GRADE + 14, spring: PLATE - 2, half: 2, stone: whiteBirch, trim: silverMetal });
    }
  }

  // Hollow 4 cardinal crescent-moon arches
  g.clearBox(MID - 13, GRADE + 1, D_WALL - 5, MID + 13, GRADE + 30, D_WALL + 5);
  archRing(frontStamp, {
    center: MID, spring: GRADE + 17, radius: 13, thickness: 3, depth: 3,
    stone: whiteMarble, joint: whiteBirch, key: silverMetal,
  });
  g.clearBox(MID - 12, GRADE + 1, C - 5, MID + 12, GRADE + 28, C + 5);
  archRing(rearStamp, {
    center: MID, spring: GRADE + 16, radius: 12, thickness: 3, depth: 3,
    stone: whiteMarble, joint: whiteBirch, key: silverMetal,
  });
  g.clearBox(A - 5, GRADE + 1, MID - 11, A + 5, GRADE + 28, MID + 11);
  archRing(leftStamp, {
    center: MID, spring: GRADE + 16, radius: 11, thickness: 3, depth: 3,
    stone: whiteMarble, joint: whiteBirch, key: silverMetal,
  });
  g.clearBox(B - 5, GRADE + 1, MID - 11, B + 5, GRADE + 28, MID + 11);
  archRing(rightStamp, {
    center: MID, spring: GRADE + 16, radius: 11, thickness: 3, depth: 3,
    stone: whiteMarble, joint: whiteBirch, key: silverMetal,
  });

  // Sweeping Lower Double-Eave Skirt around the 2F perimeter (y = F2_Y-1..F2_Y+4)
  for (let s = 0; s < 5; s += 1) {
    const out = 6 - s;
    const col = (s === 0) ? silverMetal : moonTile;
    g.box(A - out, F2_Y - 1 + s, D_WALL + 1, B + out, F2_Y + s, D_WALL + out, col);
    g.box(A - out, F2_Y - 1 + s, C - out, B + out, F2_Y + s, C - 1, col);
    g.box(A - out, F2_Y - 1 + s, C - out, A - 1, F2_Y + s, D_WALL + out, col);
    g.box(B + 1, F2_Y - 1 + s, C - out, B + out, F2_Y + s, D_WALL + out, col);
  }
  // Projecting silver chime bracket under South eave (supports oscillating lakeside_wind_chime)
  g.box(MID + 13, 33, D_WALL, MID + 15, 34, D_WALL + 5, silverMetal);
  g.box(MID + 14, 31, D_WALL + 4, MID + 14, 33, D_WALL + 4, silverMetal);

  // 5. Recessed Star-Moon Glazed Transom Windows (`glassPanes = 8` on 2F + 4 on Cupola = 12)
  const glassRecords = [];
  for (const u of [40, 88]) {
    addMoonTransomWindow(g, 'front', D_WALL, u, F2_Y + 7, 4, 15, whiteBirch, silverMetal, glassRecords);
    addMoonTransomWindow(g, 'rear', C, u, F2_Y + 7, 4, 15, whiteBirch, silverMetal, glassRecords);
    addMoonTransomWindow(g, 'left', A, u, F2_Y + 7, 4, 15, whiteBirch, silverMetal, glassRecords);
    addMoonTransomWindow(g, 'right', B, u, F2_Y + 7, 4, 15, whiteBirch, silverMetal, glassRecords);
  }

  // 6. Solid Watertight Upper Double-Eave Octagonal Moon Roof + Starlight Lantern Cupola
  for (let dy = 0; dy <= 26; dy += 1) {
    const t = dy / 26;
    const rad = Math.max(14, Math.round(42 - t * 28));
    const col = (dy % 7 === 0) ? moonTileLight : moonTile;
    fillOctagon(g, MID, MID, PLATE + dy, PLATE + dy + 1, rad, 0, col);
    if (dy === 0 || dy === 26) {
      fillOctagon(g, MID, MID, PLATE + dy, PLATE + dy + 1, rad + 1, rad - 1, silverMetal);
    }
  }
  // Starlight Lantern Cupola (y = 92..106) with 4 glowing moonlight-cyan rune cores & 4 glass panes
  fillOctagon(g, MID, MID, 92, 106, 13, 0, whiteMarble);
  fillOctagon(g, MID, MID, 104, 106, 14, 0, silverMetal);
  for (const [lx, lz, axis] of [
    [MID, MID + 12, 'z'],
    [MID, MID - 12, 'z'],
    [MID - 12, MID, 'x'],
    [MID + 12, MID, 'x'],
  ]) {
    g.box(lx - 2, 95, lz - 2, lx + 2, 102, lz + 2, 0x9eeeff, 'emissive_rune');
    glassRecords.push({ axis, x: lx, y: 98.5, z: lz, w: 0.4, h: 0.7 });
  }
  // Solid Cupola Cap (y = 107..114) supporting rotating silver crescent armillary finial
  for (let dy = 0; dy <= 7; dy += 1) {
    const rad = Math.max(3, Math.round(14 - dy * 1.5));
    fillOctagon(g, MID, MID, 107 + dy, 107 + dy, rad, 0, dy % 3 === 0 ? silverMetal : moonTile);
  }
  fillOctagon(g, MID, MID, 113, 114, 3, 0, paleGold);

  // 7. 3 Dry-Laid Moon-Mirror Reflecting Pools (Zero static water voxels -> strict v2 waterLayout)
  // Central Moon-Mirror Reflecting Basin inside 1F court
  g.box(CPOOL_X0 - 2, 0, CPOOL_Z0 - 2, CPOOL_X1 + 2, POOL_RIM_Y, CPOOL_Z1 + 2, whiteMarble);
  g.clearBox(CPOOL_X0, POOL_FLOOR_Y, CPOOL_Z0, CPOOL_X1, POOL_RIM_Y + 2, CPOOL_Z1);
  // Central silver lotus fountain plinth rising out of the center of the moon-mirror basin
  g.box(MID - 2, 0, MID - 2, MID + 2, POOL_RIM_Y + 5, MID + 2, whiteMarble);
  g.box(MID - 1, POOL_RIM_Y + 5, MID - 1, MID + 1, POOL_RIM_Y + 7, MID + 1, silverMetal);
  // Twin West & East Lakeside Reflecting Canals
  for (const [x0, x1] of [[WCANAL_X0, WCANAL_X1], [ECANAL_X0, ECANAL_X1]]) {
    g.box(x0 - 2, 0, CANAL_Z0 - 2, x1 + 2, POOL_RIM_Y, CANAL_Z1 + 2, bluestone);
    g.clearBox(x0, POOL_FLOOR_Y, CANAL_Z0, x1, POOL_RIM_Y + 2, CANAL_Z1);
    g.box(x0 - 2, POOL_RIM_Y, CANAL_Z0 - 2, x1 + 2, POOL_RIM_Y, CANAL_Z0 - 1, whiteMarble);
    g.box(x0 - 2, POOL_RIM_Y, CANAL_Z1 + 1, x1 + 2, POOL_RIM_Y, CANAL_Z1 + 2, whiteMarble);
    const fx = Math.round((x0 + x1) * 0.5);
    g.box(fx - 2, GRADE + 1, CANAL_Z0 - 4, fx + 2, POOL_RIM_Y + 6, CANAL_Z0 - 1, whiteMarble);
    g.box(fx - 1, POOL_RIM_Y + 4, CANAL_Z0 - 1, fx + 1, POOL_RIM_Y + 5, CANAL_Z0 + 2, silverMetal);
  }

  // 8. Interior Lakeside Tea Bar, Moon-Viewing Bench & 2F Tea Archive Chest
  g.box(76, GRADE + 1, 38, 88, GRADE + 9, 45, warmBirch);
  g.box(75, GRADE + 10, 37, 89, GRADE + 10, 46, whiteMarble);
  g.box(MID - 7, GRADE + 1, 76, MID + 7, GRADE + 6, 80, whiteBirch);
  g.box(78, F2_Y + 1, 33, 90, F2_Y + 9, 40, warmBirch);
  g.box(78, F2_Y + 5, 32, 90, F2_Y + 6, 41, paleGold);

  // 9. Four Corner Lakeside Moonlight Lantern Bollards (`emissive_glow` >= 2x2x2)
  for (const [lx, lz] of [[18, 18], [110, 18], [18, 110], [110, 110]]) {
    addLakesideLantern(g, lx, GRADE + 1, lz, whiteMarble, silverMetal);
  }

  // 10. 8 Silver-Blue & Moonlight-Cream Ceremonial Veil Banners (`clothParts`, pin: 'top')
  const bannerAnchors = [
    { axis: 'z', x: MID - 15, y: F2_Y + 21, z: D_WALL + 3, w: 0.66, h: 1.60, tint: 0x4d82a8, phase: 0.2 },
    { axis: 'z', x: MID + 15, y: F2_Y + 21, z: D_WALL + 3, w: 0.66, h: 1.60, tint: 0xe4eef6, phase: 1.0 },
    { axis: 'z', x: MID - 15, y: F2_Y + 21, z: C - 3, w: 0.66, h: 1.60, tint: 0xe4eef6, phase: 1.8 },
    { axis: 'z', x: MID + 15, y: F2_Y + 21, z: C - 3, w: 0.66, h: 1.60, tint: 0x4d82a8, phase: 2.6 },
    { axis: 'x', x: A - 3, y: F2_Y + 21, z: MID - 15, w: 0.66, h: 1.60, tint: 0x4d82a8, phase: 0.6 },
    { axis: 'x', x: A - 3, y: F2_Y + 21, z: MID + 15, w: 0.66, h: 1.60, tint: 0xe4eef6, phase: 1.4 },
    { axis: 'x', x: B + 3, y: F2_Y + 21, z: MID - 15, w: 0.66, h: 1.60, tint: 0xe4eef6, phase: 2.2 },
    { axis: 'x', x: B + 3, y: F2_Y + 21, z: MID + 15, w: 0.66, h: 1.60, tint: 0x4d82a8, phase: 3.1 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > MID ? D_WALL : C;
      g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z + 1, silverMetal);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), silverMetal);
    } else {
      const xWall = b.x < MID ? A : B;
      g.box(b.x - 1, b.y, b.z - 3, b.x + 1, b.y + 1, b.z + 3, silverMetal);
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

  // Strict v2 waterLayout (3 pools + 3 silver spout pour flows, zero extra fields)
  const makePool = (pid, x0, x1, z0, z1) => Object.freeze({
    id: pid,
    outlineXZ: Object.freeze([
      Object.freeze([toX(x0 + 0.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(z0 + 0.5)]),
      Object.freeze([toX(x1 + 0.5), toZ(z1 + 0.5)]),
      Object.freeze([toX(x0 + 0.5), toZ(z1 + 0.5)]),
    ]),
    bottomY: toY(POOL_FLOOR_Y),
    levelY: toY(POOL_LEVEL_Y),
    rimY: toY(POOL_RIM_Y),
    waveM: 0.02,
  });
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      makePool('central_moon_mirror_basin', CPOOL_X0, CPOOL_X1, CPOOL_Z0, CPOOL_Z1),
      makePool('west_lakeside_canal', WCANAL_X0, WCANAL_X1, CANAL_Z0, CANAL_Z1),
      makePool('east_lakeside_canal', ECANAL_X0, ECANAL_X1, CANAL_Z0, CANAL_Z1),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'central_lotus_pour',
        kind: 'pour',
        source: Object.freeze([toX(MID), toY(POOL_RIM_Y + 6), toZ(MID + 1)]),
        receiver: 'central_moon_mirror_basin',
        landingXZ: Object.freeze([toX(MID), toZ(MID + 3)]),
        widthM: 0.16,
      }),
      Object.freeze({
        id: 'west_canal_pour',
        kind: 'pour',
        source: Object.freeze([toX(18), toY(POOL_RIM_Y + 4), toZ(CANAL_Z0 + 1)]),
        receiver: 'west_lakeside_canal',
        landingXZ: Object.freeze([toX(18), toZ(CANAL_Z0 + 3)]),
        widthM: 0.16,
      }),
      Object.freeze({
        id: 'east_canal_pour',
        kind: 'pour',
        source: Object.freeze([toX(110), toY(POOL_RIM_Y + 4), toZ(CANAL_Z0 + 1)]),
        receiver: 'east_lakeside_canal',
        landingXZ: Object.freeze([toX(110), toZ(CANAL_Z0 + 3)]),
        widthM: 0.16,
      }),
    ]),
  });

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Silver & Pale-Gold Crescent Moon Armillary Finial (10x16x10)
  const armGrid = new VoxelCraftGrid(10, 16, 10, { voxelSizeMeters: VS });
  armGrid.box(4, 0, 4, 5, 13, 5, silverMetal);
  armGrid.box(1, 7, 4, 8, 8, 5, paleGold);
  armGrid.box(4, 7, 1, 5, 8, 8, paleGold);
  // Crescent moon horns at top
  armGrid.box(2, 12, 4, 7, 13, 5, silverMetal);
  armGrid.box(2, 13, 4, 3, 15, 5, silverMetal);
  armGrid.box(6, 13, 4, 7, 15, 5, silverMetal);
  const armPivot = Object.freeze([toX(MID), toY(114), toZ(MID)]);

  // Sub-mesh B: Oscillating Silver Moonlight Wind-Chime under South Eave (4x8x4)
  const chimeGrid = new VoxelCraftGrid(4, 8, 4, { voxelSizeMeters: VS });
  chimeGrid.box(1, 6, 1, 2, 7, 2, silverMetal);
  chimeGrid.box(0, 1, 1, 0, 5, 2, paleGold);
  chimeGrid.box(3, 1, 1, 3, 5, 2, paleGold);
  chimeGrid.box(1, 0, 1, 2, 5, 2, silverMetal);
  const chimePivot = Object.freeze([toX(MID + 14), toY(24), toZ(D_WALL + 4)]);

  // Sub-mesh C: Operable Whitebirch & Silver Lattice Gate Leaf (10x24x2)
  const gateGrid = new VoxelCraftGrid(10, 24, 2, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 1, 23, 1, whiteBirch);
  gateGrid.box(8, 0, 0, 9, 23, 1, whiteBirch);
  gateGrid.box(0, 0, 0, 9, 2, 1, whiteBirch);
  gateGrid.box(0, 21, 0, 9, 23, 1, silverMetal);
  gateGrid.box(4, 3, 0, 5, 20, 1, silverMetal);
  gateGrid.box(2, 11, 0, 7, 12, 1, paleGold);
  const gatePivot = Object.freeze([toX(MID - 12), toY(GRADE + 1), toZ(D_WALL + 1)]);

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
    waterLayout,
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
  build,
});
