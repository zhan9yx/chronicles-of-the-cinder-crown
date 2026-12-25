/**
 * @file src/content/packs/buildings_civic/la04_vaulted_colonnade_arcade_market.js
 * Batch L2-Arch #6 Flagship Single-Gold-Version Deep-Polish (`0.0625m`):
 * `c5_civ_vaulted_colonnade_arcade_market` - 石拱连廊条纹彩棚有顶市集坊
 * (Vaulted Colonnade Striped-Awning Arcade Market).
 *
 * Architecture & Engineering Guarantees:
 *  1. Unified 0.0625m (1/16m) limestone colonnade market with 100% canonical semantic
 *     materials (`0` `matte_voxel`, `0` undeclared keys), orthogonal `xy`/`zy`/`xz`
 *     `paint()` brushes, and typed `wallFrame` wrapping `steppedPier` & `archRing`.
 *  2. Bustling street-facing storytelling: crimson-cream South & indigo-gold North striped
 *     awnings raised to `2.4375m` clear pedestrian headroom above arcade floor; stocked
 *     produce crates (apples, citrus, greens), brass balance scales, spice sacks & banded
 *     barrels on merchant counter ledges; bracketed wrought-iron pier lanterns; articulated
 *     East & West blind-arcade side alleys with loading crates, barrels, sacks, lanterns &
 *     corner iron downspouts; glowing 2F gallery & 4-sided clerestory lantern windows with
 *     2-vox mullions; ribbed terracotta roof & South belfry pediment arch.
 *  3. Three dedicated semantic-tagged kinetic child `VoxelCraftGrid` submeshes
 *     (`arcade_market_guild_sign`, `arcade_market_trade_bell`, `arcade_market_crown_vane`),
 *     preserved 5 interaction sockets / `atomicSpec.ports` (clean 3-key whitelist), 24
 *     `glassPanes`, 4 `clothParts`, twin symmetrical walkable staircases, and frozen
 *     pure-data `frontageSpec` exported across all 5 sites.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../core/VoxelCraftKernel.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_civ_vaulted_colonnade_arcade_market';

const VS = 0.0625; // 62.5mm (1/16m) single gold version limestone arcade lattice
const S = 1.28;
const sc = (v) => Math.round(v * S);

const GRID_W = 256; // 16.00m width (5-bay front/rear vaulted colonnade)
const GRID_H = 206; // 12.875m height (2 walkable stories + raised clerestory lantern crown)
const GRID_D = 190; // 11.875m depth (3-bay side vaulted colonnade)

const GRADE = 0; // Flush ground seating at Y = 0
const FLOOR1_TOP = 3; // 0.1875m 1F vaulted market floor surface
const FLOOR2_TOP = sc(44); // 56 -> 3.50m 2F merchant mezzanine gallery floor surface
const PLATE = sc(86); // 110 -> 6.875m main eave plate

// Main 2-story arcade market wall envelope
const A = sc(18); // 23
const B = sc(182); // 233
const C = sc(20); // 26
const D = sc(128); // 164
const MID = Math.floor((A + B) / 2); // 128
const MID_Z = Math.floor((C + D) / 2); // 95

// Main South & North grand central vaulted portals (unobstructed ~2.375m x 2.875m)
const DOOR_W_CELLS = sc(30); // 38
const DOOR_H_CELLS = sc(36); // 46

// Kinetic submesh node keys
const SIGN_NODE = 'arcade_market_guild_sign';
const BELL_NODE = 'arcade_market_trade_bell';
const VANE_NODE = 'arcade_market_crown_vane';

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * VS).toFixed(4);
}

function typedWallFrame(g, face, plane, defaultMat = 'ashlar') {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMat) => wf(u0, v0, d0, u1, v1, d1, color, key);
}

function measureOccupiedVoxelBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.isSolid(x, y, z)) {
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
  return { minX, minY, minZ, maxX, maxY, maxZ };
}

function buildKineticChildNode(name, subGrid, pivotVox, pivotWorld, lodLevel) {
  const occ = measureOccupiedVoxelBounds(subGrid);
  const subHandle = buildCraftAssetHandle(name, subGrid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
    heightGroundShade: 0.04,
  });
  const shiftX = ((occ.minX + occ.maxX + 1) * 0.5 - (pivotVox.x + 0.5)) * VS;
  const shiftY = (occ.minY - pivotVox.y) * VS;
  const shiftZ = ((occ.minZ + occ.maxZ + 1) * 0.5 - (pivotVox.z + 0.5)) * VS;
  const bufs = (subHandle.object3D?.buffers ?? []).map((b) => {
    const pos = b?.positions;
    if (pos) {
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += shiftX;
        pos[i + 1] += shiftY;
        pos[i + 2] += shiftZ;
      }
    }
    b.name = b.materialKey || name;
    return b;
  });
  const localBounds = {
    min: {
      x: +(subHandle.bounds.min.x + shiftX).toFixed(4),
      y: +(subHandle.bounds.min.y + shiftY).toFixed(4),
      z: +(subHandle.bounds.min.z + shiftZ).toFixed(4),
    },
    max: {
      x: +(subHandle.bounds.max.x + shiftX).toFixed(4),
      y: +(subHandle.bounds.max.y + shiftY).toFixed(4),
      z: +(subHandle.bounds.max.z + shiftZ).toFixed(4),
    },
  };
  return {
    node: {
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name,
      position: Object.freeze({ x: pivotWorld[0], y: pivotWorld[1], z: pivotWorld[2] }),
      pivot: Object.freeze([...pivotWorld]),
      rotation: Object.freeze([0, 0, 0]),
      buffers: bufs,
      bounds: localBounds,
      children: subHandle.object3D?.children ?? [],
      stats: subHandle.stats,
      userData: { kineticNode: name },
    },
    localBounds,
    stats: subHandle.stats,
  };
}

function mergeBounds(baseBounds, childLocalBounds, pivotWorld) {
  return {
    min: {
      x: +Math.min(baseBounds.min.x, pivotWorld[0] + childLocalBounds.min.x).toFixed(4),
      y: +Math.min(baseBounds.min.y, pivotWorld[1] + childLocalBounds.min.y).toFixed(4),
      z: +Math.min(baseBounds.min.z, pivotWorld[2] + childLocalBounds.min.z).toFixed(4),
    },
    max: {
      x: +Math.max(baseBounds.max.x, pivotWorld[0] + childLocalBounds.max.x).toFixed(4),
      y: +Math.max(baseBounds.max.y, pivotWorld[1] + childLocalBounds.max.y).toFixed(4),
      z: +Math.max(baseBounds.max.z, pivotWorld[2] + childLocalBounds.max.z).toFixed(4),
    },
  };
}

const STORY1_M = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_M = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);
const HALF_W = +(GRID_W * 0.5 * VS).toFixed(4);
const HALF_D = +(GRID_D * 0.5 * VS).toFixed(4);

const SIGN_CX = MID + sc(20);
const SIGN_CY = FLOOR1_TOP + sc(36);
const SIGN_Z_EXT = D + sc(8);
const BELL_CY = PLATE + sc(14);
const VANE_CY = 191;

const SIGN_PIVOT = Object.freeze([toLocalX(SIGN_CX), toLocalY(SIGN_CY), toLocalZ(SIGN_Z_EXT)]);
const BELL_PIVOT = Object.freeze([toLocalX(MID), toLocalY(BELL_CY), toLocalZ(D + 3)]);
const VANE_PIVOT = Object.freeze([toLocalX(MID), toLocalY(VANE_CY), toLocalZ(MID_Z)]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  floor1Top: FLOOR1_TOP,
  floor2Top: FLOOR2_TOP,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.25,
  depthM: 10.5,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.4375,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'street_primary',
      planeCoordM: toLocalZ(D),
      normal: Object.freeze([0, 0, 1]),
      spanM: +((B - A) * VS).toFixed(4),
      flushFace: false,
      cornerType: 'five_bay_vaulted_market_arcade',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'street_secondary',
      planeCoordM: toLocalZ(C),
      normal: Object.freeze([0, 0, -1]),
      spanM: +((B - A) * VS).toFixed(4),
      flushFace: false,
      cornerType: 'five_bay_vaulted_market_arcade',
    }),
    Object.freeze({
      side: 'left',
      kind: 'alley_service',
      planeCoordM: toLocalX(A),
      normal: Object.freeze([-1, 0, 0]),
      spanM: +((D - C) * VS).toFixed(4),
      flushFace: false,
      cornerType: 'blind_arcade_loading_alley',
    }),
    Object.freeze({
      side: 'right',
      kind: 'alley_service',
      planeCoordM: toLocalX(B),
      normal: Object.freeze([1, 0, 0]),
      spanM: +((D - C) * VS).toFixed(4),
      flushFace: false,
      cornerType: 'blind_arcade_loading_alley',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_south_arcade_portal',
      portId: 'arcade_south_main_portal',
      role: 'primary_market_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP), toLocalZ(D)]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
      thresholdY: toLocalY(FLOOR1_TOP),
    }),
    Object.freeze({
      socketId: 'sock_north_arcade_portal',
      portId: null,
      role: 'secondary_market_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP), toLocalZ(C)]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
      thresholdY: toLocalY(FLOOR1_TOP),
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_arcade_market_main',
      minX: toLocalX(A - 8),
      maxX: toLocalX(B + 8),
      minZ: toLocalZ(C - 11),
      maxZ: toLocalZ(D + 11),
      baseY: 0.0,
      topY: toLocalY(FLOOR1_TOP),
      profile: 'stepped_market_flagstone_apron',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'ground_market_flagstone_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'ext_market_worn_flagstone_repaired',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'colonnade_limestone_ashlar',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_ashlar_dressed_limestone',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.5, 6.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'quoin_cornice_bands',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_stone_quoin_cornice_band',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([3.25, 6.875]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'terracotta_barrel_roof',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_terracotta_barrel_roof_tiles',
      semanticMaterial: 'tile',
      yRangeM: Object.freeze([6.875, 11.625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_arcade_guild_sign',
      kind: 'sign_bracket',
      at: SIGN_PIVOT,
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.3125,
    }),
    Object.freeze({
      id: 'fix_arcade_trade_bell',
      kind: 'belfry_bell',
      at: BELL_PIVOT,
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 7.0,
    }),
    Object.freeze({
      id: 'fix_arcade_charter_plaque',
      kind: 'notice_board',
      at: Object.freeze([toLocalX(MID - sc(22)), toLocalY(FLOOR1_TOP + 23), toLocalZ(D + 3)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 1.0625,
    }),
    Object.freeze({
      id: 'fix_arcade_south_lantern_west',
      kind: 'lantern',
      at: Object.freeze([toLocalX(MID - 24), toLocalY(34), toLocalZ(D + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
    Object.freeze({
      id: 'fix_arcade_south_lantern_east',
      kind: 'lantern',
      at: Object.freeze([toLocalX(MID + 24), toLocalY(34), toLocalZ(D + 6)]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.0,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '石拱连廊条纹彩棚有顶市集坊',
  nameZh: '石拱连廊条纹彩棚有顶市集坊',
  nameEn: 'Vaulted Colonnade Striped-Awning Arcade Market',
  packId: 'pack_c1_buildings_civic_landmarks',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'vaulted_arcade_market',
  category: 'complex',
  voxelSizeMeters: VS,
  stories: 2,
  floors: 2,
  groundOffsetY: 0,
  halfW: HALF_W,
  halfD: HALF_D,
  wallHeightM: +(PLATE * VS).toFixed(4),
  maxTopY: +(sc(152) * VS).toFixed(4),
  doorClearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
  doorClearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
  frontageSpec,
  dimensionsMeters: Object.freeze({
    width: +(GRID_W * VS).toFixed(4),
    height: +(GRID_H * VS).toFixed(4),
    depth: +(GRID_D * VS).toFixed(4),
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * VS).toFixed(4),
    height: +(DOOR_H_CELLS * VS).toFixed(4),
  }),
  doorBaseY: toLocalY(FLOOR1_TOP),
  door: Object.freeze({
    cellX: MID,
    cellY: FLOOR1_TOP,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'main_south_arcade_portal',
      wall: 'south',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: D,
      widthCells: DOOR_W_CELLS,
      heightCells: DOOR_H_CELLS,
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_north_arcade_portal',
      wall: 'north',
      cellX: MID,
      cellY: FLOOR1_TOP,
      cellZ: C,
      widthCells: DOOR_W_CELLS,
      heightCells: DOOR_H_CELLS,
      clearWidthM: +(DOOR_W_CELLS * VS).toFixed(4),
      clearHeightM: +(DOOR_H_CELLS * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((D - C - 10) * VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_vaulted_market_hall',
      name: '一层石拱市集交易大厅',
      floor: 0,
      floorY: toLocalY(FLOOR1_TOP),
      ceilingM: STORY1_M,
      kind: 'arcade_market_hall',
    }),
    Object.freeze({
      id: 'second_mezzanine_merchant_gallery',
      name: '二层环绕回廊商团公证廊',
      floor: 1,
      floorY: toLocalY(FLOOR2_TOP),
      ceilingM: STORY2_M,
      kind: 'merchant_gallery',
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: SIGN_NODE,
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT,
    amplitude: 0.24,
    speed: 0.65,
  }),
  Object.freeze({
    node: BELL_NODE,
    mode: 'pendulum',
    axis: Object.freeze([1, 0, 0]),
    pivot: BELL_PIVOT,
    amplitude: 0.42,
    speed: 0.85,
  }),
  Object.freeze({
    node: VANE_NODE,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: VANE_PIVOT,
    amplitude: 6.2832,
    speed: 0.35,
  }),
]);

function mkSocket(id, role, label, cx, cy, cz, approachDx, approachDz) {
  const x = toLocalX(cx);
  const y = toLocalY(cy);
  const z = toLocalZ(cz);
  const ax = +(x + approachDx).toFixed(4);
  const az = +(z + approachDz).toFixed(4);
  const ay = Math.max(0, +(y - 0.8).toFixed(4));
  return Object.freeze({
    id,
    role,
    label,
    at: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x, y, z }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
  });
}

export const furnishingMeta = Object.freeze({
  category: 'civic_arcade_market',
  stories: 2,
  floors: 2,
  interactionSockets: Object.freeze([
    mkSocket('sock_guild_sign', 'control', '市集商团悬牌拆装架', SIGN_CX, FLOOR1_TOP + sc(26), SIGN_Z_EXT, 0, 0.9),
    mkSocket('sock_trade_bell', 'control', '开市青铜钟索', MID, PLATE + sc(10), D + 3, 0, 0.9),
    mkSocket('sock_crown_vane', 'control', '高侧窗顶冠风标', MID, VANE_CY, MID_Z, 0, 0.8),
    mkSocket('sock_south_arcade_portal', 'door', '南向中轴石拱大门', MID, FLOOR1_TOP + sc(14), D + 3, 0, 1.0),
    mkSocket('sock_market_charter', 'text', '灰港市集度量衡告示牌', MID - sc(22), FLOOR1_TOP + sc(18), D + 4, 0, 0.8),
    // Preserved canonical v1 sockets
    Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4766 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5766 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4766 }), yaw: 3.1416 }) }),
    Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2586, y: 0.9, z: 0.1328 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2586, y: 0.9, z: -0.5672 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2586, y: 0.9, z: 0.1328 }), yaw: 6.2832 }) }),
    Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.4684, y: 0, z: -0.1508 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.4684, y: 0, z: -0.8508 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.4684, y: 0, z: -0.1508 }), yaw: 6.2832 }) }),
    Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'arcade_guild_sign_control',
      kind: 'control',
      node: SIGN_NODE,
      socket: 'sock_guild_sign',
      at: Object.freeze([toLocalX(SIGN_CX), toLocalY(FLOOR1_TOP + sc(26)), toLocalZ(SIGN_Z_EXT)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_trade_bell_control',
      kind: 'control',
      node: BELL_NODE,
      socket: 'sock_trade_bell',
      at: Object.freeze([toLocalX(MID), toLocalY(PLATE + sc(10)), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_crown_vane_control',
      kind: 'control',
      node: VANE_NODE,
      socket: 'sock_crown_vane',
      at: Object.freeze([toLocalX(MID), toLocalY(VANE_CY), toLocalZ(MID_Z)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_south_main_portal',
      kind: 'door',
      socket: 'sock_south_arcade_portal',
      at: Object.freeze([toLocalX(MID), toLocalY(FLOOR1_TOP + sc(14)), toLocalZ(D + 3)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'arcade_market_charter_plaque',
      kind: 'text',
      socket: 'sock_market_charter',
      at: Object.freeze([toLocalX(MID - sc(22)), toLocalY(FLOOR1_TOP + sc(18)), toLocalZ(D + 4)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  entryId,
  nameZh: spec.nameZh,
  nameEn: spec.nameEn,
  voxelSizeMeters: VS,
  stories: 2,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  frontageSpec,
});

function buildGuildSignGrid(pal) {
  const sg = new VoxelCraftGrid(8, 18, 16, { voxelSizeMeters: VS });
  // Pivot at (4, 15, 8): twin iron hanging straps + carved oak sign plaque + brass scales crest
  sg.box(3, 12, 4, 4, 16, 5, pal.iron, 'iron');
  sg.box(3, 12, 10, 4, 16, 11, pal.iron, 'iron');
  sg.box(2, 2, 3, 5, 12, 12, pal.oak, 'timber');
  sg.box(1, 4, 4, 6, 10, 11, pal.bronze, 'brass');
  return { grid: sg, pivotVox: { x: 4, y: 15, z: 8 } };
}

function buildTradeBellGrid(pal) {
  const bg = new VoxelCraftGrid(14, 18, 10, { voxelSizeMeters: VS });
  // Pivot at (7, 15, 5): iron headstock yoke + flared cast bronze bell + clapper
  bg.box(5, 12, 4, 8, 16, 6, pal.iron, 'iron');
  bg.box(3, 7, 3, 10, 12, 7, pal.bronze, 'brass');
  bg.box(2, 4, 2, 11, 7, 8, pal.bronze, 'brass');
  bg.box(6, 2, 4, 7, 5, 6, pal.iron, 'iron');
  return { grid: bg, pivotVox: { x: 7, y: 15, z: 5 } };
}

function buildCrownVaneGrid(pal) {
  const vg = new VoxelCraftGrid(22, 14, 6, { voxelSizeMeters: VS });
  // Pivot at (11, 3, 3): vertical brass spire + directional arrow & pennant fin
  vg.box(10, 1, 2, 11, 11, 3, pal.bronze, 'brass');
  vg.box(2, 5, 2, 19, 7, 3, pal.bronze, 'brass');
  vg.box(16, 3, 2, 20, 9, 3, pal.bronze, 'brass');
  vg.box(2, 4, 2, 5, 8, 3, pal.iron, 'iron');
  return { grid: vg, pivotVox: { x: 11, y: 3, z: 3 } };
}

function stampProduceCrate(g, x0, y0, z0, x1, y1, z1, produceCol, produceMat, pal) {
  g.box(x0, y0, z0, x1, y1 - 2, z1, pal.oak, 'timber');
  g.box(x0 + 1, y1 - 1, z0 + 1, x1 - 1, y1 + 1, z1 - 1, produceCol, produceMat);
}

function stampOakBarrel(g, cx, baseY, cz, pal) {
  g.box(cx - 4, baseY, cz - 4, cx + 4, baseY + 12, cz + 4, pal.plank, 'timber');
  g.box(cx - 5, baseY + 2, cz - 4, cx + 5, baseY + 10, cz + 4, pal.plank, 'timber');
  g.box(cx - 4, baseY + 2, cz - 5, cx + 4, baseY + 10, cz + 5, pal.plank, 'timber');
  g.box(cx - 5, baseY + 3, cz - 5, cx + 5, baseY + 4, cz + 5, pal.iron, 'iron');
  g.box(cx - 5, baseY + 8, cz - 5, cx + 5, baseY + 9, cz + 5, pal.iron, 'iron');
}

function stampGrainSack(g, cx, baseY, cz, pal) {
  g.box(cx - 3, baseY, cz - 3, cx + 3, baseY + 7, cz + 3, pal.burlap, 'fabric');
  g.box(cx - 2, baseY + 8, cz - 2, cx + 2, baseY + 10, cz + 2, pal.burlap, 'fabric');
  g.box(cx - 1, baseY + 9, cz - 1, cx + 1, baseY + 10, cz + 1, pal.oak, 'timber');
}

function stampPierLantern(g, cx, cy, cz, dirX, dirZ, pal) {
  const bx0 = Math.min(cx, cx + dirX * 5);
  const bx1 = Math.max(cx, cx + dirX * 5);
  const bz0 = Math.min(cz, cz + dirZ * 5);
  const bz1 = Math.max(cz, cz + dirZ * 5);
  g.box(bx0, cy + 3, bz0, bx1, cy + 4, bz1, pal.iron, 'iron');
  const lx = cx + dirX * 4;
  const lz = cz + dirZ * 4;
  g.box(lx - 1, cy + 1, lz - 1, lx + 1, cy + 3, lz + 1, pal.iron, 'iron');
  g.box(lx - 2, cy - 3, lz - 2, lx + 2, cy, lz + 2, 0xffca66, 'emissive_lamp');
  g.box(lx - 1, cy - 4, lz - 1, lx + 1, cy - 4, lz + 1, pal.bronze, 'brass');
}

function stampDownspout(g, gx, gz, y0, y1, pal) {
  g.box(gx - 2, y0, gz - 2, gx + 2, y0 + 2, gz + 2, pal.plinthXY, 'stone');
  g.box(gx, y0 + 3, gz, gx + 1, y1, gz + 1, pal.iron, 'iron');
  for (let cy = y0 + 16; cy < y1 - 8; cy += 22) {
    g.box(gx - 1, cy, gz - 1, gx + 2, cy + 1, gz + 2, pal.bronze, 'brass');
  }
  g.box(gx - 2, y1 - 4, gz - 2, gx + 3, y1, gz + 3, pal.iron, 'iron');
}

function buildArcadeMarket(g, pal, glassPanes) {
  const WALL_T = 5;
  const IX0 = A + WALL_T;
  const IX1 = B - WALL_T;
  const IZ0 = C + WALL_T;
  const IZ1 = D - WALL_T;

  const SOLID_INT_LIMESTONE = 0xc3b7a2;
  const SOLID_PLANK = 0x825e3e;
  const SOLID_TERRACOTTA = 0xa14933;

  // 1. Grounded stepped limestone plinth & 1F market flagstone floor (y = 0..2)
  g.box(A - 5, 0, C - 5, B + 5, 2, D + 5, pal.plinthXZ, 'stone');
  g.box(A - 4, 2, C - 4, B + 4, 3, D + 4, pal.quoinXY, 'ashlar');
  g.box(A - 8, 0, D + 1, B + 8, 1, D + 11, pal.plinthXZ, 'stone');
  g.box(A - 8, 0, C - 11, B + 8, 1, C - 1, pal.plinthXZ, 'stone');
  g.box(IX0, 0, IZ0, IX1, FLOOR1_TOP - 1, IZ1, pal.plinthXZ, 'stone');

  // 2. Main 2-story perimeter limestone shell (solid semantic interior core + orthogonal exterior skins)
  g.box(A, FLOOR1_TOP, C, B, PLATE, D, SOLID_INT_LIMESTONE, 'ashlar');
  const wallNS = (x, y, z) => (y <= 9 ? pal.plinthXY(x, y, z) : pal.limestoneXY(x, y, z));
  const wallEW = (x, y, z) => (y <= 9 ? pal.plinthZY(x, y, z) : pal.limestoneZY(x, y, z));
  g.box(A, FLOOR1_TOP, D - 1, B, PLATE, D, wallNS, 'ashlar');
  g.box(A, FLOOR1_TOP, C, B, PLATE, C + 1, wallNS, 'ashlar');
  g.box(A, FLOOR1_TOP, C + 2, A + 1, PLATE, D - 2, wallEW, 'ashlar');
  g.box(B - 1, FLOOR1_TOP, C + 2, B, PLATE, D - 2, wallEW, 'ashlar');

  // Hollow Story 1 interior
  g.clearBox(IX0, FLOOR1_TOP, IZ0, IX1, FLOOR2_TOP - 4, IZ1);

  // Story 2 wrap-around mezzanine gallery slab (y = FLOOR2_TOP-3..FLOOR2_TOP-1)
  g.box(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 2, IZ1, SOLID_PLANK, 'timber');
  g.box(IX0, FLOOR2_TOP - 1, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank, 'timber');
  g.clearBox(IX0, FLOOR2_TOP, IZ0, IX1, PLATE - 1, IZ1);

  // Open central double-height market atrium framed by grounded stone colonnade piers
  const AX0 = sc(58); // 74
  const AX1 = sc(142); // 182
  const AZ0 = sc(54); // 69
  const AZ1 = sc(94); // 120
  g.clearBox(AX0, FLOOR2_TOP - 3, AZ0, AX1, FLOOR2_TOP - 1, AZ1);

  const colXs = [AX0 - 3, AX0 + sc(20), MID, AX1 - sc(20), AX1 + 3];
  for (const cx of colXs) {
    for (const cz of [AZ0 - 3, AZ1 + 3]) {
      g.box(cx - 3, 0, cz - 3, cx + 3, 7, cz + 3, pal.plinthXY, 'stone');
      g.box(cx - 2, 8, cz - 2, cx + 2, FLOOR2_TOP - 7, cz + 2, pal.limestoneXY, 'ashlar');
      g.box(cx - 3, FLOOR2_TOP - 6, cz - 3, cx + 3, FLOOR2_TOP - 3, cz + 3, pal.quoinXY, 'ashlar');
    }
  }
  g.box(AX0 - 4, FLOOR2_TOP - 5, AZ0 - 4, AX1 + 4, FLOOR2_TOP - 1, AZ0 - 1, pal.quoinXY, 'ashlar');
  g.box(AX0 - 4, FLOOR2_TOP - 5, AZ1 + 1, AX1 + 4, FLOOR2_TOP - 1, AZ1 + 4, pal.quoinXY, 'ashlar');
  g.box(AX0 - 4, FLOOR2_TOP - 5, AZ0 - 4, AX0 - 1, FLOOR2_TOP - 1, AZ1 + 4, pal.quoinZY, 'ashlar');
  g.box(AX1 + 1, FLOOR2_TOP - 5, AZ0 - 4, AX1 + 4, FLOOR2_TOP - 1, AZ1 + 4, pal.quoinZY, 'ashlar');

  // Carved oak & bronze safety balustrade around 2F atrium opening
  g.box(AX0 - 3, FLOOR2_TOP, AZ0 - 3, AX1 + 3, FLOOR2_TOP + 11, AZ0 - 1, pal.oak, 'timber');
  g.box(AX0 - 3, FLOOR2_TOP, AZ1 + 1, AX1 + 3, FLOOR2_TOP + 11, AZ1 + 3, pal.oak, 'timber');
  g.box(AX0 - 3, FLOOR2_TOP, AZ0 - 3, AX0 - 1, FLOOR2_TOP + 11, AZ1 + 3, pal.oak, 'timber');
  g.box(AX1 + 1, FLOOR2_TOP, AZ0 - 3, AX1 + 3, FLOOR2_TOP + 11, AZ1 + 3, pal.oak, 'timber');
  g.box(AX0 - 3, FLOOR2_TOP + 12, AZ0 - 3, AX1 + 3, FLOOR2_TOP + 13, AZ0 - 1, pal.bronze, 'brass');
  g.box(AX0 - 3, FLOOR2_TOP + 12, AZ1 + 1, AX1 + 3, FLOOR2_TOP + 13, AZ1 + 3, pal.bronze, 'brass');
  g.box(AX0 - 3, FLOOR2_TOP + 12, AZ0 - 3, AX0 - 1, FLOOR2_TOP + 13, AZ1 + 3, pal.bronze, 'brass');
  g.box(AX1 + 1, FLOOR2_TOP + 12, AZ0 - 3, AX1 + 3, FLOOR2_TOP + 13, AZ1 + 3, pal.bronze, 'brass');

  // 3. Twin Symmetrical Bidirectional Walkable Stone Staircases (1F y = 3 -> 2F y = 56)
  const STEPS = FLOOR2_TOP - FLOOR1_TOP; // 53
  const STAIR_START_Z = D - 18;
  const STAIR_W = 20;
  const stairFlanks = [
    { sx0: IX0, sx1: IX0 + STAIR_W - 1, railX0: IX0 + STAIR_W, railX1: IX0 + STAIR_W + 2 },
    { sx0: IX1 - STAIR_W + 1, sx1: IX1, railX0: IX1 - STAIR_W - 2, railX1: IX1 - STAIR_W },
  ];
  for (const sf of stairFlanks) {
    const stairEndZ = STAIR_START_Z - (STEPS - 1) * 2;
    g.clearBox(sf.sx0, FLOOR2_TOP - 5, stairEndZ, sf.sx1, FLOOR2_TOP + 46, STAIR_START_Z + 4);
    for (let s = 0; s < STEPS; s += 1) {
      const topY = FLOOR1_TOP + s;
      const z1 = STAIR_START_Z - s * 2;
      const z0 = z1 - 1;
      g.box(sf.sx0, 0, z0, sf.sx1, topY - 1, z1, 0xc4b8a4, 'ashlar');
      g.box(sf.sx0, topY, z0, sf.sx1, topY, z1, pal.quoinXY, 'ashlar');
    }
    g.box(sf.railX0, FLOOR2_TOP, stairEndZ, sf.railX1, FLOOR2_TOP + 11, STAIR_START_Z + 2, pal.oak, 'timber');
    g.box(sf.railX0, FLOOR2_TOP + 12, stairEndZ, sf.railX1, FLOOR2_TOP + 13, STAIR_START_Z + 2, pal.bronze, 'brass');
  }

  // 4. Architectural Relief: Typed WallFrames, Stepped Piers, Alternating Quoins & Profiled Cornices
  const southFrame = typedWallFrame(g, 'front', D, 'ashlar');
  const northFrame = typedWallFrame(g, 'rear', C, 'ashlar');
  const westFrame = typedWallFrame(g, 'left', A, 'ashlar');
  const eastFrame = typedWallFrame(g, 'right', B, 'ashlar');

  for (const [cx, cz] of [[A - 3, C - 3], [B - 2, C - 3], [A - 3, D - 2], [B - 2, D - 2]]) {
    g.box(cx, 0, cz, cx + 5, PLATE + 2, cz + 5, pal.quoinXY, 'ashlar');
    for (let qy = 4; qy < PLATE - 4; qy += 8) {
      g.box(cx - 1, qy, cz - 1, cx + 6, qy + 3, cz + 6, pal.trimStone, 'ashlar');
    }
  }

  const bayDivX = [A + sc(32), A + sc(64), B - sc(64), B - sc(32)];
  for (const bx of bayDivX) {
    steppedPier(southFrame, { center: bx, base: 0, spring: FLOOR2_TOP - 4, half: 3, stone: pal.quoinXY, trim: pal.trimStone });
    steppedPier(southFrame, { center: bx, base: FLOOR2_TOP, spring: PLATE - 3, half: 2, stone: pal.quoinXY, trim: pal.trimStone });
    steppedPier(northFrame, { center: bx, base: 0, spring: FLOOR2_TOP - 4, half: 3, stone: pal.quoinXY, trim: pal.trimStone });
    steppedPier(northFrame, { center: bx, base: FLOOR2_TOP, spring: PLATE - 3, half: 2, stone: pal.quoinXY, trim: pal.trimStone });
  }

  const bayDivZ = [C + sc(36), D - sc(36)];
  for (const bz of bayDivZ) {
    steppedPier(eastFrame, { center: bz, base: 0, spring: FLOOR2_TOP - 4, half: 3, stone: pal.quoinZY, trim: pal.trimStone });
    steppedPier(eastFrame, { center: bz, base: FLOOR2_TOP, spring: PLATE - 3, half: 2, stone: pal.quoinZY, trim: pal.trimStone });
    steppedPier(westFrame, { center: bz, base: 0, spring: FLOOR2_TOP - 4, half: 3, stone: pal.quoinZY, trim: pal.trimStone });
    steppedPier(westFrame, { center: bz, base: FLOOR2_TOP, spring: PLATE - 3, half: 2, stone: pal.quoinZY, trim: pal.trimStone });
  }

  // Profiled belt-course cornice below 2F & stepped dentil eave cornice at PLATE
  g.box(A - 3, FLOOR2_TOP - 4, C - 3, B + 3, FLOOR2_TOP - 1, D + 3, pal.trimStone, 'ashlar');
  g.clearBox(IX0, FLOOR2_TOP - 4, IZ0, IX1, FLOOR2_TOP - 4, IZ1);
  g.box(IX0, FLOOR2_TOP - 3, IZ0, IX1, FLOOR2_TOP - 2, IZ1, SOLID_PLANK, 'timber');
  g.box(IX0, FLOOR2_TOP - 1, IZ0, IX1, FLOOR2_TOP - 1, IZ1, pal.plank, 'timber');
  g.clearBox(AX0, FLOOR2_TOP - 3, AZ0, AX1, FLOOR2_TOP - 1, AZ1);
  for (const sf of stairFlanks) {
    g.clearBox(sf.sx0, FLOOR2_TOP - 4, STAIR_START_Z - (STEPS - 1) * 2, sf.sx1, FLOOR2_TOP - 1, STAIR_START_Z + 4);
  }
  g.box(A - 4, PLATE - 3, C - 4, B + 4, PLATE, D + 4, pal.trimStone, 'ashlar');
  g.clearBox(IX0, PLATE - 3, IZ0, IX1, PLATE - 1, IZ1);
  for (let dx = A + 2; dx <= B - 2; dx += 6) {
    southFrame(dx - 1, PLATE - 5, 1, dx + 1, PLATE - 4, 3, pal.quoinXY, 'ashlar');
    northFrame(dx - 1, PLATE - 5, 1, dx + 1, PLATE - 4, 3, pal.quoinXY, 'ashlar');
  }
  for (let dz = C + 2; dz <= D - 2; dz += 6) {
    eastFrame(dz - 1, PLATE - 5, 1, dz + 1, PLATE - 4, 3, pal.quoinZY, 'ashlar');
    westFrame(dz - 1, PLATE - 5, 1, dz + 1, PLATE - 4, 3, pal.quoinZY, 'ashlar');
  }

  // 5. Grand Central South & North Vaulted Arcade Portals + Flanking Open Arcade Bays + Stocked Market Counters!
  const dx0 = MID - Math.floor(DOOR_W_CELLS / 2);
  const dx1 = MID + Math.floor(DOOR_W_CELLS / 2) - 1;
  const dy1 = FLOOR1_TOP + DOOR_H_CELLS - 1;
  const portalSpring = FLOOR1_TOP + 26;
  const portalRadius = Math.floor(DOOR_W_CELLS / 2); // 19

  for (const [frame, zWall, outDir] of [[southFrame, D, 1], [northFrame, C, -1]]) {
    const z0 = outDir > 0 ? zWall + 1 : zWall - 5;
    const z1 = outDir > 0 ? zWall + 5 : zWall - 1;
    g.box(dx0 - 5, 0, z0, dx0 - 1, portalSpring + 2, z1, pal.quoinXY, 'ashlar');
    g.box(dx1 + 1, 0, z0, dx1 + 5, portalSpring + 2, z1, pal.quoinXY, 'ashlar');
    archRing(frame, {
      center: MID,
      spring: portalSpring,
      radius: portalRadius,
      thickness: 4,
      depth: 5,
      stone: pal.quoinXY,
      joint: pal.plinthXY,
      key: pal.bronze,
    });
    g.clearBox(dx0, FLOOR1_TOP, zWall - 7, dx1, portalSpring, zWall + 7);
    for (let u = -portalRadius + 1; u <= portalRadius - 1; u += 1) {
      const archH = Math.floor(Math.sqrt(portalRadius * portalRadius - u * u));
      if (archH > 0) {
        g.clearBox(MID + u, portalSpring, zWall - 7, MID + u, Math.min(dy1, portalSpring + archH), zWall + 7);
      }
    }
    // Flanking iron portal lanterns on grand jambs
    stampPierLantern(g, MID - 24, 34, zWall + outDir * 3, 0, outDir, pal);
    stampPierLantern(g, MID + 24, 34, zWall + outDir * 3, 0, outDir, pal);
  }

  // Flanking 1F arched market colonnade openings on South & North facades + Stocked Market Goods!
  const sideBayCentersX = [A + sc(16), A + sc(48), B - sc(48), B - sc(16)];
  const bayRadius = 13;
  const baySpring = FLOOR1_TOP + 25;
  for (const cx of sideBayCentersX) {
    const isOuter = cx === A + sc(16) || cx === B - sc(16);
    const sillY = isOuter ? FLOOR1_TOP + 13 : FLOOR1_TOP;
    archRing(southFrame, {
      center: cx,
      spring: baySpring,
      radius: bayRadius,
      thickness: 3,
      depth: 4,
      stone: pal.quoinXY,
      joint: pal.plinthXY,
      key: pal.trimStone,
    });
    archRing(northFrame, {
      center: cx,
      spring: baySpring,
      radius: bayRadius,
      thickness: 3,
      depth: 4,
      stone: pal.quoinXY,
      joint: pal.plinthXY,
      key: pal.trimStone,
    });
    g.clearBox(cx - bayRadius + 1, sillY, D - 6, cx + bayRadius - 1, baySpring, D + 6);
    g.clearBox(cx - bayRadius + 1, sillY, C - 6, cx + bayRadius - 1, baySpring, C + 6);
    for (let u = -bayRadius + 1; u <= bayRadius - 1; u += 1) {
      const ah = Math.floor(Math.sqrt(bayRadius * bayRadius - u * u));
      if (ah > 0) {
        g.clearBox(cx + u, baySpring, D - 6, cx + u, baySpring + ah, D + 6);
        g.clearBox(cx + u, baySpring, C - 6, cx + u, baySpring + ah, C + 6);
      }
    }
    if (isOuter) {
      // Moulded stone merchant counter ledges stocked with produce crates, spice bowls & brass balance scales!
      g.box(cx - bayRadius, sillY - 2, D - 2, cx + bayRadius, sillY - 1, D + 4, pal.trimStone, 'ashlar');
      g.box(cx - bayRadius, sillY - 2, C - 4, cx + bayRadius, sillY - 1, C + 2, pal.trimStone, 'ashlar');
      // South produce stalls: apples + greens + brass weighing scale
      stampProduceCrate(g, cx - 10, sillY, D - 1, cx - 2, sillY + 6, D + 3, pal.appleRed, 'fabric', pal);
      stampProduceCrate(g, cx + 2, sillY, D - 1, cx + 10, sillY + 6, D + 3, pal.produceGreen, 'foliage', pal);
      g.box(cx - 1, sillY, D + 1, cx + 1, sillY + 7, D + 2, pal.bronze, 'brass');
      g.box(cx - 3, sillY + 6, D + 1, cx + 3, sillY + 7, D + 2, pal.bronze, 'brass');
      // North spice & citrus stalls
      stampProduceCrate(g, cx - 10, sillY, C - 3, cx - 2, sillY + 6, C + 1, pal.citrusGold, 'fabric', pal);
      stampProduceCrate(g, cx + 2, sillY, C - 3, cx + 10, sillY + 6, C + 1, pal.spiceIndigo, 'silk', pal);
      // Grounded grain sacks beneath counter aprons
      stampGrainSack(g, cx - 8, 2, D + 6, pal);
      stampGrainSack(g, cx + 8, 2, C - 6, pal);
    }
  }

  // 5B. EAST & WEST 1F BLIND ARCADE SIDE ALLEYS (Eliminates blank side walls!)
  const sideBayCentersZ = [C + sc(18), MID_Z, D - sc(18)];
  for (const [frame, xWall, outDir] of [[westFrame, A, -1], [eastFrame, B, 1]]) {
    for (const cz of sideBayCentersZ) {
      // Recessed blind stone arcade arch & molded sill ledge
      archRing(frame, {
        center: cz,
        spring: FLOOR1_TOP + 25,
        radius: 11,
        thickness: 3,
        depth: 3,
        stone: pal.quoinZY,
        joint: pal.plinthZY,
        key: pal.trimStone,
      });
      frame(cz - 11, FLOOR1_TOP + 2, 0, cz + 11, FLOOR1_TOP + 25, 0, pal.plinthZY, 'stone');
      frame(cz - 12, FLOOR1_TOP + 12, 0, cz + 12, FLOOR1_TOP + 14, 3, pal.trimStone, 'ashlar');
    }
    // Side-alley merchant loading goods: banded oak wine barrels, spice crates, burlap sacks & alley lanterns
    const px = xWall + outDir * 6;
    stampOakBarrel(g, px, 1, C + sc(18) - 4, pal);
    stampOakBarrel(g, px, 1, C + sc(18) + 6, pal);
    stampProduceCrate(g, Math.min(xWall + outDir * 1, xWall + outDir * 9), 1, MID_Z - 9, Math.max(xWall + outDir * 1, xWall + outDir * 9), 11, MID_Z - 1, pal.citrusGold, 'fabric', pal);
    stampGrainSack(g, px, 1, MID_Z + 6, pal);
    stampProduceCrate(g, Math.min(xWall + outDir * 1, xWall + outDir * 9), 1, D - sc(18) - 5, Math.max(xWall + outDir * 1, xWall + outDir * 9), 10, D - sc(18) + 5, pal.appleRed, 'fabric', pal);
    stampPierLantern(g, xWall + outDir * 2, 36, MID_Z, outDir, 0, pal);
  }

  // Four corner forged-iron rainwater downspouts from eave cornice to stone splash blocks
  stampDownspout(g, A - 4, C + 6, 0, PLATE - 4, pal);
  stampDownspout(g, B + 3, C + 6, 0, PLATE - 4, pal);
  stampDownspout(g, A - 4, D - 7, 0, PLATE - 4, pal);
  stampDownspout(g, B + 3, D - 7, 0, PLATE - 4, pal);

  // 6. Striped Market Awnings (Raised to >= 2.4375m clear headroom above FLOOR1_TOP!)
  const buildAwningNS = (x0, x1, zWall, outDir, matA, matB) => {
    const baseY = FLOOR1_TOP + 47; // y = 50
    const depthSteps = 12;
    for (let s = 0; s < depthSteps; s += 1) {
      const az = zWall + outDir * (s + 1);
      const ay = baseY - Math.floor(s * 0.55); // front edge at y = 44
      for (let ax = x0; ax <= x1; ax += 1) {
        const stripe = Math.floor((ax - x0) / 4) % 2 === 0 ? matA : matB;
        g.box(ax, ay, az, ax, ay + 1, az, stripe, 'fabric');
      }
    }
    // Scalloped front valance edge down to y = 42 (`42 - 3 = 39` cells = `2.4375m` clear headroom!)
    const frontZ = zWall + outDir * depthSteps;
    const frontY = baseY - Math.floor((depthSteps - 1) * 0.55);
    for (let ax = x0; ax <= x1; ax += 2) {
      const stripe = Math.floor((ax - x0) / 4) % 2 === 0 ? matA : matB;
      g.box(ax, frontY - 2, frontZ, ax, frontY - 1, frontZ, stripe, 'fabric');
    }
    for (const sx of [x0 + 1, x1 - 1]) {
      for (let s = 1; s <= depthSteps - 1; s += 1) {
        const az = zWall + outDir * s;
        const ay = baseY - 12 + Math.floor(s * 0.5);
        g.box(sx, ay, az, sx, ay + 1, az, pal.iron, 'iron');
      }
      g.box(sx, frontY - 1, zWall + outDir * (depthSteps - 1), sx, frontY + 1, zWall + outDir * (depthSteps - 1), pal.iron, 'iron');
    }
  };

  for (const cx of sideBayCentersX) {
    buildAwningNS(cx - 15, cx + 15, D, 1, pal.awningRed, pal.awningCream);
    buildAwningNS(cx - 15, cx + 15, C, -1, pal.awningIndigo, pal.awningGold);
  }

  // 7. Pitched Terracotta Roof with Barrel-Tile Ribs, Endgrain Rafter Tails + Raised Clerestory Crown
  for (let rx = A; rx <= B; rx += 6) {
    g.box(rx, PLATE - 1, D + 1, rx + 1, PLATE, D + 4, pal.oak, 'timber');
    g.box(rx, PLATE - 1, D + 5, rx + 1, PLATE, D + 5, pal.rafterEnd, 'endgrain');
    g.box(rx, PLATE - 1, C - 4, rx + 1, PLATE, C - 1, pal.oak, 'timber');
    g.box(rx, PLATE - 1, C - 5, rx + 1, PLATE, C - 5, pal.rafterEnd, 'endgrain');
  }
  for (let rz = C; rz <= D; rz += 6) {
    g.box(A - 4, PLATE - 1, rz, A - 1, PLATE, rz + 1, pal.oak, 'timber');
    g.box(A - 5, PLATE - 1, rz, A - 5, PLATE, rz + 1, pal.rafterEnd, 'endgrain');
    g.box(B + 1, PLATE - 1, rz, B + 4, PLATE, rz + 1, pal.oak, 'timber');
    g.box(B + 5, PLATE - 1, rz, B + 5, PLATE, rz + 1, pal.rafterEnd, 'endgrain');
  }

  g.box(A, PLATE, C, B, PLATE, D, 0x6b4c32, 'timber');
  g.clearBox(AX0, PLATE, AZ0, AX1, PLATE, AZ1);

  const ROOF_STEPS = 36;
  for (let step = 0; step <= ROOF_STEPS; step += 1) {
    const ry = PLATE + step;
    const inZ = Math.floor((step / ROOF_STEPS) * 41);
    const inX = Math.floor((step / ROOF_STEPS) * 44);
    const rx0 = A - 3 + inX;
    const rx1 = B + 3 - inX;
    const rz0 = C - 3 + inZ;
    const rz1 = D + 3 - inZ;
    // Solid semantic terracotta roof core + painted outer slope bands (lean greedy meshing!)
    g.box(rx0, ry, rz0, rx1, ry, rz1, SOLID_TERRACOTTA, 'tile');
    g.box(rx0, ry, rz1 - 2, rx1, ry, rz1, pal.terracotta, 'tile');
    g.box(rx0, ry, rz0, rx1, ry, rz0 + 2, pal.terracotta, 'tile');
    g.box(rx0, ry, rz0, rx0 + 2, ry, rz1, pal.terracotta, 'tile');
    g.box(rx1 - 2, ry, rz0, rx1, ry, rz1, pal.terracotta, 'tile');
    g.clearBox(Math.max(rx0 + 4, AX0), ry, Math.max(rz0 + 4, AZ0), Math.min(rx1 - 4, AX1), ry, Math.min(rz1 - 4, AZ1));
    if (step % 3 === 0 && step < ROOF_STEPS - 1) {
      for (let tx = rx0 + 4; tx <= rx1 - 4; tx += 10) {
        g.box(tx, ry + 1, rz1 - 1, tx, ry + 1, rz1, pal.terracottaRib, 'tile');
        g.box(tx, ry + 1, rz0, tx, ry + 1, rz0 + 1, pal.terracottaRib, 'tile');
      }
      for (let tz = rz0 + 4; tz <= rz1 - 4; tz += 10) {
        g.box(rx0, ry + 1, tz, rx0 + 1, ry + 1, tz, pal.terracottaRib, 'tile');
        g.box(rx1 - 1, ry + 1, tz, rx1, ry + 1, tz, pal.terracottaRib, 'tile');
      }
    }
  }

  // Raised Clerestory Daylight Lantern Crown
  const LX0 = sc(50); // 64
  const LX1 = sc(150); // 192
  const LZ0 = sc(50); // 64
  const LZ1 = sc(98); // 125
  const L_BASE = PLATE + ROOF_STEPS; // 146
  const L_TOP = L_BASE + 21; // 167
  g.box(LX0, L_BASE, LZ0, LX1, L_TOP, LZ1, pal.limestoneXY, 'ashlar');
  g.clearBox(LX0 + 4, L_BASE, LZ0 + 4, LX1 - 4, L_TOP - 1, LZ1 - 4);
  g.box(LX0 - 2, L_TOP - 2, LZ0 - 2, LX1 + 2, L_TOP, LZ1 + 2, pal.trimStone, 'ashlar');
  g.clearBox(LX0 + 4, L_TOP - 2, LZ0 + 4, LX1 - 4, L_TOP - 1, LZ1 - 4);
  for (const [cx, cz] of [[LX0 - 1, LZ0 - 1], [LX1 - 1, LZ0 - 1], [LX0 - 1, LZ1 - 1], [LX1 - 1, LZ1 - 1]]) {
    g.box(cx, L_BASE, cz, cx + 2, L_TOP, cz + 2, pal.quoinXY, 'ashlar');
  }
  const L_ROOF_STEPS = 17;
  for (let step = 0; step <= L_ROOF_STEPS; step += 1) {
    const ry = L_TOP + 1 + step;
    const inZ = Math.floor((step / L_ROOF_STEPS) * 28);
    const inX = Math.floor((step / L_ROOF_STEPS) * 33);
    g.box(LX0 - 2 + inX, ry, LZ0 - 2 + inZ, LX1 + 2 - inX, ry, LZ1 + 2 - inZ, SOLID_TERRACOTTA, 'tile');
    g.box(LX0 - 2 + inX, ry, LZ1 + 1 - inZ, LX1 + 2 - inX, ry, LZ1 + 2 - inZ, pal.terracotta, 'tile');
    g.box(LX0 - 2 + inX, ry, LZ0 - 2 + inZ, LX1 + 2 - inX, ry, LZ0 - 1 + inZ, pal.terracotta, 'tile');
  }
  const L_RIDGE_Y = L_TOP + 1 + L_ROOF_STEPS; // 185
  g.box(LX0 + 31, L_RIDGE_Y, MID_Z - 2, LX1 - 31, L_RIDGE_Y + 2, MID_Z + 2, pal.bronze, 'brass');

  // South Central Belfry Pediment Arch over South Main Portal
  g.box(MID - 15, PLATE, D - 2, MID - 10, PLATE + 23, D + 4, pal.quoinXY, 'ashlar');
  g.box(MID + 10, PLATE, D - 2, MID + 15, PLATE + 23, D + 4, pal.quoinXY, 'ashlar');
  g.box(MID - 17, PLATE + 23, D - 2, MID + 17, PLATE + 27, D + 4, pal.trimStone, 'ashlar');
  g.box(MID - 9, PLATE + 28, D - 1, MID + 9, PLATE + 31, D + 3, pal.bronze, 'brass');
  archRing(southFrame, {
    center: MID,
    spring: PLATE + 11,
    radius: 9,
    thickness: 3,
    depth: 4,
    stone: pal.quoinXY,
    joint: pal.plinthXY,
    key: pal.bronze,
  });
  g.clearBox(MID - 9, PLATE + 1, D - 2, MID + 9, PLATE + 20, D + 4);

  // 8. Deeply Recessed Luminous Windows with Sills, 2-Vox Mullions, Arch Rings & Glazing
  const carveWindowNS = (cx, wy0, wCells, hCells, zWall, isSouth, addArch) => {
    const hw = Math.floor(wCells / 2);
    const x0 = cx - hw;
    const x1 = cx + hw - 1;
    const y1 = wy0 + hCells - 1;
    const frame = isSouth ? southFrame : northFrame;
    frame(x0 - 2, wy0 - 3, 0, x1 + 2, wy0 - 1, 3, pal.trimStone, 'ashlar');
    frame(x0 - 1, wy0 - 5, 1, x0 + 1, wy0 - 4, 2, pal.quoinXY, 'ashlar');
    frame(x1 - 1, wy0 - 5, 1, x1 + 1, wy0 - 4, 2, pal.quoinXY, 'ashlar');
    frame(x0 - 2, wy0, 0, x0 - 1, y1, 2, pal.quoinXY, 'ashlar');
    frame(x1 + 1, wy0, 0, x1 + 2, y1, 2, pal.quoinXY, 'ashlar');
    if (addArch) {
      archRing(frame, {
        center: cx,
        spring: y1 - hw + 2,
        radius: hw,
        thickness: 3,
        depth: 3,
        stone: pal.quoinXY,
        joint: pal.plinthXY,
        key: pal.trimStone,
      });
    } else {
      frame(x0 - 2, y1 + 1, 0, x1 + 2, y1 + 3, 2, pal.trimStone, 'ashlar');
    }
    // Carve aperture AFTER outer frame + 2-vox warm glow behind 2-vox oak cross-mullions
    g.clearBox(x0, wy0, zWall - 4, x1, y1, zWall + 4);
    const gzA = isSouth ? zWall - 3 : zWall + 2;
    const gzB = isSouth ? zWall - 2 : zWall + 3;
    g.box(x0 + 1, wy0 + 1, gzA, x1 - 1, y1 - 1, gzB, (x, y) => (y < wy0 + Math.floor(hCells * 0.5) ? 0xffcc70 : 0xe9a64c), 'emissive_lamp');
    const mzA = isSouth ? zWall - 1 : zWall;
    const mzB = isSouth ? zWall : zWall + 1;
    g.box(cx, wy0, mzA, cx + 1, y1, mzB, pal.oak, 'timber');
    g.box(x0, wy0 + Math.floor(hCells * 0.5), mzA, x1, wy0 + Math.floor(hCells * 0.5) + 1, mzB, pal.oak, 'timber');

    const glassZ = isSouth ? zWall - 1.5 : zWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(wy0 + hCells * 0.5), toLocalZ(glassZ)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xbce0f0,
        opacity: 0.34,
      })
    );
  };

  const carveWindowEW = (cz, wy0, wCells, hCells, xWall, isEast) => {
    const hw = Math.floor(wCells / 2);
    const z0 = cz - hw;
    const z1 = cz + hw - 1;
    const y1 = wy0 + hCells - 1;
    const frame = isEast ? eastFrame : westFrame;
    frame(z0 - 2, wy0 - 3, 0, z1 + 2, wy0 - 1, 3, pal.trimStone, 'ashlar');
    frame(z0 - 1, wy0 - 5, 1, z0 + 1, wy0 - 4, 2, pal.quoinZY, 'ashlar');
    frame(z1 - 1, wy0 - 5, 1, z1 + 1, wy0 - 4, 2, pal.quoinZY, 'ashlar');
    frame(z0 - 2, wy0, 0, z0 - 1, y1, 2, pal.quoinZY, 'ashlar');
    frame(z1 + 1, wy0, 0, z1 + 2, y1, 2, pal.quoinZY, 'ashlar');
    archRing(frame, {
      center: cz,
      spring: y1 - hw + 2,
      radius: hw,
      thickness: 3,
      depth: 3,
      stone: pal.quoinZY,
      joint: pal.plinthZY,
      key: pal.trimStone,
    });
    g.clearBox(xWall - 4, wy0, z0, xWall + 4, y1, z1);
    const gxA = isEast ? xWall - 3 : xWall + 2;
    const gxB = isEast ? xWall - 2 : xWall + 3;
    g.box(gxA, wy0 + 1, z0 + 1, gxB, y1 - 1, z1 - 1, (x, y) => (y < wy0 + Math.floor(hCells * 0.5) ? 0xffcc70 : 0xe9a64c), 'emissive_lamp');
    const mxA = isEast ? xWall - 1 : xWall;
    const mxB = isEast ? xWall : xWall + 1;
    g.box(mxA, wy0, cz, mxB, y1, cz + 1, pal.oak, 'timber');
    g.box(mxA, wy0 + Math.floor(hCells * 0.5), z0, mxB, wy0 + Math.floor(hCells * 0.5) + 1, z1, pal.oak, 'timber');

    const glassX = isEast ? xWall - 1.5 : xWall + 1.5;
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(glassX), toLocalY(wy0 + hCells * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
        tint: 0xbce0f0,
        opacity: 0.34,
      })
    );
  };

  // 2F South & North arched merchant gallery windows (5 bays each = 10 panes)
  for (const wx of [A + sc(16), A + sc(48), MID, B - sc(48), B - sc(16)]) {
    carveWindowNS(wx, FLOOR2_TOP + 15, 16, 23, D, true, true);
    carveWindowNS(wx, FLOOR2_TOP + 15, 16, 23, C, false, true);
  }
  // 2F East & West arched gallery windows (3 bays each = 6 panes)
  for (const wz of [C + sc(18), MID_Z, D - sc(18)]) {
    carveWindowEW(wz, FLOOR2_TOP + 15, 16, 23, B, true);
    carveWindowEW(wz, FLOOR2_TOP + 15, 16, 23, A, false);
  }
  // Raised Clerestory Daylight Lantern windows (South & North 4 bays each + East & West 2 bays each!)
  for (const wx of [LX0 + 20, LX0 + 49, LX1 - 49, LX1 - 20]) {
    const wy0 = L_BASE + 4;
    const wCells = 15;
    const hCells = 13;
    const hw = 7;
    g.box(wx - hw - 1, wy0 - 2, LZ1 - 1, wx + hw + 1, wy0 - 1, LZ1 + 2, pal.trimStone, 'ashlar');
    g.box(wx - hw - 1, wy0 + hCells, LZ1 - 1, wx + hw + 1, wy0 + hCells + 1, LZ1 + 2, pal.trimStone, 'ashlar');
    g.clearBox(wx - hw, wy0, LZ1 - 4, wx + hw, wy0 + hCells - 1, LZ1 + 4);
    g.box(wx - hw + 1, wy0 + 1, LZ1 - 3, wx + hw - 1, wy0 + hCells - 2, LZ1 - 2, 0xffd078, 'emissive_lamp');
    g.box(wx, wy0, LZ1 - 1, wx + 1, wy0 + hCells - 1, LZ1, pal.oak, 'timber');
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(wy0 + hCells * 0.5), toLocalZ(LZ1 - 1.5)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xbce0f0,
        opacity: 0.34,
      })
    );

    g.box(wx - hw - 1, wy0 - 2, LZ0 - 2, wx + hw + 1, wy0 - 1, LZ0 + 1, pal.trimStone, 'ashlar');
    g.box(wx - hw - 1, wy0 + hCells, LZ0 - 2, wx + hw + 1, wy0 + hCells + 1, LZ0 + 1, pal.trimStone, 'ashlar');
    g.clearBox(wx - hw, wy0, LZ0 - 4, wx + hw, wy0 + hCells - 1, LZ0 + 4);
    g.box(wx - hw + 1, wy0 + 1, LZ0 + 2, wx + hw - 1, wy0 + hCells - 2, LZ0 + 3, 0xffd078, 'emissive_lamp');
    g.box(wx, wy0, LZ0, wx + 1, wy0 + hCells - 1, LZ0 + 1, pal.oak, 'timber');
    glassPanes.push(
      Object.freeze({
        position: Object.freeze([toLocalX(wx), toLocalY(wy0 + hCells * 0.5), toLocalZ(LZ0 + 1.5)]),
        size: Object.freeze([+(wCells * VS).toFixed(4), +(hCells * VS).toFixed(4)]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xbce0f0,
        opacity: 0.34,
      })
    );
  }
  // Clerestory East & West side glowing windows (eliminates blank side clerestory box!)
  for (const wz of [LZ0 + 18, LZ1 - 18]) {
    const wy0 = L_BASE + 4;
    const hCells = 13;
    const hw = 7;
    for (const [xW, isE] of [[LX1, true], [LX0, false]]) {
      const s = isE ? 1 : -1;
      g.box(xW - 1, wy0 - 2, wz - hw - 1, xW + 1, wy0 - 1, wz + hw + 1, pal.trimStone, 'ashlar');
      g.box(xW - 1, wy0 + hCells, wz - hw - 1, xW + 1, wy0 + hCells + 1, wz + hw + 1, pal.trimStone, 'ashlar');
      g.clearBox(xW - 4, wy0, wz - hw, xW + 4, wy0 + hCells - 1, wz + hw);
      g.box(Math.min(xW - s * 2, xW - s * 3), wy0 + 1, wz - hw + 1, Math.max(xW - s * 2, xW - s * 3), wy0 + hCells - 2, wz + hw - 1, 0xffd078, 'emissive_lamp');
      g.box(xW - (isE ? 1 : 0), wy0, wz, xW + (isE ? 0 : 1), wy0 + hCells - 1, wz + 1, pal.oak, 'timber');
    }
  }

  // 9. Charter Brass Plaque on South Wall
  const plaqueX = MID - sc(22);
  g.box(plaqueX - 4, FLOOR1_TOP + 17, D + 1, plaqueX + 4, FLOOR1_TOP + 29, D + 2, pal.iron, 'iron');
  g.box(plaqueX - 3, FLOOR1_TOP + 18, D + 2, plaqueX + 3, FLOOR1_TOP + 28, D + 3, pal.bronze, 'brass');

  // 10. Real Voxel Iron Banner Crossbars & Wall Brackets Supporting All 4 `clothParts`
  const bannerTopY = FLOOR2_TOP + sc(36);
  for (const bx of [A + sc(32), B - sc(32)]) {
    g.box(bx - 8, bannerTopY, D + 5, bx + 8, bannerTopY + 1, D + 6, pal.iron, 'iron');
    g.box(bx - 6, bannerTopY, D, bx - 6, bannerTopY + 1, D + 5, pal.iron, 'iron');
    g.box(bx + 6, bannerTopY, D, bx + 6, bannerTopY + 1, D + 5, pal.iron, 'iron');

    g.box(bx - 8, bannerTopY, C - 6, bx + 8, bannerTopY + 1, C - 5, pal.iron, 'iron');
    g.box(bx - 6, bannerTopY, C - 5, bx - 6, bannerTopY + 1, C, pal.iron, 'iron');
    g.box(bx + 6, bannerTopY, C - 5, bx + 6, bannerTopY + 1, C, pal.iron, 'iron');
  }

  // 11. Static Mount Brackets for the 3 Dedicated Semantic Kinetic Child Submeshes
  // Mount 1: Hanging Guild Signboard bracket
  const sgx = SIGN_CX;
  const sgy = SIGN_CY;
  g.box(sgx - 1, sgy, D + 1, sgx + 1, sgy + 2, D + 14, pal.iron, 'iron');
  g.box(sgx - 1, sgy - 6, D + 1, sgx + 1, sgy, D + 4, pal.iron, 'iron');
  // Mount 2: Belfry crossbar for Trade Bell
  const bellBarY = PLATE + 19;
  g.box(MID - 10, bellBarY, D + 1, MID + 10, bellBarY + 1, D + 2, pal.iron, 'iron');
  // Mount 3: Crown pedestal post for Weathervane
  g.box(MID, L_RIDGE_Y, MID_Z, MID, L_RIDGE_Y + 6, MID_Z, pal.iron, 'iron');
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const pal = {
    limestoneXY: paint('ashlar', 0xc9beaa, { plane: 'xy', courseH: 6, blockW: 16, variance: 0.08 }),
    limestoneZY: paint('ashlar', 0xc9beaa, { plane: 'zy', courseH: 6, blockW: 16, variance: 0.08 }),
    plinthXZ: paint('ashlar', 0x6e6a63, { plane: 'xz', blockW: 14, blockD: 10, variance: 0.08 }),
    plinthXY: paint('ashlar', 0x6e6a63, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.08 }),
    plinthZY: paint('ashlar', 0x6e6a63, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.08 }),
    quoinXY: paint('ashlar', 0xb2a58e, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.07 }),
    quoinZY: paint('ashlar', 0xb2a58e, { plane: 'zy', courseH: 6, blockW: 14, variance: 0.07 }),
    trimStone: paint('ashlar', 0xd6ccb8, { plane: 'xy', courseH: 6, blockW: 14, variance: 0.065 }),
    oak: paint('timber', 0x69462d, { plane: 'xy', plankW: 8, plankLen: 40, variance: 0.07 }),
    plank: paint('timber', 0x8a6544, { plane: 'xz', plankW: 8, plankLen: 44, variance: 0.075 }),
    rafterEnd: paint('endgrain', 0x7a5436),
    terracotta: paint('tile', 0xa94d36, { plane: 'xz', courseH: 6, blockW: 12, variance: 0.08 }),
    terracottaRib: paint('tile', 0x8e3c28),
    iron: paint('metal', 0x3b4047),
    bronze: paint('metal', 0xc48b3b),
    awningRed: paint('silk', 0xa82e2b),
    awningCream: paint('silk', 0xede2cb),
    awningIndigo: paint('silk', 0x26416b),
    awningGold: paint('silk', 0xd4a441),
    appleRed: paint('silk', 0xb8322a),
    citrusGold: paint('silk', 0xe29d30),
    produceGreen: paint('fur', 0x4b7d38),
    spiceIndigo: paint('silk', 0x4c3770),
    burlap: paint('plaster', 0xb89c72),
  };

  const glassPanes = [];
  buildArcadeMarket(g, pal, glassPanes);

  const bannerMidY = FLOOR2_TOP + sc(23);
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(A + sc(32)), toLocalY(bannerMidY), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9e2b2b,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.2,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - sc(32)), toLocalY(bannerMidY), toLocalZ(D + 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x9e2b2b,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.5,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A + sc(32)), toLocalY(bannerMidY), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x26416b,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B - sc(32)), toLocalY(bannerMidY), toLocalZ(C - 5.5)]),
      size: Object.freeze([0.88, 2.08]),
      rotation: Object.freeze([0, +(Math.PI).toFixed(6), 0]),
      tint: 0x26416b,
      pin: 'top',
      amplitude: 0.09,
      phase: 2.2,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.8,
    metalness: 0.16,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    frontageSpec,
    moduleMeta,
    spec,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  alignBuffersGroundZero(handle);

  // Three dedicated semantic-tagged kinetic child submeshes (0 undeclared material keys!)
  const signSpec = buildGuildSignGrid(pal);
  const bellSpec = buildTradeBellGrid(pal);
  const vaneSpec = buildCrownVaneGrid(pal);
  ctx.inspectGrid?.(signSpec.grid, SIGN_NODE);
  ctx.inspectGrid?.(bellSpec.grid, BELL_NODE);
  ctx.inspectGrid?.(vaneSpec.grid, VANE_NODE);

  const signChild = buildKineticChildNode(SIGN_NODE, signSpec.grid, signSpec.pivotVox, SIGN_PIVOT, lodLevel);
  const bellChild = buildKineticChildNode(BELL_NODE, bellSpec.grid, bellSpec.pivotVox, BELL_PIVOT, lodLevel);
  const vaneChild = buildKineticChildNode(VANE_NODE, vaneSpec.grid, vaneSpec.pivotVox, VANE_PIVOT, lodLevel);

  if (handle.object3D) {
    handle.object3D.children = [
      ...(handle.object3D.children ?? []),
      signChild.node,
      bellChild.node,
      vaneChild.node,
    ];
    let mergedBounds = mergeBounds(handle.bounds, signChild.localBounds, SIGN_PIVOT);
    mergedBounds = mergeBounds(mergedBounds, bellChild.localBounds, BELL_PIVOT);
    mergedBounds = mergeBounds(mergedBounds, vaneChild.localBounds, VANE_PIVOT);
    handle.bounds = mergedBounds;
    handle.object3D.bounds = mergedBounds;
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    handle.object3D.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }

  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.shellSpec = Object.freeze({
    stories: 2,
    floors: 2,
    rooms: interiorMeta.rooms,
    entrances: interiorMeta.entrances,
  });
  return handle;
}

export const interactionSockets = furnishingMeta.interactionSockets;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.25,12.375,10.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.384,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.902,0,0],"yaw":0,"sizeM":[0.99,3.5,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-2.902,3.3,0],"yaw":0,"sizeM":[0.99,3.5,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.384,0,0],"yaw":0,"sizeM":[0.99,3.5,3.27],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[-3.384,3.3,0],"yaw":0,"sizeM":[0.99,3.5,3.27],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.902,"z":0,"hx":3.123,"hz":4.15,"floorY":0,"ceiling":3.12},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":3.143,"z":-1.919,"hx":2.882,"hz":2.231,"floorY":0,"ceiling":3.12},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":3.143,"z":2.251,"hx":2.882,"hz":1.899,"floorY":0,"ceiling":3.12},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.902,"z":0,"hx":3.123,"hz":4.15,"floorY":3.3,"ceiling":3.12},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":3.143,"z":0,"hx":2.882,"hz":4.15,"floorY":3.3,"ceiling":3.12},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-2.902,"z":0,"hx":3.123,"hz":4.15,"floorY":6.6,"ceiling":3.12},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":3.143,"z":0,"hx":2.882,"hz":4.15,"floorY":6.6,"ceiling":3.12}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.0282,0,-1.919],[1.4138,0,-1.919]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[3.143,0,-0.5804],[3.143,0,1.1116]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.0282,3.3,0],[1.4138,3.3,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.0282,6.6,0],[1.4138,6.6,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.902,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[3.143,0,-1.919]},{"id":"target_f0_goods_vault","kind":"room","at":[3.143,0,2.251]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.902,3.3,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[3.143,3.3,0]},{"id":"target_f2_upper_store","kind":"room","at":[-2.902,6.6,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[3.143,6.6,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3,1.14]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.3,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.384,"z":0,"hx":2.641,"hz":4.15,"floorY":0,"ceiling":3.12},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.661,"z":-2.251,"hx":3.364,"hz":1.899,"floorY":0,"ceiling":3.12},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.661,"z":1.919,"hx":3.364,"hz":2.231,"floorY":0,"ceiling":3.12},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.384,"z":0,"hx":2.641,"hz":4.15,"floorY":3.3,"ceiling":3.12},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.661,"z":0,"hx":3.364,"hz":4.15,"floorY":3.3,"ceiling":3.12},{"roomId":"f2_upper_store","floorId":2,"kind":"storage","x":-3.384,"z":0,"hx":2.641,"hz":4.15,"floorY":6.6,"ceiling":3.12},{"roomId":"f2_clerk_quarters","floorId":2,"kind":"bedroom","x":2.661,"z":0,"hx":3.364,"hz":4.15,"floorY":6.6,"ceiling":3.12}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.7994,0,-2.251],[0.6426,0,-2.251]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.661,0,-1.1116],[2.661,0,0.5804]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.7994,3.3,0],[0.6426,3.3,0]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_upper_store","to":"f2_clerk_quarters","points":[[-1.7994,6.6,0],[0.6426,6.6,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_merchant_office","to":"f2_upper_store"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.384,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.661,0,-2.251]},{"id":"target_f0_goods_vault","kind":"room","at":[2.661,0,1.919]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.384,3.3,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.661,3.3,0]},{"id":"target_f2_upper_store","kind":"room","at":[-3.384,6.6,0]},{"id":"target_f2_clerk_quarters","kind":"room","at":[2.661,6.6,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    if (handle.object3D) {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
