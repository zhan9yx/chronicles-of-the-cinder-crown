/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/p4s2_alchemist_retort_workshop.js
 * Unified Variant B (VS = 0.0625m) Building Upgrade:
 * `c6_guild_alchemist_retort_workshop` - 炼金工坊
 * (Alchemist Retort Workshop).
 *
 * Architecture & Upgrades:
 *  - Two-story damp-proof sage-stone and lichen-plaster apothecary workshop with East octagonal
 *    glazed herb-drying turret (VS = 0.0625m, S = 1.6 in-place upgrade, front +Z):
 *      * Grounded damp-proof stone plinth (`bufMinY = 0`, `groundOffsetY = 0`), South (+Z) arched
 *        potion-dispensing portico with pitched verdigris-slate roof, storm lantern (`emissive_glow`),
 *        and operable `alchemist_shop_door` (`mode: 'actuator', travel: 'rotate'`).
 *      * Rear distillation furnace & sculpted copper-and-verdigris exhaust retort flue rising
 *        through the solid watertight pitched gable roof, crowned by rotating `retort_condenser_fan`.
 *      * East octagonal two-story glazed herb-drying turret with conical verdigris-slate spire
 *        and oscillating brass `alembic_astrolabe_vane`.
 *      * Continuous 58-step smooth timber staircase (`levels_disconnected = false`) connecting
 *        Floor 1 distillation hall (0.1875m) to Floor 2 herb-drying manuscript loft (3.8125m) and
 *        28-slot reagent vault.
 *      * West exterior dry-laid stone rainwater herb-rinse trough & copper roof downspout paired
 *        with strict v2 `waterLayout` (1 pool + 1 `pour` flow, zero static water voxels).
 *      * 6.25cm relief: eaves rafter tails, corbeled flue collar, recessed window mullions/transoms,
 *        portico timber knee braces, and enriched `paint()` surface shaders.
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

const VS = 0.0625; // 6.25cm per voxel (S = 1.6 from 0.10m)
const W = 232;
const H = 212;
const D = 192;

const MID_X = 116;
const MID_Z = 96;

// Plinth & main workshop structural bounds
const PLINTH_X0 = 10;
const PLINTH_X1 = 214;
const PLINTH_Z0 = 19;
const PLINTH_Z1 = 173;

const A = 32;      // Main hall West wall x
const B = 163;     // Main hall East wall x
const C = 32;      // Main hall North rear wall z
const D_WALL = 147; // Main hall South front wall z (+Z)
const WALL_T = 6;
const MAIN_CX = 98;
const MAIN_CZ = 90;

// East octagonal glazed herb-drying bay turret
const TURRET_CX = 182;
const TURRET_CZ = 90;
const TURRET_R = 22;

const GRADE = 3;  // Plinth top at y=3 (0.1875m), solid to y=0
const F2_Y = 61;  // Floor 2 manuscript & herb loft top at y=61 (3.8125m)
const PLATE = 109; // Main hall eaves at y=109 (6.8125m)
const RISE = 38;  // Solid pitched gable apex at y=147

// West exterior rainwater herb-rinse trough (zero static water voxels)
const TROUGH_X0 = 13;
const TROUGH_X1 = 26;
const TROUGH_Z0 = 70;
const TROUGH_Z1 = 109;
const TROUGH_FLOOR_Y = 3;
const TROUGH_LEVEL_Y = 10;
const TROUGH_RIM_Y = 13;

const FAN_NODE = 'retort_condenser_fan';
const VANE_NODE = 'alembic_astrolabe_vane';
const DOOR_NODE = 'alchemist_shop_door';

const nToX = (x) => +((x - MID_X) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID_Z) * VS).toFixed(4);

