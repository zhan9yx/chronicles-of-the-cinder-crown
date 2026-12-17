/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_darkriver_siphon_sluice.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_str_darkriver_siphon_sluice` (暗河潜道闸门 / Subterranean River Siphon Sluice Gate).
 *
 * Subterranean dark-river hydraulic siphon sluice architecture:
 * - Solid grounded basalt-and-limestone canal walls, stepped upstream flow-splitters, and
 *   flanking moss-lined inspection quays with stepped +Z approach stairs from y = 0
 *   (`groundOffsetY = 0`).
 * - Dual-level dry-carved dark-river canal (high-water upstream headbay on -Z, recessed
 *   low-water downstream tailbay on +Z) with flanged bronze siphon intake pipes arching over the
 *   weir, driven by strict v2 `waterLayout` (2 pools + 2 siphon discharge pour cascades, zero
 *   baked static water voxels).
 * - Twin basalt control towers bridged by a vaulted sluice arch (`archRing` on +Z and -Z faces)
 *   and riveted bronze gearhead gallery, with 8 iron-mullioned observation windows (`glassPanes`),
 *   8 waxed-canvas sluice warning banners and wind curtains (`clothParts`), flush-connected
 *   cyan depth-gauge rune pillars (`emissive_rune`) and amber sluice warning lanterns
 *   (`emissive_glow`), plus 3 separable pivot-centered kinetic sub-meshes (zero double-offset):
 *   aged-bronze portcullis sluice gate, spoked master hydraulic pressure handwheel, and rotating
 *   bronze siphon turbine impeller.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_darkriver_siphon_sluice';

const VS = 0.08; // 12.5 voxels/m
const W = 140; // 11.20m
const H = 104; // 8.32m
const D = 132; // 10.56m

const A = 18;
const B = 122;
const C = 16;
const D_WALL = 116;
const MID_X = 70;
const MID_Z = 66;

const CANAL_X0 = 48;
const CANAL_X1 = 92;
const TOWER_Z0 = 50;
const TOWER_Z1 = 80;

const QUAY_Y = 12; // 0.96m walkable inspection quay level
const PLATE_Y = 58; // 4.64m control tower eave plate
const RIDGE_Y = 74; // 5.92m control tower pitched roof ridge

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 70;
const CZ = 68;

const GATE_NODE = 'siphon_sluice_gate';
const WHEEL_NODE = 'hydraulic_valve_handwheel';
const TURBINE_NODE = 'siphon_turbine_impeller';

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
  grade: QUAY_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - QUAY_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sluice_west_inspection_quay',
      name: '暗河虹吸水闸西岸巡检与司闸石台',
      floor: 1,
      floorYMeters: r3(QUAY_Y * VS),
      boundsVoxels: Object.freeze({
        x0: A + 2,
        x1: CANAL_X0 - 2,
        y0: QUAY_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 4,
        z1: D_WALL - 4,
      }),
      walkable: true,
    }),
    Object.freeze({
      id: 'sluice_east_inspection_quay',
      name: '暗河虹吸水闸东岸水文与涡轮巡检台',
      floor: 1,
      floorYMeters: r3(QUAY_Y * VS),
      boundsVoxels: Object.freeze({
        x0: CANAL_X1 + 2,
        x1: B - 2,
        y0: QUAY_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 4,
        z1: D_WALL - 4,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'siphon_canal_main_arch',
      face: '+z',
      x0: CANAL_X0 + 4,
      x1: CANAL_X1 - 4,
      y0: QUAY_Y,
      y1: QUAY_Y + 32,
      z: TOWER_Z1,
      widthMeters: r3(36 * VS),
      heightMeters: r3(32 * VS),
      floorYMeters: r3(QUAY_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_hydraulic_handwheel',
    role: 'control',
    label: '旋转青铜水压手轮调节虹吸暗河闸口水压',
    approachLocal: Object.freeze({ position: staticPos(34, QUAY_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 62, TOWER_Z1 + 1) }),
    exitLocal: Object.freeze({ position: staticPos(34, QUAY_Y, 92) }),
  }),
  Object.freeze({
    id: 'sock_sluice_portcullis_gate',
    role: 'door',
    label: '起落青铜格栅虹吸水闸门板通行暗河潜道',
    approachLocal: Object.freeze({ position: staticPos(36, QUAY_Y, 94) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 24, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(36, QUAY_Y, 100) }),
  }),
  Object.freeze({
    id: 'sock_siphon_turbine_station',
    role: 'station',
    label: '检修暗河虹吸涡轮叶轮与青铜泄压管阀',
    approachLocal: Object.freeze({ position: staticPos(104, QUAY_Y, 86) }),
    contactLocal: Object.freeze({ position: staticPos(84, 15, 86) }),
    exitLocal: Object.freeze({ position: staticPos(106, QUAY_Y, 92) }),
  }),
  Object.freeze({
    id: 'sock_darkriver_water_gauge',
    role: 'water',
    label: '于暗河下游水池汲水并校核水位标尺',
    approachLocal: Object.freeze({ position: staticPos(102, QUAY_Y, 104) }),
    contactLocal: Object.freeze({ position: staticPos(88, 8, 104) }),
    exitLocal: Object.freeze({ position: staticPos(106, QUAY_Y, 108) }),
  }),
  Object.freeze({
    id: 'sock_sluice_tool_chest',
    role: 'storage',
    label: '开启司闸匠青铜扳手与密封填料储物箱',
    approachLocal: Object.freeze({ position: staticPos(36, QUAY_Y, 98) }),
    contactLocal: Object.freeze({ position: staticPos(26, QUAY_Y + 6, 98) }),
    exitLocal: Object.freeze({ position: staticPos(40, QUAY_Y, 102) }),
  }),
  Object.freeze({
    id: 'sock_depth_rune_pillars',
    role: 'light',
    label: '点亮暗河水位符文柱与闸口警示信号灯',
    approachLocal: Object.freeze({ position: staticPos(38, QUAY_Y, 108) }),
    contactLocal: Object.freeze({ position: staticPos(44, QUAY_Y + 12, 112) }),
    exitLocal: Object.freeze({ position: staticPos(36, QUAY_Y, 112) }),
  }),
  Object.freeze({
    id: 'sock_hydro_logbook',
    role: 'text',
    label: '翻阅暗河潜道退水时辰与水压水文志',
    approachLocal: Object.freeze({ position: staticPos(102, QUAY_Y, 98) }),
    contactLocal: Object.freeze({ position: staticPos(112, QUAY_Y + 10, 98) }),
    exitLocal: Object.freeze({ position: staticPos(98, QUAY_Y, 102) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_darkriver_siphon_sluice',
  variantId: 'p4s2_darkriver_siphon_sluice',
  storageProfile: Object.freeze({
    kind: 'sluice_keeper_tool_chest',
    slots: 16,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: GATE_NODE,
    node: GATE_NODE,
    label: '暗河涵洞青铜格栅升降虹吸水闸门板',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    range: Object.freeze([0, 1.35]),
    speed: 1.4,
    phase: 0.0,
    pivot: staticVec3(MID_X, 16, MID_Z),
  }),
  Object.freeze({
    id: WHEEL_NODE,
    node: WHEEL_NODE,
    label: '闸桥正中辐条青铜水压主手轮',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.15,
    phase: 0.0,
    pivot: staticVec3(MID_X, 62, TOWER_Z1 + 1),
  }),
  Object.freeze({
    id: TURBINE_NODE,
    node: TURBINE_NODE,
    label: '东侧虹吸泄水口青铜水力涡轮叶轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.75,
    phase: 0.2,
    pivot: staticVec3(84, 15, 86),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_hydraulic_handwheel',
      kind: 'control',
      socket: 'sock_hydraulic_handwheel',
      node: WHEEL_NODE,
      at: staticVec3(MID_X, 62, TOWER_Z1 + 1),
    }),
    Object.freeze({
      id: 'port_sluice_portcullis_gate',
      kind: 'door',
      socket: 'sock_sluice_portcullis_gate',
      node: GATE_NODE,
      at: staticVec3(MID_X, 16, MID_Z),
    }),
    Object.freeze({
      id: 'port_siphon_turbine_station',
      kind: 'station',
      domain: 'hydraulics',
      socket: 'sock_siphon_turbine_station',
      node: TURBINE_NODE,
      at: staticVec3(84, 15, 86),
    }),
    Object.freeze({
      id: 'port_darkriver_water_gauge',
      kind: 'water',
      socket: 'sock_darkriver_water_gauge',
      at: staticVec3(88, 8, 104),
    }),
    Object.freeze({
      id: 'port_sluice_tool_chest',
      kind: 'storage',
      socket: 'sock_sluice_tool_chest',
      at: staticVec3(26, QUAY_Y + 6, 98),
      slots: 16,
      accepts: Object.freeze(['bronze_keys', 'iron_chains', 'oil_flasks', 'sluice_gaskets']),
    }),
    Object.freeze({
      id: 'port_depth_rune_pillars',
      kind: 'light',
      socket: 'sock_depth_rune_pillars',
      at: staticVec3(44, QUAY_Y + 12, 112),
    }),
    Object.freeze({
      id: 'port_hydro_logbook',
      kind: 'text',
      socket: 'sock_hydro_logbook',
      at: staticVec3(112, QUAY_Y + 10, 98),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '暗河潜道闸门',
  nameEn: 'Subterranean River Siphon Sluice Gate',
  category: 'building',
  baseClass: 'SubterraneanSparseEnclaveBase',
  familyId: 'deepwell_darkriver_siphon_sluice',
  variantId: 'p4s2_darkriver_siphon_sluice',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(36 * VS),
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
    roughness: 0.68,
    metalness: 0.42,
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

function addSluiceLantern(g, x, y, z, dxWall, dzWall, ironDark, bronzeMid, warnGlow) {
  const x0 = Math.min(x, x + dxWall);
  const x1 = Math.max(x, x + dxWall);
  const z0 = Math.min(z, z + dzWall);
  const z1 = Math.max(z, z + dzWall);
  g.box(x0, y + 3, z0, x1, y + 4, z1, ironDark);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, bronzeMid);
  g.box(x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironDark);
  g.box(x - 1, y - 1, z - 1, x - 1, y + 2, z - 1, ironDark);
  g.box(x + 1, y - 1, z + 1, x + 1, y + 2, z + 1, ironDark);
  g.box(x, y, z, x + 1, y + 1, z + 1, warnGlow, 'emissive_glow');
}

function carveTowerWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 3 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 3;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  g.box(wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zOut2, pal.ashlarLight);
  g.box(wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut1, pal.ironDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut1, pal.ironDark);
  g.box(wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zOut2, pal.ironDark);
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.bronzeMid);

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

function carveTowerWindowX(g, wz, wy, xWall, dirX, halfW, height, pal, windowDefs, id) {
  const xIn0 = dirX > 0 ? xWall - 3 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 3;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  g.box(xWall, wy - 2, wz - halfW - 2, xOut2, wy - 1, wz + halfW + 2, pal.ashlarLight);
  g.box(xWall, wy, wz - halfW - 2, xOut1, wy + height + 1, wz - halfW - 1, pal.ironDark);
  g.box(xWall, wy, wz + halfW + 1, xOut1, wy + height + 1, wz + halfW + 2, pal.ironDark);
  g.box(xWall, wy + height + 1, wz - halfW - 2, xOut2, wy + height + 2, wz + halfW + 2, pal.ironDark);
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.bronzeMid);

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

export function build(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Immediate integer-evaluated painted surface palette (legal surfaces, high color richness)
  const basaltWet = paint('ashlar', 0x222930);
  const basaltMid = paint('ashlar', 0x3b444e);
  const ashlarMid = paint('ashlar', 0x677076);
  const ashlarLight = paint('ashlar', 0x879094);
  const mossStone = paint('ashlar', 0x3f6443);
  const timberDark = paint('timber', 0x422f20);
  const timberWarm = paint('timber', 0x765438);
  const ironDark = paint('metal', 0x242930);
  const ironMid = paint('metal', 0x454e5a);
  const bronzeMid = paint('metal', 0x8f6f3b);
  const bronzeBright = paint('metal', 0xb8934c);
  const verdigris = paint('metal', 0x4b8779);
  const roofSlate = paint('tile', 0x323b45);
  const parchment = paint('plaster', 0xb6a98e);
  const warnGlow = 0xffae3d;
  const depthRune = 0x46e6dc;

  const pal = {
    basaltWet,
    basaltMid,
    ashlarMid,
    ashlarLight,
    mossStone,
    timberDark,
    timberWarm,
    ironDark,
    ironMid,
    bronzeMid,
    bronzeBright,
    verdigris,
    roofSlate,
    parchment,
  };

  const windowDefs = [];

  // 1. Solid Grounded Dark-River Canal Bed, Flanking Mossy Quays & Weir Dam (y = 0..QUAY_Y-1)
  // Full grounded foundation slab from y = 0
  g.box(A, 0, C, B, 2, D_WALL, basaltWet);
  // West & East Flanking Inspection Quays (y = 0..QUAY_Y-1)
  g.box(A, 0, C, CANAL_X0 - 1, QUAY_Y - 2, D_WALL, basaltMid);
  g.box(CANAL_X1 + 1, 0, C, B, QUAY_Y - 2, D_WALL, basaltMid);
  // Mossy coping stone lip along quays
  g.box(A, QUAY_Y - 1, C, CANAL_X0 - 1, QUAY_Y - 1, D_WALL, ashlarLight);
  g.box(CANAL_X1 + 1, QUAY_Y - 1, C, B, QUAY_Y - 1, D_WALL, ashlarLight);
  g.box(CANAL_X0 - 3, QUAY_Y - 1, C + 4, CANAL_X0 - 1, QUAY_Y - 1, D_WALL - 4, mossStone);
  g.box(CANAL_X1 + 1, QUAY_Y - 1, C + 4, CANAL_X1 + 3, QUAY_Y - 1, D_WALL - 4, mossStone);

  // Upstream Headbay Raised Canal Bed (-Z side, z = C..MID_Z-4, bed at y = 8, rim wall at z = C..C+2)
  g.box(CANAL_X0, 0, C, CANAL_X1, 8, MID_Z - 4, basaltWet);
  g.box(CANAL_X0, 0, C, CANAL_X1, 16, C + 2, basaltMid);
  // Central Sluice Weir Sill under the arch (z = MID_Z-3..MID_Z+4, top at y = 13)
  g.box(CANAL_X0, 0, MID_Z - 3, CANAL_X1, 13, MID_Z + 4, basaltMid);
  g.box(CANAL_X0, 14, MID_Z - 2, CANAL_X1, 14, MID_Z + 3, ashlarLight);
  // Downstream Tailbay Low Canal Bed (+Z side, z = MID_Z+5..D_WALL, bed at y = 2, end sill at D_WALL-1..D_WALL)
  g.box(CANAL_X0, 0, MID_Z + 5, CANAL_X1, 2, D_WALL, basaltWet);
  g.box(CANAL_X0, 0, D_WALL - 2, CANAL_X1, 10, D_WALL, basaltMid);

  // Smooth 1:2 rise/run stepped stone approach stairs on +Z for both West and East Quays (z = D_WALL+1..D_WALL+12)
  for (let s = 0; s < 6; s += 1) {
    const stepTop = QUAY_Y - 2 - s * 2;
    const z0 = D_WALL + 1 + s * 2;
    const z1 = z0 + 1;
    g.box(A + 4, 0, z0, CANAL_X0 - 4, Math.max(0, stepTop), z1, s % 2 === 0 ? ashlarLight : basaltMid);
    g.box(CANAL_X1 + 4, 0, z0, B - 4, Math.max(0, stepTop), z1, s % 2 === 0 ? ashlarLight : basaltMid);
  }
  // Low stone edge railings along canal edges on both quays
  g.box(CANAL_X0 - 2, QUAY_Y, C + 2, CANAL_X0 - 1, QUAY_Y + 4, TOWER_Z0 - 1, ironDark);
  g.box(CANAL_X0 - 2, QUAY_Y, TOWER_Z1 + 1, CANAL_X0 - 1, QUAY_Y + 4, D_WALL - 8, ironDark);
  g.box(CANAL_X1 + 1, QUAY_Y, C + 2, CANAL_X1 + 2, QUAY_Y + 4, TOWER_Z0 - 1, ironDark);
  g.box(CANAL_X1 + 1, QUAY_Y, TOWER_Z1 + 1, CANAL_X1 + 2, QUAY_Y + 4, D_WALL - 8, ironDark);

  // 2. Twin Basalt-and-Ashlar Sluice Control Towers (West x = A..CANAL_X0-1, East x = CANAL_X1+1..B, z = TOWER_Z0..TOWER_Z1)
  for (const [tx0, tx1] of [[A, CANAL_X0 - 1], [CANAL_X1 + 1, B]]) {
    // Hollow tower shell grounded from QUAY_Y to PLATE_Y
    g.box(tx0, QUAY_Y, TOWER_Z0, tx1, PLATE_Y, TOWER_Z0 + 3, basaltMid);
    g.box(tx0, QUAY_Y, TOWER_Z1 - 3, tx1, PLATE_Y, TOWER_Z1, basaltMid);
    g.box(tx0, QUAY_Y, TOWER_Z0, tx0 + 3, PLATE_Y, TOWER_Z1, basaltMid);
    g.box(tx1 - 3, QUAY_Y, TOWER_Z0, tx1, PLATE_Y, TOWER_Z1, basaltMid);
    // Belt courses & corner quoins
    g.box(tx0 - 1, QUAY_Y + 14, TOWER_Z0 - 1, tx1 + 1, QUAY_Y + 16, TOWER_Z1 + 1, ashlarLight);
    g.clearBox(tx0 + 4, QUAY_Y + 1, TOWER_Z0 + 4, tx1 - 4, PLATE_Y - 2, TOWER_Z1 - 4);
    g.box(tx0 - 1, PLATE_Y - 2, TOWER_Z0 - 1, tx1 + 1, PLATE_Y, TOWER_Z1 + 1, ashlarLight);
    // Pitched slate pyramidal/gable roof over each control tower (PLATE_Y..RIDGE_Y)
    const tMidZ = Math.floor((TOWER_Z0 + TOWER_Z1) * 0.5);
    const halfZ = Math.floor((TOWER_Z1 - TOWER_Z0) * 0.5) + 3;
    for (let dz = 0; dz <= halfZ; dz += 1) {
      const ry = PLATE_Y + Math.round(((halfZ - dz) / halfZ) * (RIDGE_Y - PLATE_Y));
      const col = dz % 4 === 0 ? verdigris : roofSlate;
      g.box(tx0 - 2, ry, tMidZ - dz, tx1 + 2, ry + 2, tMidZ - dz, col);
      g.box(tx0 - 2, ry, tMidZ + dz, tx1 + 2, ry + 2, tMidZ + dz, col);
    }
    // Gable end triangles
    for (let gy = PLATE_Y; gy <= RIDGE_Y; gy += 1) {
      const span = Math.max(1, Math.round(((RIDGE_Y - gy) / (RIDGE_Y - PLATE_Y)) * 14));
      g.box(tx0, gy, tMidZ - span, tx0 + 2, gy, tMidZ + span, ashlarMid);
      g.box(tx1 - 2, gy, tMidZ - span, tx1, gy, tMidZ + span, ashlarMid);
    }
    // Tower ridgepole finial
    g.box(tx0 - 3, RIDGE_Y, tMidZ - 1, tx1 + 3, RIDGE_Y + 2, tMidZ + 1, bronzeMid);
  }

  // Stepped Basalt Flow-Splitters on Rear (-Z) Upstream Tower Faces
  const rearTowerFrame = wallFrame(g, 'rear', TOWER_Z0);
  steppedPier(rearTowerFrame, {
    center: A + 14,
    base: 0,
    spring: QUAY_Y + 26,
    half: 3,
    stone: basaltWet,
    trim: ashlarLight,
  });
  steppedPier(rearTowerFrame, {
    center: B - 14,
    base: 0,
    spring: QUAY_Y + 26,
    half: 3,
    stone: basaltWet,
    trim: ashlarLight,
  });

  // 3. Central Vaulted Sluice Arch Bridge & Riveted Bronze Gearhead Gallery (x = CANAL_X0..CANAL_X1, z = TOWER_Z0..TOWER_Z1)
  // Upper spandrel masonry spanning between the two towers (y = 44..66)
  g.box(CANAL_X0 - 2, 44, TOWER_Z0, CANAL_X1 + 2, 66, TOWER_Z1, basaltMid);
  g.clearBox(CANAL_X0 + 4, 48, TOWER_Z0 + 4, CANAL_X1 - 4, 62, TOWER_Z1 - 4);
  // Cornice & bronze-trimmed gearhead roof over central bridge (y = 66..76)
  g.box(CANAL_X0 - 3, 66, TOWER_Z0 - 2, CANAL_X1 + 3, 68, TOWER_Z1 + 2, ashlarLight);
  for (let dz = 0; dz <= 16; dz += 1) {
    const ry = 69 + Math.round(((16 - dz) / 16) * 8);
    g.box(CANAL_X0 - 2, ry, MID_Z - dz, CANAL_X1 + 2, ry + 1, MID_Z - dz, dz % 4 === 0 ? bronzeMid : roofSlate);
    g.box(CANAL_X0 - 2, ry, MID_Z + dz, CANAL_X1 + 2, ry + 1, MID_Z + dz, dz % 4 === 0 ? bronzeMid : roofSlate);
  }
  // Carved Stone Arch Rings on BOTH Front (+Z) and Rear (-Z) Faces of the Central Sluice Tunnel
  const frontBridgeFrame = wallFrame(g, 'front', TOWER_Z1 + 1);
  archRing(frontBridgeFrame, {
    center: MID_X,
    spring: 30,
    radius: 18,
    thickness: 3,
    depth: 2,
    stone: ashlarLight,
    joint: basaltWet,
    key: bronzeBright,
  });
  const rearBridgeFrame = wallFrame(g, 'rear', TOWER_Z0 - 1);
  archRing(rearBridgeFrame, {
    center: MID_X,
    spring: 30,
    radius: 18,
    thickness: 3,
    depth: 2,
    stone: ashlarLight,
    joint: basaltWet,
    key: bronzeBright,
  });
  // Twin vertical iron rack-gear guide columns descending from bridge down into canal piers (flanking kinetic gate)
  g.box(CANAL_X0, 14, MID_Z - 2, CANAL_X0 + 3, 46, MID_Z + 2, ironDark);
  g.box(CANAL_X1 - 3, 14, MID_Z - 2, CANAL_X1, 46, MID_Z + 2, ironDark);

  // 4. Twin Flanged Bronze Siphon Intake & Discharge Pipes Arching Over the Weir (West x = 54, East x = 86)
  for (const px of [54, 86]) {
    // Upstream intake riser from headbay bed (z = 44)
    g.box(px - 2, 8, 42, px + 2, 24, 46, bronzeMid);
    g.box(px - 3, 18, 41, px + 3, 20, 47, verdigris);
    // Horizontal siphon crown spanning over weir inside bridge side-chases (z = 44..84, y = 20..24)
    g.box(px - 2, 20, 44, px + 2, 24, 84, bronzeMid);
    g.box(px - 3, 20, 64, px + 3, 24, 67, bronzeBright);
    // Downstream flanged discharge nozzle at z = 84..86, y = 18..23 (feeds waterLayout pour flows!)
    g.box(px - 2, 18, 82, px + 2, 23, 86, verdigris);
  }
  // Iron turbine axle bracket on east canal wall supporting kinetic siphon_turbine_impeller at (84, 15, 86)
  g.box(85, 14, 85, CANAL_X1 + 1, 16, 87, ironDark);

  // 5. Eight Iron-Mullioned Control-Tower Observation Windows Across All 4 Facades
  carveTowerWindowZ(g, A + 14, QUAY_Y + 22, TOWER_Z1, 1, 4, 10, pal, windowDefs, 'win_front_w');
  carveTowerWindowZ(g, B - 14, QUAY_Y + 22, TOWER_Z1, 1, 4, 10, pal, windowDefs, 'win_front_e');
  carveTowerWindowZ(g, A + 14, QUAY_Y + 22, TOWER_Z0, -1, 4, 10, pal, windowDefs, 'win_rear_w');
  carveTowerWindowZ(g, B - 14, QUAY_Y + 22, TOWER_Z0, -1, 4, 10, pal, windowDefs, 'win_rear_e');
  carveTowerWindowX(g, MID_Z - 6, QUAY_Y + 22, A, -1, 4, 10, pal, windowDefs, 'win_west_n');
  carveTowerWindowX(g, MID_Z + 6, QUAY_Y + 22, A, -1, 4, 10, pal, windowDefs, 'win_west_s');
  carveTowerWindowX(g, MID_Z - 6, QUAY_Y + 22, B, 1, 4, 10, pal, windowDefs, 'win_east_n');
  carveTowerWindowX(g, MID_Z + 6, QUAY_Y + 22, B, 1, 4, 10, pal, windowDefs, 'win_east_s');

  // 6. Four Glowing Cyan Water-Level Rune Gauge Pillars (`emissive_rune` >= 2x2x2, flush-connected)
  const gaugePillars = [
    [CANAL_X0 - 4, D_WALL - 6],
    [CANAL_X1 + 4, D_WALL - 6],
    [CANAL_X0 - 4, C + 6],
    [CANAL_X1 + 4, C + 6],
  ];
  for (const [gx, gz] of gaugePillars) {
    g.box(gx - 2, QUAY_Y, gz - 2, gx + 2, QUAY_Y + 18, gz + 2, basaltWet);
    g.box(gx - 3, QUAY_Y + 17, gz - 3, gx + 3, QUAY_Y + 19, gz + 3, bronzeMid);
    // Flush-connected 2x6x2 glowing cyan depth-gauge rune core
    g.box(gx - 2, QUAY_Y + 8, gz - 1, gx + 2, QUAY_Y + 13, gz + 1, depthRune, 'emissive_rune');
    g.box(gx - 1, QUAY_Y + 8, gz - 2, gx + 1, QUAY_Y + 13, gz + 2, depthRune, 'emissive_rune');
  }

  // 7. Sluice-Keeper Quay Props: West Tool Chest & East Hydro-Logbook Lectern
  // West quay iron-bound tool & gasket chest (x = 22..32, z = 92..104)
  g.box(22, QUAY_Y, 92, 32, QUAY_Y + 7, 104, timberDark);
  g.box(22, QUAY_Y + 8, 92, 32, QUAY_Y + 9, 104, timberWarm);
  g.box(22, QUAY_Y + 2, 92, 32, QUAY_Y + 3, 104, ironDark);
  g.box(31, QUAY_Y + 5, 96, 33, QUAY_Y + 8, 100, bronzeBright);

  // East quay hydro-logbook lectern (x = 108..116, z = 94..102)
  g.box(109, QUAY_Y, 95, 115, QUAY_Y + 9, 101, basaltMid);
  g.box(108, QUAY_Y + 10, 94, 116, QUAY_Y + 11, 102, timberDark);
  g.box(110, QUAY_Y + 12, 96, 114, QUAY_Y + 13, 100, parchment);

  // 8. Exterior Sluice Warning Beacon Lanterns (`emissive_glow` >= 2x2x2, flush-connected)
  addSluiceLantern(g, CANAL_X0 - 4, QUAY_Y + 22, TOWER_Z1 + 2, 0, -2, ironDark, bronzeMid, warnGlow);
  addSluiceLantern(g, CANAL_X1 + 4, QUAY_Y + 22, TOWER_Z1 + 2, 0, -2, ironDark, bronzeMid, warnGlow);
  addSluiceLantern(g, CANAL_X0 - 4, QUAY_Y + 22, TOWER_Z0 - 2, 0, 2, ironDark, bronzeMid, warnGlow);
  addSluiceLantern(g, CANAL_X1 + 4, QUAY_Y + 22, TOWER_Z0 - 2, 0, 2, ironDark, bronzeMid, warnGlow);

  // Strict zero-baked-water guarantee inside both upstream & downstream canal cavities
  g.clearBox(CANAL_X0, 9, C + 3, CANAL_X1, 16, MID_Z - 4);
  g.clearBox(CANAL_X0, 3, MID_Z + 5, CANAL_X1, 11, D_WALL - 3);
  // Restore bronze siphon intake feet & turbine bracket inside cleared zone
  for (const px of [54, 86]) {
    g.box(px - 2, 8, 42, px + 2, 24, 46, bronzeMid);
  }

  // Measure actual occupied bounds for exact channel & kinetic alignment
  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 9. Eight Iron-Mullioned Control-Tower Glass Panes (positive 2-tuple size)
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
        tint: 0x9ce3e0,
        opacity: 0.44,
      });
    })
  );

  // 10. Eight Sluice Tide-Warning Banners & Wind Curtains (clothParts, positive 2-tuple size)
  const clothSpecs = [
    { id: 'sluice_front_banner_w', x: A + 14, y: PLATE_Y - 4, z: TOWER_Z1 + 1.4, w: 0.68, h: 1.45, tint: 0x2f6b73, pin: 'top', phase: 0.0 },
    { id: 'sluice_front_banner_e', x: B - 14, y: PLATE_Y - 4, z: TOWER_Z1 + 1.4, w: 0.68, h: 1.45, tint: 0x2f6b73, pin: 'top', phase: 0.7 },
    { id: 'bridge_crest_banner_w', x: CANAL_X0 + 8, y: 65, z: TOWER_Z1 + 1.4, w: 0.58, h: 1.3, tint: 0xb8934c, pin: 'top', phase: 1.2 },
    { id: 'bridge_crest_banner_e', x: CANAL_X1 - 8, y: 65, z: TOWER_Z1 + 1.4, w: 0.58, h: 1.3, tint: 0xb8934c, pin: 'top', phase: 1.8 },
    { id: 'sluice_rear_banner_w', x: A + 14, y: PLATE_Y - 4, z: TOWER_Z0 - 1.4, w: 0.68, h: 1.45, tint: 0x2f6b73, pin: 'top', phase: 0.4 },
    { id: 'sluice_rear_banner_e', x: B - 14, y: PLATE_Y - 4, z: TOWER_Z0 - 1.4, w: 0.68, h: 1.45, tint: 0x2f6b73, pin: 'top', phase: 1.4 },
    { id: 'west_tower_curtain', x: A - 1.4, y: PLATE_Y - 4, z: MID_Z, w: 0.64, h: 1.35, tint: 0x4b8779, rotY: r4(Math.PI * 0.5), pin: 'top', phase: 0.9 },
    { id: 'east_tower_curtain', x: B + 1.4, y: PLATE_Y - 4, z: MID_Z, w: 0.64, h: 1.35, tint: 0x4b8779, rotY: r4(Math.PI * 0.5), pin: 'top', phase: 2.0 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([toX(cp.x), r4(toY(cp.y) - cp.h * 0.5), toZ(cp.z)]),
        size: Object.freeze([cp.w, cp.h]),
        rotation: Object.freeze([0, cp.rotY || 0, 0]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.075,
        phase: cp.phase,
      })
    )
  );

  // 11. Strict v2 waterLayout: Upstream Headbay Pool + Downstream Tailbay Pool + 2 Siphon Pour Flows
  const waterLayout = Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'upstream_siphon_headbay',
        outlineXZ: Object.freeze([
          Object.freeze([toX(CANAL_X0 + 0.5), toZ(C + 3.5)]),
          Object.freeze([toX(CANAL_X1 - 0.5), toZ(C + 3.5)]),
          Object.freeze([toX(CANAL_X1 - 0.5), toZ(MID_Z - 3.5)]),
          Object.freeze([toX(CANAL_X0 + 0.5), toZ(MID_Z - 3.5)]),
        ]),
        bottomY: toY(9),
        levelY: toY(14.5),
        rimY: toY(16),
        waveM: 0.028,
      }),
      Object.freeze({
        id: 'downstream_siphon_tailbay',
        outlineXZ: Object.freeze([
          Object.freeze([toX(CANAL_X0 + 0.5), toZ(MID_Z + 5.5)]),
          Object.freeze([toX(CANAL_X1 - 0.5), toZ(MID_Z + 5.5)]),
          Object.freeze([toX(CANAL_X1 - 0.5), toZ(D_WALL - 3.5)]),
          Object.freeze([toX(CANAL_X0 + 0.5), toZ(D_WALL - 3.5)]),
        ]),
        bottomY: toY(3),
        levelY: toY(8.2),
        rimY: toY(12),
        waveM: 0.032,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'west_siphon_cascade',
        kind: 'pour',
        source: Object.freeze([toX(54.0), toY(18.5), toZ(86.0)]),
        receiver: 'downstream_siphon_tailbay',
        landingXZ: Object.freeze([toX(54.0), toZ(92.0)]),
        widthM: 0.34,
      }),
      Object.freeze({
        id: 'east_siphon_cascade',
        kind: 'pour',
        source: Object.freeze([toX(86.0), toY(18.5), toZ(86.0)]),
        receiver: 'downstream_siphon_tailbay',
        landingXZ: Object.freeze([toX(86.0), toZ(92.0)]),
        widthM: 0.34,
      }),
    ]),
  });

  // 12. Build 3 Separable Pivot-Centered Kinetic Sub-Meshes (zero double-offset, worldMinY >= 0)
  // Sub-mesh A: Aged-Bronze Portcullis Siphon Sluice Gate Leaf (localMinY === 0 at y = 16)
  const gateGrid = new VoxelCraftGrid(36, 26, 3, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 35, 2, 2, bronzeMid);
  gateGrid.box(0, 23, 0, 35, 25, 2, bronzeMid);
  gateGrid.box(0, 11, 0, 35, 13, 2, ironDark);
  for (let gx = 0; gx <= 35; gx += 5) {
    gateGrid.box(gx, 0, 0, Math.min(35, gx + 1), 25, 2, gx === 0 || gx >= 34 ? ironDark : bronzeBright);
  }
  const gatePivot = Object.freeze([toX(MID_X), toY(16), toZ(MID_Z)]);

  // Sub-mesh B: Spoked Bronze Master Hydraulic Pressure Handwheel (centered on Z-axis on front bridge)
  const wheelGrid = new VoxelCraftGrid(16, 16, 3, { voxelSizeMeters: VS });
  const wMid = 7.5;
  for (let x = 0; x < 16; x += 1) {
    for (let y = 0; y < 16; y += 1) {
      const dist = Math.hypot(x - wMid, y - wMid);
      if ((dist >= 5.5 && dist <= 7.4) || dist <= 2.2 || (dist <= 6.8 && (Math.abs(x - wMid) <= 1.0 || Math.abs(y - wMid) <= 1.0))) {
        wheelGrid.box(x, y, 0, x, y, 2, dist <= 2.4 ? ironDark : bronzeBright);
      }
    }
  }
  const wheelPivot = Object.freeze([toX(MID_X), toY(62), toZ(TOWER_Z1 + 1.5)]);

  // Sub-mesh C: Bronze Hydraulic Siphon Turbine Impeller (centered around X-axis at east discharge)
  const turbineGrid = new VoxelCraftGrid(5, 16, 16, { voxelSizeMeters: VS });
  const tMid = 7.5;
  for (let y = 0; y < 16; y += 1) {
    for (let z = 0; z < 16; z += 1) {
      const dist = Math.hypot(y - tMid, z - tMid);
      if (dist <= 3.0) {
        turbineGrid.box(0, y, z, 4, y, z, ironDark);
      } else if (dist <= 7.2 && (Math.abs(y - tMid) <= 1.1 || Math.abs(z - tMid) <= 1.1 || Math.abs(Math.abs(y - tMid) - Math.abs(z - tMid)) <= 1.0)) {
        turbineGrid.box(1, y, z, 3, y, z, verdigris);
      }
    }
  }
  const turbinePivot = Object.freeze([toX(84), toY(15), toZ(86)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: gatePivot }),
    Object.freeze({ ...kineticParts[1], pivot: wheelPivot }),
    Object.freeze({ ...kineticParts[2], pivot: turbinePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.72,
    metalness: 0.36,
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

  const gateNode = buildKineticSubNode(GATE_NODE, gateGrid, gatePivot, lodLevel, {
    alignY: 'bottom',
  });
  const wheelNode = buildKineticSubNode(WHEEL_NODE, wheelGrid, wheelPivot, lodLevel, {
    alignY: 'center',
  });
  const turbineNode = buildKineticSubNode(TURBINE_NODE, turbineGrid, turbinePivot, lodLevel, {
    alignY: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    gateNode,
    wheelNode,
    turbineNode,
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
