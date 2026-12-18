/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/p4s2_camp_cliff_lee_shelter.js
 * Session 5 Unified Standard (Variant B, 0.0625m / 6.25cm) In-Place Relief Upgrade:
 * `c7_dw_camp_cliff_lee_shelter` (岩壁避风棚 / Rock-Wall Leeward Slate Shelter).
 *
 * Upgraded in place from 0.08m (S = 1.28x -> 0.0625m):
 * - Preserves solid grounded slate-ashlar plinth, windward cliff-buttressed piers,
 *   stepped south approach (`groundOffsetY = 0`, `minY = 0`), aerodynamic slate-shingle
 *   pitched roof weighted with stone courses, leeward timber colonnade veranda (+Z),
 *   East grounded stone chimney breast & firewood niche, West dry-carved cliff-drip
 *   water-catching stone trough (`waterLayout` v2: 2 pools + 1 pour flow, zero baked
 *   water voxels), walkable single-story interior (`leeward_storm_shelter_hall`),
 *   8 `glassPanes`, 8 `clothParts`, 3 separable kinetic sub-meshes, and 100% of
 *   named exports & socket/port IDs.
 * - Surface craft via `paint()` from `VoxelV3SurfaceCraft.js` with cliff-moisture
 *   and under-eave weathering gradients, plus 6.25cm architectural relief via
 *   `wallFrame`, `steppedPier`, and `archRing` from `ArchitecturalRelief.js`.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_cliff_lee_shelter';

const VS = 0.0625; // 16 voxels/m (6.25cm)
const W = 190; // 11.875m
const H = 128; // 8.00m
const D = 164; // 10.25m

const A = 26;
const B = 151;
const C = 23;
const D_WALL = 113;
const MID_X = 88;
const MID_Z = 68;

const FLOOR_Y = 13; // 0.8125m grounded cliff-slate plinth
const PLATE_Y = 72; // 4.50m main eave plate
const RIDGE_Y = 97; // 6.0625m offset aerodynamic ridge
const RIDGE_Z = 54; // windward-shifted ridge for rock-shedding slope
const PORCH_Z1 = 136; // leeward veranda outer edge
const CHIMNEY_TOP = 113; // east stone chimney cap (7.125m)

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 92;
const CZ = 82;