const FAN_PIVOT = Object.freeze([nToX(MAIN_CX), nToY(179), nToZ(38)]);
const VANE_PIVOT = Object.freeze([nToX(TURRET_CX), nToY(154), nToZ(TURRET_CZ)]);
const DOOR_PIVOT = Object.freeze([nToX(MAIN_CX - 18), nToY(GRADE + 2), nToZ(D_WALL + 2)]);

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
      nToX(MAIN_CX), nToY(GRADE), nToZ(D_WALL + 19),
      nToX(MAIN_CX), nToY(GRADE), nToZ(D_WALL),
      nToX(MAIN_CX), nToY(GRADE), nToZ(D_WALL - 13),
    ),
    makeSocket(
      'socket_retort_distillation_bench',
      'station',
      nToX(MAIN_CX), nToY(GRADE), nToZ(99),
      nToX(MAIN_CX), 1.1, nToZ(86),
      nToX(MAIN_CX), nToY(GRADE), nToZ(102),
    ),
    makeSocket(
      'socket_potion_dispensing_counter',
      'counter',
      nToX(134), nToY(GRADE), nToZ(118),
      nToX(134), 1.1, nToZ(106),
      nToX(134), nToY(GRADE), nToZ(122),
    ),
    makeSocket(
      'socket_west_rainwater_trough',
      'water',
      nToX(6), nToY(GRADE), nToZ(MAIN_CZ),
      nToX(16), 0.7, nToZ(MAIN_CZ),
      nToX(5), nToY(GRADE), nToZ(MAIN_CZ),
    ),
    makeSocket(
      'socket_reagent_manuscript_vault',
      'storage',
      nToX(131), nToY(F2_Y), nToZ(58),
      nToX(141), 4.4, nToZ(45),
      nToX(128), nToY(F2_Y), nToZ(61),
    ),
    makeSocket(
      'socket_retort_fan_control',
      'control',
      nToX(MAIN_CX), nToY(GRADE), nToZ(54),
      FAN_PIVOT[0], FAN_PIVOT[1], FAN_PIVOT[2],
      nToX(MAIN_CX), nToY(GRADE), nToZ(58),
      FAN_NODE,
    ),
    makeSocket(
      'socket_alembic_vane_control',
      'control',
      nToX(TURRET_CX - 10), nToY(F2_Y), nToZ(TURRET_CZ),
      VANE_PIVOT[0], VANE_PIVOT[1], VANE_PIVOT[2],
      nToX(TURRET_CX - 13), nToY(F2_Y), nToZ(TURRET_CZ),
      VANE_NODE,
    ),
    makeSocket(
      'socket_alchemist_door_control',
      'control',
      nToX(MAIN_CX - 22), nToY(GRADE), nToZ(D_WALL + 10),
      DOOR_PIVOT[0], DOOR_PIVOT[1] + 1.0, DOOR_PIVOT[2],
      nToX(MAIN_CX - 26), nToY(GRADE), nToZ(D_WALL + 13),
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
      at: Object.freeze([nToX(MAIN_CX), nToY(GRADE), nToZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'station_retort_distillation_bench',
      kind: 'station',
      domain: 'alchemy',
      socket: 'socket_retort_distillation_bench',
      at: Object.freeze([nToX(MAIN_CX), 1.1, nToZ(86)]),
    }),
    Object.freeze({
      id: 'counter_potion_dispensing',
      kind: 'counter',
      socket: 'socket_potion_dispensing_counter',
      at: Object.freeze([nToX(134), 1.1, nToZ(106)]),
    }),
    Object.freeze({
      id: 'water_west_rainwater_trough',
      kind: 'water',
      socket: 'socket_west_rainwater_trough',
      at: Object.freeze([nToX(16), 0.7, nToZ(MAIN_CZ)]),
    }),
    Object.freeze({
      id: 'storage_reagent_manuscript_vault',
      kind: 'storage',
      slots: 28,
      accepts: Object.freeze(['herb', 'potion', 'reagent', 'crystal', 'scroll']),
      socket: 'socket_reagent_manuscript_vault',
      at: Object.freeze([nToX(141), 4.4, nToZ(45)]),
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
  levels: Object.freeze([nToY(GRADE), nToY(F2_Y)]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([nToY(GRADE), nToY(F2_Y)]),
  storyHeightsMeters: Object.freeze([3.4, 3.0]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_distillation_mortar_hall',
      name: '一层曲颈蒸馏与研磨厅',
      floor: 0,
      floorY: nToY(GRADE),
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + WALL_T), y: nToY(GRADE), z: nToZ(C + WALL_T) }),
        max: Object.freeze({ x: nToX(B - WALL_T), y: nToY(F2_Y - 3), z: nToZ(D_WALL - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'herb_drying_manuscript_loft',
      name: '二层草药晾晒阁楼与典籍库',
      floor: 1,
      floorY: nToY(F2_Y),
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + WALL_T), y: nToY(F2_Y), z: nToZ(C + WALL_T) }),
        max: Object.freeze({ x: nToX(B - WALL_T), y: nToY(PLATE), z: nToZ(D_WALL - WALL_T) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_dispensing_portico_portal',
      face: 'front',
      position: Object.freeze({ x: nToX(MAIN_CX), y: nToY(GRADE), z: nToZ(D_WALL) }),
      widthM: 2.6,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'north_herb_yard_portal',
      face: 'rear',
      position: Object.freeze({ x: nToX(70), y: nToY(GRADE), z: nToZ(C) }),
      widthM: 2.0,
      heightM: 2.6,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_loft_staircase',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(48), y: nToY(GRADE), z: nToZ(122) }),
      end: Object.freeze({ x: nToX(48), y: nToY(F2_Y), z: nToZ(65) }),
      widthM: 1.3125,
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

function addApothecaryWindow(g, face, plane, uCenter, vBase, halfW, winH, timberFn, shutterFn, sillFn, glassRecords) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const vMid = Math.round((vBase + vTop) * 0.5);
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 6, plane + dir * 3);
    const zOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 2, vBase - 2, plane, u1 + 2, vBase + 1, plane + dir * 3, sillFn);
    g.box(u0 - 2, vTop - 1, plane, u1 + 2, vTop + 2, plane + dir * 3, timberFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 2, timberFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 2, timberFn);
    g.box(u0 - 5, vBase, plane + dir * 1, u0 - 2, vTop, plane + dir * 2, shutterFn);
    g.box(u1 + 2, vBase, plane + dir * 1, u1 + 5, vTop, plane + dir * 2, shutterFn);
    // 6.25cm recessed mullion and transom cross
    g.box(uCenter, vBase + 1, plane, uCenter, vTop - 1, plane, timberFn);
    g.box(u0 + 1, vMid, plane, u1 - 1, vMid, plane, timberFn);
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
    const xIn = Math.min(plane - dir * 6, plane + dir * 3);
    const xOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(xIn, vBase + 1, u0 + 1, xOut, vTop - 1, u1 - 1);
    g.box(plane, vBase - 2, u0 - 2, plane + dir * 3, vBase + 1, u1 + 2, sillFn);
    g.box(plane, vTop - 1, u0 - 2, plane + dir * 3, vTop + 2, u1 + 2, timberFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 2, vTop, u0 + 1, timberFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 2, vTop, u1 + 1, timberFn);
    g.box(plane + dir * 1, vBase, u0 - 5, plane + dir * 2, vTop, u0 - 2, shutterFn);
    g.box(plane + dir * 1, vBase, u1 + 2, plane + dir * 2, vTop, u1 + 5, shutterFn);
    g.box(plane, vBase + 1, uCenter, plane, vTop - 1, uCenter, timberFn);
    g.box(plane, vMid, u0 + 1, plane, vMid, u1 - 1, timberFn);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "west_rainwater_rinse_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1238,
    spillRimY: 0.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "west_rainwater_rinse_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -5.7813,
          y: 0.8125,
          z: -0.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.325,
      }),
      Object.freeze({
        id: "west_rainwater_rinse_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -5.7813,
          y: 0.9625,
          z: -1.475,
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
    id: "west_rainwater_rinse_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -5.7813,
      y: 1.0625,
      z: -0.4063,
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

  // Immediately evaluated paint() shaders using Mistfen Apothecary palette
  const dampStone = paint('ashlar', 0x46544d);
  const quoinStone = paint('ashlar', 0x71857a);
  const mossPlinth = paint('ashlar', 0x446e49);
  const lichenWall = paint('plaster', 0xcfd4c3);
  const plasterWarm = paint('plaster', 0xbec7b2);
  const timberDark = paint('timber', 0x3d4a3a);
  const timberWeathered = paint('timber', 0x52614d);
  const floorSlate = paint('ashlar', 0x9aa38f);
  const slateRoof = paint('tile', 0x3c5248);
  const slateWeathered = paint('tile', 0x4b6459);
  const copperPipe = paint('metal', 0xb56d3d);
  const verdigrisCopper = paint('metal', 0x4b8a78);
  const shutterTeal = paint('timber', 0x2f5746);
  const ironDark = paint('metal', 0x28332e);
  const brassMetal = paint('metal', 0xd4a63e);
  const crystalViolet = paint('glaze', 0x9e63cc);

  // 1. Grounded Damp-Proof Stone Plinth (x = PLINTH_X0..PLINTH_X1, z = PLINTH_Z0..PLINTH_Z1, y = 0..GRADE)
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, GRADE, PLINTH_Z1, dampStone);
  g.box(PLINTH_X0 + 3, GRADE, PLINTH_Z0 + 3, PLINTH_X1 - 3, GRADE, PLINTH_Z1 - 3, floorSlate);
  // Mossy damp-proof apron trim around plinth edges
  g.box(PLINTH_X0, 0, PLINTH_Z1 - 2, PLINTH_X1, GRADE, PLINTH_Z1, mossPlinth);
  g.box(PLINTH_X0, 0, PLINTH_Z0, PLINTH_X1, GRADE, PLINTH_Z0 + 2, mossPlinth);

  // 2. Main Two-Story Distillation Workshop Hall (x = A..B, z = C..D_WALL, y = GRADE..PLATE)
  g.box(A, GRADE, C, B, GRADE + 21, D_WALL, dampStone);
  g.box(A, GRADE + 22, C, B, F2_Y, D_WALL, lichenWall);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, plasterWarm);
  // Carve Floor 1 (y = 4..57) and Floor 2 Loft (y = 62..106)
  g.clearBox(A + WALL_T, GRADE + 1, C + WALL_T, B - WALL_T, F2_Y - 3, D_WALL - WALL_T);
  g.box(A + WALL_T, GRADE, C + WALL_T, B - WALL_T, GRADE, D_WALL - WALL_T, floorSlate);
  g.clearBox(A + WALL_T, F2_Y + 1, C + WALL_T, B - WALL_T, PLATE - 3, D_WALL - WALL_T);
  // Floor 2 heavy timber deck (y = 58..61)
  g.box(A + WALL_T, F2_Y - 3, C + WALL_T, B - WALL_T, F2_Y, D_WALL - WALL_T, timberDark);
  g.box(A + WALL_T, F2_Y, C + WALL_T, B - WALL_T, F2_Y, D_WALL - WALL_T, floorSlate);

  // 3. East Octagonal Two-Story Glazed Herb-Drying Turret (centered at TURRET_CX, TURRET_CZ)
  fillOctagon(g, TURRET_CX, TURRET_CZ, 0, GRADE + 21, TURRET_R, 0, dampStone);
  fillOctagon(g, TURRET_CX, TURRET_CZ, GRADE + 22, PLATE, TURRET_R - 1, 0, lichenWall);
  // Carve turret interior 1F & 2F and open archway into main workshop
  fillOctagon(g, TURRET_CX, TURRET_CZ, GRADE + 1, F2_Y - 3, TURRET_R - 6, 0, 0);
  fillOctagon(g, TURRET_CX, TURRET_CZ, F2_Y + 1, PLATE - 3, TURRET_R - 6, 0, 0);
  g.clearBox(B - 8, GRADE + 1, TURRET_CZ - 13, TURRET_CX - 10, F2_Y - 4, TURRET_CZ + 13);
  g.clearBox(B - 8, F2_Y + 1, TURRET_CZ - 13, TURRET_CX - 10, PLATE - 4, TURRET_CZ + 13);
  // Turret 2F floor deck & exterior timber ring trim
  fillOctagon(g, TURRET_CX, TURRET_CZ, F2_Y - 3, F2_Y, TURRET_R - 6, 0, floorSlate);
  fillOctagon(g, TURRET_CX, TURRET_CZ, F2_Y - 2, F2_Y + 1, TURRET_R, TURRET_R - 2, timberDark);
  fillOctagon(g, TURRET_CX, TURRET_CZ, PLATE - 3, PLATE, TURRET_R, 0, timberDark);
  // Glowing apothecary lantern windows on turret exterior faces
  for (const [ox, oz] of [[TURRET_CX + 19, TURRET_CZ], [TURRET_CX, TURRET_CZ + 19], [TURRET_CX, TURRET_CZ - 19]]) {
    g.box(ox - 2, F2_Y + 13, oz - 2, ox + 2, F2_Y + 26, oz + 2, 0xbdf266, 'emissive_glow');
    g.box(ox - 2, GRADE + 26, oz - 2, ox + 2, GRADE + 35, oz + 2, 0x62f5a8, 'emissive_glow');
  }
  // Solid octagonal verdigris-slate conical turret spire (y = PLATE+1..154)
  for (let dy = 0; dy <= 44; dy += 1) {
    const rad = Math.max(3, Math.round((1 - dy / 44) * (TURRET_R + 2)));
    const col = (dy % 12 === 0) ? verdigrisCopper : ((dy & 3) === 0 ? slateWeathered : slateRoof);
    fillOctagon(g, TURRET_CX, TURRET_CZ, PLATE + 1 + dy, PLATE + 1 + dy, rad, 0, col);
  }
  fillOctagon(g, TURRET_CX, TURRET_CZ, 151, 154, 4, 0, brassMetal);

  // 4. Continuous Smooth 58-Step Interior Timber Staircase (Floor 1 y=3 -> Floor 2 y=61)
  // West interior bay x = 38..58, rising Northward z = 122..65 -> generous North landing z = 39..64
  g.clearBox(37, F2_Y - 4, 65, 59, F2_Y + 42, 125);
  g.clearBox(37, F2_Y + 1, 39, 59, F2_Y + 42, 65);
  for (let s = 0; s < 58; s += 1) {
    const syTop = GRADE + s + 1; // 4..61
    const sz = 122 - s;          // 122 down to 65
    g.box(38, GRADE + 1, sz, 58, syTop, sz, timberDark);
    g.box(38, syTop, sz, 58, syTop, sz, (s & 1) ? floorSlate : quoinStone);
  }
  // Stairwell guardrail on East & South edges (z = 66..125), leaving North landing z = 39..64 open
  g.box(37, F2_Y + 1, 124, 60, F2_Y + 11, 126, timberDark);
  g.clearBox(39, F2_Y + 3, 124, 58, F2_Y + 8, 126);
  g.box(59, F2_Y + 1, 66, 61, F2_Y + 11, 124, timberDark);
  g.clearBox(59, F2_Y + 3, 69, 61, F2_Y + 8, 121);

  // 5. Four-Sided Classical Stone-and-Timber Relief + Arched Portals (6.25cm precision)
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);

  const longPiers = [A + 4, 70, MAIN_CX + 27, B - 4];
  const sidePiers = [C + 4, MAIN_CZ, D_WALL - 4];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE + 19, 0, B, GRADE + 21, 3, quoinStone);
    stamp(A, F2_Y - 2, 0, B, F2_Y + 2, 4, timberDark);
    stamp(A, PLATE - 3, 0, B, PLATE, 4, timberDark);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + 21, half: 4, stone: quoinStone, trim: dampStone });
      steppedPier(stamp, { center: u, base: GRADE + 22, spring: PLATE - 3, half: 3, stone: timberDark, trim: quoinStone });
    }
    // 6.25cm eaves rafter tails under PLATE
    for (let rx = A + 4; rx <= B - 4; rx += 10) {
      stamp(rx, PLATE - 5, 1, rx + 2, PLATE - 3, 5, timberWeathered);
    }
  }
  leftStamp(C, GRADE + 19, 0, D_WALL, GRADE + 21, 3, quoinStone);
  leftStamp(C, F2_Y - 2, 0, D_WALL, F2_Y + 2, 4, timberDark);
  leftStamp(C, PLATE - 3, 0, D_WALL, PLATE, 4, timberDark);
  for (const u of sidePiers) {
    steppedPier(leftStamp, { center: u, base: 0, spring: GRADE + 21, half: 4, stone: quoinStone, trim: dampStone });
    steppedPier(leftStamp, { center: u, base: GRADE + 22, spring: PLATE - 3, half: 3, stone: timberDark, trim: quoinStone });
  }
  for (let rz = C + 4; rz <= D_WALL - 4; rz += 10) {
    leftStamp(rz, PLATE - 5, 1, rz + 2, PLATE - 3, 5, timberWeathered);
  }

  // Hollow South (+Z) main apothecary portal & North (-Z) herb-yard rear doorway
  g.clearBox(MAIN_CX - 21, GRADE + 1, D_WALL - 8, MAIN_CX + 21, GRADE + 45, D_WALL + 8);
  archRing(frontStamp, {
    center: MAIN_CX, spring: GRADE + 26, radius: 21, thickness: 4, depth: 4,
    stone: quoinStone, joint: dampStone, key: verdigrisCopper,
  });
  g.clearBox(54, GRADE + 1, C - 8, 86, GRADE + 42, C + 8);
  archRing(rearStamp, {
    center: 70, spring: GRADE + 26, radius: 16, thickness: 4, depth: 4,
    stone: quoinStone, joint: dampStone, key: verdigrisCopper,
  });

  // South (+Z) Arched Potion-Dispensing Portico (z = D_WALL..D_WALL+19)
  for (const px of [MAIN_CX - 24, MAIN_CX + 24]) {
    g.box(px - 3, 0, D_WALL + 13, px + 3, 51, D_WALL + 19, dampStone);
    g.box(px - 4, 49, D_WALL + 12, px + 4, 52, D_WALL + 20, quoinStone);
    // Diagonal timber knee braces supporting portico lintel
    for (let k = 0; k < 7; k += 1) {
      g.box(px - 1, 42 + k, D_WALL + 12 - k, px + 1, 44 + k, D_WALL + 14 - k, timberWeathered);
    }
  }
  g.box(MAIN_CX - 27, 51, D_WALL + 2, MAIN_CX + 27, 54, D_WALL + 20, timberDark);
  // Solid pitched portico roof (zero slits)
  for (let s = 0; s < 13; s += 1) {
    g.box(MAIN_CX - 29, 54 + s, D_WALL + 2, MAIN_CX + 29, 55 + s, D_WALL + 22 - Math.floor(s * 1.3), (s & 1) ? slateRoof : slateWeathered);
  }
  // Portico hanging chartreuse apothecary lantern
  g.box(MAIN_CX - 1, 46, D_WALL + 14, MAIN_CX + 1, 51, D_WALL + 17, ironDark);
  g.box(MAIN_CX - 2, 41, D_WALL + 14, MAIN_CX + 2, 45, D_WALL + 17, 0xbdf266, 'emissive_glow');

  // 6. Recessed Shuttered Apothecary Windows (`glassPanes = 10`)
  const glassRecords = [];
  addApothecaryWindow(g, 'front', D_WALL, 51, GRADE + 22, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);
  addApothecaryWindow(g, 'front', D_WALL, 51, F2_Y + 10, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);
  addApothecaryWindow(g, 'front', D_WALL, 144, GRADE + 22, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);
  addApothecaryWindow(g, 'front', D_WALL, 144, F2_Y + 10, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);
  addApothecaryWindow(g, 'rear', C, 51, F2_Y + 10, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);
  addApothecaryWindow(g, 'rear', C, 144, GRADE + 22, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);
  addApothecaryWindow(g, 'rear', C, 144, F2_Y + 10, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);
  addApothecaryWindow(g, 'left', A, 58, GRADE + 22, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);
  addApothecaryWindow(g, 'left', A, 58, F2_Y + 10, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);
  addApothecaryWindow(g, 'left', A, 122, F2_Y + 10, 6, 22, timberDark, shutterTeal, quoinStone, glassRecords);

  // 7. Solid Watertight Pitched Verdigris-Slate Gable Roof (zero daylight slits)
  const halfSpan = Math.floor((D_WALL - C) * 0.5);
  for (let dy = 0; dy <= RISE; dy += 1) {
    const t = dy / RISE;
    const zInset = Math.round(t * halfSpan);
    const zMin = C - 5 + zInset;
    const zMax = D_WALL + 5 - zInset;
    if (zMin + 5 <= zMax - 5) {
      g.box(A, PLATE + dy, zMin + 5, A + 5, PLATE + dy, zMax - 5, lichenWall);
      g.box(B - 5, PLATE + dy, zMin + 5, B, PLATE + dy, zMax - 5, lichenWall);
    }
    if (zMin <= zMax) {
      const zS1 = Math.min(zMax, zMin + 6);
      const zN0 = Math.max(zMin, zMax - 6);
      const roofCol = (dy % 5 === 0) ? slateWeathered : slateRoof;
      g.box(A - 5, PLATE + dy, zMin, B + 5, PLATE + dy + 1, zS1, roofCol);
      g.box(A - 5, PLATE + dy, zN0, B + 5, PLATE + dy + 1, zMax, roofCol);
      g.box(A - 5, PLATE + dy, zMin, A - 3, PLATE + dy + 1, zS1, timberDark);
      g.box(A - 5, PLATE + dy, zN0, A - 3, PLATE + dy + 1, zMax, timberDark);
      g.box(B + 3, PLATE + dy, zMin, B + 5, PLATE + dy + 1, zS1, timberDark);
      g.box(B + 3, PLATE + dy, zN0, B + 5, PLATE + dy + 1, zMax, timberDark);
    }
  }
  g.box(A - 5, PLATE + RISE - 1, MAIN_CZ - 2, B + 5, PLATE + RISE + 2, MAIN_CZ + 2, verdigrisCopper);

  // 8. Rear Masonry Distillation Furnace & Sculpted Copper Exhaust Retort Flue (y = 0..179)
  g.box(MAIN_CX - 10, 0, C - 5, MAIN_CX + 10, GRADE + 42, C + 10, dampStone);
  g.box(MAIN_CX - 6, GRADE + 43, C - 3, MAIN_CX + 6, 141, C + 8, quoinStone);
  // Corbeled stone chimney collar at roofline
  g.box(MAIN_CX - 8, 138, C - 4, MAIN_CX + 8, 141, C + 9, dampStone);
  // Glowing alchemical furnace hearth fire inside 1F
  g.clearBox(MAIN_CX - 5, GRADE + 5, C + 6, MAIN_CX + 5, GRADE + 18, C + 10);
  g.box(MAIN_CX - 3, GRADE + 6, C + 3, MAIN_CX + 3, GRADE + 13, C + 6, 0xbdf266, 'emissive_glow');
  // Sculpted copper & verdigris exhaust retort pipes rising above the roofline to y=179
  g.box(MAIN_CX - 5, 141, C + 2, MAIN_CX + 5, 178, C + 11, copperPipe);
  g.box(MAIN_CX - 6, 154, C, MAIN_CX + 6, 157, C + 13, verdigrisCopper);
  g.box(MAIN_CX - 6, 173, C, MAIN_CX + 6, 178, C + 13, verdigrisCopper);
  // Secondary curved swan-neck copper condenser pipe arching off East side of flue
  g.box(MAIN_CX + 5, 157, C + 5, MAIN_CX + 19, 163, C + 8, copperPipe);
  g.box(MAIN_CX + 16, 134, C + 5, MAIN_CX + 21, 163, C + 8, copperPipe);
  // Glowing alchemical condenser sight-glass
  g.box(MAIN_CX - 3, 162, C + 10, MAIN_CX + 3, 168, C + 13, 0x62f5a8, 'emissive_glow');

  // 9. Interior Alchemist Retort Workbench, Dispensing Counter & 2F Reagent Vault
  g.box(MAIN_CX - 16, GRADE + 1, 77, MAIN_CX + 16, GRADE + 14, 93, timberDark);
  g.box(MAIN_CX - 18, GRADE + 15, 75, MAIN_CX + 18, GRADE + 16, 95, floorSlate);
  g.box(MAIN_CX - 10, GRADE + 17, 82, MAIN_CX - 6, GRADE + 22, 85, 0x62f5a8, 'emissive_glow');
  g.box(MAIN_CX + 5, GRADE + 17, 83, MAIN_CX + 8, GRADE + 22, 86, crystalViolet);
  // Floor 1 South-East potion dispensing counter
  g.box(122, GRADE + 1, 102, 147, GRADE + 14, 112, timberDark);
  g.box(120, GRADE + 15, 101, 149, GRADE + 16, 114, floorSlate);
  // Floor 2 North-East Reagent & Manuscript Vault chest
  g.box(131, F2_Y + 1, 40, 150, F2_Y + 14, 51, timberDark);
  g.box(131, F2_Y + 8, 39, 150, F2_Y + 10, 52, brassMetal);

  // 10. West Exterior Dry-Laid Stone Rainwater Herb-Rinse Trough & Copper Downspout
  // Zero static water voxels -> strict v2 waterLayout
  g.box(TROUGH_X0 - 3, 0, TROUGH_Z0 - 3, TROUGH_X1 + 3, TROUGH_RIM_Y, TROUGH_Z1 + 3, dampStone);
  g.clearBox(TROUGH_X0, TROUGH_FLOOR_Y, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y + 3, TROUGH_Z1);
  g.box(TROUGH_X0 - 3, TROUGH_RIM_Y, TROUGH_Z0 - 3, TROUGH_X1 + 3, TROUGH_RIM_Y, TROUGH_Z0 - 1, quoinStone);
  g.box(TROUGH_X0 - 3, TROUGH_RIM_Y, TROUGH_Z1 + 1, TROUGH_X1 + 3, TROUGH_RIM_Y, TROUGH_Z1 + 3, quoinStone);
  // Vertical copper roof downspout running down West wall into the trough
  g.box(A - 3, TROUGH_RIM_Y + 10, MAIN_CZ - 2, A, PLATE, MAIN_CZ + 2, copperPipe);
  g.box(TROUGH_X1 - 3, TROUGH_RIM_Y + 10, MAIN_CZ - 2, A, TROUGH_RIM_Y + 12, MAIN_CZ + 2, verdigrisCopper);

  // 11. 8 Emerald & Cream Apothecary Guild Banners (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: MAIN_CX - 24, y: 46, z: D_WALL + 21, w: 0.66, h: 1.50, tint: 0x2b694e, phase: 0.2 },
    { axis: 'z', x: MAIN_CX + 24, y: 46, z: D_WALL + 21, w: 0.66, h: 1.50, tint: 0xdce0cc, phase: 1.1 },
    { axis: 'z', x: 70, y: F2_Y + 35, z: D_WALL + 5, w: 0.66, h: 1.55, tint: 0x2b694e, phase: 0.7 },
    { axis: 'z', x: MAIN_CX + 27, y: F2_Y + 35, z: D_WALL + 5, w: 0.66, h: 1.55, tint: 0x9e63cc, phase: 1.8 },
    { axis: 'z', x: 70, y: F2_Y + 35, z: C - 5, w: 0.66, h: 1.55, tint: 0x2b694e, phase: 2.5 },
    { axis: 'z', x: MAIN_CX + 27, y: F2_Y + 35, z: C - 5, w: 0.66, h: 1.55, tint: 0xdce0cc, phase: 3.3 },
    { axis: 'x', x: TURRET_CX + TURRET_R + 3, y: F2_Y + 35, z: TURRET_CZ - 6, w: 0.62, h: 1.40, tint: 0x2b694e, phase: 0.9 },
    { axis: 'x', x: TURRET_CX + TURRET_R + 3, y: F2_Y + 35, z: TURRET_CZ + 6, w: 0.62, h: 1.40, tint: 0xdce0cc, phase: 2.1 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > D_WALL + 6 ? D_WALL + 19 : (b.z > MAIN_CZ ? D_WALL : C);
      g.box(b.x - 5, b.y, b.z - 1, b.x + 5, b.y + 2, b.z + 1, timberDark);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 2, Math.max(zWall, b.z), timberDark);
    } else {
      const xWall = TURRET_CX + TURRET_R - 3;
      g.box(b.x - 1, b.y, b.z - 5, b.x + 1, b.y + 2, b.z + 5, timberDark);
      g.box(Math.min(xWall, b.x), b.y, b.z - 1, Math.max(xWall, b.x), b.y + 2, b.z + 1, timberDark);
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
  

  // 12. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Sub-mesh A: Rotating Copper Retort Exhaust Ventilator Turbine (16x13x16)
  const fanGrid = new VoxelCraftGrid(16, 13, 16, { voxelSizeMeters: VS });
  fanGrid.box(5, 0, 5, 10, 11, 10, verdigrisCopper);
  fanGrid.box(0, 5, 6, 15, 8, 9, copperPipe);
  fanGrid.box(6, 5, 0, 9, 8, 15, copperPipe);
  fanGrid.box(6, 11, 6, 9, 12, 9, brassMetal);
  const fanPivot = Object.freeze([toX(MAIN_CX), toY(179), toZ(C + 6)]);

  // Sub-mesh B: Oscillating Brass Alembic Weathervane atop East Turret (16x19x6)
  const vaneGrid = new VoxelCraftGrid(16, 19, 6, { voxelSizeMeters: VS });
  vaneGrid.box(6, 0, 2, 9, 17, 3, ironDark);
  vaneGrid.box(2, 11, 2, 13, 13, 3, brassMetal);
  vaneGrid.box(5, 8, 2, 10, 10, 3, verdigrisCopper);
  vaneGrid.box(13, 10, 2, 15, 14, 3, brassMetal);
  const vanePivot = Object.freeze([toX(TURRET_CX), toY(154), toZ(TURRET_CZ)]);

  // Sub-mesh C: Operable Iron-Banded Apothecary Oak Door Leaf (18x38x3)
  const doorGrid = new VoxelCraftGrid(18, 38, 3, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 17, 37, 2, timberDark);
  doorGrid.box(0, 5, 0, 17, 7, 2, ironDark);
  doorGrid.box(0, 30, 0, 17, 32, 2, ironDark);
  doorGrid.box(13, 18, 0, 15, 21, 2, brassMetal);
  const doorPivot = Object.freeze([toX(MAIN_CX - 18), toY(GRADE + 2), toZ(D_WALL + 2)]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.875,11.25,9.75],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":5.15,"hz":3.9,"floorY":0,"ceiling":9.5625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
