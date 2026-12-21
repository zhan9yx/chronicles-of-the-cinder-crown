/**
 * @file src/content/packs/buildings_civic/grand_capital_core_plazas/p4s2_beast_hunt_monument.js
 * Unified Variant B (0.0625m) Building Upgrade:
 * `c9_cap_fg_beast_hunt_monument` - 猎兽纪念碑
 * (Northpass Apex Hunt Stele Cloister).
 *
 * Frostgate Monument Architecture & Upgrades:
 *  - Two-story snow-laden basalt and slate memorial cloister pavilion (VS = 0.0625m, front +Z):
 *      * Grounded stepped basalt plinth (`bufMinY = 0`, `groundOffsetY = 0`) with four cardinal
 *        triumphal arches, stepped corner bastion piers, four blazing eternal fire braziers
 *        (`emissive_glow`), and twin South recessed closed-shell dry snowmelt purification basins
 *        (`fluidContainers` with `closedShell: true, initialMass: 0` + twin wolf-spout `fluidSources`,
 *        zero static water voxels or legacy `waterLayout`/`waterFeatures`).
 *      * Walkable Floor 1 Cruciform Memorial Hall encircling the central dark-iron & bronze
 *        expedition stele with oath lectern, connected by a continuous 58-step smooth basalt
 *        staircase (`levels_disconnected = false`) to the Floor 2 Upper Bone Trophy Gallery Ring
 *        and 20-slot hunter trophy relic vault.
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

const VS = 0.0625; // 16 voxels/m (scaled from 0.1m by S=1.6)
const S = 1.6;
const sc = (n) => Math.round(n * S);

const W = sc(128); // 205
const H = sc(124); // 198
const D = sc(128); // 205

const MID = sc(64);        // 102
const A = sc(20);          // 32 Cloister West wall x
const B = sc(108);         // 173 Cloister East wall x
const C = sc(16);          // 26 Cloister North wall z
const D_WALL = sc(96);     // 154 Cloister South front wall z (+Z)
const CLOISTER_CZ = sc(56); // 90

const GRADE = sc(2);  // 3 (0.1875m)
const F2_Y = sc(38);  // 61 (3.8125m)
const PLATE = sc(66); // 106 (6.625m)
const RISE = sc(26);  // 42 (peak at y=148)

// Twin South recessed closed-shell dry snowmelt purification basins (zero static water voxels)
const WBASIN_X0 = sc(24);
const WBASIN_X1 = sc(44);
const EBASIN_X0 = sc(84);
const EBASIN_X1 = sc(104);
const BASIN_Z0 = sc(102);
const BASIN_Z1 = sc(112);
const BASIN_FLOOR_Y = 2;
const BASIN_RIM_Y = sc(6);

const CROWN_NODE = 'stele_runic_crown';
const VANE_NODE = 'trophy_spear_banner_vane';
const GATE_NODE = 'memorial_oath_gate';

const nToX = (x) => +((x - MID) * VS).toFixed(4);
const nToY = (y) => +(y * VS).toFixed(4);
const nToZ = (z) => +((z - MID) * VS).toFixed(4);

const CROWN_PIVOT = Object.freeze([nToX(MID), nToY(sc(108)), nToZ(CLOISTER_CZ)]);
const VANE_PIVOT = Object.freeze([nToX(MID), nToY(sc(72)), nToZ(D_WALL + 3)]);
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
      nToX(MID), nToY(GRADE), nToZ(D_WALL + sc(12)),
      nToX(MID), nToY(GRADE), nToZ(D_WALL),
      nToX(MID), nToY(GRADE), nToZ(D_WALL - sc(8)),
    ),
    makeSocket(
      'socket_apex_hunt_stele_altar',
      'station',
      nToX(MID), nToY(GRADE), nToZ(CLOISTER_CZ + sc(14)),
      nToX(MID), 1.1, nToZ(CLOISTER_CZ + sc(8)),
      nToX(MID), nToY(GRADE), nToZ(CLOISTER_CZ + sc(16)),
    ),
    makeSocket(
      'socket_oath_inscription_lectern',
      'counter',
      nToX(sc(86)), nToY(GRADE), nToZ(sc(44)),
      nToX(sc(86)), 1.1, nToZ(sc(36)),
      nToX(sc(86)), nToY(GRADE), nToZ(sc(46)),
    ),
    makeSocket(
      'socket_west_purification_basin',
      'water',
      nToX(sc(48)), nToY(GRADE), nToZ(sc(107)),
      nToX(sc(42)), 0.5, nToZ(sc(107)),
      nToX(sc(50)), nToY(GRADE), nToZ(sc(107)),
    ),
    makeSocket(
      'socket_east_purification_basin',
      'water',
      nToX(sc(80)), nToY(GRADE), nToZ(sc(107)),
      nToX(sc(86)), 0.5, nToZ(sc(107)),
      nToX(sc(78)), nToY(GRADE), nToZ(sc(107)),
    ),
    makeSocket(
      'socket_hunter_trophy_vault',
      'storage',
      nToX(sc(84)), nToY(F2_Y), nToZ(sc(34)),
      nToX(sc(92)), 4.4, nToZ(sc(26)),
      nToX(sc(82)), nToY(F2_Y), nToZ(sc(36)),
    ),
    makeSocket(
      'socket_stele_crown_control',
      'control',
      nToX(MID), nToY(F2_Y), nToZ(CLOISTER_CZ + sc(14)),
      CROWN_PIVOT[0], CROWN_PIVOT[1], CROWN_PIVOT[2],
      nToX(MID), nToY(F2_Y), nToZ(CLOISTER_CZ + sc(16)),
      CROWN_NODE,
    ),
    makeSocket(
      'socket_memorial_gate_control',
      'control',
      nToX(MID - sc(16)), nToY(GRADE), nToZ(D_WALL + sc(6)),
      GATE_PIVOT[0], GATE_PIVOT[1] + 1.0, GATE_PIVOT[2],
      nToX(MID - sc(18)), nToY(GRADE), nToZ(D_WALL + sc(8)),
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
      at: Object.freeze([nToX(MID), nToY(GRADE), nToZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'station_apex_hunt_stele_altar',
      kind: 'station',
      domain: 'commemoration',
      socket: 'socket_apex_hunt_stele_altar',
      at: Object.freeze([nToX(MID), 1.1, nToZ(CLOISTER_CZ + sc(8))]),
    }),
    Object.freeze({
      id: 'counter_oath_inscription_lectern',
      kind: 'counter',
      socket: 'socket_oath_inscription_lectern',
      at: Object.freeze([nToX(sc(86)), 1.1, nToZ(sc(36))]),
    }),
    Object.freeze({
      id: 'water_west_purification_basin',
      kind: 'water',
      socket: 'socket_west_purification_basin',
      at: Object.freeze([nToX(sc(42)), 0.5, nToZ(sc(107))]),
    }),
    Object.freeze({
      id: 'water_east_purification_basin',
      kind: 'water',
      socket: 'socket_east_purification_basin',
      at: Object.freeze([nToX(sc(86)), 0.5, nToZ(sc(107))]),
    }),
    Object.freeze({
      id: 'storage_hunter_trophy_vault',
      kind: 'storage',
      slots: 20,
      accepts: Object.freeze(['trophy', 'horn', 'fang', 'banner', 'relic']),
      socket: 'socket_hunter_trophy_vault',
      at: Object.freeze([nToX(sc(92)), 4.4, nToZ(sc(26))]),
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

function buildBasinContainers(mapX, mapY, mapZ) {
  const makeContainer = (id, x0, x1, spoutId, overflowId) => {
    const spoutX = Math.round((x0 + x1) * 0.5);
    return Object.freeze({
      id,
      kind: 'purification_basin',
      closedShell: true,
      initialMass: 0,
      capacityL: 1096,
      floorY: mapY(BASIN_FLOOR_Y),
      spillRimY: mapY(BASIN_RIM_Y),
      outlineXZ: Object.freeze([
        Object.freeze([mapX(x0 + 0.5), mapZ(BASIN_Z0 + 0.5)]),
        Object.freeze([mapX(x1 + 0.5), mapZ(BASIN_Z0 + 0.5)]),
        Object.freeze([mapX(x1 + 0.5), mapZ(BASIN_Z1 + 0.5)]),
        Object.freeze([mapX(x0 + 0.5), mapZ(BASIN_Z1 + 0.5)]),
      ]),
      boundsVoxels: Object.freeze({
        x0,
        y0: BASIN_FLOOR_Y,
        z0: BASIN_Z0,
        x1,
        y1: BASIN_RIM_Y,
        z1: BASIN_Z1,
      }),
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze([
        Object.freeze({
          id: spoutId,
          kind: 'inlet',
          localPos: Object.freeze({ x: mapX(spoutX), y: mapY(BASIN_RIM_Y + sc(4)), z: mapZ(BASIN_Z0 + 2) }),
          normal: Object.freeze({ x: 0, y: -1, z: 0 }),
          radiusM: 0.25,
        }),
        Object.freeze({
          id: overflowId,
          kind: 'open_top',
          localPos: Object.freeze({ x: mapX(spoutX), y: mapY(BASIN_RIM_Y), z: mapZ(BASIN_Z1 + 1) }),
          normal: Object.freeze({ x: 0, y: 1, z: 0 }),
          radiusM: 0.65,
        }),
      ]),
    });
  };
  return Object.freeze([
    makeContainer(
      'fc_west_purification_basin',
      WBASIN_X0,
      WBASIN_X1,
      'west_wolf_spout_inlet',
      'west_purification_basin_overflow',
    ),
    makeContainer(
      'fc_east_purification_basin',
      EBASIN_X0,
      EBASIN_X1,
      'east_wolf_spout_inlet',
      'east_purification_basin_overflow',
    ),
  ]);
}

function buildBasinSources(mapX, mapY, mapZ) {
  return Object.freeze([
    Object.freeze({
      id: 'fs_west_wolf_spout',
      kind: 'wall_spout',
      targetContainerId: 'fc_west_purification_basin',
      position: Object.freeze([mapX(sc(34)), mapY(BASIN_RIM_Y + sc(4)), mapZ(BASIN_Z0 + 2)]),
      landingXZ: Object.freeze([mapX(sc(34)), mapZ(BASIN_Z0 + sc(3))]),
      flowRateLps: 1.2,
      allowedKinds: Object.freeze(['water']),
    }),
    Object.freeze({
      id: 'fs_east_wolf_spout',
      kind: 'wall_spout',
      targetContainerId: 'fc_east_purification_basin',
      position: Object.freeze([mapX(sc(94)), mapY(BASIN_RIM_Y + sc(4)), mapZ(BASIN_Z0 + 2)]),
      landingXZ: Object.freeze([mapX(sc(94)), mapZ(BASIN_Z0 + sc(3))]),
      flowRateLps: 1.2,
      allowedKinds: Object.freeze(['water']),
    }),
  ]);
}

export const fluidContainers = buildBasinContainers(nToX, nToY, nToZ);
export const fluidSources = buildBasinSources(nToX, nToY, nToZ);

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
  levels: Object.freeze([nToY(GRADE), nToY(F2_Y)]),
});

export const interiorMeta = Object.freeze({
  levels: Object.freeze([nToY(GRADE), nToY(F2_Y)]),
  storyHeightsMeters: Object.freeze([3.4, 2.8]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_apex_stele_memorial_hall',
      name: '一层玄铁方碑圣坛回廊',
      floor: 0,
      floorY: nToY(GRADE),
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + sc(4)), y: nToY(GRADE), z: nToZ(C + sc(4)) }),
        max: Object.freeze({ x: nToX(B - sc(4)), y: 3.6, z: nToZ(D_WALL - sc(4)) }),
      }),
    }),
    Object.freeze({
      id: 'upper_bone_trophy_gallery_ring',
      name: '二层巨兽白骨战利品环廊',
      floor: 1,
      floorY: nToY(F2_Y),
      bounds: Object.freeze({
        min: Object.freeze({ x: nToX(A + sc(4)), y: nToY(F2_Y), z: nToZ(C + sc(4)) }),
        max: Object.freeze({ x: nToX(B - sc(4)), y: nToY(PLATE), z: nToZ(D_WALL - sc(4)) }),
      }),
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_arch',
      face: 'front',
      position: Object.freeze({ x: nToX(MID), y: nToY(GRADE), z: nToZ(D_WALL) }),
      widthM: 2.6,
      heightM: 3.0,
    }),
    Object.freeze({
      id: 'north_triumphal_arch',
      face: 'rear',
      position: Object.freeze({ x: nToX(MID), y: nToY(GRADE), z: nToZ(C) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'west_triumphal_arch',
      face: 'left',
      position: Object.freeze({ x: nToX(A), y: nToY(GRADE), z: nToZ(CLOISTER_CZ) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
    Object.freeze({
      id: 'east_triumphal_arch',
      face: 'right',
      position: Object.freeze({ x: nToX(B), y: nToY(GRADE), z: nToZ(CLOISTER_CZ) }),
      widthM: 2.4,
      heightM: 2.8,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'west_cloister_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: nToX(sc(32)), y: nToY(GRADE), z: nToZ(sc(76)) }),
      end: Object.freeze({ x: nToX(sc(32)), y: nToY(F2_Y), z: nToZ(sc(41)) }),
      widthM: 1.3,
    }),
  ]),
  fluidContainers,
  fluidSources,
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

function addLancetHousing(g, face, plane, uCenter, vBase, halfW, winH, ironFn, bronzeFn, glassRecords, isLod1) {
  const vTop = vBase + winH;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    const zIn = Math.min(plane - dir * 6, plane + dir * 3);
    const zOut = Math.max(plane - dir * 6, plane + dir * 3);
    g.clearBox(u0 + 1, vBase + 1, zIn, u1 - 1, vTop - 1, zOut);
    g.box(u0 - 1, vBase - 1, plane, u1 + 1, vBase + 1, plane + dir * 3, ironFn);
    g.box(u0 - 1, vTop - 1, plane, u1 + 1, vTop + 1, plane + dir * 3, bronzeFn);
    g.box(u0 - 1, vBase, plane, u0 + 1, vTop, plane + dir * 2, ironFn);
    g.box(u1 - 1, vBase, plane, u1 + 1, vTop, plane + dir * 2, ironFn);
    if (!isLod1) {
      g.box(uCenter, vBase + 1, plane, uCenter, vTop - 1, plane + dir, ironFn);
      g.box(u0 + 1, Math.round((vBase + vTop) * 0.5), plane, u1 - 1, Math.round((vBase + vTop) * 0.5), plane + dir, ironFn);
    }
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
    g.box(plane, vBase - 1, u0 - 1, plane + dir * 3, vBase + 1, u1 + 1, ironFn);
    g.box(plane, vTop - 1, u0 - 1, plane + dir * 3, vTop + 1, u1 + 1, bronzeFn);
    g.box(plane, vBase, u0 - 1, plane + dir * 2, vTop, u0 + 1, ironFn);
    g.box(plane, vBase, u1 - 1, plane + dir * 2, vTop, u1 + 1, ironFn);
    if (!isLod1) {
      g.box(plane, vBase + 1, uCenter, plane + dir, vTop - 1, uCenter, ironFn);
      g.box(plane, Math.round((vBase + vTop) * 0.5), u0 + 1, plane + dir, Math.round((vBase + vTop) * 0.5), u1 - 1, ironFn);
    }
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
  g.box(x - 4, 0, z - 4, x + 4, yBase + sc(6), z + 4, basaltFn);
  g.box(x - 3, yBase + sc(6) + 1, z - 3, x + 3, yBase + sc(10), z + 3, ironFn);
  g.box(x - 4, yBase + sc(10), z - 4, x + 4, yBase + sc(11) + 1, z + 4, bronzeFn);
  g.box(x - 3, yBase + sc(12), z - 3, x + 3, yBase + sc(15), z + 3, 0xff7a2e, 'emissive_glow');
  g.box(x - 2, yBase + sc(15), z - 2, x + 2, yBase + sc(17), z + 2, 0xffb85c, 'emissive_glow');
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
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // Frostgate Northpass basalt-slate-ivory palette with expanded surface richness
  const basaltDark = paint('ashlar', 0x2d3540);
  const basaltWall = paint('ashlar', 0x525e6e);
  const basaltTrim = paint('ashlar', 0x414c5a);
  const quoinSlate = paint('ashlar', 0x79889c);
  const snowCap = paint('plaster', 0xeaf2f8);
  const slateRoof = paint('tile', 0x2c3847);
  const slateTileLt = paint('tile', 0x3b4a5c);
  const ironDark = paint('metal', 0x282d34);
  const ironMid = paint('metal', 0x525b68);
  const bronzeMetal = paint('metal', 0xc99c46);
  const bronzePatina = paint('metal', 0x8f7136);
  const ivoryBone = paint('ashlar', 0xe6dec8);
  const ivoryAged = paint('ashlar', 0xd1c7ae);
  const darkTimber = paint('timber', 0x3b2b22);

  // 1. Grounded Stepped Basalt Memorial Plinth (y = 0..GRADE)
  g.box(sc(8), 0, sc(8), sc(120), GRADE, sc(120), basaltDark);
  g.box(sc(12), GRADE, sc(12), sc(116), GRADE, sc(116), basaltWall);
  // Snow drift trim along North & East plinth edges
  g.box(sc(8), GRADE, sc(8), sc(120), GRADE, sc(10), snowCap);
  g.box(sc(118), GRADE, sc(8), sc(120), GRADE, sc(120), snowCap);

  // 2. Two-Story Basalt Memorial Cloister Pavilion (x = A..B, z = C..D_WALL, y = GRADE..PLATE)
  g.box(A, GRADE, C, B, GRADE + sc(14), D_WALL, basaltDark);
  g.box(A, GRADE + sc(14) + 1, C, B, F2_Y, D_WALL, basaltWall);
  g.box(A, F2_Y + 1, C, B, PLATE, D_WALL, basaltWall);
  // Carve Floor 1 Memorial Hall & Floor 2 Upper Trophy Gallery Ring
  const wallT = sc(4);
  g.clearBox(A + wallT, GRADE + 1, C + wallT, B - wallT, F2_Y - 3, D_WALL - wallT);
  g.box(A + wallT, GRADE, C + wallT, B - wallT, GRADE, D_WALL - wallT, quoinSlate);
  g.clearBox(A + wallT, F2_Y + 1, C + wallT, B - wallT, PLATE - 3, D_WALL - wallT);
  // Floor 2 stone gallery slab
  g.box(A + wallT, F2_Y - 2, C + wallT, B - wallT, F2_Y, D_WALL - wallT, quoinSlate);
  g.box(A + wallT, F2_Y - 2, C + wallT, B - wallT, F2_Y - 2, D_WALL - wallT, basaltDark);

  // 3. Continuous Smooth 58-Step Basalt Staircase (Floor 1 y=GRADE -> Floor 2 y=F2_Y)
  const stairSteps = F2_Y - GRADE; // 58 steps
  const stairX0 = sc(26);
  const stairX1 = sc(38);
  const stairZStart = sc(76); // 122
  const stairZEnd = stairZStart - stairSteps + 1; // 65
  g.clearBox(stairX0 - 1, F2_Y - 4, stairZEnd, stairX1 + 1, F2_Y + sc(26), stairZStart + 2);
  g.clearBox(stairX0 - 1, F2_Y + 1, sc(22), stairX1 + 1, F2_Y + sc(26), stairZEnd);
  for (let s = 0; s < stairSteps; s += 1) {
    const syTop = GRADE + s + 1;
    const sz = stairZStart - s;
    g.box(stairX0, GRADE + 1, sz, stairX1, syTop, sz, basaltDark);
    g.box(stairX0, syTop, sz, stairX1, syTop, sz, (s & 1) ? quoinSlate : basaltWall);
  }
  // Stairwell wrought-iron guardrail on East & South edges, leaving North landing open
  g.box(stairX0 - 1, F2_Y + 1, stairZStart + 2, stairX1 + 2, F2_Y + sc(7), stairZStart + 3, ironDark);
  g.clearBox(stairX0, F2_Y + 2, stairZStart + 2, stairX1 + 1, F2_Y + sc(5), stairZStart + 3);
  g.box(stairX1 + 1, F2_Y + 1, stairZEnd + 1, stairX1 + 2, F2_Y + sc(7), stairZStart + 2, ironDark);
  g.clearBox(stairX1 + 1, F2_Y + 2, stairZEnd + 3, stairX1 + 2, F2_Y + sc(5), stairZStart,);

  // 4. Four-Sided Triumphal Arch Relief & Stepped Corner Bastion Piers
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  const longPiers = [A + sc(3), MID - sc(16), MID + sc(16), B - sc(3)];
  const sidePiers = [C + sc(3), CLOISTER_CZ - sc(16), CLOISTER_CZ + sc(16), D_WALL - sc(3)];

  for (const stamp of [frontStamp, rearStamp]) {
    stamp(A, GRADE + sc(13), 0, B, GRADE + sc(14), 2, quoinSlate);
    stamp(A, F2_Y - 1, 0, B, F2_Y + 1, 3, quoinSlate);
    stamp(A, PLATE - 4, 0, B, PLATE, 3, quoinSlate);
    stamp(A, PLATE, 0, B, PLATE, 4, snowCap);
    for (const u of longPiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + sc(14), half: 4, stone: basaltDark, trim: quoinSlate });
      steppedPier(stamp, { center: u, base: GRADE + sc(15), spring: PLATE - 4, half: 3, stone: basaltTrim, trim: bronzeMetal });
    }
  }
  for (const stamp of [leftStamp, rightStamp]) {
    stamp(C, GRADE + sc(13), 0, D_WALL, GRADE + sc(14), 2, quoinSlate);
    stamp(C, F2_Y - 1, 0, D_WALL, F2_Y + 1, 3, quoinSlate);
    stamp(C, PLATE - 4, 0, D_WALL, PLATE, 3, quoinSlate);
    stamp(C, PLATE, 0, D_WALL, PLATE, 4, snowCap);
    for (const u of sidePiers) {
      steppedPier(stamp, { center: u, base: 0, spring: GRADE + sc(14), half: 4, stone: basaltDark, trim: quoinSlate });
      steppedPier(stamp, { center: u, base: GRADE + sc(15), spring: PLATE - 4, half: 3, stone: basaltTrim, trim: bronzeMetal });
    }
  }

  // Hollow 4 cardinal triumphal arches
  g.clearBox(MID - sc(13), GRADE + 1, D_WALL - sc(5), MID + sc(13), GRADE + sc(30), D_WALL + sc(5));
  archRing(frontStamp, {
    center: MID, spring: GRADE + sc(17), radius: sc(13), thickness: 4, depth: 4,
    stone: quoinSlate, joint: basaltDark, key: bronzeMetal,
  });
  g.clearBox(MID - sc(12), GRADE + 1, C - sc(5), MID + sc(12), GRADE + sc(28), C + sc(5));
  archRing(rearStamp, {
    center: MID, spring: GRADE + sc(16), radius: sc(12), thickness: 4, depth: 4,
    stone: quoinSlate, joint: basaltDark, key: bronzeMetal,
  });
  g.clearBox(A - sc(5), GRADE + 1, CLOISTER_CZ - sc(12), A + sc(5), GRADE + sc(28), CLOISTER_CZ + sc(12));
  archRing(leftStamp, {
    center: CLOISTER_CZ, spring: GRADE + sc(16), radius: sc(12), thickness: 4, depth: 4,
    stone: quoinSlate, joint: basaltDark, key: bronzeMetal,
  });
  g.clearBox(B - sc(5), GRADE + 1, CLOISTER_CZ - sc(12), B + sc(5), GRADE + sc(28), CLOISTER_CZ + sc(12));
  archRing(rightStamp, {
    center: CLOISTER_CZ, spring: GRADE + sc(16), radius: sc(12), thickness: 4, depth: 4,
    stone: quoinSlate, joint: basaltDark, key: bronzeMetal,
  });
  // South triumphal gable pediment supporting oscillating trophy crest vane
  g.box(MID - sc(10), PLATE - 3, D_WALL, MID + sc(10), PLATE + sc(5), D_WALL + 5, quoinSlate);
  g.box(MID - sc(4), PLATE + sc(4), D_WALL + 1, MID + sc(4), PLATE + sc(6), D_WALL + 4, bronzeMetal);

  // 5. 8 Windproof Glazed Eternal Lantern Housings (`glassPanes = 8`)
  const glassRecords = [];
  for (const wx of [sc(34), sc(94)]) {
    addLancetHousing(g, 'front', D_WALL, wx, F2_Y + sc(6), sc(4), sc(15), ironDark, bronzeMetal, glassRecords, isLod1);
    addLancetHousing(g, 'rear', C, wx, F2_Y + sc(6), sc(4), sc(15), ironDark, bronzeMetal, glassRecords, isLod1);
  }
  for (const wz of [sc(30), sc(82)]) {
    addLancetHousing(g, 'left', A, wz, F2_Y + sc(6), sc(4), sc(15), ironDark, bronzeMetal, glassRecords, isLod1);
    addLancetHousing(g, 'right', B, wz, F2_Y + sc(6), sc(4), sc(15), ironDark, bronzeMetal, glassRecords, isLod1);
  }

  // 6. Central Dark-Iron & Bronze Expedition Stele (rises from Floor 1 through Roof to sc(108))
  g.box(MID - sc(8), GRADE, CLOISTER_CZ - sc(8), MID + sc(8), GRADE + sc(8), CLOISTER_CZ + sc(8), basaltDark);
  g.box(MID - sc(6), GRADE + sc(8), CLOISTER_CZ - sc(6), MID + sc(6), GRADE + sc(10), CLOISTER_CZ + sc(6), bronzeMetal);
  g.box(MID - sc(5), GRADE + sc(10), CLOISTER_CZ - sc(5), MID + sc(5), sc(107), CLOISTER_CZ + sc(5), ironDark);
  for (const ry of [sc(24), sc(52), sc(96), sc(106)]) {
    g.box(MID - sc(6), ry, CLOISTER_CZ - sc(6), MID + sc(6), ry + 2, CLOISTER_CZ + sc(6), bronzeMetal);
  }
  g.box(MID - 3, sc(16), CLOISTER_CZ + sc(4), MID + 3, sc(22), CLOISTER_CZ + sc(6), 0xffb85c, 'emissive_glow');
  g.box(MID - 3, sc(16), CLOISTER_CZ - sc(6), MID + 3, sc(22), CLOISTER_CZ - sc(4), 0xffb85c, 'emissive_glow');

  // 7. Solid Watertight Snow-Laden Slate Pavilion Pyramid Roof + Colossal Ivory Megafauna Skull & Horns
  const halfX = Math.floor((B - A) * 0.5);
  const halfZ = Math.floor((D_WALL - C) * 0.5);
  for (let dy = 0; dy <= RISE; dy += 1) {
    const t = dy / RISE;
    const ix = Math.round(t * (halfX - sc(8)));
    const iz = Math.round(t * (halfZ - sc(8)));
    const x0 = A - 4 + ix;
    const x1 = B + 4 - ix;
    const z0 = C - 4 + iz;
    const z1 = D_WALL + 4 - iz;
    const col = (dy % 8 === 0) ? snowCap : ((dy % 4 === 0) ? slateTileLt : slateRoof);
    g.box(x0, PLATE + dy, z0, x1, PLATE + dy + 1, z1, col);
    // Iron-ribbed corner hips
    g.box(x0, PLATE + dy, z0, x0 + 3, PLATE + dy + 1, z0 + 3, ironMid);
    g.box(x1 - 3, PLATE + dy, z0, x1, PLATE + dy + 1, z0 + 3, ironMid);
    g.box(x0, PLATE + dy, z1 - 3, x0 + 3, PLATE + dy + 1, z1, ironMid);
    g.box(x1 - 3, PLATE + dy, z1 - 3, x1, PLATE + dy + 1, z1, ironMid);
  }
  if (!isLod1) {
    // Exposed bronze eaves corbels along front & rear roof overhangs
    for (let u = A + 6; u <= B - 6; u += 10) {
      g.box(u, PLATE - 2, D_WALL + 1, u + 2, PLATE - 1, D_WALL + 4, bronzePatina);
      g.box(u, PLATE - 2, C - 4, u + 2, PLATE - 1, C - 1, bronzePatina);
    }
  }
  // Colossal Sculpted Ivory Megafauna Skull & Sweeping Twin Horns facing +Z atop the stele roof plinth
  g.box(MID - sc(6), sc(93), CLOISTER_CZ + sc(5), MID + sc(6), sc(101), CLOISTER_CZ + sc(13), ivoryBone);
  g.box(MID - sc(4), sc(92), CLOISTER_CZ + sc(13), MID + sc(4), sc(97), CLOISTER_CZ + sc(17), ivoryAged);
  g.box(MID - sc(5), sc(97), CLOISTER_CZ + sc(12), MID - sc(3), sc(99), CLOISTER_CZ + sc(14), basaltDark);
  g.box(MID + sc(3), sc(97), CLOISTER_CZ + sc(12), MID + sc(5), sc(99), CLOISTER_CZ + sc(14), basaltDark);
  for (let h = 0; h < 18; h += 1) {
    const t = h / 18;
    const hx = sc(6) + Math.round(t * sc(12));
    const hy = sc(98) + Math.round(t * sc(10));
    const hz = CLOISTER_CZ + sc(9) + Math.round(Math.sin(t * 3.0) * sc(4));
    g.box(MID - hx - 2, hy, hz - 2, MID - hx + 2, hy + 3, hz + 2, (h > 12) ? ivoryAged : ivoryBone);
    g.box(MID + hx - 2, hy, hz - 2, MID + hx + 2, hy + 3, hz + 2, (h > 12) ? ivoryAged : ivoryBone);
  }
  // Crossed giant forged-iron hunting spears behind the skull
  for (let s = -sc(12); s <= sc(12); s += 1) {
    g.box(MID + s, sc(96) + Math.round(s * 0.5), CLOISTER_CZ - sc(7), MID + s + 1, sc(96) + 2 + Math.round(s * 0.5), CLOISTER_CZ - sc(6), ironMid);
    g.box(MID + s, sc(96) - Math.round(s * 0.5), CLOISTER_CZ - sc(7), MID + s + 1, sc(96) + 2 - Math.round(s * 0.5), CLOISTER_CZ - sc(6), ironMid);
  }

  // 8. Interior Oath Lectern (1F) & Hunter Trophy Relic Vault (2F)
  g.box(sc(80), GRADE + 1, sc(32), sc(92), GRADE + sc(9), sc(39), basaltDark);
  g.box(sc(79), GRADE + sc(10), sc(31), sc(93), GRADE + sc(10) + 1, sc(40), bronzeMetal);
  g.box(sc(86), F2_Y + 1, sc(22), sc(98), F2_Y + sc(9), sc(30), darkTimber);
  g.box(sc(86), F2_Y + sc(5), sc(21), sc(98), F2_Y + sc(6), sc(31), bronzeMetal);

  // 9. Four Corner Blazing Eternal Fire Braziers & Twin South Snowmelt Purification Basins
  for (const [bx, bz] of [[sc(14), sc(14)], [sc(114), sc(14)], [sc(14), sc(106)], [sc(114), sc(106)]]) {
    addEternalBrazier(g, bx, GRADE, bz, basaltDark, ironDark, bronzeMetal);
  }
  for (const [x0, x1] of [[WBASIN_X0, WBASIN_X1], [EBASIN_X0, EBASIN_X1]]) {
    g.box(x0 - 3, 0, BASIN_Z0 - 3, x1 + 3, BASIN_RIM_Y, BASIN_Z1 + 3, basaltDark);
    g.clearBox(x0, BASIN_FLOOR_Y, BASIN_Z0, x1, BASIN_RIM_Y + 3, BASIN_Z1);
    g.box(x0 - 3, BASIN_RIM_Y, BASIN_Z0 - 3, x1 + 3, BASIN_RIM_Y, BASIN_Z0 - 1, quoinSlate);
    g.box(x0 - 3, BASIN_RIM_Y, BASIN_Z1 + 1, x1 + 3, BASIN_RIM_Y, BASIN_Z1 + 3, quoinSlate);
    const fx = Math.round((x0 + x1) * 0.5);
    g.box(fx - 3, GRADE + 1, BASIN_Z0 - sc(4), fx + 3, BASIN_RIM_Y + sc(6), BASIN_Z0 - 1, basaltWall);
    g.box(fx - 1, BASIN_RIM_Y + sc(4), BASIN_Z0 - 1, fx + 1, BASIN_RIM_Y + sc(5), BASIN_Z0 + 3, bronzeMetal);
  }

  // 10. 8 Ironthorn Crimson & Frost-Silver Hunt Banners (`clothParts`, pin: 'top', solid crossbars)
  const bannerAnchors = [
    { axis: 'z', x: MID - sc(16), y: F2_Y + sc(20), z: D_WALL + 4, w: 0.68, h: 1.65, tint: 0x8e2428, phase: 0.2 },
    { axis: 'z', x: MID + sc(16), y: F2_Y + sc(20), z: D_WALL + 4, w: 0.68, h: 1.65, tint: 0xcad8e6, phase: 1.0 },
    { axis: 'z', x: MID - sc(16), y: F2_Y + sc(20), z: C - 4, w: 0.68, h: 1.65, tint: 0xcad8e6, phase: 1.8 },
    { axis: 'z', x: MID + sc(16), y: F2_Y + sc(20), z: C - 4, w: 0.68, h: 1.65, tint: 0x8e2428, phase: 2.6 },
    { axis: 'x', x: A - 4, y: F2_Y + sc(20), z: CLOISTER_CZ - sc(16), w: 0.68, h: 1.65, tint: 0x8e2428, phase: 0.6 },
    { axis: 'x', x: A - 4, y: F2_Y + sc(20), z: CLOISTER_CZ + sc(16), w: 0.68, h: 1.65, tint: 0xcad8e6, phase: 1.4 },
    { axis: 'x', x: B + 4, y: F2_Y + sc(20), z: CLOISTER_CZ - sc(16), w: 0.68, h: 1.65, tint: 0xcad8e6, phase: 2.2 },
    { axis: 'x', x: B + 4, y: F2_Y + sc(20), z: CLOISTER_CZ + sc(16), w: 0.68, h: 1.65, tint: 0x8e2428, phase: 3.1 },
  ];
  for (const b of bannerAnchors) {
    if (b.axis === 'z') {
      const zWall = b.z > CLOISTER_CZ ? D_WALL : C;
      g.box(b.x - 4, b.y, b.z - 1, b.x + 4, b.y + 1, b.z + 1, ironDark);
      g.box(b.x - 1, b.y, Math.min(zWall, b.z), b.x + 1, b.y + 1, Math.max(zWall, b.z), ironDark);
    } else {
      const xWall = b.x < MID ? A : B;
      g.box(b.x - 1, b.y, b.z - 4, b.x + 1, b.y + 1, b.z + 4, ironDark);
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

  // Blueprint 402B pure-data dry closed-shell containers + twin bronze wolf-spout fluid sources
  const builtFluidContainers = buildBasinContainers(toX, toY, toZ);
  const builtFluidSources = buildBasinSources(toX, toY, toZ);
  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    fluidContainers: builtFluidContainers,
    fluidSources: builtFluidSources,
  });

  // 11. Build 3 Real Separable Kinetic Sub-Meshes (local coords relative to pivot, minY === 0!)
  // Sub-mesh A: Rotating Stele Runic Iron-and-Bronze Crown (`16x19x16`)
  const crownGrid = new VoxelCraftGrid(sc(10), sc(12), sc(10), { voxelSizeMeters: VS });
  crownGrid.box(sc(3), 0, sc(3), sc(6), sc(4), sc(6), ironDark);
  crownGrid.box(sc(4), sc(5), sc(4), sc(5), sc(11), sc(5), bronzeMetal);
  crownGrid.box(sc(1), sc(5), sc(4), sc(8), sc(6), sc(5), bronzeMetal);
  crownGrid.box(sc(4), sc(5), sc(1), sc(5), sc(6), sc(8), bronzeMetal);
  const crownPivot = Object.freeze([toX(MID), toY(sc(108)), toZ(CLOISTER_CZ)]);

  // Sub-mesh B: Oscillating South Pediment Hunting-Horn Crest Vane (`16x16x6`)
  const vaneGrid = new VoxelCraftGrid(sc(10), sc(10), sc(4), { voxelSizeMeters: VS });
  vaneGrid.box(sc(4), 0, sc(1), sc(5), sc(9), sc(2), ironDark);
  vaneGrid.box(sc(1), sc(5), sc(1), sc(8), sc(6), sc(2), bronzeMetal);
  vaneGrid.box(0, sc(7), sc(1), sc(1), sc(9), sc(2), ivoryBone);
  vaneGrid.box(sc(8), sc(7), sc(1), sc(9), sc(9), sc(2), ivoryBone);
  const vanePivot = Object.freeze([toX(MID), toY(PLATE + sc(6)), toZ(D_WALL + 3)]);

  // Sub-mesh C: Operable Wrought-Iron & Bronze Memorial Oath Gate Leaf (`16x38x3`)
  const gateGrid = new VoxelCraftGrid(sc(10), sc(24), 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 2, sc(23), 2, ironDark);
  gateGrid.box(sc(8), 0, 0, sc(9), sc(23), 2, ironDark);
  gateGrid.box(0, 0, 0, sc(9), 3, 2, ironDark);
  gateGrid.box(0, sc(21), 0, sc(9), sc(23), 2, bronzeMetal);
  gateGrid.box(sc(4), 4, 0, sc(5), sc(20), 2, ironMid);
  gateGrid.box(sc(2), sc(11), 0, sc(7), sc(12), 2, bronzeMetal);
  const gatePivot = Object.freeze([toX(MID - sc(12)), toY(GRADE + 1), toZ(D_WALL + 2)]);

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
    interiorMeta: builtInteriorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    fluidContainers: builtFluidContainers,
    fluidSources: builtFluidSources,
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
  fluidContainers,
  fluidSources,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,11,11.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.212,0,-2.579],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.212,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.579],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.212,"z":0,"hx":2.3755,"hz":4.5875,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.3955,"z":-2.1203,"hx":2.192,"hz":2.4673,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.3955,"z":2.4873,"hx":2.192,"hz":2.1003,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.212,"z":0,"hx":2.3755,"hz":4.5875,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.3955,"z":0,"hx":2.192,"hz":4.5875,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.7867,0,-2.1203],[1.0803,0,-2.1203]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.3955,0,-0.6399],[2.3955,0,1.2271]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.7867,4.2,0],[1.0803,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.212,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.3955,0,-2.1203]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.3955,0,2.4873]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.212,4.2,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.3955,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":0,"z":-2.579,"hx":4.5875,"hz":2.0085,"floorY":0,"ceiling":4.02},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":-2.4873,"z":2.0285,"hx":2.1003,"hz":2.559,"floorY":0,"ceiling":4.02},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.1203,"z":2.0285,"hx":2.4673,"hz":2.559,"floorY":0,"ceiling":4.02},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":0,"z":-2.579,"hx":4.5875,"hz":2.0085,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":0,"z":2.0285,"hx":4.5875,"hz":2.559,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-2.4873,0,-1.3739],[-2.4873,0,0.4931]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[-1.2271,0,2.0285],[0.6399,0,2.0285]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[0,4.2,-1.3739],[0,4.2,0.4931]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[0,0,-2.579]},{"id":"target_f0_hearth_parlor","kind":"room","at":[-2.4873,0,2.0285]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.1203,0,2.0285]},{"id":"target_f1_landing_hall","kind":"room","at":[0,4.2,-2.579]},{"id":"target_f1_master_bedroom","kind":"room","at":[0,4.2,2.0285]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
