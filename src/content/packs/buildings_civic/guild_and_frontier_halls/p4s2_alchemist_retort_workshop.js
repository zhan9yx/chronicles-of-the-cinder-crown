/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_alchemist_retort_workshop.js
 * Phase 4 Wave P4B04 (Seat neon01) Building Upgrade:
 * `c6_guild_alchemist_retort_workshop` - 炼金工坊
 * (Alchemist Retort Workshop).
 *
 * Architecture & Upgrades:
 *  - Two-story damp-proof sage-stone and lichen-plaster apothecary workshop with East octagonal
 *    glazed herb-drying turret (14.4m x 13.2m x 12.0m, VS = 0.1m, front +Z):
 *      * Grounded damp-proof stone plinth (`bufMinY = 0`, `groundOffsetY = 0`), South (+Z) arched
 *        potion-dispensing portico with pitched verdigris-slate roof, storm lantern (`emissive_glow`
 *        >= 2x2x2), and operable `alchemist_shop_door` (`mode: 'actuator', travel: 'rotate'`).
 *      * Rear distillation furnace & sculpted copper-and-verdigris exhaust retort flue rising
 *        through the solid watertight pitched gable roof, crowned by rotating `retort_condenser_fan`.
 *      * East octagonal two-story glazed herb-drying turret with conical verdigris-slate spire
 *        and oscillating brass `alembic_astrolabe_vane`.
 *      * Continuous 36-step smooth timber staircase (`levels_disconnected = false`) connecting
 *        Floor 1 distillation hall (0.2m) to Floor 2 herb-drying manuscript loft (3.8m) and
 *        28-slot reagent vault.
 *      * West exterior dry-laid stone rainwater herb-rinse trough & copper roof downspout paired
 *        with strict v2 `waterLayout` (1 pool + 1 `pour` flow, zero static water voxels).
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

export const entryId = 'c6_guild_alchemist_retort_workshop';

const VS = 0.1; // 0.10m per voxel
const W = 144;
const H = 132;
const D = 120;

const MID_X = 72;
const MID_Z = 60;

// Plinth & main workshop structural bounds
const PLINTH_X0 = 6;
const PLINTH_X1 = 134;
const PLINTH_Z0 = 12;
const PLINTH_Z1 = 108;

const A = 20;      // Main hall West wall x
const B = 102;     // Main hall East wall x
const C = 20;      // Main hall North rear wall z
const D_WALL = 92; // Main hall South front wall z (+Z)
const MAIN_CX = 61;
const MAIN_CZ = 56;

// East octagonal glazed herb-drying bay turret
const TURRET_CX = 114;
const TURRET_CZ = 56;
const TURRET_R = 14;

const GRADE = 2;  // Plinth top at y=2 (0.2m), solid to y=0
const F2_Y = 38;  // Floor 2 manuscript & herb loft top at y=38 (3.8m)
const PLATE = 68; // Main hall eaves at y=68 (6.8m)
const RISE = 24;  // Solid pitched gable apex at y=92

// West exterior rainwater herb-rinse trough (zero static water voxels)
const TROUGH_X0 = 8;
const TROUGH_X1 = 16;
const TROUGH_Z0 = 44;
const TROUGH_Z1 = 68;
const TROUGH_FLOOR_Y = 2;
const TROUGH_LEVEL_Y = 6;
const TROUGH_RIM_Y = 8;