const DOOR_NODE = 'cliff_shelter_storm_door';
const VANE_NODE = 'cliff_chimney_draft_vane';
const LANTERN_NODE = 'cliff_veranda_searchlight';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_X,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'leeward_storm_shelter_hall',
      name: '岩壁避风石棚暖炕主厅',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({
        x0: A + 5,
        x1: B - 5,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 5,
        z1: D_WALL - 5,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'leeward_veranda_portal',
      face: '+z',
      x0: MID_X - 13,
      x1: MID_X + 13,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 38,
      z: D_WALL,
      widthMeters: r3(26 * VS),
      heightMeters: r3(38 * VS),
      floorYMeters: r3(FLOOR_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_storm_door',
    role: 'door',
    label: '推开包铁厚橡木避风门进入石棚',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, D_WALL + 10) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 15, D_WALL) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, D_WALL - 13) }),
  }),
  Object.freeze({
    id: 'sock_cliff_hearth_stove',
    role: 'station',
    label: '拨旺避风石壁炉柴火烘干靴袜与热食',
    approachLocal: Object.freeze({ position: staticPos(128, FLOOR_Y, MID_Z) }),
    contactLocal: Object.freeze({ position: staticPos(140, FLOOR_Y + 10, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(120, FLOOR_Y, MID_Z + 5) }),
  }),
  Object.freeze({
    id: 'sock_warm_stone_kang',
    role: 'rest',
    label: '在烟道烘热的避风石炕上歇脚恢复体力',
    approachLocal: Object.freeze({ position: staticPos(118, FLOOR_Y, 44) }),
    contactLocal: Object.freeze({ position: staticPos(133, FLOOR_Y + 10, 41) }),
    exitLocal: Object.freeze({ position: staticPos(113, FLOOR_Y, 51) }),
  }),
  Object.freeze({
    id: 'sock_dry_gear_chest',
    role: 'storage',
    label: '开启防潮铁箍干衣与干粮补给箱',
    approachLocal: Object.freeze({ position: staticPos(56, FLOOR_Y, 87) }),
    contactLocal: Object.freeze({ position: staticPos(42, FLOOR_Y + 8, 87) }),
    exitLocal: Object.freeze({ position: staticPos(61, FLOOR_Y, 82) }),
  }),
  Object.freeze({
    id: 'sock_cliff_drip_trough',
    role: 'water',
    label: '于西侧岩壁滴水集水石槽舀取清泉',
    approachLocal: Object.freeze({ position: staticPos(17, 3, 100) }),
    contactLocal: Object.freeze({ position: staticPos(17, 14, 84) }),
    exitLocal: Object.freeze({ position: staticPos(18, 3, 108) }),
  }),
  Object.freeze({
    id: 'sock_cliff_searchlight',
    role: 'light',
    label: '点亮背风廊探照矿灯与岩壁安全符文',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, PORCH_Z1 - 8) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 33, PORCH_Z1 - 5) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, PORCH_Z1) }),
  }),
  Object.freeze({
    id: 'sock_patrol_journal',
    role: 'text',
    label: '翻阅巡路老兵留下的避风石棚烘衣记',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 67) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 14, 52) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, 72) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_cliff_lee_shelter',
  variantId: 'p4s2_camp_cliff_lee_shelter',
  storageProfile: Object.freeze({
    kind: 'cliff_shelter_dry_chest',
    slots: 18,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: DOOR_NODE,
    node: DOOR_NODE,
    label: '背风廊包铁厚橡木避风门扇',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    range: Object.freeze([0, 1.4]),
    speed: 2.1,
    phase: 0.0,
    pivot: staticVec3(MID_X + 12.5, FLOOR_Y, D_WALL + 0.5),
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '东侧石烟囱锻铁测风排烟旋转帽',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.25,
    phase: 0.0,
    pivot: staticVec3(162, CHIMNEY_TOP + 1, MID_Z + 0.5),
  }),
  Object.freeze({
    id: LANTERN_NODE,
    node: LANTERN_NODE,
    label: '背风木廊悬挂黄铜探照矿灯',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.13,
    speed: 1.65,
    phase: 0.35,
    pivot: staticVec3(MID_X + 0.5, FLOOR_Y + 44, PORCH_Z1 - 5),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_storm_door',
      kind: 'door',
      socket: 'sock_storm_door',
      node: DOOR_NODE,
      at: staticVec3(MID_X + 12.5, FLOOR_Y, D_WALL + 0.5),
    }),
    Object.freeze({
      id: 'port_cliff_hearth_stove',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_cliff_hearth_stove',
      at: staticVec3(140, FLOOR_Y + 10, MID_Z),
    }),
    Object.freeze({
      id: 'port_warm_stone_kang',
      kind: 'rest',
      socket: 'sock_warm_stone_kang',
      at: staticVec3(133, FLOOR_Y + 10, 41),
    }),
    Object.freeze({
      id: 'port_dry_gear_chest',
      kind: 'storage',
      socket: 'sock_dry_gear_chest',
      at: staticVec3(42, FLOOR_Y + 8, 87),
      slots: 18,
      accepts: Object.freeze(['dried_rations', 'firewood', 'dry_boots', 'mining_lanterns']),
    }),
    Object.freeze({
      id: 'port_cliff_drip_trough',
      kind: 'water',
      socket: 'sock_cliff_drip_trough',
      at: staticVec3(17, 14, 84),
    }),
    Object.freeze({
      id: 'port_cliff_searchlight',
      kind: 'light',
      socket: 'sock_cliff_searchlight',
      node: LANTERN_NODE,
      at: staticVec3(MID_X + 0.5, FLOOR_Y + 38, PORCH_Z1 - 5),
    }),
    Object.freeze({
      id: 'port_patrol_journal',
      kind: 'text',
      socket: 'sock_patrol_journal',
      at: staticVec3(MID_X, FLOOR_Y + 14, 52),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '岩壁避风棚',
  nameEn: 'Rock-Wall Leeward Slate Shelter',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  familyId: 'deepwell_cliff_lee_shelter',
  variantId: 'p4s2_camp_cliff_lee_shelter',
  voxelSize: VS,
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(26 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  const cells = g.cells;
  const strideY = g._strideY ?? gx * gz;
  const strideZ = g._strideZ ?? gx;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let y = 0; y < gy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < gz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < gx; x += 1) {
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
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel, opts = {}) {
  const { alignY = 'bottom', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.76,
    metalness: 0.24,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] -= ox;
      pos[i + 1] -= oy;
      pos[i + 2] -= oz;
    }
    buf.name = buf.materialKey || name;
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function blockPaint(kind, baseHex, sx = 2, sy = 2, sz = 2, extra = null) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => {
    const bx = Math.floor(x / sx) * sx;
    const by = Math.floor(y / sy) * sy;
    const bz = Math.floor(z / sz) * sz;
    let c = fn(bx, by, bz);
    if (extra) c = extra(c, x, y, z);
    return c;
  };
}

function addWallMinerLantern(g, x, y, z, dxWall, dzWall, ironDark, copperLamp, emberGlow) {
  const x0 = Math.min(x, x + dxWall);
  const x1 = Math.max(x, x + dxWall);
  const z0 = Math.min(z, z + dzWall);
  const z1 = Math.max(z, z + dzWall);
  g.box(x0, y + 4, z0, x1, y + 5, z1, ironDark);
  g.box(x - 1, y + 3, z - 1, x + 2, y + 3, z + 2, copperLamp);
  g.box(x - 1, y - 3, z - 1, x + 2, y - 2, z + 2, ironDark);
  g.box(x - 1, y - 2, z - 1, x - 1, y + 3, z - 1, ironDark);
  g.box(x + 2, y - 2, z + 2, x + 2, y + 3, z + 2, ironDark);
  g.box(x, y - 1, z, x + 1, y + 2, z + 1, emberGlow, 'emissive_glow');
}

function carveStormWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 4 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 4;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zOut3 = zWall + dirZ * 3;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Deep slate stone sill & timber storm shutters/jambs
  g.box(wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zOut3, pal.cliffLight);
  g.box(wx - halfW - 3, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.timberDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 3, wy + height + 1, zOut2, pal.timberDark);
  g.box(wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 3, zOut3, pal.cliffDark);
  // Iron storm mullion bars
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.ironDark);
  g.box(wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.ironDark);

  windowDefs.push({
    id,
    axis: 'z',
    x0: wx - halfW + 1,
    x1: wx + halfW - 1,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: zWall - dirZ,
    z1: zWall - dirZ,
  });
}

