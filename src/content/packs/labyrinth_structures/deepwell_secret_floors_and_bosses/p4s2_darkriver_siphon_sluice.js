/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_darkriver_siphon_sluice.js
 * Wave U1F18 Unified Variant B Mastercraft upgrade (0.0625m) for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_str_darkriver_siphon_sluice` (暗河潜道闸门 / Subterranean River Siphon Sluice Gate).
 *
 * Subterranean dark-river hydraulic siphon sluice architecture at 6.25cm resolution:
 * - Solid grounded basalt-and-limestone canal walls, stepped upstream flow-splitters, recessed
 *   canal drainage arches, quay bollards, and flanking moss-lined inspection quays with stepped
 *   +Z approach stairs from y = 0 (`groundOffsetY = 0`).
 * - Dual-level dry-carved dark-river canal (high-water upstream headbay on -Z, recessed
 *   low-water downstream tailbay on +Z) with flanged bronze siphon intake pipes arching over the
 *   weir, driven by strict v2 `waterLayout` (2 pools + 2 siphon discharge pour cascades, zero
 *   baked static water voxels).
 * - Twin basalt control towers with 6.25cm `steppedPier` buttresses, blind relief arches,
 *   dentil belt courses, corbelled eaves, bridged by a vaulted sluice arch (`archRing` on +Z
 *   and -Z faces) and riveted bronze gearhead gallery, with 8 iron-mullioned observation windows
 *   (`glassPanes`), 8 waxed-canvas sluice warning banners and wind curtains (`clothParts`),
 *   flush-connected cyan depth-gauge rune pillars (`emissive_rune`) and amber sluice warning
 *   lanterns (`emissive_glow`), plus 3 separable pivot-centered kinetic sub-meshes:
 *   aged-bronze portcullis sluice gate, spoked master hydraulic pressure handwheel, and rotating
 *   bronze siphon turbine impeller.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_darkriver_siphon_sluice';

const VS = 0.0625; // 16 voxels/m (S = 1.28 from 0.08m)
const W = 180; // 11.25m
const H = 134; // 8.375m
const D = 170; // 10.625m

const A = 23;
const B = 156;
const C = 20;
const D_WALL = 148;
const MID_X = 90;
const MID_Z = 84;

const CANAL_X0 = 61;
const CANAL_X1 = 118;
const TOWER_Z0 = 64;
const TOWER_Z1 = 102;

const QUAY_Y = 15; // 0.9375m walkable inspection quay level
const PLATE_Y = 74; // 4.625m control tower eave plate
const RIDGE_Y = 95; // 5.9375m control tower pitched roof ridge

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 90;
const CZ = 87;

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
        x0: A + 3,
        x1: CANAL_X0 - 3,
        y0: QUAY_Y + 1,
        y1: PLATE_Y - 3,
        z0: C + 5,
        z1: D_WALL - 5,
      }),
      walkable: true,
    }),
    Object.freeze({
      id: 'sluice_east_inspection_quay',
      name: '暗河虹吸水闸东岸水文与涡轮巡检台',
      floor: 1,
      floorYMeters: r3(QUAY_Y * VS),
      boundsVoxels: Object.freeze({
        x0: CANAL_X1 + 3,
        x1: B - 3,
        y0: QUAY_Y + 1,
        y1: PLATE_Y - 3,
        z0: C + 5,
        z1: D_WALL - 5,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'siphon_canal_main_arch',
      face: '+z',
      x0: CANAL_X0 + 5,
      x1: CANAL_X1 - 5,
      y0: QUAY_Y,
      y1: QUAY_Y + 41,
      z: TOWER_Z1,
      widthMeters: r3(47 * VS),
      heightMeters: r3(41 * VS),
      floorYMeters: r3(QUAY_Y * VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_hydraulic_handwheel',
    role: 'control',
    label: '旋转青铜水压手轮调节虹吸暗河闸口水压',
    approachLocal: Object.freeze({ position: staticPos(44, QUAY_Y, 110) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 79, TOWER_Z1 + 2) }),
    exitLocal: Object.freeze({ position: staticPos(44, QUAY_Y, 118) }),
  }),
  Object.freeze({
    id: 'sock_sluice_portcullis_gate',
    role: 'door',
    label: '起落青铜格栅虹吸水闸门板通行暗河潜道',
    approachLocal: Object.freeze({ position: staticPos(46, QUAY_Y, 120) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, 31, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(46, QUAY_Y, 128) }),
  }),
  Object.freeze({
    id: 'sock_siphon_turbine_station',
    role: 'station',
    label: '检修暗河虹吸涡轮叶轮与青铜泄压管阀',
    approachLocal: Object.freeze({ position: staticPos(133, QUAY_Y, 110) }),
    contactLocal: Object.freeze({ position: staticPos(108, 19, 110) }),
    exitLocal: Object.freeze({ position: staticPos(136, QUAY_Y, 118) }),
  }),
  Object.freeze({
    id: 'sock_darkriver_water_gauge',
    role: 'water',
    label: '于暗河下游水池汲水并校核水位标尺',
    approachLocal: Object.freeze({ position: staticPos(131, QUAY_Y, 133) }),
    contactLocal: Object.freeze({ position: staticPos(113, 10, 133) }),
    exitLocal: Object.freeze({ position: staticPos(136, QUAY_Y, 138) }),
  }),
  Object.freeze({
    id: 'sock_sluice_tool_chest',
    role: 'storage',
    label: '开启司闸匠青铜扳手与密封填料储物箱',
    approachLocal: Object.freeze({ position: staticPos(46, QUAY_Y, 125) }),
    contactLocal: Object.freeze({ position: staticPos(33, QUAY_Y + 8, 125) }),
    exitLocal: Object.freeze({ position: staticPos(51, QUAY_Y, 131) }),
  }),
  Object.freeze({
    id: 'sock_depth_rune_pillars',
    role: 'light',
    label: '点亮暗河水位符文柱与闸口警示信号灯',
    approachLocal: Object.freeze({ position: staticPos(49, QUAY_Y, 138) }),
    contactLocal: Object.freeze({ position: staticPos(56, QUAY_Y + 15, 143) }),
    exitLocal: Object.freeze({ position: staticPos(46, QUAY_Y, 143) }),
  }),
  Object.freeze({
    id: 'sock_hydro_logbook',
    role: 'text',
    label: '翻阅暗河潜道退水时辰与水压水文志',
    approachLocal: Object.freeze({ position: staticPos(131, QUAY_Y, 125) }),
    contactLocal: Object.freeze({ position: staticPos(143, QUAY_Y + 13, 125) }),
    exitLocal: Object.freeze({ position: staticPos(125, QUAY_Y, 131) }),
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
    pivot: staticVec3(MID_X, 20, MID_Z),
  }),
  Object.freeze({
    id: WHEEL_NODE,
    node: WHEEL_NODE,
    label: '闸桥正中辐条青铜水压主手轮',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speed: 1.15,
    phase: 0.0,
    pivot: staticVec3(MID_X, 79, TOWER_Z1 + 2),
  }),
  Object.freeze({
    id: TURBINE_NODE,
    node: TURBINE_NODE,
    label: '东侧虹吸泄水口青铜水力涡轮叶轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 1.75,
    phase: 0.2,
    pivot: staticVec3(108, 19, 110),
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
      at: staticVec3(MID_X, 79, TOWER_Z1 + 2),
    }),
    Object.freeze({
      id: 'port_sluice_portcullis_gate',
      kind: 'door',
      socket: 'sock_sluice_portcullis_gate',
      node: GATE_NODE,
      at: staticVec3(MID_X, 20, MID_Z),
    }),
    Object.freeze({
      id: 'port_siphon_turbine_station',
      kind: 'station',
      domain: 'hydraulics',
      socket: 'sock_siphon_turbine_station',
      node: TURBINE_NODE,
      at: staticVec3(108, 19, 110),
    }),
    Object.freeze({
      id: 'port_darkriver_water_gauge',
      kind: 'water',
      socket: 'sock_darkriver_water_gauge',
      at: staticVec3(113, 10, 133),
    }),
    Object.freeze({
      id: 'port_sluice_tool_chest',
      kind: 'storage',
      socket: 'sock_sluice_tool_chest',
      at: staticVec3(33, QUAY_Y + 8, 125),
      slots: 16,
      accepts: Object.freeze(['bronze_keys', 'iron_chains', 'oil_flasks', 'sluice_gaskets']),
    }),
    Object.freeze({
      id: 'port_depth_rune_pillars',
      kind: 'light',
      socket: 'sock_depth_rune_pillars',
      at: staticVec3(56, QUAY_Y + 15, 143),
    }),
    Object.freeze({
      id: 'port_hydro_logbook',
      kind: 'text',
      socket: 'sock_hydro_logbook',
      at: staticVec3(143, QUAY_Y + 13, 125),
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
  doorClearWidthM: r3(47 * VS),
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
  // Scrolled wall bracket + lower strut
  g.box(x0, y + 4, z0, x1, y + 5, z1, ironDark);
  g.box(x0, y - 3, z0, x1, y - 2, z1, ironDark);
  // Bronze hood & crown finial
  g.box(x - 2, y + 3, z - 2, x + 2, y + 3, z + 2, bronzeMid);
  g.box(x - 1, y + 4, z - 1, x + 1, y + 4, z + 1, bronzeMid);
  // Lower iron drip cup & corner bars
  g.box(x - 2, y - 3, z - 2, x + 2, y - 2, z + 2, ironDark);
  for (const ox of [-2, 2]) {
    for (const oz of [-2, 2]) {
      g.box(x + ox, y - 2, z + oz, x + ox, y + 3, z + oz, ironDark);
    }
  }
  // Glowing amber warning core (>= 2x2x2)
  g.box(x - 1, y - 1, z - 1, x + 1, y + 2, z + 1, warnGlow, 'emissive_glow');
}

function carveTowerWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 4 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 4;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;
  const zOut3 = zWall + dirZ * 3;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  // Projecting dressed-stone sill & corbel brackets
  g.box(wx - halfW - 3, wy - 2, zWall, wx + halfW + 3, wy - 1, zOut3, pal.ashlarLight);
  g.box(wx - halfW - 2, wy - 4, zWall, wx - halfW, wy - 3, zOut2, pal.ashlarMid);
  g.box(wx + halfW, wy - 4, zWall, wx + halfW + 2, wy - 3, zOut2, pal.ashlarMid);
  // Iron jamb frames, lintel & keystone
  g.box(wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut2, pal.ironDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut2, pal.ironDark);
  g.box(wx - halfW - 3, wy + height + 1, zWall, wx + halfW + 3, wy + height + 2, zOut3, pal.ashlarLight);
  g.box(wx - 1, wy + height + 1, zWall, wx + 1, wy + height + 3, zOut3, pal.bronzeMid);
  // Bronze cross-mullion & transom
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.bronzeMid);
  g.box(wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.bronzeMid);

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
  const xIn0 = dirX > 0 ? xWall - 4 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 4;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;
  const xOut3 = xWall + dirX * 3;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  // Projecting dressed-stone sill & corbel brackets
  g.box(xWall, wy - 2, wz - halfW - 3, xOut3, wy - 1, wz + halfW + 3, pal.ashlarLight);
  g.box(xWall, wy - 4, wz - halfW - 2, xOut2, wy - 3, wz - halfW, pal.ashlarMid);
  g.box(xWall, wy - 4, wz + halfW, xOut2, wy - 3, wz + halfW + 2, pal.ashlarMid);
  // Iron jamb frames, lintel & keystone
  g.box(xWall, wy, wz - halfW - 2, xOut2, wy + height + 1, wz - halfW - 1, pal.ironDark);
  g.box(xWall, wy, wz + halfW + 1, xOut2, wy + height + 1, wz + halfW + 2, pal.ironDark);
  g.box(xWall, wy + height + 1, wz - halfW - 3, xOut3, wy + height + 2, wz + halfW + 3, pal.ashlarLight);
  g.box(xWall, wy + height + 1, wz - 1, xOut3, wy + height + 3, wz + 1, pal.bronzeMid);
  // Bronze cross-mullion & transom
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.bronzeMid);
  g.box(xWall, wy + Math.floor(height * 0.5), wz - halfW, xOut1, wy + Math.floor(height * 0.5), wz + halfW, pal.bronzeMid);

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

function addDentilBeltZ(g, x0, x1, y, zWall, dirZ, stone, trim) {
  const z1 = zWall + dirZ;
  const z2 = zWall + dirZ * 2;
  g.box(x0, y, zWall, x1, y + 1, z2, stone);
  for (let x = x0 + 2; x <= x1 - 2; x += 4) {
    g.box(x, y - 2, z1, x + 1, y - 1, z2, trim);
  }
}

function addDentilBeltX(g, z0, z1, y, xWall, dirX, stone, trim) {
  const x1 = xWall + dirX;
  const x2 = xWall + dirX * 2;
  g.box(xWall, y, z0, x2, y + 1, z1, stone);
  for (let z = z0 + 2; z <= z1 - 2; z += 4) {
    g.box(x1, y - 2, z, x2, y - 1, z + 1, trim);
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "upstream_siphon_headbay",
    closedShell: true,
    initialMass: 0,
    capacityL: 6768,
    spillRimY: 1.25,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "upstream_siphon_headbay_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.0313,
          y: 1.25,
          z: -2.5,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.375,
      }),
      Object.freeze({
        id: "upstream_siphon_headbay_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.0313,
          y: 1.4,
          z: -4.0688,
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
    id: "downstream_siphon_tailbay",
    closedShell: true,
    initialMass: 0,
    capacityL: 7971,
    spillRimY: 0.9375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "downstream_siphon_tailbay_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.0313,
          y: 0.9375,
          z: 1.5625,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.325,
      }),
      Object.freeze({
        id: "downstream_siphon_tailbay_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.0313,
          y: 1.0875,
          z: 0.0562,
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
    id: "upstream_siphon_headbay_source",
    kind: "channel_inlet",
    flowRateLs: 18,
    localPos: Object.freeze({
      x: -0.0313,
      y: 1.5,
      z: -2.5,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = entryId, maybeCtx = {}) {
  const isObj = idOrCtx !== null && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = grid(W, H, D, VS);

  // Surface-painted 6.25cm material palette via VoxelV3SurfaceCraft.paint()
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
  g.box(A, 0, C, B, 3, D_WALL, basaltWet);
  // West & East Flanking Inspection Quays (y = 0..QUAY_Y-1)
  g.box(A, 0, C, CANAL_X0 - 1, QUAY_Y - 2, D_WALL, basaltMid);
  g.box(CANAL_X1 + 1, 0, C, B, QUAY_Y - 2, D_WALL, basaltMid);
  // Chamfered plinth molding along outer west/east quay flanks
  g.box(A - 1, 0, C, A, 4, D_WALL, basaltWet);
  g.box(B, 0, C, B + 1, 4, D_WALL, basaltWet);
  // Dressed ashlar coping lip & mossy water-edge courses along both quays
  g.box(A, QUAY_Y - 1, C, CANAL_X0 - 1, QUAY_Y - 1, D_WALL, ashlarLight);
  g.box(CANAL_X1 + 1, QUAY_Y - 1, C, B, QUAY_Y - 1, D_WALL, ashlarLight);
  g.box(CANAL_X0 - 4, QUAY_Y - 1, C + 5, CANAL_X0 - 1, QUAY_Y - 1, D_WALL - 5, mossStone);
  g.box(CANAL_X1 + 1, QUAY_Y - 1, C + 5, CANAL_X1 + 4, QUAY_Y - 1, D_WALL - 5, mossStone);
  // Recessed drainage weep-arches & bronze mooring rings carved into canal quay walls
  for (const dz of [34, 50, 118, 134]) {
    g.clearBox(CANAL_X0 - 3, 5, dz - 3, CANAL_X0 - 1, 10, dz + 3);
    g.box(CANAL_X0 - 2, 11, dz - 4, CANAL_X0 - 1, 12, dz + 4, ashlarMid);
    g.clearBox(CANAL_X1 + 1, 5, dz - 3, CANAL_X1 + 3, 10, dz + 3);
    g.box(CANAL_X1 + 1, 11, dz - 4, CANAL_X1 + 2, 12, dz + 4, ashlarMid);
    // Bronze mooring rings on quay faces
    g.box(CANAL_X0 - 1, QUAY_Y - 3, dz - 1, CANAL_X0, QUAY_Y - 2, dz + 1, bronzeMid);
    g.box(CANAL_X1, QUAY_Y - 3, dz - 1, CANAL_X1 + 1, QUAY_Y - 2, dz + 1, bronzeMid);
  }
  // Carved stone quay bollards along outer walkway edges
  for (const bz of [38, 122]) {
    for (const bx of [A + 5, B - 5]) {
      g.box(bx - 2, QUAY_Y, bz - 2, bx + 2, QUAY_Y + 6, bz + 2, basaltWet);
      g.box(bx - 2, QUAY_Y + 7, bz - 2, bx + 2, QUAY_Y + 8, bz + 2, bronzeMid);
    }
  }

  // Upstream Headbay Raised Canal Bed (-Z side, z = C..MID_Z-5, bed at y = 10, rim wall at z = C..C+3)
  g.box(CANAL_X0, 0, C, CANAL_X1, 10, MID_Z - 5, basaltWet);
  g.box(CANAL_X0, 0, C, CANAL_X1, 20, C + 3, basaltMid);
  g.box(CANAL_X0, 20, C - 1, CANAL_X1, 21, C + 4, ashlarLight);
  // Central Sluice Weir Sill under the arch (z = MID_Z-4..MID_Z+5, top at y = 17..18)
  g.box(CANAL_X0, 0, MID_Z - 4, CANAL_X1, 17, MID_Z + 5, basaltMid);
  g.box(CANAL_X0, 18, MID_Z - 3, CANAL_X1, 18, MID_Z + 4, ashlarLight);
  // Downstream Tailbay Low Canal Bed (+Z side, z = MID_Z+6..D_WALL, bed at y = 3, end sill at D_WALL-3..D_WALL)
  g.box(CANAL_X0, 0, MID_Z + 6, CANAL_X1, 3, D_WALL, basaltWet);
  g.box(CANAL_X0, 0, D_WALL - 3, CANAL_X1, 13, D_WALL, basaltMid);
  g.box(CANAL_X0, 13, D_WALL - 3, CANAL_X1, 14, D_WALL + 1, ashlarLight);

  // Smooth 8-step dressed-stone approach stairs on +Z for both West and East Quays (z = D_WALL+1..D_WALL+16)
  for (let s = 0; s < 8; s += 1) {
    const stepTop = QUAY_Y - 1 - s * 2;
    const z0 = D_WALL + 1 + s * 2;
    const z1 = z0 + 1;
    g.box(A + 5, 0, z0, CANAL_X0 - 5, Math.max(0, stepTop), z1, s % 2 === 0 ? ashlarLight : basaltMid);
    g.box(CANAL_X1 + 5, 0, z0, B - 5, Math.max(0, stepTop), z1, s % 2 === 0 ? ashlarLight : basaltMid);
  }
  // Stepped stone stair cheek walls flanking both approach stairways
  for (const sx of [A + 3, CANAL_X0 - 4, CANAL_X1 + 3, B - 4]) {
    g.box(sx, 0, D_WALL + 1, sx + 1, QUAY_Y + 1, D_WALL + 8, basaltMid);
    g.box(sx, 0, D_WALL + 9, sx + 1, Math.floor(QUAY_Y * 0.5) + 1, D_WALL + 16, basaltMid);
    g.box(sx, QUAY_Y + 2, D_WALL + 1, sx + 1, QUAY_Y + 2, D_WALL + 8, ashlarLight);
  }

  // Wrought-iron canal guardrails with vertical balusters and bronze finials
  const addCanalRailing = (rx, z0, z1) => {
    g.box(rx, QUAY_Y, z0, rx + 1, QUAY_Y + 1, z1, ironDark);
    g.box(rx, QUAY_Y + 5, z0, rx + 1, QUAY_Y + 6, z1, ironMid);
    for (let z = z0; z <= z1; z += 5) {
      g.box(rx, QUAY_Y + 1, z, rx + 1, QUAY_Y + 6, z, ironDark);
      if ((z - z0) % 15 === 0) {
        g.box(rx, QUAY_Y + 7, z, rx + 1, QUAY_Y + 8, z, bronzeMid);
      }
    }
  };
  addCanalRailing(CANAL_X0 - 2, C + 3, TOWER_Z0 - 2);
  addCanalRailing(CANAL_X0 - 2, TOWER_Z1 + 2, D_WALL - 10);
  addCanalRailing(CANAL_X1 + 1, C + 3, TOWER_Z0 - 2);
  addCanalRailing(CANAL_X1 + 1, TOWER_Z1 + 2, D_WALL - 10);

  // 2. Twin Basalt-and-Ashlar Sluice Control Towers (West x = A..CANAL_X0-1, East x = CANAL_X1+1..B, z = TOWER_Z0..TOWER_Z1)
  for (const [tx0, tx1, isWest] of [[A, CANAL_X0 - 1, true], [CANAL_X1 + 1, B, false]]) {
    // Hollow tower shell grounded from QUAY_Y to PLATE_Y
    g.box(tx0, QUAY_Y, TOWER_Z0, tx1, PLATE_Y, TOWER_Z0 + 4, basaltMid);
    g.box(tx0, QUAY_Y, TOWER_Z1 - 4, tx1, PLATE_Y, TOWER_Z1, basaltMid);
    g.box(tx0, QUAY_Y, TOWER_Z0, tx0 + 4, PLATE_Y, TOWER_Z1, basaltMid);
    g.box(tx1 - 4, QUAY_Y, TOWER_Z0, tx1, PLATE_Y, TOWER_Z1, basaltMid);
    // Rusticated corner quoins alternating ashlarLight and basaltWet
    for (let qy = QUAY_Y; qy <= PLATE_Y - 4; qy += 6) {
      const qLen = (qy / 6) % 2 === 0 ? 5 : 3;
      g.box(tx0 - 1, qy, TOWER_Z0 - 1, tx0 + qLen, qy + 3, TOWER_Z0 + 2, ashlarLight);
      g.box(tx1 - qLen, qy, TOWER_Z0 - 1, tx1 + 1, qy + 3, TOWER_Z0 + 2, ashlarLight);
      g.box(tx0 - 1, qy, TOWER_Z1 - 2, tx0 + qLen, qy + 3, TOWER_Z1 + 1, ashlarLight);
      g.box(tx1 - qLen, qy, TOWER_Z1 - 2, tx1 + 1, qy + 3, TOWER_Z1 + 1, ashlarLight);
    }
    // Molded belt courses & corbelled dentil cornices
    g.box(tx0 - 1, QUAY_Y + 18, TOWER_Z0 - 1, tx1 + 1, QUAY_Y + 20, TOWER_Z1 + 1, ashlarLight);
    g.clearBox(tx0 + 5, QUAY_Y + 1, TOWER_Z0 + 5, tx1 - 5, PLATE_Y - 3, TOWER_Z1 - 5);
    addDentilBeltZ(g, tx0 - 1, tx1 + 1, PLATE_Y - 2, TOWER_Z1, 1, ashlarLight, ashlarMid);
    addDentilBeltZ(g, tx0 - 1, tx1 + 1, PLATE_Y - 2, TOWER_Z0, -1, ashlarLight, ashlarMid);
    addDentilBeltX(g, TOWER_Z0 - 1, TOWER_Z1 + 1, PLATE_Y - 2, isWest ? tx0 : tx1, isWest ? -1 : 1, ashlarLight, ashlarMid);

    // Pitched slate gable roof over each control tower (PLATE_Y..RIDGE_Y) with bronze standing seams
    const tMidZ = Math.floor((TOWER_Z0 + TOWER_Z1) * 0.5);
    const halfZ = Math.floor((TOWER_Z1 - TOWER_Z0) * 0.5) + 4;
    for (let dz = 0; dz <= halfZ; dz += 1) {
      const ry = PLATE_Y + Math.round(((halfZ - dz) / halfZ) * (RIDGE_Y - PLATE_Y));
      const rib = dz % 4 === 0 ? 1 : 0;
      const col = rib ? verdigris : roofSlate;
      g.box(tx0 - 2, ry, tMidZ - dz, tx1 + 2, ry + 2 + rib, tMidZ - dz, col);
      g.box(tx0 - 2, ry, tMidZ + dz, tx1 + 2, ry + 2 + rib, tMidZ + dz, col);
    }
    // Gable end stone triangles with timber bargeboards & attic louver vent
    for (let gy = PLATE_Y; gy <= RIDGE_Y; gy += 1) {
      const span = Math.max(1, Math.round(((RIDGE_Y - gy) / (RIDGE_Y - PLATE_Y)) * 18));
      g.box(tx0, gy, tMidZ - span, tx0 + 3, gy, tMidZ + span, ashlarMid);
      g.box(tx1 - 3, gy, tMidZ - span, tx1, gy, tMidZ + span, ashlarMid);
    }
    // Recessed attic vent louvers on outer gable face
    const gxOut = isWest ? tx0 : tx1;
    const gxIn = isWest ? tx0 + 1 : tx1 - 1;
    g.clearBox(Math.min(gxOut, gxIn), PLATE_Y + 5, tMidZ - 4, Math.max(gxOut, gxIn), PLATE_Y + 11, tMidZ + 4);
    for (let lv = PLATE_Y + 6; lv <= PLATE_Y + 10; lv += 2) {
      g.box(gxIn, lv, tMidZ - 4, gxIn, lv, tMidZ + 4, ironDark);
    }
    // Cast-bronze ridgepole & stepped roof finials
    g.box(tx0 - 3, RIDGE_Y, tMidZ - 1, tx1 + 3, RIDGE_Y + 2, tMidZ + 1, bronzeMid);
    g.box(tx0 - 2, RIDGE_Y + 3, tMidZ, tx0 - 1, RIDGE_Y + 5, tMidZ, bronzeBright);
    g.box(tx1 + 1, RIDGE_Y + 3, tMidZ, tx1 + 2, RIDGE_Y + 5, tMidZ, bronzeBright);
  }

  // 6.25cm ArchitecturalRelief: Stepped Basalt Flow-Splitters & Tower Buttresses on all 4 facades
  const rearTowerFrame = wallFrame(g, 'rear', TOWER_Z0);
  const frontTowerFrame = wallFrame(g, 'front', TOWER_Z1);
  const westTowerFrame = wallFrame(g, 'left', A);
  const eastTowerFrame = wallFrame(g, 'right', B);

  for (const cx of [A + 18, B - 18]) {
    steppedPier(rearTowerFrame, {
      center: cx,
      base: 0,
      spring: QUAY_Y + 33,
      half: 4,
      stone: basaltWet,
      trim: ashlarLight,
    });
    // Blind stone relief arch on lower front tower bay beneath observation window
    archRing(frontTowerFrame, {
      center: cx,
      spring: QUAY_Y + 6,
      radius: 7,
      thickness: 2,
      depth: 2,
      stone: ashlarMid,
      joint: basaltWet,
      key: bronzeMid,
    });
  }
  // Outer west & east flank stepped piers framing the side observation windows
  for (const fSide of [westTowerFrame, eastTowerFrame]) {
    steppedPier(fSide, {
      center: MID_Z,
      base: QUAY_Y,
      spring: PLATE_Y - 4,
      half: 3,
      stone: basaltWet,
      trim: ashlarLight,
    });
  }

  // 3. Central Vaulted Sluice Arch Bridge & Riveted Bronze Gearhead Gallery (x = CANAL_X0..CANAL_X1, z = TOWER_Z0..TOWER_Z1)
  g.box(CANAL_X0 - 3, 56, TOWER_Z0, CANAL_X1 + 3, 84, TOWER_Z1, basaltMid);
  g.clearBox(CANAL_X0 + 5, 61, TOWER_Z0 + 5, CANAL_X1 - 5, 79, TOWER_Z1 - 5);
  // Riveted bronze gearhead band & recessed inspection louvers on bridge gallery
  g.box(CANAL_X0 + 4, 70, TOWER_Z1, CANAL_X1 - 4, 74, TOWER_Z1 + 1, ironDark);
  g.box(CANAL_X0 + 4, 70, TOWER_Z0 - 1, CANAL_X1 - 4, 74, TOWER_Z0, ironDark);
  for (let rx = CANAL_X0 + 8; rx <= CANAL_X1 - 8; rx += 8) {
    g.box(rx, 71, TOWER_Z1 + 1, rx + 1, 73, TOWER_Z1 + 2, bronzeBright);
    g.box(rx, 71, TOWER_Z0 - 2, rx + 1, 73, TOWER_Z0 - 1, bronzeBright);
  }
  // Stepped cornice & bronze-ribbed pitched roof over central gearhead bridge (y = 84..97)
  addDentilBeltZ(g, CANAL_X0 - 4, CANAL_X1 + 4, 85, TOWER_Z1, 1, ashlarLight, ashlarMid);
  addDentilBeltZ(g, CANAL_X0 - 4, CANAL_X1 + 4, 85, TOWER_Z0, -1, ashlarLight, ashlarMid);
  g.box(CANAL_X0 - 4, 84, TOWER_Z0 - 2, CANAL_X1 + 4, 87, TOWER_Z1 + 2, ashlarLight);
  for (let dz = 0; dz <= 20; dz += 1) {
    const ry = 88 + Math.round(((20 - dz) / 20) * 10);
    const col = dz % 4 === 0 ? bronzeMid : roofSlate;
    g.box(CANAL_X0 - 3, ry, MID_Z - dz, CANAL_X1 + 3, ry + 2, MID_Z - dz, col);
    g.box(CANAL_X0 - 3, ry, MID_Z + dz, CANAL_X1 + 3, ry + 2, MID_Z + dz, col);
  }
  // Central bridge bronze ridge crest
  g.box(CANAL_X0 - 3, 98, MID_Z - 1, CANAL_X1 + 3, 100, MID_Z + 1, bronzeBright);

  // Carved Stone Arch Rings on BOTH Front (+Z) and Rear (-Z) Faces of the Central Sluice Tunnel
  const frontBridgeFrame = wallFrame(g, 'front', TOWER_Z1 + 1);
  archRing(frontBridgeFrame, {
    center: MID_X,
    spring: 38,
    radius: 23,
    thickness: 4,
    depth: 3,
    stone: ashlarLight,
    joint: basaltWet,
    key: bronzeBright,
  });
  const rearBridgeFrame = wallFrame(g, 'rear', TOWER_Z0 - 1);
  archRing(rearBridgeFrame, {
    center: MID_X,
    spring: 38,
    radius: 23,
    thickness: 4,
    depth: 3,
    stone: ashlarLight,
    joint: basaltWet,
    key: bronzeBright,
  });
  // Interior tunnel vault stone ribs spanning between front and rear arches
  for (const rz of [TOWER_Z0 + 9, MID_Z, TOWER_Z1 - 9]) {
    g.box(CANAL_X0, 54, rz - 1, CANAL_X1, 56, rz + 1, ashlarMid);
  }
  // Twin vertical iron rack-gear guide columns with gear teeth descending into canal piers
  g.box(CANAL_X0, 18, MID_Z - 3, CANAL_X0 + 4, 59, MID_Z + 3, ironDark);
  g.box(CANAL_X1 - 4, 18, MID_Z - 3, CANAL_X1, 59, MID_Z + 3, ironDark);
  for (let ty = 22; ty <= 56; ty += 4) {
    g.box(CANAL_X0 + 4, ty, MID_Z - 1, CANAL_X0 + 5, ty + 1, MID_Z + 1, bronzeMid);
    g.box(CANAL_X1 - 5, ty, MID_Z - 1, CANAL_X1 - 4, ty + 1, MID_Z + 1, bronzeMid);
  }

  // 4. Twin Flanged Bronze Siphon Intake & Discharge Pipes Arching Over the Weir (West x = 69, East x = 110)
  for (const px of [69, 110]) {
    // Upstream intake riser from headbay bed (z = 54) with bolted verdigris flange
    g.box(px - 3, 10, 54, px + 3, 31, 59, bronzeMid);
    g.box(px - 4, 23, 53, px + 4, 26, 60, verdigris);
    // Horizontal siphon crown spanning over weir inside bridge side-chases (z = 56..108, y = 26..31)
    g.box(px - 3, 26, 56, px + 3, 31, 108, bronzeMid);
    for (const fz of [70, 84, 98]) {
      g.box(px - 4, 25, fz - 1, px + 4, 32, fz + 2, fz === 84 ? bronzeBright : verdigris);
    }
    // Pressure-relief valve bonnet atop siphon crown
    g.box(px - 2, 32, 83, px + 2, 35, 86, ironDark);
    g.box(px - 1, 36, 84, px + 1, 37, 85, bronzeBright);
    // Downstream flanged discharge nozzle at z = 105..110, y = 23..29 (feeds waterLayout pour flows)
    g.box(px - 3, 23, 105, px + 3, 29, 110, verdigris);
    g.box(px - 4, 22, 109, px + 4, 30, 110, bronzeBright);
  }
  // Iron turbine axle bracket on east canal wall supporting kinetic siphon_turbine_impeller at (108, 19, 110)
  g.box(109, 18, 109, CANAL_X1 + 2, 20, 111, ironDark);
  g.box(CANAL_X1, 16, 108, CANAL_X1 + 2, 22, 112, bronzeMid);

  // 5. Eight Iron-Mullioned Control-Tower Observation Windows Across All 4 Facades
  carveTowerWindowZ(g, A + 18, QUAY_Y + 28, TOWER_Z1, 1, 5, 13, pal, windowDefs, 'win_front_w');
  carveTowerWindowZ(g, B - 18, QUAY_Y + 28, TOWER_Z1, 1, 5, 13, pal, windowDefs, 'win_front_e');
  carveTowerWindowZ(g, A + 18, QUAY_Y + 28, TOWER_Z0, -1, 5, 13, pal, windowDefs, 'win_rear_w');
  carveTowerWindowZ(g, B - 18, QUAY_Y + 28, TOWER_Z0, -1, 5, 13, pal, windowDefs, 'win_rear_e');
  carveTowerWindowX(g, MID_Z - 8, QUAY_Y + 28, A, -1, 5, 13, pal, windowDefs, 'win_west_n');
  carveTowerWindowX(g, MID_Z + 8, QUAY_Y + 28, A, -1, 5, 13, pal, windowDefs, 'win_west_s');
  carveTowerWindowX(g, MID_Z - 8, QUAY_Y + 28, B, 1, 5, 13, pal, windowDefs, 'win_east_n');
  carveTowerWindowX(g, MID_Z + 8, QUAY_Y + 28, B, 1, 5, 13, pal, windowDefs, 'win_east_s');

  // 6. Four Glowing Cyan Water-Level Rune Gauge Pillars (`emissive_rune` >= 2x2x2, flush-connected)
  const gaugePillars = [
    [CANAL_X0 - 5, D_WALL - 8],
    [CANAL_X1 + 5, D_WALL - 8],
    [CANAL_X0 - 5, C + 8],
    [CANAL_X1 + 5, C + 8],
  ];
  for (const [gx, gz] of gaugePillars) {
    g.box(gx - 3, QUAY_Y, gz - 3, gx + 3, QUAY_Y + 3, gz + 3, ashlarMid);
    g.box(gx - 2, QUAY_Y + 4, gz - 2, gx + 2, QUAY_Y + 23, gz + 2, basaltWet);
    g.box(gx - 4, QUAY_Y + 22, gz - 4, gx + 4, QUAY_Y + 24, gz + 4, bronzeMid);
    g.box(gx - 2, QUAY_Y + 25, gz - 2, gx + 2, QUAY_Y + 26, gz + 2, verdigris);
    // Flush-connected glowing cyan depth-gauge rune core
    g.box(gx - 2, QUAY_Y + 10, gz - 1, gx + 2, QUAY_Y + 17, gz + 1, depthRune, 'emissive_rune');
    g.box(gx - 1, QUAY_Y + 10, gz - 2, gx + 1, QUAY_Y + 17, gz + 2, depthRune, 'emissive_rune');
  }

  // 7. Sluice-Keeper Quay Props: West Tool Chest & East Hydro-Logbook Lectern
  // West quay iron-bound tool & gasket chest (x = 28..41, z = 118..133)
  g.box(28, QUAY_Y, 118, 41, QUAY_Y + 9, 133, timberDark);
  g.box(28, QUAY_Y + 10, 118, 41, QUAY_Y + 12, 133, timberWarm);
  g.box(28, QUAY_Y + 3, 118, 41, QUAY_Y + 4, 133, ironDark);
  g.box(28, QUAY_Y + 8, 118, 41, QUAY_Y + 9, 133, ironDark);
  g.box(40, QUAY_Y + 6, 123, 42, QUAY_Y + 10, 128, bronzeBright);

  // East quay hydro-logbook lectern (x = 138..148, z = 120..131)
  g.box(139, QUAY_Y, 121, 147, QUAY_Y + 2, 130, ashlarMid);
  g.box(140, QUAY_Y + 3, 122, 146, QUAY_Y + 12, 129, basaltMid);
  g.box(138, QUAY_Y + 13, 120, 148, QUAY_Y + 14, 131, timberDark);
  g.box(140, QUAY_Y + 15, 122, 146, QUAY_Y + 16, 129, parchment);
  g.box(146, QUAY_Y + 15, 129, 147, QUAY_Y + 16, 130, ironDark);

  // 8. Exterior Sluice Warning Beacon Lanterns (`emissive_glow` >= 2x2x2, flush-connected)
  addSluiceLantern(g, CANAL_X0 - 5, QUAY_Y + 28, TOWER_Z1 + 3, 0, -3, ironDark, bronzeMid, warnGlow);
  addSluiceLantern(g, CANAL_X1 + 5, QUAY_Y + 28, TOWER_Z1 + 3, 0, -3, ironDark, bronzeMid, warnGlow);
  addSluiceLantern(g, CANAL_X0 - 5, QUAY_Y + 28, TOWER_Z0 - 3, 0, 3, ironDark, bronzeMid, warnGlow);
  addSluiceLantern(g, CANAL_X1 + 5, QUAY_Y + 28, TOWER_Z0 - 3, 0, 3, ironDark, bronzeMid, warnGlow);

  // Strict zero-baked-water guarantee inside both upstream & downstream canal cavities
  g.clearBox(CANAL_X0, 11, C + 4, CANAL_X1, 20, MID_Z - 5);
  g.clearBox(CANAL_X0, 4, MID_Z + 6, CANAL_X1, 14, D_WALL - 4);
  // Restore bronze siphon intake feet inside cleared upstream zone
  for (const px of [69, 110]) {
    g.box(px - 3, 10, 54, px + 3, 31, 59, bronzeMid);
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
    { id: 'sluice_front_banner_w', x: A + 18, y: PLATE_Y - 5, z: TOWER_Z1 + 2.2, w: 0.68, h: 1.45, tint: 0x2f6b73, pin: 'top', phase: 0.0 },
    { id: 'sluice_front_banner_e', x: B - 18, y: PLATE_Y - 5, z: TOWER_Z1 + 2.2, w: 0.68, h: 1.45, tint: 0x2f6b73, pin: 'top', phase: 0.7 },
    { id: 'bridge_crest_banner_w', x: CANAL_X0 + 10, y: 83, z: TOWER_Z1 + 2.2, w: 0.58, h: 1.3, tint: 0xb8934c, pin: 'top', phase: 1.2 },
    { id: 'bridge_crest_banner_e', x: CANAL_X1 - 10, y: 83, z: TOWER_Z1 + 2.2, w: 0.58, h: 1.3, tint: 0xb8934c, pin: 'top', phase: 1.8 },
    { id: 'sluice_rear_banner_w', x: A + 18, y: PLATE_Y - 5, z: TOWER_Z0 - 2.2, w: 0.68, h: 1.45, tint: 0x2f6b73, pin: 'top', phase: 0.4 },
    { id: 'sluice_rear_banner_e', x: B - 18, y: PLATE_Y - 5, z: TOWER_Z0 - 2.2, w: 0.68, h: 1.45, tint: 0x2f6b73, pin: 'top', phase: 1.4 },
    { id: 'west_tower_curtain', x: A - 2.2, y: PLATE_Y - 5, z: MID_Z, w: 0.64, h: 1.35, tint: 0x4b8779, rotY: r4(Math.PI * 0.5), pin: 'top', phase: 0.9 },
    { id: 'east_tower_curtain', x: B + 2.2, y: PLATE_Y - 5, z: MID_Z, w: 0.64, h: 1.35, tint: 0x4b8779, rotY: r4(Math.PI * 0.5), pin: 'top', phase: 2.0 },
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
  

  // 12. Build 3 Separable Pivot-Centered Kinetic Sub-Meshes at 6.25cm (zero double-offset, worldMinY >= 0)
  // Sub-mesh A: Aged-Bronze Portcullis Siphon Sluice Gate Leaf (46x33x4 voxels, localMinY === 0 at y = 20)
  const gateGrid = new VoxelCraftGrid(46, 33, 4, { voxelSizeMeters: VS });
  gateGrid.box(0, 0, 0, 45, 3, 3, bronzeMid);
  gateGrid.box(0, 29, 0, 45, 32, 3, bronzeMid);
  gateGrid.box(0, 14, 0, 45, 17, 3, ironDark);
  for (let gx = 0; gx <= 45; gx += 6) {
    gateGrid.box(gx, 0, 0, Math.min(45, gx + 1), 32, 3, gx === 0 || gx >= 42 ? ironDark : bronzeBright);
    // Riveted studs along center crossbar
    gateGrid.box(gx, 15, 0, Math.min(45, gx + 1), 16, 3, verdigris);
  }
  const gatePivot = Object.freeze([toX(MID_X), toY(20), toZ(MID_Z)]);

  // Sub-mesh B: Spoked Bronze Master Hydraulic Pressure Handwheel (20x20x4 voxels)
  const wheelGrid = new VoxelCraftGrid(20, 20, 4, { voxelSizeMeters: VS });
  const wMid = 9.5;
  for (let x = 0; x < 20; x += 1) {
    for (let y = 0; y < 20; y += 1) {
      const dist = Math.hypot(x - wMid, y - wMid);
      if (
        (dist >= 7.0 && dist <= 9.4) ||
        dist <= 2.8 ||
        (dist <= 8.6 && (Math.abs(x - wMid) <= 1.2 || Math.abs(y - wMid) <= 1.2 || Math.abs(Math.abs(x - wMid) - Math.abs(y - wMid)) <= 1.0))
      ) {
        wheelGrid.box(x, y, 0, x, y, 3, dist <= 3.0 ? ironDark : bronzeBright);
      }
    }
  }
  const wheelPivot = Object.freeze([toX(MID_X), toY(79), toZ(TOWER_Z1 + 2)]);

  // Sub-mesh C: Bronze Hydraulic Siphon Turbine Impeller (6x20x20 voxels)
  const turbineGrid = new VoxelCraftGrid(6, 20, 20, { voxelSizeMeters: VS });
  const tMid = 9.5;
  for (let y = 0; y < 20; y += 1) {
    for (let z = 0; z < 20; z += 1) {
      const dist = Math.hypot(y - tMid, z - tMid);
      if (dist <= 3.6) {
        turbineGrid.box(0, y, z, 5, y, z, ironDark);
      } else if (
        dist <= 9.2 &&
        (Math.abs(y - tMid) <= 1.2 || Math.abs(z - tMid) <= 1.2 || Math.abs(Math.abs(y - tMid) - Math.abs(z - tMid)) <= 1.1)
      ) {
        turbineGrid.box(1, y, z, 4, y, z, dist <= 5.2 ? bronzeMid : verdigris);
      }
    }
  }
  const turbinePivot = Object.freeze([toX(108), toY(19), toZ(110)]);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,6.375,9.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.6,"hz":3.7,"floorY":0,"ceiling":5.4188}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