const FAN_NODE = 'retort_condenser_fan';
const VANE_NODE = 'alembic_astrolabe_vane';
const DOOR_NODE = 'alchemist_shop_door';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const FAN_PIVOT = Object.freeze([nToX(MAIN_CX), nToY(112), nToZ(24)]);
const VANE_PIVOT = Object.freeze([nToX(TURRET_CX), nToY(96), nToZ(TURRET_CZ)]);
const DOOR_PIVOT = Object.freeze([nToX(MAIN_CX - 11), nToY(GRADE + 1), nToZ(D_WALL + 1)]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MAIN_CX,
  grade: GRADE,
  plate: PLATE,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: FAN_NODE,
    kind: 'copper_retort_ventilator',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: FAN_PIVOT,
    speed: 0.65,
  }),
  Object.freeze({
    node: VANE_NODE,
    kind: 'brass_alembic_weathervane',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    speed: 0.38,
    amplitude: 0.7,
  }),
  Object.freeze({
    node: DOOR_NODE,
    kind: 'apothecary_oak_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: DOOR_PIVOT,
    amplitude: 1.45,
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
  buildingRole: 'guild_alchemist_retort_workshop',
  storageProfile: Object.freeze({
    kind: 'reagent_and_manuscript_vault',
    slots: 28,
  }),
  interactionSockets: Object.freeze([
    makeSocket(
      'socket_workshop_south_portal',
      'door',
      nToX(MAIN_CX), 0.2, nToZ(D_WALL + 12),
      nToX(MAIN_CX), 0.2, nToZ(D_WALL),
      nToX(MAIN_CX), 0.2, nToZ(D_WALL - 8),
    ),
    makeSocket(
      'socket_retort_distillation_bench',
      'station',
      nToX(MAIN_CX), 0.2, nToZ(62),
      nToX(MAIN_CX), 1.1, nToZ(54),
      nToX(MAIN_CX), 0.2, nToZ(64),
    ),
    makeSocket(
      'socket_potion_dispensing_counter',
      'counter',
      nToX(84), 0.2, nToZ(74),
      nToX(84), 1.1, nToZ(66),
      nToX(84), 0.2, nToZ(76),
    ),
    makeSocket(
      'socket_west_rainwater_trough',
      'water',
      nToX(4), 0.2, nToZ(56),
      nToX(10), 0.7, nToZ(56),
      nToX(3), 0.2, nToZ(56),
    ),
    makeSocket(
      'socket_reagent_manuscript_vault',
      'storage',
      nToX(82), 3.8, nToZ(36),
      nToX(88), 4.4, nToZ(28),
      nToX(80), 3.8, nToZ(38),
    ),
    makeSocket(
      'socket_retort_fan_control',
      'control',
      nToX(MAIN_CX), 0.2, nToZ(34),
      FAN_PIVOT[0], FAN_PIVOT[1], FAN_PIVOT[2],
      nToX(MAIN_CX), 0.2, nToZ(36),
      FAN_NODE,
    ),
    makeSocket(
      'socket_alembic_vane_control',
      'control',
      nToX(TURRET_CX - 6), 3.8, nToZ(TURRET_CZ),
      VANE_PIVOT[0], VANE_PIVOT[1], VANE_PIVOT[2],
      nToX(TURRET_CX - 8), 3.8, nToZ(TURRET_CZ),
      VANE_NODE,
    ),
    makeSocket(
      'socket_alchemist_door_control',
      'control',
      nToX(MAIN_CX - 14), 0.2, nToZ(D_WALL + 6),
      DOOR_PIVOT[0], DOOR_PIVOT[1] + 1.0, DOOR_PIVOT[2],
      nToX(MAIN_CX - 16), 0.2, nToZ(D_WALL + 8),
      DOOR_NODE,
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_workshop_south_portal',
      kind: 'door',
      socket: 'socket_workshop_south_portal',
      at: Object.freeze([nToX(MAIN_CX), 0.2, nToZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'station_retort_distillation_bench',
      kind: 'station',
      domain: 'alchemy',
      socket: 'socket_retort_distillation_bench',
      at: Object.freeze([nToX(MAIN_CX), 1.1, nToZ(54)]),
    }),
    Object.freeze({
      id: 'counter_potion_dispensing',
      kind: 'counter',
      socket: 'socket_potion_dispensing_counter',
      at: Object.freeze([nToX(84), 1.1, nToZ(66)]),
    }),
    Object.freeze({
      id: 'water_west_rainwater_trough',
      kind: 'water',
      socket: 'socket_west_rainwater_trough',
      at: Object.freeze([nToX(10), 0.7, nToZ(56)]),
    }),
    Object.freeze({
      id: 'storage_reagent_manuscript_vault',
      kind: 'storage',
      slots: 28,
      accepts: Object.freeze(['herb', 'potion', 'reagent', 'crystal', 'scroll']),
      socket: 'socket_reagent_manuscript_vault',
      at: Object.freeze([nToX(88), 4.4, nToZ(28)]),
    }),
    Object.freeze({
      id: 'control_retort_condenser_fan',
      kind: 'control',
      node: FAN_NODE,
      socket: 'socket_retort_fan_control',
      at: FAN_PIVOT,
    }),
    Object.freeze({
      id: 'control_alembic_astrolabe_vane',
      kind: 'control',
      node: VANE_NODE,
      socket: 'socket_alembic_vane_control',
      at: VANE_PIVOT,
    }),
    Object.freeze({
      id: 'control_alchemist_shop_door',
      kind: 'control',
      node: DOOR_NODE,
      socket: 'socket_alchemist_door_control',
      at: DOOR_PIVOT,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'alchemist_retort_workshop',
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
  storyHeightsMeters: Object.freeze([3.4, 3.0]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_distillation_mortar_hall',
      name: '一层曲颈蒸馏与研磨厅',
      floor: 0,
      floorY: 0.2,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 4), y: 0.2, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 3.6, z: nToZ(D_WALL - 4) }),
      }),
    }),
    Object.freeze({
      id: 'herb_drying_manuscript_loft',
      name: '二层草药晾晒阁楼与典籍库',
      floor: 1,
      floorY: 3.8,
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + 4), y: 3.8, z: nToZ(C + 4) }),
        max: Object.freeze({ x: nToX(B - 4), y: 6.8, z: nToZ(D_WALL - 4) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_dispensing_portico_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(MAIN_CX), y: 0.2, z: nToZ(D_WALL) }),
      widthM: 2.6,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'north_herb_yard_portal',
      face: 'rear',
      position: Object.freeze({ x: nToX(44), y: 0.2, z: nToZ(C) }),
      widthM: 2.0,
      heightM: 2.6,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_loft_staircase',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(30), y: 0.2, z: nToZ(76) }),
      end: Object.freeze({ x: nToX(30), y: 3.8, z: nToZ(41) }),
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