function carveStormWindowX(g, wz, wy, xWall, dirX, halfW, height, pal, windowDefs, id) {
  const xIn0 = dirX > 0 ? xWall - 4 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 4;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xOut3 = xWall + dirX * 3;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  g.box(xWall, wy - 2, wz - halfW - 3, xOut3, wy - 1, wz + halfW + 3, pal.cliffLight);
  g.box(xWall, wy, wz - halfW - 3, xOut2, wy + height + 1, wz - halfW - 1, pal.timberDark);
  g.box(xWall, wy, wz + halfW + 1, xOut2, wy + height + 1, wz + halfW + 3, pal.timberDark);
  g.box(xWall, wy + height + 1, wz - halfW - 3, xOut3, wy + height + 3, wz + halfW + 3, pal.cliffDark);
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.ironDark);
  g.box(xWall, wy + Math.floor(height * 0.5), wz - halfW, xOut1, wy + Math.floor(height * 0.5), wz + halfW, pal.ironDark);

  windowDefs.push({
    id,
    axis: 'x',
    x0: xWall - dirX,
    x1: xWall - dirX,
    y0: wy + 1,
    y1: wy + height - 1,
    z0: wz - halfW + 1,
    z1: wz + halfW - 1,
  });
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "cliff_drip_catchment_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1055,
    spillRimY: 1.1875,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "cliff_drip_catchment_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.5938,
          y: 1.1875,
          z: -1.0938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.225,
      }),
      Object.freeze({
        id: "cliff_drip_catchment_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.5938,
          y: 1.3375,
          z: -2.4438,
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
  Object.freeze({
    id: "eave_slate_gutter_spout",
    closedShell: true,
    initialMass: 0,
    capacityL: 35,
    spillRimY: 3.8125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "eave_slate_gutter_spout_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.4219,
          y: 3.8125,
          z: -1.0001,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.175,
      }),
      Object.freeze({
        id: "eave_slate_gutter_spout_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.4219,
          y: 3.9625,
          z: -1.0688,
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
    id: "cliff_drip_catchment_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4.5938,
      y: 1.4375,
      z: -1.0938,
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
  let assetId = id;
  let buildCtx = ctx;
  if (id && typeof id === 'object') {
    buildCtx = id;
    assetId = entryId;
  }

  const lodLevel = buildCtx?.lodLevel ?? buildCtx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  const cliffDamp = (c, x, y) => {
    const h = Math.min(1, y / 28);
    const wave = ((x >> 3) & 3) * 0.015;
    return shadeColorHex(c, 0.82 + 0.18 * h + wave);
  };
  const eaveShade = (c, x, y) => {
    const under = y <= PLATE_Y ? Math.max(0, 1 - (PLATE_Y - y) / 16) : 0;
    const band = ((x >> 3) & 3) * 0.014;
    return shadeColorHex(c, 1.0 - 0.14 * under + band);
  };
  const roofWeather = (c, x, _y, z) => {
    const slope = Math.min(1, Math.abs(z - RIDGE_Z) / 86);
    const vein = ((x >> 3) & 3) * 0.018;
    return shadeColorHex(c, 0.90 + 0.12 * slope + vein);
  };

  // Immediate painted surface palette with 6.25cm weathering & high color richness
  const cliffDark = blockPaint('ashlar', 0x343b43, 1, 1, 1, cliffDamp);
  const cliffMid = blockPaint('ashlar', 0x525861, 1, 1, 1, eaveShade);
  const cliffLight = blockPaint('ashlar', 0x767e87, 1, 1, 1, eaveShade);
  const slateRoof = blockPaint('tile', 0x3d4650, 2, 1, 2, roofWeather);
  const slateTrim = blockPaint('tile', 0x5c6670, 2, 1, 2, roofWeather);
  const lichenStone = blockPaint('ashlar', 0x4b5b4e, 1, 1, 1, cliffDamp);
  const timberDark = paint('timber', 0x443022);
  const timberMid = paint('timber', 0x674931);
  const timberWarm = paint('timber', 0x876242);
  const timberEnd = paint('endgrain', 0x443022);
  const blanketWool = paint('fur', 0xbab09b);
  const blanketRed = paint('silk', 0x8a3b30);
  const ironDark = paint('metal', 0x2b3036);
  const copperLamp = paint('metal', 0xb07540);
  const glazeMug = paint('glaze', 0x4d7e85);
  const emberGlow = 0xffa63d;
  const wardRune = 0x5ce6c8;

  const pal = {
    cliffDark,
    cliffMid,
    cliffLight,
    slateRoof,
    slateTrim,
    lichenStone,
    timberDark,
    timberMid,
    timberWarm,
    timberEnd,
    blanketWool,
    blanketRed,
    ironDark,
    copperLamp,
    glazeMug,
  };

  const windowDefs = [];

  // 1. Solid Grounded Cliff-Slate Plinth & Leeward Veranda Platform (y = 0..FLOOR_Y-1)
  g.box(A - 5, 0, C - 5, B + 5, 4, PORCH_Z1 + 3, cliffDark);
  g.box(A - 3, 5, C - 3, B + 3, FLOOR_Y - 2, PORCH_Z1 + 1, cliffMid);
  g.box(A - 4, FLOOR_Y - 1, C - 4, B + 4, FLOOR_Y - 1, PORCH_Z1 + 3, cliffLight);
  // Warm planked timber floor inside shelter & veranda
  g.box(A + 4, FLOOR_Y - 1, C + 4, B - 4, FLOOR_Y - 1, PORCH_Z1 - 1, timberMid);

  // Smooth 1:2 rise/run stepped cliff-stone entrance stairs down to y = 0 (z = 139..151)
  for (let s = 0; s < 6; s += 1) {
    const stepTop = FLOOR_Y - 2 - s * 2;
    const z0 = PORCH_Z1 + 3 + s * 2;
    const z1 = z0 + 1;
    g.box(MID_X - 17, 0, z0, MID_X + 17, Math.max(0, stepTop), z1, s % 2 === 0 ? cliffLight : cliffMid);
  }
  // Flanking stone cheek walls on front stairs
  g.box(MID_X - 21, 0, PORCH_Z1 + 3, MID_X - 18, FLOOR_Y + 3, PORCH_Z1 + 14, cliffDark);
  g.box(MID_X + 18, 0, PORCH_Z1 + 3, MID_X + 21, FLOOR_Y + 3, PORCH_Z1 + 14, cliffDark);
  g.box(MID_X - 21, FLOOR_Y + 4, PORCH_Z1 + 3, MID_X - 18, FLOOR_Y + 4, PORCH_Z1 + 14, cliffLight);
  g.box(MID_X + 18, FLOOR_Y + 4, PORCH_Z1 + 3, MID_X + 21, FLOOR_Y + 4, PORCH_Z1 + 14, cliffLight);

  // 2. Heavy Ashlar Stone Walls with Timber Tie-Courses (4 complete facades)
  const WALL_T = 4;
  // Lower lichen-touched stone dado (y = FLOOR_Y..FLOOR_Y+18)
  g.box(A, FLOOR_Y, C, B, FLOOR_Y + 18, C + WALL_T, cliffDark);
  g.box(A, FLOOR_Y, D_WALL - WALL_T, B, FLOOR_Y + 18, D_WALL, cliffDark);
  g.box(A, FLOOR_Y, C, A + WALL_T, FLOOR_Y + 18, D_WALL, lichenStone);
  g.box(B - WALL_T, FLOOR_Y, C, B, FLOOR_Y + 18, D_WALL, cliffDark);
  // Belt course
  g.box(A - 1, FLOOR_Y + 19, C - 1, B + 1, FLOOR_Y + 21, C + WALL_T, cliffLight);
  g.box(A - 1, FLOOR_Y + 19, D_WALL - WALL_T, B + 1, FLOOR_Y + 21, D_WALL + 1, cliffLight);
  g.box(A - 1, FLOOR_Y + 19, C - 1, A + WALL_T, FLOOR_Y + 21, D_WALL + 1, cliffLight);
  g.box(B - WALL_T, FLOOR_Y + 19, C - 1, B + 1, FLOOR_Y + 21, D_WALL + 1, cliffLight);
  // Upper cliff-ashlar walls (y = FLOOR_Y+22..PLATE_Y)
  g.box(A, FLOOR_Y + 22, C, B, PLATE_Y, C + WALL_T, cliffMid);
  g.box(A, FLOOR_Y + 22, D_WALL - WALL_T, B, PLATE_Y, D_WALL, cliffMid);
  g.box(A, FLOOR_Y + 22, C, A + WALL_T, PLATE_Y, D_WALL, cliffMid);
  g.box(B - WALL_T, FLOOR_Y + 22, C, B, PLATE_Y, D_WALL, cliffMid);
  // Heavy timber corner quoins & eave ring beam
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 1, FLOOR_Y, cz - 1, cx + 1, PLATE_Y, cz + 1, timberDark);
  }
  g.box(A - 1, PLATE_Y - 3, C - 1, B + 1, PLATE_Y, C + 1, timberDark);
  g.box(A - 1, PLATE_Y - 3, D_WALL - 1, B + 1, PLATE_Y, D_WALL + 1, timberDark);
  g.box(A - 1, PLATE_Y - 3, C - 1, A + 1, PLATE_Y, D_WALL + 1, timberDark);
  g.box(B - 1, PLATE_Y - 3, C - 1, B + 1, PLATE_Y, D_WALL + 1, timberDark);

  // Rear (-Z) Windward Stepped Stone Buttresses & Side Corner Pilasters via ArchitecturalRelief
  const rearFrame = wallFrame(g, 'rear', C);
  for (const bx of [A + 20, MID_X, B - 20]) {
    steppedPier(rearFrame, {
      center: bx,
      base: 0,
      spring: FLOOR_Y + 38,
      half: 4,
      stone: cliffDark,
      trim: cliffLight,
    });
  }
  const westFrame = wallFrame(g, 'left', A);
  const eastFrame = wallFrame(g, 'right', B);
  for (const bz of [C + 5, D_WALL - 5]) {
    steppedPier(westFrame, {
      center: bz,
      base: FLOOR_Y,
      spring: PLATE_Y - 4,
      half: 3,
      stone: cliffDark,
      trim: cliffLight,
    });
    steppedPier(eastFrame, {
      center: bz,
      base: FLOOR_Y,
      spring: PLATE_Y - 4,
      half: 3,
      stone: cliffDark,
      trim: cliffLight,
    });
  }
  // Wind-deflector stone parapet lip along rear eave
  g.box(A - 4, PLATE_Y, C - 4, B + 4, PLATE_Y + 6, C, cliffLight);

  // 3. Leeward Front Timber Colonnade Veranda (+Z, z = D_WALL..PORCH_Z1)
  const verandaPostsX = [A + 4, MID_X - 23, MID_X + 23, B - 4];
  for (const px of verandaPostsX) {
    g.box(px - 3, FLOOR_Y, PORCH_Z1 - 4, px + 3, FLOOR_Y + 5, PORCH_Z1 + 1, cliffLight);
    g.box(px - 1, FLOOR_Y + 5, PORCH_Z1 - 3, px + 1, PLATE_Y - 8, PORCH_Z1, timberDark);
    // Diagonal timber knee-brace back toward main wall
    g.box(px - 1, PLATE_Y - 15, PORCH_Z1 - 8, px + 1, PLATE_Y - 10, PORCH_Z1 - 3, timberMid);
  }
  // Front veranda header beam, exposed rafter ends & railing flanks
  g.box(A + 1, PLATE_Y - 10, PORCH_Z1 - 4, B - 1, PLATE_Y - 6, PORCH_Z1 + 1, timberDark);
  for (let rx = A + 2; rx <= B - 2; rx += 12) {
    g.box(rx, PLATE_Y - 9, PORCH_Z1 + 1, rx + 2, PLATE_Y - 7, PORCH_Z1 + 4, timberEnd);
  }
  g.box(A + 4, FLOOR_Y + 10, PORCH_Z1 - 3, MID_X - 23, FLOOR_Y + 13, PORCH_Z1, timberWarm);
  g.box(MID_X + 23, FLOOR_Y + 10, PORCH_Z1 - 3, B - 4, FLOOR_Y + 13, PORCH_Z1, timberWarm);
  // Veranda side knee walls
  g.box(A + 3, FLOOR_Y, D_WALL + 1, A + 5, FLOOR_Y + 13, PORCH_Z1 - 3, cliffDark);
  g.box(B - 5, FLOOR_Y, D_WALL + 1, B - 3, FLOOR_Y + 13, PORCH_Z1 - 3, cliffDark);

  // Carved Stone Arch Relief & Flanking Corner Piers on the Main Front Portal (+Z wall)
  const frontFrame = wallFrame(g, 'front', D_WALL + 1);
  for (const px of [A + 5, B - 5]) {
    steppedPier(frontFrame, {
      center: px,
      base: FLOOR_Y,
      spring: PLATE_Y - 4,
      half: 3,
      stone: cliffDark,
      trim: cliffLight,
    });
  }
  archRing(frontFrame, {
    center: MID_X,
    spring: FLOOR_Y + 28,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: cliffLight,
    joint: cliffDark,
    key: copperLamp,
  });

  // Engraved Cliff-Safe Ward Rune Core (>= 2x2x2 emissive_rune) above front portal arch
  g.box(MID_X - 4, FLOOR_Y + 44, D_WALL, MID_X + 4, FLOOR_Y + 51, D_WALL + 3, cliffDark);
  g.box(MID_X - 1, FLOOR_Y + 46, D_WALL + 1, MID_X + 1, FLOOR_Y + 49, D_WALL + 3, wardRune, 'emissive_rune');

  // Clear Main Entry Doorway (1.625m wide x 2.375m tall, 100% unobstructed)
  g.clearBox(MID_X - 13, FLOOR_Y, D_WALL - 8, MID_X + 13, FLOOR_Y + 38, D_WALL + 4);
  g.box(MID_X - 15, FLOOR_Y, D_WALL - 4, MID_X - 14, FLOOR_Y + 40, D_WALL + 1, timberDark);
  g.box(MID_X + 14, FLOOR_Y, D_WALL - 4, MID_X + 15, FLOOR_Y + 40, D_WALL + 1, timberDark);
  g.box(MID_X - 15, FLOOR_Y + 39, D_WALL - 4, MID_X + 15, FLOOR_Y + 42, D_WALL + 1, timberDark);

  // 4. Aerodynamic Asymmetric Rock-Shedding Slate Roof (offset ridge at z = RIDGE_Z = 54)
  // Rear windward slope (z = C-5 .. RIDGE_Z)
  for (let z = C - 5; z <= RIDGE_Z; z += 1) {
    const frac = (z - (C - 5)) / (RIDGE_Z - (C - 5));
    const ry = PLATE_Y - 3 + Math.round(frac * (RIDGE_Y - (PLATE_Y - 3)));
    const col = z % 6 === 0 ? slateTrim : slateRoof;
    g.box(A - 5, ry, z, B + 5, ry + 3, z, col);
    // Stone roof-weight boulders along alternating windward courses
    if (z % 10 === 0 && z > C && z < RIDGE_Z - 3) {
      for (const bx of [A + 15, MID_X - 23, MID_X + 23, B - 15]) {
        g.box(bx - 3, ry + 4, z - 1, bx + 3, ry + 5, z + 1, cliffLight);
      }
    }
  }
  // Forward leeward long rock-shedding slope covering main hall + veranda (z = RIDGE_Z .. PORCH_Z1 + 4)
  for (let z = RIDGE_Z; z <= PORCH_Z1 + 4; z += 1) {
    const frac = (z - RIDGE_Z) / (PORCH_Z1 + 4 - RIDGE_Z);
    const ry = RIDGE_Y - Math.round(frac * (RIDGE_Y - (PLATE_Y - 10)));
    const col = z % 8 === 0 ? timberDark : z % 4 === 0 ? slateTrim : slateRoof;
    g.box(A - 5, ry, z, B + 5, ry + 3, z, col);
  }
  // Fill East & West Asymmetric Gable Triangles
  for (let z = C; z <= D_WALL; z += 1) {
    let roofY;
    if (z <= RIDGE_Z) {
      const frac = (z - (C - 5)) / (RIDGE_Z - (C - 5));
      roofY = PLATE_Y - 3 + Math.round(frac * (RIDGE_Y - (PLATE_Y - 3)));
    } else {
      const frac = (z - RIDGE_Z) / (PORCH_Z1 + 4 - RIDGE_Z);
      roofY = RIDGE_Y - Math.round(frac * (RIDGE_Y - (PLATE_Y - 10)));
    }
    if (roofY > PLATE_Y) {
      g.box(A, PLATE_Y, z, A + 3, roofY, z, cliffMid);
      g.box(B - 3, PLATE_Y, z, B, roofY, z, cliffMid);
    }
  }
  // Heavy Ridge Beam & Interior Tie-Beams
  g.box(A - 7, RIDGE_Y, RIDGE_Z - 3, B + 7, RIDGE_Y + 4, RIDGE_Z + 3, timberDark);
  for (const bx of [A + 33, MID_X, B - 33]) {
    g.box(bx - 1, PLATE_Y - 4, C + 3, bx + 1, PLATE_Y - 1, D_WALL - 3, timberDark);
  }

  // 5. Eight Deep-Framed Storm-Glass Windows Across All 4 Facades
  carveStormWindowZ(g, A + 23, FLOOR_Y + 23, D_WALL, 1, 6, 14, pal, windowDefs, 'win_front_w');
  carveStormWindowZ(g, B - 23, FLOOR_Y + 23, D_WALL, 1, 6, 14, pal, windowDefs, 'win_front_e');
  carveStormWindowZ(g, A + 41, FLOOR_Y + 28, C, -1, 6, 12, pal, windowDefs, 'win_rear_w');
  carveStormWindowZ(g, B - 41, FLOOR_Y + 28, C, -1, 6, 12, pal, windowDefs, 'win_rear_e');
  carveStormWindowX(g, C + 26, FLOOR_Y + 26, A, -1, 6, 14, pal, windowDefs, 'win_west_n');
  carveStormWindowX(g, D_WALL - 26, FLOOR_Y + 26, A, -1, 6, 14, pal, windowDefs, 'win_west_s');
  carveStormWindowX(g, C + 18, FLOOR_Y + 26, B, 1, 5, 14, pal, windowDefs, 'win_east_n');
  carveStormWindowX(g, D_WALL - 18, FLOOR_Y + 26, B, 1, 5, 14, pal, windowDefs, 'win_east_s');

  // 6. Exterior West (-X): Dry-Carved Cliff-Drip Water-Catching Stone Trough & Slate Gutter Spout
  // Grounded catchment masonry plinth & basin rim (x = 8..25, z = 38..95, ZERO static water voxels!)
  g.box(8, 0, 38, A - 1, 6, 95, cliffDark);
  g.box(8, 7, 38, A - 1, 18, 95, lichenStone);
  g.box(8, 18, 38, A - 1, 19, 95, cliffLight);
  // Carve dry interior cavity (x = 12..22, y = 9..19, z = 42..91)
  g.clearBox(12, 9, 42, 22, 19, 91);
  // Dark slate trough floor at y = 8
  g.box(12, 8, 42, 22, 8, 91, cliffDark);

  // Elevated Slate Eave Drip-Gutter Spout at y = 56..61, z = 61..74 (dry-carved trough)
  g.box(15, 56, 61, A, 60, 74, cliffDark);
  g.clearBox(15, 59, 64, A - 1, 61, 72);
  g.box(20, 52, 63, A - 1, 55, 65, timberDark);
  g.box(20, 52, 70, A - 1, 55, 73, timberDark);

  // 7. Exterior East (+X): Grounded Stone Hearth Chimney Stack & Split-Firewood Niche
  // Massive battered stone chimney breast rising cleanly through slate roof to CHIMNEY_TOP (113)
  g.box(B, 0, MID_Z - 14, 172, FLOOR_Y + 15, MID_Z + 14, cliffDark);
  g.box(B, FLOOR_Y + 16, MID_Z - 12, 169, PLATE_Y, MID_Z + 12, cliffMid);
  g.box(B + 1, PLATE_Y + 1, MID_Z - 9, 168, CHIMNEY_TOP - 4, MID_Z + 9, cliffDark);
  g.box(B, CHIMNEY_TOP - 3, MID_Z - 10, 169, CHIMNEY_TOP, MID_Z + 10, cliffLight);
  // Covered split-firewood rack grounded south of chimney (x = B+1..166, z = 84..108)
  g.box(B + 1, 0, 84, 166, 5, 108, cliffDark);
  g.box(B + 1, 6, 86, 165, 7, 106, timberDark);
  for (let ly = 8; ly <= 19; ly += 3) {
    for (let lz = 87; lz <= 104; lz += 4) {
      g.box(B + 3, ly, lz, 164, ly + 1, lz + 2, (ly + lz) % 2 === 0 ? timberWarm : timberMid);
    }
  }
  g.box(B + 1, 22, 84, 166, 24, 108, slateRoof);

  // 8. Walkable Interior: East Stone Fireplace, Warm Stone Kang, West Bunk, Table & Dry-Gear Chest
  // East Masonry Fireplace & Recessed Glowing Ember Core (`emissive_glow`)
  g.box(B - 15, FLOOR_Y, MID_Z - 12, B - 3, FLOOR_Y + 33, MID_Z + 12, cliffDark);
  g.box(B - 17, FLOOR_Y + 23, MID_Z - 13, B - 3, FLOOR_Y + 26, MID_Z + 13, cliffLight);
  g.clearBox(B - 15, FLOOR_Y + 3, MID_Z - 6, B - 6, FLOOR_Y + 19, MID_Z + 6);
  // Hearth floor & glowing charcoal/ember bed
  g.box(B - 14, FLOOR_Y, MID_Z - 6, B - 5, FLOOR_Y + 2, MID_Z + 6, cliffDark);
  g.box(B - 12, FLOOR_Y + 3, MID_Z - 3, B - 8, FLOOR_Y + 5, MID_Z + 3, emberGlow, 'emissive_glow');
  // Iron stew-pot crane & kettle suspended inside hearth
  g.box(B - 12, FLOOR_Y + 13, MID_Z - 2, B - 8, FLOOR_Y + 18, MID_Z + 2, ironDark);
  g.box(B - 10, FLOOR_Y + 18, MID_Z, B - 9, FLOOR_Y + 22, MID_Z, ironDark);

  // Flue-Heated Warm Stone Kang Sleeping Platform (North-East corner)
  g.box(123, FLOOR_Y, 28, 146, FLOOR_Y + 8, 54, cliffMid);
  g.box(123, FLOOR_Y + 9, 28, 146, FLOOR_Y + 9, 54, cliffLight);
  g.box(125, FLOOR_Y + 10, 31, 143, FLOOR_Y + 12, 51, blanketWool);
  g.box(127, FLOOR_Y + 12, 32, 142, FLOOR_Y + 13, 45, blanketRed);

  // West Folding Timber Expedition Bunk (North-West corner)
  g.box(33, FLOOR_Y, 28, 56, FLOOR_Y + 6, 56, timberDark);
  g.box(35, FLOOR_Y + 7, 29, 55, FLOOR_Y + 10, 55, blanketWool);
  g.box(36, FLOOR_Y + 10, 31, 54, FLOOR_Y + 12, 44, blanketRed);

  // Iron-Bound Dry-Gear & Ration Storage Chest (South-West interior)
  g.box(33, FLOOR_Y, 79, 51, FLOOR_Y + 10, 97, timberDark);
  g.box(33, FLOOR_Y + 11, 79, 51, FLOOR_Y + 13, 97, timberWarm);
  g.box(33, FLOOR_Y + 3, 79, 51, FLOOR_Y + 4, 97, ironDark);
  g.box(50, FLOOR_Y + 8, 86, 52, FLOOR_Y + 12, 91, copperLamp);

  // Center-Rear Expedition Map & Ration Table + Patrol Veteran's Journal
  g.box(74, FLOOR_Y, 46, 102, FLOOR_Y + 10, 56, timberMid);
  g.box(72, FLOOR_Y + 11, 44, 105, FLOOR_Y + 13, 59, timberWarm);
  g.box(84, FLOOR_Y + 14, 49, 92, FLOOR_Y + 15, 55, blanketWool);
  g.box(96, FLOOR_Y + 14, 47, 99, FLOOR_Y + 17, 50, glazeMug);
  // Low timber bench on north side of table
  g.box(77, FLOOR_Y, 35, 100, FLOOR_Y + 6, 40, timberDark);

  // Flush-Connected Interior Hanging Miner Lanterns suspended from tie-beams (ZERO detached cells)
  for (const lx of [A + 33, B - 33]) {
    g.box(lx, FLOOR_Y + 44, MID_Z, lx, PLATE_Y - 1, MID_Z, ironDark);
    g.box(lx - 2, FLOOR_Y + 42, MID_Z - 2, lx + 2, FLOOR_Y + 44, MID_Z + 2, copperLamp);
    g.box(lx - 1, FLOOR_Y + 38, MID_Z - 1, lx + 1, FLOOR_Y + 41, MID_Z + 1, emberGlow, 'emissive_glow');
    g.box(lx - 2, FLOOR_Y + 36, MID_Z - 2, lx + 2, FLOOR_Y + 37, MID_Z + 2, ironDark);
  }

  // 9. Exterior Caged Copper Cliff Miner Lanterns (`emissive_glow`, flush-connected)
  addWallMinerLantern(g, MID_X - 23, FLOOR_Y + 31, PORCH_Z1 + 1, 0, -3, ironDark, copperLamp, emberGlow);
  addWallMinerLantern(g, MID_X + 23, FLOOR_Y + 31, PORCH_Z1 + 1, 0, -3, ironDark, copperLamp, emberGlow);
  addWallMinerLantern(g, MID_X, FLOOR_Y + 33, C - 3, 0, 3, ironDark, copperLamp, emberGlow);
  addWallMinerLantern(g, A - 3, FLOOR_Y + 33, MID_Z, 3, 0, ironDark, copperLamp, emberGlow);

  // Measure actual occupied bounds for exact channel & kinetic alignment
  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 10. Eight Deep-Framed Storm-Glass Window Panes (positive 2-tuple size)
  const glassPanes = Object.freeze(
    windowDefs.map((w) => {
      const mx = (w.x0 + w.x1 + 1) * 0.5;
      const my = (w.y0 + w.y1 + 1) * 0.5;
      const mz = (w.z0 + w.z1 + 1) * 0.5;
      const widthM = r4((w.axis === 'z' ? w.x1 - w.x0 + 1 : w.z1 - w.z0 + 1) * VS);
      const heightM = r4((w.y1 - w.y0 + 1) * VS);
      return Object.freeze({
        id: w.id,
        position: Object.freeze([toX(mx), toY(my), toZ(mz)]),
        size: Object.freeze([widthM, heightM]),
        rotation: Object.freeze([0, w.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xd9e8f0,
        opacity: 0.44,
      });
    })
  );

  // 11. Eight Waxed-Canvas Windbreak Curtains & Expedition Pennants (clothParts, positive 2-tuple size)
  const clothSpecs = [
    { id: 'veranda_canvas_w', x: A + 20, y: PLATE_Y - 10, z: PORCH_Z1 + 1.0, w: 0.78, h: 1.65, tint: 0x8f7e5e, rotY: 0, pin: 'top', phase: 0.0 },
    { id: 'veranda_canvas_e', x: B - 20, y: PLATE_Y - 10, z: PORCH_Z1 + 1.0, w: 0.78, h: 1.65, tint: 0x8f7e5e, rotY: 0, pin: 'top', phase: 0.7 },
    { id: 'portal_wind_curtain_w', x: MID_X - 8, y: FLOOR_Y + 37, z: D_WALL + 1.0, w: 0.52, h: 1.75, tint: 0x8a3b30, rotY: 0, pin: 'top', phase: 1.2 },
    { id: 'portal_wind_curtain_e', x: MID_X + 8, y: FLOOR_Y + 37, z: D_WALL + 1.0, w: 0.52, h: 1.75, tint: 0x8a3b30, rotY: 0, pin: 'top', phase: 1.9 },
    { id: 'rear_storm_flap_w', x: A + 41, y: PLATE_Y - 5, z: C - 1.8, w: 0.68, h: 1.2, tint: 0x4c5d4b, rotY: 0, pin: 'top', phase: 0.5 },
    { id: 'rear_storm_flap_e', x: B - 41, y: PLATE_Y - 5, z: C - 1.8, w: 0.68, h: 1.2, tint: 0x4c5d4b, rotY: 0, pin: 'top', phase: 1.5 },
    { id: 'ridge_flag_w', x: A - 6, y: RIDGE_Y + 1, z: RIDGE_Z, w: 0.86, h: 0.46, tint: 0x8a3b30, rotY: 0, pin: 'left', phase: 0.3 },
    { id: 'ridge_flag_e', x: B + 6, y: RIDGE_Y + 1, z: RIDGE_Z, w: 0.86, h: 0.46, tint: 0xb07540, rotY: 0, pin: 'left', phase: 1.6 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([
          toX(cp.x),
          r4(cp.pin === 'top' ? toY(cp.y) - cp.h * 0.5 : toY(cp.y)),
          toZ(cp.z),
        ]),
        size: Object.freeze([cp.w, cp.h]),
        rotation: Object.freeze([0, cp.rotY, 0]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.085,
        phase: cp.phase,
      })
    )
  );

  // 12. Strict v2 waterLayout inside the dry-carved West cliff-drip catchment trough & slate gutter
  

  // 13. Build 3 Separable Kinetic Sub-Meshes (zero double-offset, worldMinY >= 0)
  // Sub-mesh A: Hinged Heavy Iron-Strapped Storm Door Leaf (pivoted at right jamb, localMinY === 0)
  const doorGrid = new VoxelCraftGrid(23, 36, 4, { voxelSizeMeters: VS });
  doorGrid.box(0, 0, 0, 22, 35, 3, timberDark);
  doorGrid.box(2, 2, 1, 20, 33, 3, timberMid);
  doorGrid.box(0, 6, 0, 22, 8, 3, ironDark);
  doorGrid.box(0, 27, 0, 22, 29, 3, ironDark);
  doorGrid.box(2, 15, 3, 5, 19, 3, copperLamp);
  const doorPivot = Object.freeze([toX(MID_X + 12.5), toY(FLOOR_Y), toZ(D_WALL + 0.5)]);

  // Sub-mesh B: Rotary Forged-Iron Chimney Draft Wind-Vane (seated atop chimney cap at y = CHIMNEY_TOP + 1)
  const vaneGrid = new VoxelCraftGrid(15, 10, 15, { voxelSizeMeters: VS });
  vaneGrid.box(5, 0, 5, 9, 8, 9, ironDark);
  vaneGrid.box(4, 8, 4, 10, 9, 10, copperLamp);
  vaneGrid.box(1, 3, 6, 13, 6, 8, ironDark);
  vaneGrid.box(6, 3, 1, 8, 6, 13, ironDark);
  vaneGrid.box(1, 4, 5, 3, 5, 5, copperLamp);
  vaneGrid.box(11, 4, 9, 13, 5, 9, copperLamp);
  const vanePivot = Object.freeze([toX(162), toY(CHIMNEY_TOP + 1), toZ(MID_Z + 0.5)]);

  // Sub-mesh C: Swaying Brass Veranda Searchlight Lantern (top-pivoted under veranda lintel)
  const lanternGrid = new VoxelCraftGrid(8, 13, 8, { voxelSizeMeters: VS });
  lanternGrid.box(3, 9, 3, 4, 12, 4, ironDark);
  lanternGrid.box(1, 8, 1, 6, 8, 6, copperLamp);
  lanternGrid.box(2, 4, 2, 5, 7, 5, emberGlow, 'emissive_glow');
  lanternGrid.box(1, 1, 1, 6, 3, 6, ironDark);
  lanternGrid.box(3, 0, 3, 4, 0, 4, copperLamp);
  const lanternPivot = Object.freeze([toX(MID_X + 0.5), toY(FLOOR_Y + 44), toZ(PORCH_Z1 - 5)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: doorPivot }),
    Object.freeze({ ...kineticParts[1], pivot: vanePivot }),
    Object.freeze({ ...kineticParts[2], pivot: lanternPivot }),
  ]);

  buildCtx?.inspectGrid?.(g, 'root');
  const handle = finish(assetId, g, { ...buildCtx, lodLevel }, {
    roughness: 0.84,
    metalness: 0.2,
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

  const doorNode = buildKineticSubNode(DOOR_NODE, doorGrid, doorPivot, lodLevel, {
    alignX: 'right',
    alignY: 'bottom',
  });
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel, {
    alignY: 'bottom',
  });
  const lanternNode = buildKineticSubNode(LANTERN_NODE, lanternGrid, lanternPivot, lodLevel, {
    alignY: 'top',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    doorNode,
    vaneNode,
    lanternNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    const found = handle.object3D.children.find((c) => c?.name === targetName);
    if (found) return found;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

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
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,7.125,8.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.15,"hz":3.4,"floorY":0,"ceiling":6.0562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