function fillOctagon(g, cx, cz, y0, y1, rad, innerRad, colorFn) {
  for (let dz = -rad; dz <= rad; dz += 1) {
    for (let dx = -rad; dx <= rad; dx += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const oct = Math.max(adx, adz, (adx + adz) * 0.72);
      if (oct <= rad && (innerRad <= 0 || oct >= innerRad)) {
        if (colorFn === 0) g.clearBox(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz);
        else g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, colorFn);
      }
    }
  }
}

function addApothecaryWindow(g, face, plane, uCenter, vBase, halfW, winH, timberFn, shutterFn, glassRecords) {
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
    g.box(u0 - 3, vBase, plane + dir * 1, u0 - 2, vTop, plane + dir * 1, shutterFn);
    g.box(u1 + 2, vBase, plane + dir * 1, u1 + 3, vTop, plane + dir * 1, shutterFn);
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
    g.box(plane + dir * 1, vBase, u0 - 3, plane + dir * 1, vTop, u0 - 2, shutterFn);
    g.box(plane + dir * 1, vBase, u1 + 2, plane + dir * 1, vTop, u1 + 3, shutterFn);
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

  // Immediately evaluated paint() shaders using Mistfen Apothecary palette
  const dampStone = paint('ashlar', 0x46544d);
  const quoinStone = paint('ashlar', 0x71857a);
  const mossPlinth = paint('ashlar', 0x446e49);
  const lichenWall = paint('plaster', 0xcfd4c3);
  const timberDark = paint('timber', 0x3d4a3a);
  const floorSlate = paint('ashlar', 0x9aa38f);
  const slateRoof = paint('tile', 0x3c5248);
  const copperPipe = paint('metal', 0xb56d3d);
  const verdigrisCopper = paint('metal', 0x4b8a78);
  const shutterTeal = paint('timber', 0x2f5746);
  const ironDark = paint('metal', 0x28332e);
  const brassMetal = paint('metal', 0xd4a63e);
  const crystalViolet = paint('glaze', 0x9e63cc);

  // 1. Grounded Damp-Proof Stone Plinth (x = PLINTH_X0..PLINTH_X1, z = PLINTH_Z0..PLINTH_Z1, y = 0..GRADE)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, GRADE, PLINTH_Z1, dampStone);
  g.box(PLINTH_X0 + 2, GRADE, PLINTH_Z0 + 2, PLINTH_X1 - 2, GRADE, PLINTH_Z1 - 2, floorSlate);
  // Mossy damp-proof apron trim around plinth edges
  g.box(PLINTH_X0, 0, PLINTH_Z1 - 1, PLINTH_X1, GRADE, PLINTH_Z1, mossPlinth);
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, GRADE, PLINTH_Z0 + 1, mossPlinth);

  // 2. Main Two-Story Distillation Workshop Hall (x = A..B, z = C..D_WALL, y = GRADE..PLATE)
  g.box(A, GRADE, C, B, GRADE + 13, D_WALL, dampStone);
  g.box(A, GRADE + 14, C, B, F2_Y, D_WALL, lichenWall);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, lichenWall);
  // Carve Floor 1 (y = 3..35, 3.3m clear) and Floor 2 Loft (y = 39..66, 2.8m clear)
  g.clearBox(A + 4, GRADE + 1, C + 4, B - 4, F2_Y - 2, D_WALL - 4);
  g.box(A + 4, GRADE, C + 4, B - 4, GRADE, D_WALL - 4, floorSlate);
  g.clearBox(A + 4, F2_Y + 1, C + 4, B - 4, PLATE - 2, D_WALL - 4);
  // Floor 2 heavy timber deck (y = 36..38)
  g.box(A + 4, F2_Y - 2, C + 4, B - 4, F2_Y, D_WALL - 4, timberDark);
  g.box(A + 4, F2_Y, C + 4, B - 4, F2_Y, D_WALL - 4, floorSlate);

  // 3. East Octagonal Two-Story Glazed Herb-Drying Turret (centered at TURRET_CX, TURRET_CZ)
  fillOctagon(g, TURRET_CX, TURRET_CZ, 0, GRADE + 13, TURRET_R, 0, dampStone);
  fillOctagon(g, TURRET_CX, TURRET_CZ, GRADE + 14, PLATE, TURRET_R - 1, 0, lichenWall);
  // Carve turret interior 1F & 2F and open archway into main workshop
  fillOctagon(g, TURRET_CX, TURRET_CZ, GRADE + 1, F2_Y - 2, TURRET_R - 4, 0, 0);
  fillOctagon(g, TURRET_CX, TURRET_CZ, F2_Y + 1, PLATE - 2, TURRET_R - 4, 0, 0);
  g.clearBox(B - 5, GRADE + 1, TURRET_CZ - 8, TURRET_CX - 6, F2_Y - 3, TURRET_CZ + 8);
  g.clearBox(B - 5, F2_Y + 1, TURRET_CZ - 8, TURRET_CX - 6, PLATE - 3, TURRET_CZ + 8);
  // Turret 2F floor deck & exterior timber ring trim
  fillOctagon(g, TURRET_CX, TURRET_CZ, F2_Y - 2, F2_Y, TURRET_R - 4, 0, floorSlate);
  fillOctagon(g, TURRET_CX, TURRET_CZ, F2_Y - 1, F2_Y + 1, TURRET_R, TURRET_R - 1, timberDark);
  fillOctagon(g, TURRET_CX, TURRET_CZ, PLATE - 2, PLATE, TURRET_R, 0, timberDark);
  // Glowing apothecary lantern windows on turret exterior faces (>= 2x2x2 emissive_glow)
  for (const [ox, oz] of [[TURRET_CX + 12, TURRET_CZ], [TURRET_CX, TURRET_CZ + 12], [TURRET_CX, TURRET_CZ - 12]]) {
    g.box(ox - 1, F2_Y + 8, oz - 1, ox + 1, F2_Y + 16, oz + 1, 0xbdf266, 'emissive_glow');
    g.box(ox - 1, GRADE + 16, oz - 1, ox + 1, GRADE + 22, oz + 1, 0x62f5a8, 'emissive_glow');
  }
  // Solid octagonal verdigris-slate conical turret spire (y = PLATE+1..96)
  for (let dy = 0; dy <= 27; dy += 1) {
    const rad = Math.max(2, Math.round((1 - dy / 27) * (TURRET_R + 1)));
    const col = (dy % 8 === 0) ? verdigrisCopper : slateRoof;
    fillOctagon(g, TURRET_CX, TURRET_CZ, PLATE + 1 + dy, PLATE + 1 + dy, rad, 0, col);
  }
  fillOctagon(g, TURRET_CX, TURRET_CZ, 94, 96, 3, 0, brassMetal);

  // 4. Continuous Smooth 36-Step Interior Timber Staircase (Floor 1 y=2 -> Floor 2 y=38)
  // West interior bay x = 24..36, rising Northward z = 76..41 -> generous North landing z = 25..40
  g.clearBox(23, F2_Y - 3, 41, 37, F2_Y + 26, 78);
  g.clearBox(23, F2_Y + 1, 25, 37, F2_Y + 26, 41);
  for (let s = 0; s < 36; s += 1) {
    const syTop = GRADE + s + 1; // 3..38
    const sz = 76 - s;           // 76 down to 41
    g.box(24, GRADE + 1, sz, 36, syTop, sz, timberDark);
    g.box(24, syTop, sz, 36, syTop, sz, (s & 1) ? floorSlate : quoinStone);
  }
  // Stairwell guardrail on East & South edges (z = 42..78), leaving North landing z = 25..40 completely open
  g.box(23, F2_Y + 1, 78, 38, F2_Y + 7, 79, timberDark);
  g.clearBox(24, F2_Y + 2, 78, 37, F2_Y + 5, 79);
  g.box(37, F2_Y + 1, 42, 38, F2_Y + 7, 78, timberDark);
  g.clearBox(37, F2_Y + 2, 44, 38, F2_Y + 5, 76);

  // 5. Four-Sided Classical Stone-and-Timber Relief + Arched Portals
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);

  const longPiers = [A + 3, 44, MAIN_CX + 17, B - 3];
  const sidePiers = [C + 3, MAIN_CZ, D_WALL - 3];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE + 12, 0, B, GRADE + 13, 2, quoinStone);
    stamp(A, F2_Y - 1, 0, B, F2_Y + 1, 3, timberDark);
    stamp(A, PLATE - 2, 0, B, PLATE, 3, timberDark);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 13, half: 3, stone: quoinStone, trim: dampStone });
      steppedPier(stamp, { center: u, base: GRADE + 14, spring: PLATE - 2, half: 2, stone: timberDark, trim: quoinStone });
    }
  }
  leftStamp(C, GRADE + 12, 0, D_WALL, GRADE + 13, 2, quoinStone);
  leftStamp(C, F2_Y - 1, 0, D_WALL, F2_Y + 1, 3, timberDark);
  leftStamp(C, PLATE - 2, 0, D_WALL, PLATE, 3, timberDark);
  for (const u of sidePiers) {
    steppedPier(leftStamp, { center: u, base: 0, spring: GRADE + 13, half: 3, stone: quoinStone, trim: dampStone });
    steppedPier(leftStamp, { center: u, base: GRADE + 14, spring: PLATE - 2, half: 2, stone: timberDark, trim: quoinStone });
  }

  // Hollow South (+Z) main apothecary portal & North (-Z) herb-yard rear doorway
  g.clearBox(MAIN_CX - 13, GRADE + 1, D_WALL - 5, MAIN_CX + 13, GRADE + 28, D_WALL + 5);
  archRing(frontStamp, {
    center: MAIN_CX, spring: GRADE + 16, radius: 13, thickness: 3, depth: 3,
    stone: quoinStone, joint: dampStone, key: verdigrisCopper,
  });
  g.clearBox(34, GRADE + 1, C - 5, 54, GRADE + 26, C + 5);
  archRing(rearStamp, {
    center: 44, spring: GRADE + 16, radius: 10, thickness: 3, depth: 3,
    stone: quoinStone, joint: dampStone, key: verdigrisCopper,
  });

  // South (+Z) Arched Potion-Dispensing Portico (z = D_WALL..D_WALL+12)
  for (const px of [MAIN_CX - 15, MAIN_CX + 15]) {
    g.box(px - 2, 0, D_WALL + 8, px + 2, 32, D_WALL + 12, dampStone);
    g.box(px - 3, 31, D_WALL + 7, px + 3, 33, D_WALL + 13, quoinStone);
  }
  g.box(MAIN_CX - 17, 32, D_WALL + 1, MAIN_CX + 17, 34, D_WALL + 13, timberDark);
  // Solid pitched portico roof (zero slits)
  for (let s = 0; s < 8; s += 1) {
    g.box(MAIN_CX - 18, 34 + s, D_WALL + 1, MAIN_CX + 18, 35 + s, D_WALL + 14 - Math.floor(s * 1.3), slateRoof);
  }
  // Portico hanging chartreuse apothecary lantern (>= 2x2x2 emissive_glow)
  g.box(MAIN_CX - 1, 29, D_WALL + 9, MAIN_CX + 1, 32, D_WALL + 11, ironDark);
  g.box(MAIN_CX - 1, 26, D_WALL + 9, MAIN_CX + 1, 28, D_WALL + 11, 0xbdf266, 'emissive_glow');

  // 6. Recessed Shuttered Apothecary Windows (`glassPanes = 10`)
  const glassRecords = [];
  addApothecaryWindow(g, 'front', D_WALL, 32, GRADE + 14, 4, 14, timberDark, shutterTeal, glassRecords);
  addApothecaryWindow(g, 'front', D_WALL, 32, F2_Y + 6, 4, 14, timberDark, shutterTeal, glassRecords);
  addApothecaryWindow(g, 'front', D_WALL, 90, GRADE + 14, 4, 14, timberDark, shutterTeal, glassRecords);
  addApothecaryWindow(g, 'front', D_WALL, 90, F2_Y + 6, 4, 14, timberDark, shutterTeal, glassRecords);
  addApothecaryWindow(g, 'rear', C, 32, F2_Y + 6, 4, 14, timberDark, shutterTeal, glassRecords);
  addApothecaryWindow(g, 'rear', C, 90, GRADE + 14, 4, 14, timberDark, shutterTeal, glassRecords);
  addApothecaryWindow(g, 'rear', C, 90, F2_Y + 6, 4, 14, timberDark, shutterTeal, glassRecords);
  addApothecaryWindow(g, 'left', A, 36, GRADE + 14, 4, 14, timberDark, shutterTeal, glassRecords);
  addApothecaryWindow(g, 'left', A, 36, F2_Y + 6, 4, 14, timberDark, shutterTeal, glassRecords);
  addApothecaryWindow(g, 'left', A, 76, F2_Y + 6, 4, 14, timberDark, shutterTeal, glassRecords);

  // 7. Solid Watertight Pitched Verdigris-Slate Gable Roof (zero daylight slits)
  const halfSpan = Math.floor((D_WALL - C) * 0.5);
  for (let dy = 0; dy <= RISE; dy += 1) {
    const t = dy / RISE;
    const zInset = Math.round(t * halfSpan);
    const zMin = C - 3 + zInset;
    const zMax = D_WALL + 3 - zInset;
    if (zMin + 3 <= zMax - 3) {
      g.box(A, PLATE + dy, zMin + 3, A + 3, PLATE + dy, zMax - 3, lichenWall);
      g.box(B - 3, PLATE + dy, zMin + 3, B, PLATE + dy, zMax - 3, lichenWall);
    }
    if (zMin <= zMax) {
      const zS1 = Math.min(zMax, zMin + 4);
      const zN0 = Math.max(zMin, zMax - 4);
      g.box(A - 3, PLATE + dy, zMin, B + 3, PLATE + dy + 1, zS1, slateRoof);
      g.box(A - 3, PLATE + dy, zN0, B + 3, PLATE + dy + 1, zMax, slateRoof);
      g.box(A - 3, PLATE + dy, zMin, A - 2, PLATE + dy + 1, zS1, timberDark);
      g.box(A - 3, PLATE + dy, zN0, A - 2, PLATE + dy + 1, zMax, timberDark);
      g.box(B + 2, PLATE + dy, zMin, B + 3, PLATE + dy + 1, zS1, timberDark);
      g.box(B + 2, PLATE + dy, zN0, B + 3, PLATE + dy + 1, zMax, timberDark);
    }
  }
  g.box(A - 3, PLATE + RISE - 1, MAIN_CZ - 1, B + 3, PLATE + RISE + 1, MAIN_CZ + 1, verdigrisCopper);

  // 8. Rear Masonry Distillation Furnace & Sculpted Copper Exhaust Retort Flue (y = 0..112)
  g.box(MAIN_CX - 6, 0, C - 3, MAIN_CX + 6, GRADE + 26, C + 6, dampStone);
  g.box(MAIN_CX - 4, GRADE + 27, C - 2, MAIN_CX + 4, 88, C + 5, quoinStone);
  // Glowing alchemical furnace hearth fire inside 1F (>= 2x2x2 emissive_glow)
  g.clearBox(MAIN_CX - 3, GRADE + 3, C + 4, MAIN_CX + 3, GRADE + 11, C + 6);
  g.box(MAIN_CX - 2, GRADE + 4, C + 2, MAIN_CX + 2, GRADE + 8, C + 4, 0xbdf266, 'emissive_glow');
  // Sculpted copper & verdigris exhaust retort pipes rising above the roofline to y=112
  g.box(MAIN_CX - 3, 88, C + 1, MAIN_CX + 3, 111, C + 7, copperPipe);
  g.box(MAIN_CX - 4, 96, C, MAIN_CX + 4, 98, C + 8, verdigrisCopper);
  g.box(MAIN_CX - 4, 108, C, MAIN_CX + 4, 111, C + 8, verdigrisCopper);
  // Secondary curved swan-neck copper condenser pipe arching off East side of flue
  g.box(MAIN_CX + 3, 98, C + 3, MAIN_CX + 12, 102, C + 5, copperPipe);
  g.box(MAIN_CX + 10, 84, C + 3, MAIN_CX + 13, 102, C + 5, copperPipe);
  // Glowing alchemical condenser sight-glass (>= 2x2x2 emissive_glow)
  g.box(MAIN_CX - 2, 101, C + 6, MAIN_CX + 2, 105, C + 8, 0x62f5a8, 'emissive_glow');

  // 9. Interior Alchemist Retort Workbench, Dispensing Counter & 2F Reagent Vault
  // Central Floor 1 distillation bench with glowing emerald retort & violet crystal mortar
  g.box(MAIN_CX - 10, GRADE + 1, 48, MAIN_CX + 10, GRADE + 9, 58, timberDark);
  g.box(MAIN_CX - 11, GRADE + 10, 47, MAIN_CX + 11, GRADE + 10, 59, floorSlate);
  g.box(MAIN_CX - 6, GRADE + 11, 51, MAIN_CX - 4, GRADE + 14, 53, 0x62f5a8, 'emissive_glow');
  g.box(MAIN_CX + 3, GRADE + 11, 52, MAIN_CX + 5, GRADE + 14, 54, crystalViolet);
  // Floor 1 South-East potion dispensing counter
  g.box(76, GRADE + 1, 64, 92, GRADE + 9, 70, timberDark);
  g.box(75, GRADE + 10, 63, 93, GRADE + 10, 71, floorSlate);
  // Floor 2 North-East Reagent & Manuscript Vault chest
  g.box(82, F2_Y + 1, 25, 94, F2_Y + 9, 32, timberDark);
  g.box(82, F2_Y + 5, 24, 94, F2_Y + 6, 33, brassMetal);

  // 10. West Exterior Dry-Laid Stone Rainwater Herb-Rinse Trough & Copper Downspout
  // Zero static water voxels -> strict v2 waterLayout
  g.box(TROUGH_X0 - 2, 0, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_RIM_Y, TROUGH_Z1 + 2, dampStone);
  g.clearBox(TROUGH_X0, TROUGH_FLOOR_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 2, TROUGH_Z1);
  g.box(TROUGH_X0 - 2, TROUGH_RIM_Y, TROUGH_Z0 - 2, TROUGH_X1 + 2, TROUGH_RIM_Y, TROUGH_Z0 - 1, quoinStone);
  g.box(TROUGH_X0 - 2, TROUGH_RIM_Y, TROUGH_Z1 + 1, TROUGH_X1 + 2, TROUGH_RIM_Y, TROUGH_Z1 + 2, quoinStone);
  // Vertical copper roof downspout running down West wall into the trough
  g.box(A - 2, TROUGH_RIM_Y + 6, MAIN_CZ - 1, A, PLATE, MAIN_CZ + 1, copperPipe);
  g.box(TROUGH_X1 - 2, TROUGH_RIM_Y + 6, MAIN_CZ - 1, A, TROUGH_RIM_Y + 7, MAIN_CZ + 1, verdigrisCopper);

  // 11. 8 Emerald & Cream Apothecary Guild Banners (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: MAIN_CX - 15, y: 29, z: D_WALL + 13, w: 0.66, h: 1.50, tint: 0x2b694e, phase: 0.2 },
    { axis: 'z', x: MAIN_CX + 15, y: 29, z: D_WALL + 13, w: 0.66, h: 1.50, tint: 0xdce0cc, phase: 1.1 },
    { axis: 'z', x: 44, y: F2_Y + 22, z: D_WALL + 3, w: 0.66, h: 1.55, tint: 0x2b694e, phase: 0.7 },
    { axis: 'z', x: MAIN_CX + 17, y: F2_Y + 22, z: D_WALL + 3, w: 0.66, h: 1.55, tint: 0x9e63cc, phase: 1.8 },
    { axis: 'z', x: 44, y: F2_Y + 22, z: C - 3, w: 0.66, h: 1.55, tint: 0x2b694e, phase: 2.5 },
    { axis: 'z', x: MAIN_CX + 17, y: F2_Y + 22, z: C - 3, w: 0.66, h: 1.55, tint: 0xdce0cc, phase: 3.3 },
    { axis: 'x', x: TURRET_CX + TURRET_R + 2, y: F2_Y + 22, z: TURRET_CZ - 4, w: 0.62, h: 1.40, tint: 0x2b694e, phase: 0.9 },
    { axis: 'x', x: TURRET_CX + TURRET_R + 2, y: F2_Y + 22, z: TURRET_CZ + 4, w: 0.62, h: 1.40, tint: 0xdce0cc, phase: 2.1 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > D_WALL + 4 ? D_WALL + 12 : (b.z > MAIN_CZ ? D_WALL : C);
      g.box(b.x - 3, b.y, b.z - 1, b.x + 3, b.y + 1, b.z + 1, timberDark);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), timberDark);
    } else {
      const xWall = TURRET_CX + TURRET_R - 2;
      g.box(b.x - 1, b.y, b.z - 3, b.x + 1, b.y + 1, b.z + 3, timberDark);
      g.box(Math.min(xWall, b.x), b.y, b.z - 1, Math.max(xWall, b.x), b.y + 1, b.z + 1, timberDark);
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
        tint: 0x57d19c,
        opacity: 0.45,
      })
    )
  );

  const clothParts = Object.freeze(
    bannerAnchors.map((b) =>
      Object.freeze({
        position: Object.freeze([
          toX(b.axis === 'x' ? b.x + 0.5 : b.x),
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

  // Strict v2 waterLayout (1 rainwater rinse trough + 1 copper downspout pour flow)
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'west_rainwater_rinse_trough',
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
        id: 'copper_downspout_pour',
        kind: 'pour',
        source: Object.freeze([toX(TROUGH_X1 - 1), toY(TROUGH_RIM_Y + 6), toZ(MAIN_CZ)]),
        receiver: 'west_rainwater_rinse_trough',
        landingXZ: Object.freeze([toX(TROUGH_X1 - 3), toZ(MAIN_CZ)]),
        widthM: 0.14,
      }),
    ]),
  });

  // 12. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Copper Retort Exhaust Ventilator Turbine (10x8x10)
  const fanGrid = new VoxelCraftGrid(10, 8, 10, { voxelSizeMeters: VS });
  fanGrid.box(3, 0, 3, 6, 7, 6, verdigrisCopper);
  fanGrid.box(0, 3, 4, 9, 5, 5, copperPipe);
  fanGrid.box(4, 3, 0, 5, 5, 9, copperPipe);
  fanGrid.box(4, 7, 4, 5, 7, 5, brassMetal);
  const fanPivot = Object.freeze([toX(MAIN_CX), toY(112), toZ(C + 4)]);

  // Sub-mesh B: Oscillating Brass Alembic Weathervane atop East Turret (10x12x4)
  const vaneGrid = new VoxelCraftGrid(10, 12, 4, { voxelSizeMeters: VS });
  vaneGrid.box(4, 0, 1, 5, 11, 2, ironDark);
  vaneGrid.box(1, 7, 1, 8, 8, 2, brassMetal);
  vaneGrid.box(3, 5, 1, 6, 6, 2, verdigrisCopper);
  vaneGrid.box(8, 6, 1, 9, 9, 2, brassMetal);
  const vanePivot = Object.freeze([toX(TURRET_CX), toY(96), toZ(TURRET_CZ)]);

  // Sub-mesh C: Operable Iron-Banded Apothecary Oak Door Leaf (11x24x2)
  const doorGrid = new VoxelCraftGrid(11, 24, 2, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 10, 23, 1, timberDark);
  doorGrid.box(0, 3, 0, 10, 4, 1, ironDark);
  doorGrid.box(0, 19, 0, 10, 20, 1, ironDark);
  doorGrid.box(8, 11, 0, 9, 13, 1, brassMetal);
  const doorPivot = Object.freeze([toX(MAIN_CX - 11), toY(GRADE + 1), toZ(D_WALL + 1)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: fanPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[2], pivot: doorPivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.74,
    metalness: 0.22,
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

  const fanNode = buildKineticSubNode(FAN_NODE, fanGrid, fanPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);
  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    fanNode,
    vaneNode,
    doorNode,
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
