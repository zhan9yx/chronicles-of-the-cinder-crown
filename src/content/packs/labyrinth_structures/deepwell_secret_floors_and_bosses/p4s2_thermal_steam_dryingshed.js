/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_thermal_steam_dryingshed.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_enc_thermal_steam_dryingshed` (地热蒸汽烘棚 / Geothermal Steam Ration-Drying Lodge).
 *
 * Subterranean geothermal-vent ration and cloak drying workshop architecture:
 * - Solid grounded basalt geothermal plinth, twin rear exhaust stacks, and stepped south
 *   approach facing +Z from y = 0 (`groundOffsetY = 0`).
 * - Basalt ashlar dado supporting timber-louvered drying walls, pitched slate roof with raised
 *   louvered moisture-exhaust monitor cupola, West copper steam manifold conduit and dry-carved
 *   condensate return pool, and East dry-carved thermal spring reservoir.
 * - Strict v2 `waterLayout` (3 dry-carved pools: west condensate return pool, copper drip spout
 *   trough, and east thermal spring reservoir + 1 condensate pour flow, zero baked static water voxels).
 * - Walkable single-story drying hall (`steam_drying_workshop_hall`) with central recessed
 *   geothermal radiant grate trench (`emissive_glow` fissure core), multi-tier herb and jerky
 *   drying racks, packing workbench with burlap bales, drying logbook, ration storage chest, and
 *   flush-connected tie-beam workshop lamps.
 * - Eight timber-mullioned windows (`glassPanes`), ten hanging cloak/herb drying strips and
 *   heat-shield curtains (`clothParts`), flush-connected amber workshop lamps (`emissive_glow`)
 *   and steam pressure-gauge rune cores (`emissive_rune`), plus 3 separable kinetic sub-meshes
 *   (zero double-offset): rotary monitor exhaust turbine fan, swaying suspended drying rack, and
 *   rotating brass steam pressure valve handwheel.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_thermal_steam_dryingshed';

const OLD_VS = 0.08;
const VS = 0.0625; // 16 voxels/m (6.25cm Variant B)
const SCALE = OLD_VS / VS;

function createScaledGrid(fg, s, dimX, dimY, dimZ) {
  const s0 = (v) => Math.round(v * s);
  const s1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  return {
    dimX,
    dimY,
    dimZ,
    w: dimX,
    h: dimY,
    d: dimZ,
    width: dimX,
    height: dimY,
    depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, colorOrPaint, materialKey) {
      const fx0 = s0(x0), fy0 = s0(y0), fz0 = s0(z0);
      const fx1 = s1(x1, fx0), fy1 = s1(y1, fy0), fz1 = s1(z1, fz0);
      if (materialKey !== undefined) {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
      } else {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint);
      }
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const fx0 = s0(x0), fy0 = s0(y0), fz0 = s0(z0);
      const fx1 = s1(x1, fx0), fy1 = s1(y1, fy0), fz1 = s1(z1, fz0);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, colorOrPaint, materialKey) {
      const fx0 = s0(x), fy0 = s0(y), fz0 = s0(z);
      const fx1 = s1(x, fx0), fy1 = s1(y, fy0), fz1 = s1(z, fz0);
      if (materialKey !== undefined) {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
      } else {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint);
      }
    },
    get(x, y, z) {
      return fg.get(s0(x), s0(y), s0(z));
    },
  };
}

const W = 148; // 11.84m
const H = 108; // 8.64m
const D = 128; // 10.24m

const A = 24;
const B = 120;
const C = 22;
const D_WALL = 90;
const PORCH_Z1 = 104;
const MID_X = 72;
const MID_Z = 56;

const FLOOR_Y = 10; // 0.80m grounded basalt plinth
const PLATE_Y = 56; // 4.48m timber-louvered eave plate
const RIDGE_Y = 76; // 6.08m main roof ridge
const MONITOR_TOP = 90; // 7.20m moisture-exhaust monitor top
const STACK_TOP = 96; // 7.68m twin rear geothermal exhaust stacks

// Nominal occupied bounds midpoint (aligned dynamically via measureOccupied at build time)
const CX = 72;
const CZ = 63;

const TURBINE_NODE = 'steam_exhaust_turbine';
const RACK_NODE = 'hanging_drying_rack';
const VALVE_NODE = 'steam_valve_wheel';

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * OLD_VS),
    y: r4(vy * OLD_VS),
    z: r4((vz - CZ) * OLD_VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * OLD_VS),
    r4(vy * OLD_VS),
    r4((vz - CZ) * OLD_VS),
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
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * OLD_VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'steam_drying_workshop_hall',
      name: '地热蒸汽恒温烘肉与药草晾晒主棚',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * OLD_VS),
      boundsVoxels: Object.freeze({
        x0: A + 4,
        x1: B - 4,
        y0: FLOOR_Y + 1,
        y1: PLATE_Y - 2,
        z0: C + 4,
        z1: D_WALL - 4,
      }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'dryingshed_front_portal',
      face: '+z',
      x0: MID_X - 10,
      x1: MID_X + 10,
      y0: FLOOR_Y,
      y1: FLOOR_Y + 30,
      z: D_WALL,
      widthMeters: r3(20 * OLD_VS),
      heightMeters: r3(30 * OLD_VS),
      floorYMeters: r3(FLOOR_Y * OLD_VS),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_drying_station',
    role: 'station',
    label: '在恒温地热格栅旁熏制肉干并烘干斗篷',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + 14) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 6, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + 18) }),
  }),
  Object.freeze({
    id: 'sock_steam_valve_control',
    role: 'control',
    label: '旋转西侧黄铜蒸汽阀门轮调节地热气压',
    approachLocal: Object.freeze({ position: staticPos(A - 8, 2, 32) }),
    contactLocal: Object.freeze({ position: staticPos(A - 3, FLOOR_Y + 14, 32) }),
    exitLocal: Object.freeze({ position: staticPos(A - 12, 2, 34) }),
  }),
  Object.freeze({
    id: 'sock_ration_storage_chest',
    role: 'storage',
    label: '开启防潮麻布肉干与干燥药草补给箱',
    approachLocal: Object.freeze({ position: staticPos(48, FLOOR_Y, 72) }),
    contactLocal: Object.freeze({ position: staticPos(36, FLOOR_Y + 6, 72) }),
    exitLocal: Object.freeze({ position: staticPos(52, FLOOR_Y, 68) }),
  }),
  Object.freeze({
    id: 'sock_condensate_water_pool',
    role: 'water',
    label: '于冷凝回水池与温泉蓄水槽舀取温水',
    approachLocal: Object.freeze({ position: staticPos(15, 2, 76) }),
    contactLocal: Object.freeze({ position: staticPos(15, 11, 64) }),
    exitLocal: Object.freeze({ position: staticPos(15, 2, 82) }),
  }),
  Object.freeze({
    id: 'sock_pressure_rune_lamps',
    role: 'light',
    label: '查看蒸汽压力表符文并拨亮防潮棚灯',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, PORCH_Z1 - 6) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 28, D_WALL) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, PORCH_Z1) }),
  }),
  Object.freeze({
    id: 'sock_drying_schedule_ledger',
    role: 'text',
    label: '翻阅地热熏肉与药草烘干火候记录册',
    approachLocal: Object.freeze({ position: staticPos(92, FLOOR_Y, 72) }),
    contactLocal: Object.freeze({ position: staticPos(104, FLOOR_Y + 11, 72) }),
    exitLocal: Object.freeze({ position: staticPos(88, FLOOR_Y, 72) }),
  }),
  Object.freeze({
    id: 'sock_hanging_drying_rack',
    role: 'display',
    label: '悬挂湿透远征斗篷与药草束于中央烘架',
    approachLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + 12) }),
    contactLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y + 24, MID_Z) }),
    exitLocal: Object.freeze({ position: staticPos(MID_X, FLOOR_Y, MID_Z + 16) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_thermal_steam_dryingshed',
  variantId: 'p4s2_thermal_steam_dryingshed',
  storageProfile: Object.freeze({
    kind: 'dried_ration_and_herb_chest',
    slots: 20,
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: TURBINE_NODE,
    node: TURBINE_NODE,
    label: '百叶排湿天窗顶铜铁排汽涡轮风扇',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 1.55,
    phase: 0.0,
    pivot: staticVec3(MID_X, MONITOR_TOP + 1, MID_Z),
  }),
  Object.freeze({
    id: RACK_NODE,
    node: RACK_NODE,
    label: '热汽上升摆动的中央悬挂药草烘干吊架',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.12,
    speed: 1.4,
    phase: 0.3,
    pivot: staticVec3(MID_X, PLATE_Y - 3, MID_Z),
  }),
  Object.freeze({
    id: VALVE_NODE,
    node: VALVE_NODE,
    label: '西侧紫铜蒸汽总管黄铜调压阀门轮',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.9,
    phase: 0.0,
    pivot: staticVec3(A - 3, FLOOR_Y + 14, 32),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_drying_station',
      kind: 'station',
      domain: 'drying',
      socket: 'sock_drying_station',
      node: TURBINE_NODE,
      at: staticVec3(MID_X, FLOOR_Y + 6, MID_Z),
    }),
    Object.freeze({
      id: 'port_steam_valve_control',
      kind: 'control',
      socket: 'sock_steam_valve_control',
      node: VALVE_NODE,
      at: staticVec3(A - 3, FLOOR_Y + 14, 32),
    }),
    Object.freeze({
      id: 'port_ration_storage_chest',
      kind: 'storage',
      socket: 'sock_ration_storage_chest',
      at: staticVec3(36, FLOOR_Y + 6, 72),
      slots: 20,
      accepts: Object.freeze(['dried_meat', 'cave_herbs', 'dry_cloaks', 'dried_mushrooms']),
    }),
    Object.freeze({
      id: 'port_condensate_water_pool',
      kind: 'water',
      socket: 'sock_condensate_water_pool',
      at: staticVec3(15, 11, 64),
    }),
    Object.freeze({
      id: 'port_pressure_rune_lamps',
      kind: 'light',
      socket: 'sock_pressure_rune_lamps',
      at: staticVec3(MID_X, FLOOR_Y + 28, D_WALL),
    }),
    Object.freeze({
      id: 'port_drying_schedule_ledger',
      kind: 'text',
      socket: 'sock_drying_schedule_ledger',
      at: staticVec3(104, FLOOR_Y + 11, 72),
    }),
    Object.freeze({
      id: 'port_hanging_drying_rack',
      kind: 'display',
      socket: 'sock_hanging_drying_rack',
      node: RACK_NODE,
      at: staticVec3(MID_X, FLOOR_Y + 24, MID_Z),
      accepts: Object.freeze(['wet_cloaks', 'herb_bundle', 'herb_bundles', 'jerky_strips', 'rope_coil', 'burlap_sack', 'lantern_small']),
      clearanceM: Object.freeze([1.4, 1.2, 0.8]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '地热蒸汽烘棚',
  nameEn: 'Geothermal Steam Ration-Drying Lodge',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  familyId: 'deepwell_thermal_steam_dryingshed',
  variantId: 'p4s2_thermal_steam_dryingshed',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(20 * OLD_VS),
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
    roughness: 0.75,
    metalness: 0.3,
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

function addWorkshopLamp(g, x, y, z, dxWall, dzWall, ironDark, brassValve, amberGlow) {
  const x0 = Math.min(x, x + dxWall);
  const x1 = Math.max(x, x + dxWall);
  const z0 = Math.min(z, z + dzWall);
  const z1 = Math.max(z, z + dzWall);
  g.box(x0, y + 3, z0, x1, y + 4, z1, ironDark);
  g.box(x - 1, y + 2, z - 1, x + 1, y + 2, z + 1, brassValve);
  g.box(x - 1, y - 2, z - 1, x + 1, y - 1, z + 1, ironDark);
  g.box(x - 1, y - 1, z - 1, x - 1, y + 2, z - 1, ironDark);
  g.box(x + 1, y - 1, z + 1, x + 1, y + 2, z + 1, ironDark);
  g.box(x, y, z, x + 1, y + 1, z + 1, amberGlow, 'emissive_glow');
}

function carveLouverWindowZ(g, wx, wy, zWall, dirZ, halfW, height, pal, windowDefs, id) {
  const zIn0 = dirZ > 0 ? zWall - 3 : zWall;
  const zIn1 = dirZ > 0 ? zWall : zWall + 3;
  const zOut1 = zWall + dirZ;
  const zOut2 = zWall + dirZ * 2;

  g.clearBox(wx - halfW, wy, zIn0, wx + halfW, wy + height, zIn1);

  g.box(wx - halfW - 2, wy - 2, zWall, wx + halfW + 2, wy - 1, zOut2, pal.basaltLight);
  g.box(wx - halfW - 2, wy, zWall, wx - halfW - 1, wy + height + 1, zOut1, pal.timberDark);
  g.box(wx + halfW + 1, wy, zWall, wx + halfW + 2, wy + height + 1, zOut1, pal.timberDark);
  g.box(wx - halfW - 2, wy + height + 1, zWall, wx + halfW + 2, wy + height + 2, zOut2, pal.timberDark);
  g.box(wx, wy, zWall, wx, wy + height, zOut1, pal.timberLight);
  g.box(wx - halfW, wy + Math.floor(height * 0.5), zWall, wx + halfW, wy + Math.floor(height * 0.5), zOut1, pal.timberLight);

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

function carveLouverWindowX(g, wz, wy, xWall, dirX, halfW, height, pal, windowDefs, id) {
  const xIn0 = dirX > 0 ? xWall - 3 : xWall;
  const xIn1 = dirX > 0 ? xWall : xWall + 3;
  const xOut1 = xWall + dirX;
  const xOut2 = xWall + dirX * 2;

  g.clearBox(xIn0, wy, wz - halfW, xIn1, wy + height, wz + halfW);

  g.box(xWall, wy - 2, wz - halfW - 2, xOut2, wy - 1, wz + halfW + 2, pal.basaltLight);
  g.box(xWall, wy, wz - halfW - 2, xOut1, wy + height + 1, wz - halfW - 1, pal.timberDark);
  g.box(xWall, wy, wz + halfW + 1, xOut1, wy + height + 1, wz + halfW + 2, pal.timberDark);
  g.box(xWall, wy + height + 1, wz - halfW - 2, xOut2, wy + height + 2, wz + halfW + 2, pal.timberDark);
  g.box(xWall, wy, wz, xOut1, wy + height, wz, pal.timberLight);
  g.box(xWall, wy + Math.floor(height * 0.5), wz - halfW, xOut1, wy + Math.floor(height * 0.5), wz + halfW, pal.timberLight);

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
    id: "condensate_return_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 717,
    spillRimY: 1.2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "condensate_return_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.5812,
          y: 1.2,
          z: -0.6138,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.224,
      }),
      Object.freeze({
        id: "condensate_return_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.5812,
          y: 1.35,
          z: -1.4638,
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
    id: "copper_condensate_spout",
    closedShell: true,
    initialMass: 0,
    capacityL: 25,
    spillRimY: 2.08,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "copper_condensate_spout_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -4.2212,
          y: 2.08,
          z: -0.6137,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
      Object.freeze({
        id: "copper_condensate_spout_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -4.2212,
          y: 2.23,
          z: -0.5837,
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
    id: "thermal_spring_reservoir",
    closedShell: true,
    initialMass: 0,
    capacityL: 819,
    spillRimY: 1.2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "thermal_spring_reservoir_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 4.4987,
          y: 1.2,
          z: -0.4537,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.256,
      }),
      Object.freeze({
        id: "thermal_spring_reservoir_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 4.4987,
          y: 1.35,
          z: -1.3037,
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
    id: "condensate_return_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -4.5812,
      y: 1.45,
      z: -0.6138,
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
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const fg = grid(Math.round(W * SCALE), Math.round(H * SCALE), Math.round(D * SCALE), VS);
  const g = createScaledGrid(fg, SCALE, W, H, D);

  // Immediate integer-evaluated painted surface palette (legal surfaces, high color richness)
  const basaltDark = paint('ashlar', 0x30333a);
  const basaltMid = paint('ashlar', 0x484d55);
  const basaltLight = paint('ashlar', 0x676e78);
  const timberDark = paint('timber', 0x4a3425);
  const timberMid = paint('timber', 0x6c4e37);
  const timberLight = paint('timber', 0x8d6948);
  const roofSlate = paint('tile', 0x343c46);
  const roofTrim = paint('tile', 0x4b5664);
  const copperPipe = paint('metal', 0xb3643b);
  const copperPatina = paint('metal', 0x568074);
  const brassValve = paint('metal', 0xc99c42);
  const ironDark = paint('metal', 0x282c32);
  const herbSage = paint('fur', 0x5c7a4b);
  const herbRed = paint('silk', 0xa64a38);
  const burlapTan = paint('plaster', 0xb49c72);
  const steamGlow = 0xff7a33;
  const gaugeRune = 0x5ee6d8;

  const pal = {
    basaltDark,
    basaltMid,
    basaltLight,
    timberDark,
    timberMid,
    timberLight,
    roofSlate,
    roofTrim,
    copperPipe,
    copperPatina,
    brassValve,
    ironDark,
    herbSage,
    herbRed,
    burlapTan,
  };

  const windowDefs = [];

  // 1. Solid Grounded Basalt Geothermal Plinth & Front Porch Deck (y = 0..FLOOR_Y-1)
  g.box(A - 4, 0, C - 4, B + 4, 3, PORCH_Z1 + 2, basaltDark);
  g.box(A - 2, 4, C - 2, B + 2, FLOOR_Y - 2, PORCH_Z1 + 1, basaltMid);
  g.box(A - 3, FLOOR_Y - 1, C - 3, B + 3, FLOOR_Y - 1, PORCH_Z1 + 2, basaltLight);
  // Warm planked timber workshop floor flush at y = FLOOR_Y - 1
  g.box(A + 3, FLOOR_Y - 1, C + 3, B - 3, FLOOR_Y - 1, D_WALL - 3, timberMid);

  // Smooth 1:2 rise/run basalt approach steps on +Z (z = PORCH_Z1+2 .. PORCH_Z1+11)
  for (let s = 0; s < 5; s += 1) {
    const stepTop = FLOOR_Y - 2 - s * 2;
    const z0 = PORCH_Z1 + 2 + s * 2;
    const z1 = z0 + 1;
    g.box(MID_X - 13, 0, z0, MID_X + 13, Math.max(0, stepTop), z1, s % 2 === 0 ? basaltLight : basaltMid);
  }
  g.box(MID_X - 16, 0, PORCH_Z1 + 2, MID_X - 14, FLOOR_Y + 2, PORCH_Z1 + 11, basaltDark);
  g.box(MID_X + 14, 0, PORCH_Z1 + 2, MID_X + 16, FLOOR_Y + 2, PORCH_Z1 + 11, basaltDark);

  // 2. Basalt Dado + Timber-Louvered Moisture-Venting Workshop Walls (4 complete facades)
  const WALL_T = 3;
  // Basalt stone lower dado (y = FLOOR_Y..FLOOR_Y+14)
  g.box(A, FLOOR_Y, C, B, FLOOR_Y + 14, C + WALL_T, basaltDark);
  g.box(A, FLOOR_Y, D_WALL - WALL_T, B, FLOOR_Y + 14, D_WALL, basaltDark);
  g.box(A, FLOOR_Y, C, A + WALL_T, FLOOR_Y + 14, D_WALL, basaltDark);
  g.box(B - WALL_T, FLOOR_Y, C, B, FLOOR_Y + 14, D_WALL, basaltDark);
  // Basalt sill belt course
  g.box(A - 1, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 16, C + WALL_T, basaltLight);
  g.box(A - 1, FLOOR_Y + 15, D_WALL - WALL_T, B + 1, FLOOR_Y + 16, D_WALL + 1, basaltLight);
  g.box(A - 1, FLOOR_Y + 15, C - 1, A + WALL_T, FLOOR_Y + 16, D_WALL + 1, basaltLight);
  g.box(B - WALL_T, FLOOR_Y + 15, C - 1, B + 1, FLOOR_Y + 16, D_WALL + 1, basaltLight);
  // Upper timber-louvered drying walls (y = FLOOR_Y+17..PLATE_Y)
  for (let y = FLOOR_Y + 17; y <= PLATE_Y; y += 1) {
    const col = y % 4 === 0 ? timberDark : timberMid;
    g.box(A, y, C, B, y, C + WALL_T, col);
    g.box(A, y, D_WALL - WALL_T, B, y, D_WALL, col);
    g.box(A, y, C, A + WALL_T, y, D_WALL, col);
    g.box(B - WALL_T, y, C, B, y, D_WALL, col);
  }
  // Heavy corner posts & eave cornice
  for (const [cx, cz] of [[A, C], [B, C], [A, D_WALL], [B, D_WALL]]) {
    g.box(cx - 1, FLOOR_Y, cz - 1, cx + 1, PLATE_Y, cz + 1, timberDark);
  }
  g.box(A - 1, PLATE_Y - 2, C - 1, B + 1, PLATE_Y, C + 1, timberDark);
  g.box(A - 1, PLATE_Y - 2, D_WALL - 1, B + 1, PLATE_Y, D_WALL + 1, timberDark);

  // Rear (-Z) Twin Grounded Geothermal Exhaust Stacks & Central Stepped Buttress
  for (const sx of [A + 16, B - 16]) {
    g.box(sx - 6, 0, C - 10, sx + 6, FLOOR_Y + 12, C + 1, basaltDark);
    g.box(sx - 5, FLOOR_Y + 13, C - 9, sx + 5, PLATE_Y + 6, C + 1, basaltMid);
    g.box(sx - 4, PLATE_Y + 7, C - 8, sx + 4, STACK_TOP - 3, C, ironDark);
    g.box(sx - 5, STACK_TOP - 2, C - 9, sx + 5, STACK_TOP, C + 1, copperPipe);
  }
  const rearFrame = wallFrame(g, 'rear', C);
  steppedPier(rearFrame, {
    center: MID_X,
    base: 0,
    spring: FLOOR_Y + 28,
    half: 3,
    stone: basaltDark,
    trim: basaltLight,
  });

  // 3. Front (+Z) Covered Timber Porch, Arched Portal & Steam Pressure-Gauge Rune Core
  const frontFrame = wallFrame(g, 'front', D_WALL + 1);
  archRing(frontFrame, {
    center: MID_X,
    spring: FLOOR_Y + 22,
    radius: 11,
    thickness: 2,
    depth: 2,
    stone: basaltLight,
    joint: basaltDark,
    key: brassValve,
  });
  // Steam pressure-gauge rune dial (`emissive_rune` >= 2x2x2) recessed above portal arch
  g.box(MID_X - 3, FLOOR_Y + 34, D_WALL, MID_X + 3, FLOOR_Y + 40, D_WALL + 2, copperPipe);
  g.box(MID_X - 1, FLOOR_Y + 36, D_WALL + 1, MID_X + 1, FLOOR_Y + 38, D_WALL + 2, gaugeRune, 'emissive_rune');

  // Clear Main Entry Doorway (1.60m wide x 2.40m tall, 100% unobstructed)
  g.clearBox(MID_X - 10, FLOOR_Y, D_WALL - 6, MID_X + 10, FLOOR_Y + 30, D_WALL + 2);
  g.box(MID_X - 12, FLOOR_Y, D_WALL - 3, MID_X - 11, FLOOR_Y + 31, D_WALL + 1, timberDark);
  g.box(MID_X + 11, FLOOR_Y, D_WALL - 3, MID_X + 12, FLOOR_Y + 31, D_WALL + 1, timberDark);
  g.box(MID_X - 12, FLOOR_Y + 31, D_WALL - 3, MID_X + 12, FLOOR_Y + 33, D_WALL + 1, timberDark);

  // Front Porch Posts & Sloped Slate Canopy
  for (const px of [A + 4, MID_X - 16, MID_X + 16, B - 4]) {
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, FLOOR_Y + 3, PORCH_Z1 + 1, basaltLight);
    g.box(px - 1, FLOOR_Y + 3, PORCH_Z1 - 2, px + 1, PLATE_Y - 12, PORCH_Z1, timberDark);
  }
  g.box(A + 2, PLATE_Y - 13, PORCH_Z1 - 3, B - 2, PLATE_Y - 10, PORCH_Z1 + 1, timberDark);
  for (let dz = 0; dz <= 16; dz += 1) {
    const ry = PLATE_Y - 4 - Math.round((dz / 16) * 8);
    g.box(A, ry, D_WALL + dz, B, ry + 1, D_WALL + dz, dz % 4 === 0 ? roofTrim : roofSlate);
  }

  // 4. Pitched Slate Roof with Tall Full-Length Louvered Moisture-Exhaust Monitor Ridge
  const halfSpanZ = Math.floor((D_WALL - C) / 2) + 4; // 38
  for (let dz = 0; dz <= halfSpanZ; dz += 1) {
    const rise = Math.round(((halfSpanZ - dz) / halfSpanZ) * (RIDGE_Y - PLATE_Y));
    const ry = PLATE_Y + rise;
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const col = dz % 5 === 0 ? timberDark : dz % 3 === 0 ? roofTrim : roofSlate;
    if (zN >= C - 4) g.box(A - 4, ry, zN, B + 4, ry + 2, zN, col);
    if (zS <= D_WALL + 4) g.box(A - 4, ry, zS, B + 4, ry + 2, zS, col);
  }
  // Fill East & West Gable Triangles
  for (let gy = PLATE_Y; gy <= RIDGE_Y; gy += 1) {
    const frac = (RIDGE_Y - gy) / (RIDGE_Y - PLATE_Y);
    const span = Math.max(1, Math.round(frac * (D_WALL - C) * 0.5));
    g.box(A, gy, MID_Z - span, A + 2, gy, MID_Z + span, timberMid);
    g.box(B - 2, gy, MID_Z - span, B, gy, MID_Z + span, timberMid);
  }
  // Raised Louvered Moisture-Exhaust Monitor Cupola (x = 40..104, z = MID_Z-8..MID_Z+8, y = RIDGE_Y-2..MONITOR_TOP)
  g.box(40, RIDGE_Y - 2, MID_Z - 8, 104, MONITOR_TOP - 3, MID_Z + 8, timberDark);
  g.clearBox(43, RIDGE_Y, MID_Z - 6, 101, MONITOR_TOP - 4, MID_Z + 6);
  for (let mx = 42; mx <= 102; mx += 6) {
    g.box(mx, RIDGE_Y - 1, MID_Z - 8, mx + 1, MONITOR_TOP - 3, MID_Z - 7, timberLight);
    g.box(mx, RIDGE_Y - 1, MID_Z + 7, mx + 1, MONITOR_TOP - 3, MID_Z + 8, timberLight);
  }
  g.box(38, MONITOR_TOP - 2, MID_Z - 10, 106, MONITOR_TOP, MID_Z + 10, copperPatina);

  // Interior Tie-Beams at exact X positions for flush-connected hanging lamps & central kinetic rack
  for (const bx of [A + 22, MID_X, B - 22]) {
    g.box(bx - 1, PLATE_Y - 3, C + 2, bx + 1, PLATE_Y - 1, D_WALL - 2, timberDark);
  }

  // 5. Eight Timber-Mullioned Moisture-Proof Observation Windows Across All 4 Facades
  carveLouverWindowZ(g, A + 18, FLOOR_Y + 18, D_WALL, 1, 5, 11, pal, windowDefs, 'win_front_w');
  carveLouverWindowZ(g, B - 18, FLOOR_Y + 18, D_WALL, 1, 5, 11, pal, windowDefs, 'win_front_e');
  carveLouverWindowZ(g, A + 32, FLOOR_Y + 18, C, -1, 5, 11, pal, windowDefs, 'win_rear_w');
  carveLouverWindowZ(g, B - 32, FLOOR_Y + 18, C, -1, 5, 11, pal, windowDefs, 'win_rear_e');
  carveLouverWindowX(g, C + 18, FLOOR_Y + 20, A, -1, 5, 11, pal, windowDefs, 'win_west_n');
  carveLouverWindowX(g, D_WALL - 18, FLOOR_Y + 20, A, -1, 5, 11, pal, windowDefs, 'win_west_s');
  carveLouverWindowX(g, C + 18, FLOOR_Y + 20, B, 1, 5, 11, pal, windowDefs, 'win_east_n');
  carveLouverWindowX(g, D_WALL - 18, FLOOR_Y + 20, B, 1, 5, 11, pal, windowDefs, 'win_east_s');

  // 6. Exterior West (-X): Copper Steam Manifold Conduit & Dry-Carved Condensate Return Pool
  // Copper steam manifold pipe along north-west wall (supports kinetic steam valve wheel at x = A-3, z = 32)
  g.box(A - 3, 0, 28, A, FLOOR_Y + 20, 36, basaltDark);
  g.box(A - 3, FLOOR_Y + 6, 30, A, FLOOR_Y + 18, 34, copperPipe);
  g.box(A - 2, FLOOR_Y + 12, 34, A, FLOOR_Y + 15, 56, copperPipe);
  // Dry-carved basalt condensate return pool (x = 8..22, z = 40..72, ZERO static water voxels!)
  g.box(8, 0, 40, A - 2, 5, 72, basaltDark);
  g.box(8, 6, 40, A - 2, 14, 72, basaltMid);
  g.box(8, 14, 40, A - 2, 15, 72, basaltLight);
  g.clearBox(11, 7, 43, A - 5, 15, 69);
  g.box(11, 6, 43, A - 5, 6, 69, copperPatina);
  // Copper condensate drip spout trough emerging from west wall (y = 22..26, z = 53..59)
  g.box(16, 22, 53, A, 25, 59, copperPipe);
  g.clearBox(16, 24, 54, A - 1, 26, 58);

  // 7. Exterior East (+X): Dry-Carved Basalt Thermal Spring Reservoir (x = B+1..136, z = 42..74)
  g.box(B + 1, 0, 42, 136, 5, 74, basaltDark);
  g.box(B + 1, 6, 42, 136, 14, 74, basaltMid);
  g.box(B + 1, 14, 42, 136, 15, 74, basaltLight);
  g.clearBox(B + 4, 7, 45, 133, 15, 71);
  g.box(B + 4, 6, 45, 133, 6, 71, basaltDark);

  // 8. Walkable Drying Workshop Interior: Central Geothermal Grate Trench, Racks, Workbench & Chest
  // Central recessed geothermal radiant steam grate trench (x = 60..84, z = 48..64)
  g.clearBox(62, FLOOR_Y - 3, 50, 82, FLOOR_Y - 1, 62);
  // Glowing red-amber geothermal fissure bed flush-connected at trench bottom (y = FLOOR_Y-3..FLOOR_Y-2)
  g.box(66, FLOOR_Y - 3, 53, 78, FLOOR_Y - 2, 59, steamGlow, 'emissive_glow');
  // Iron floor grate bars flush at FLOOR_Y - 1 so the floor remains cleanly walkable
  for (let gx = 62; gx <= 82; gx += 2) {
    g.box(gx, FLOOR_Y - 1, 50, gx, FLOOR_Y - 1, 62, ironDark);
  }
  for (let gz = 50; gz <= 62; gz += 3) {
    g.box(62, FLOOR_Y - 1, gz, 82, FLOOR_Y - 1, gz, ironDark);
  }

  // Multi-Tier Herb & Jerky Drying Racks along North-West & North-East walls
  for (const [rx0, rx1] of [[30, 50], [94, 114]]) {
    g.box(rx0, FLOOR_Y, 28, rx0 + 1, FLOOR_Y + 22, 30, timberDark);
    g.box(rx1 - 1, FLOOR_Y, 28, rx1, FLOOR_Y + 22, 30, timberDark);
    g.box(rx0, FLOOR_Y, 38, rx0 + 1, FLOOR_Y + 22, 40, timberDark);
    g.box(rx1 - 1, FLOOR_Y, 38, rx1, FLOOR_Y + 22, 40, timberDark);
    for (const sy of [FLOOR_Y + 7, FLOOR_Y + 14, FLOOR_Y + 21]) {
      g.box(rx0, sy, 28, rx1, sy + 1, 40, timberLight);
      g.box(rx0 + 2, sy + 2, 30, rx0 + 9, sy + 3, 38, herbSage);
      g.box(rx1 - 9, sy + 2, 30, rx1 - 2, sy + 3, 38, herbRed);
    }
  }

  // South-East Packing Workbench, Burlap Bales & Drying Schedule Ledger (x = 96..114, z = 64..78)
  g.box(96, FLOOR_Y, 64, 114, FLOOR_Y + 9, 78, timberDark);
  g.box(95, FLOOR_Y + 10, 63, 115, FLOOR_Y + 11, 79, timberLight);
  g.box(106, FLOOR_Y + 12, 66, 112, FLOOR_Y + 16, 72, burlapTan);
  g.box(98, FLOOR_Y + 12, 69, 103, FLOOR_Y + 13, 75, burlapTan);

  // South-West Iron-Bound Dried-Ration & Cloak Storage Chest (x = 30..44, z = 66..78)
  g.box(30, FLOOR_Y, 66, 44, FLOOR_Y + 8, 78, timberDark);
  g.box(30, FLOOR_Y + 9, 66, 44, FLOOR_Y + 10, 78, timberLight);
  g.box(30, FLOOR_Y + 2, 66, 44, FLOOR_Y + 3, 78, ironDark);
  g.box(43, FLOOR_Y + 6, 70, 45, FLOOR_Y + 9, 74, brassValve);

  // Flush-Connected Interior Hanging Workshop Lamps mounted directly on tie-beams (ZERO detached cells)
  for (const lx of [A + 22, B - 22]) {
    g.box(lx, FLOOR_Y + 34, MID_Z, lx, PLATE_Y - 1, MID_Z, ironDark);
    g.box(lx - 2, FLOOR_Y + 33, MID_Z - 2, lx + 2, FLOOR_Y + 34, MID_Z + 2, brassValve);
    g.box(lx - 1, FLOOR_Y + 30, MID_Z - 1, lx + 1, FLOOR_Y + 32, MID_Z + 1, steamGlow, 'emissive_glow');
    g.box(lx - 2, FLOOR_Y + 28, MID_Z - 2, lx + 2, FLOOR_Y + 29, MID_Z + 2, ironDark);
  }

  // 9. Exterior Moisture-Proof Amber Workshop Lamps (`emissive_glow` >= 2x2x2, flush-connected)
  addWorkshopLamp(g, MID_X - 16, FLOOR_Y + 24, PORCH_Z1 + 1, 0, -2, ironDark, brassValve, steamGlow);
  addWorkshopLamp(g, MID_X + 16, FLOOR_Y + 24, PORCH_Z1 + 1, 0, -2, ironDark, brassValve, steamGlow);
  addWorkshopLamp(g, MID_X, FLOOR_Y + 26, C - 2, 0, 2, ironDark, brassValve, steamGlow);
  addWorkshopLamp(g, B + 2, FLOOR_Y + 28, MID_Z, -2, 0, ironDark, brassValve, steamGlow);

  // Native 6.25cm ArchitecturalRelief micro-carving pass directly on fg
  const sf = (v) => Math.round(v * SCALE);
  const fineCopperTrim = paint('metal', 0xc47344);
  const fineSlateAccent = paint('tile', 0x414b57);
  const fineBasaltTrim = paint('ashlar', 0x5b626d);
  const fFront = wallFrame(fg, 'front', sf(D_WALL));
  const fRear = wallFrame(fg, 'rear', sf(C));
  const fLeft = wallFrame(fg, 'left', sf(A));
  const fRight = wallFrame(fg, 'right', sf(B));
  for (const fx of [sf(A + 12), sf(B - 12)]) {
    steppedPier(fFront, { center: fx, base: sf(FLOOR_Y), spring: sf(PLATE_Y - 2), half: 3, stone: basaltDark, cap: basaltLight });
  }
  steppedPier(fRear, { center: sf(MID_X), base: sf(FLOOR_Y), spring: sf(PLATE_Y - 2), half: 4, stone: basaltDark, cap: fineBasaltTrim });
  for (const fz of [sf(C + 18), sf(D_WALL - 18)]) {
    steppedPier(fLeft, { center: fz, base: sf(FLOOR_Y), spring: sf(PLATE_Y - 2), half: 3, stone: basaltDark, cap: basaltLight });
    steppedPier(fRight, { center: fz, base: sf(FLOOR_Y), spring: sf(PLATE_Y - 2), half: 3, stone: basaltDark, cap: basaltLight });
  }
  archRing(fFront, { center: sf(MID_X), spring: sf(FLOOR_Y + 28), radius: 13, thickness: 3, depth: 3, stone: fineBasaltTrim, joint: ironDark, key: fineCopperTrim });
  archRing(fRear, { center: sf(MID_X), spring: sf(FLOOR_Y + 24), radius: 11, thickness: 3, depth: 3, stone: basaltLight, joint: ironDark, key: brassValve });
  const finePatinaAccent = paint('metal', 0x6a9486);
  const fineTimberTrim = paint('timber', 0x7b5b3f);
  const fineSillStone = paint('ashlar', 0x767e8a);
  // Fine 6.25cm eave dentil course, plinth water-table bevel & patina drip flashing
  for (let fx = sf(A); fx <= sf(B); fx += 4) {
    fg.box(fx, sf(PLATE_Y) - 2, sf(D_WALL) + 1, fx + 1, sf(PLATE_Y), sf(D_WALL) + 2, fineCopperTrim);
    fg.box(fx, sf(PLATE_Y) - 2, sf(C) - 2, fx + 1, sf(PLATE_Y), sf(C) - 1, fineSlateAccent);
    fg.box(fx, sf(FLOOR_Y + 15), sf(D_WALL) + 1, fx + 2, sf(FLOOR_Y + 16), sf(D_WALL) + 2, fineSillStone);
    fg.box(fx, sf(FLOOR_Y + 15), sf(C) - 2, fx + 2, sf(FLOOR_Y + 16), sf(C) - 1, fineSillStone);
  }
  for (let fz = sf(C); fz <= sf(D_WALL); fz += 4) {
    fg.box(sf(A) - 2, sf(PLATE_Y) - 2, fz, sf(A) - 1, sf(PLATE_Y), fz + 1, finePatinaAccent);
    fg.box(sf(B) + 1, sf(PLATE_Y) - 2, fz, sf(B) + 2, sf(PLATE_Y), fz + 1, finePatinaAccent);
    fg.box(sf(A) - 2, sf(FLOOR_Y + 17), fz, sf(A) - 1, sf(FLOOR_Y + 19), fz + 1, fineTimberTrim);
    fg.box(sf(B) + 1, sf(FLOOR_Y + 17), fz, sf(B) + 2, sf(FLOOR_Y + 19), fz + 1, fineTimberTrim);
  }
  // Re-clear portal doorway opening cleanly
  g.clearBox(MID_X - 10, FLOOR_Y, D_WALL - 5, MID_X + 10, FLOOR_Y + 28, D_WALL + 2);

  // Measure actual occupied bounds for exact channel & kinetic alignment
  const occ = measureOccupied(fg);
  const toX = (vx) => r4((vx * SCALE - occ.cx) * VS);
  const toY = (vy) => r4((vy * SCALE - occ.minY) * VS);
  const toZ = (vz) => r4((vz * SCALE - occ.cz) * VS);

  // 10. Eight Timber-Mullioned Observation Window Glass Panes (positive 2-tuple size)
  const glassPanes = Object.freeze(
    windowDefs.map((w) => {
      const mx = (w.x0 + w.x1 + 1) * 0.5;
      const my = (w.y0 + w.y1 + 1) * 0.5;
      const mz = (w.z0 + w.z1 + 1) * 0.5;
      const widthM = r4((w.axis === 'z' ? w.x1 - w.x0 + 1 : w.z1 - w.z0 + 1) * OLD_VS);
      const heightM = r4((w.y1 - w.y0 + 1) * OLD_VS);
      return Object.freeze({
        id: w.id,
        position: Object.freeze([toX(mx), toY(my), toZ(mz)]),
        size: Object.freeze([widthM, heightM]),
        rotation: Object.freeze([0, w.axis === 'x' ? r4(Math.PI * 0.5) : 0, 0]),
        tint: 0xebd9be,
        opacity: 0.44,
      });
    })
  );

  // 11. Ten Hanging Drying Cloaks, Herb Cloth Strips & Heat-Shield Curtains (clothParts)
  const clothSpecs = [
    { id: 'porch_drying_cloak_w', x: A + 18, y: PLATE_Y - 12, z: PORCH_Z1 + 0.8, w: 0.66, h: 1.55, tint: 0x5c7a4b, pin: 'top', phase: 0.0 },
    { id: 'porch_drying_cloak_e', x: B - 18, y: PLATE_Y - 12, z: PORCH_Z1 + 0.8, w: 0.66, h: 1.55, tint: 0xa64a38, pin: 'top', phase: 0.6 },
    { id: 'portal_steam_curtain_w', x: MID_X - 6, y: FLOOR_Y + 29, z: D_WALL + 0.8, w: 0.54, h: 1.75, tint: 0xb0966b, pin: 'top', phase: 1.1 },
    { id: 'portal_steam_curtain_e', x: MID_X + 6, y: FLOOR_Y + 29, z: D_WALL + 0.8, w: 0.54, h: 1.75, tint: 0xb0966b, pin: 'top', phase: 1.7 },
    { id: 'interior_herb_strip_w', x: MID_X - 8, y: PLATE_Y - 16, z: MID_Z, w: 0.52, h: 1.2, tint: 0x5c7a4b, pin: 'top', phase: 0.3 },
    { id: 'interior_herb_strip_e', x: MID_X + 8, y: PLATE_Y - 16, z: MID_Z, w: 0.52, h: 1.2, tint: 0xc7953e, pin: 'top', phase: 1.3 },
    { id: 'front_eave_cloth_w', x: A + 18, y: PLATE_Y - 4, z: D_WALL + 1.4, w: 0.62, h: 1.25, tint: 0xc7953e, pin: 'top', phase: 0.8 },
    { id: 'front_eave_cloth_e', x: B - 18, y: PLATE_Y - 4, z: D_WALL + 1.4, w: 0.62, h: 1.25, tint: 0xc7953e, pin: 'top', phase: 1.9 },
    { id: 'rear_vent_cloth_w', x: A + 32, y: PLATE_Y - 4, z: C - 1.4, w: 0.64, h: 1.25, tint: 0x568074, pin: 'top', phase: 0.5 },
    { id: 'rear_vent_cloth_e', x: B - 32, y: PLATE_Y - 4, z: C - 1.4, w: 0.64, h: 1.25, tint: 0x568074, pin: 'top', phase: 1.5 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((cp) =>
      Object.freeze({
        id: cp.id,
        position: Object.freeze([toX(cp.x), r4(toY(cp.y) - cp.h * 0.5), toZ(cp.z)]),
        size: Object.freeze([cp.w, cp.h]),
        rotation: Object.freeze([0, 0, 0]),
        tint: cp.tint,
        pin: cp.pin,
        amplitude: 0.085,
        phase: cp.phase,
      })
    )
  );

  // 12. Strict v2 waterLayout inside the dry-carved condensate pool, copper spout & thermal spring reservoir
  

  // 13. Build 3 Separable Kinetic Sub-Meshes (pivot-centered, zero double-offset, worldMinY >= 0)
  // Sub-mesh A: Rotary Copper-and-Iron Exhaust Turbine Fan seated atop monitor roof at y = MONITOR_TOP + 1
  const turbineFine = new VoxelCraftGrid(Math.round(14 * SCALE), Math.round(8 * SCALE), Math.round(14 * SCALE), { voxelSizeMeters: VS });
  const turbineGrid = createScaledGrid(turbineFine, SCALE, 14, 8, 14);
  turbineGrid.box(5, 0, 5, 8, 6, 8, ironDark);
  turbineGrid.box(4, 6, 4, 9, 7, 9, copperPipe);
  turbineGrid.box(1, 2, 6, 12, 5, 7, copperPipe);
  turbineGrid.box(6, 2, 1, 7, 5, 12, copperPipe);
  turbineGrid.box(1, 3, 5, 2, 4, 5, brassValve);
  turbineGrid.box(11, 3, 8, 12, 4, 8, brassValve);
  turbineGrid.box(8, 3, 1, 8, 4, 2, brassValve);
  turbineGrid.box(5, 3, 11, 5, 4, 12, brassValve);
  const turbinePivot = Object.freeze([toX(MID_X + 0.5), toY(MONITOR_TOP + 1), toZ(MID_Z + 0.5)]);

  // Sub-mesh B: Swaying Central Suspended Herb & Cloak Drying Rack (top-pivoted under central tie-beam)
  const rackFine = new VoxelCraftGrid(Math.round(20 * SCALE), Math.round(14 * SCALE), Math.round(6 * SCALE), { voxelSizeMeters: VS });
  const rackGrid = createScaledGrid(rackFine, SCALE, 20, 14, 6);
  // Twin iron suspension rods
  rackGrid.box(3, 4, 2, 4, 13, 3, ironDark);
  rackGrid.box(15, 4, 2, 16, 13, 3, ironDark);
  // Horizontal timber drying frame & hanging herb/jerky bundles
  rackGrid.box(0, 3, 1, 19, 4, 4, timberLight);
  rackGrid.box(2, 0, 2, 5, 2, 3, herbSage);
  rackGrid.box(8, 0, 2, 11, 2, 3, herbRed);
  rackGrid.box(14, 0, 2, 17, 2, 3, herbSage);
  const rackPivot = Object.freeze([toX(MID_X + 0.5), toY(PLATE_Y - 3), toZ(MID_Z + 0.5)]);

  // Sub-mesh C: Rotating Brass Steam Pressure Valve Handwheel (centered around X-axis on west manifold)
  const valveFine = new VoxelCraftGrid(Math.round(3 * SCALE), Math.round(12 * SCALE), Math.round(12 * SCALE), { voxelSizeMeters: VS });
  const valveGrid = createScaledGrid(valveFine, SCALE, 3, 12, 12);
  const vMid = 5.5;
  for (let y = 0; y < 12; y += 1) {
    for (let z = 0; z < 12; z += 1) {
      const dist = Math.hypot(y - vMid, z - vMid);
      if ((dist >= 4.0 && dist <= 5.6) || dist <= 1.8 || (dist <= 5.0 && (Math.abs(y - vMid) <= 0.8 || Math.abs(z - vMid) <= 0.8))) {
        valveGrid.box(0, y, z, 2, y, z, dist <= 2.0 ? ironDark : brassValve);
      }
    }
  }
  const valvePivot = Object.freeze([toX(A - 3.5), toY(FLOOR_Y + 14), toZ(32)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: turbinePivot }),
    Object.freeze({ ...kineticParts[1], pivot: rackPivot }),
    Object.freeze({ ...kineticParts[2], pivot: valvePivot }),
  ]);

  ctx?.inspectGrid?.(fg, 'root');
  const handle = finish(id, fg, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.28,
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

  const turbineNode = buildKineticSubNode(TURBINE_NODE, turbineFine, turbinePivot, lodLevel, {
    alignY: 'bottom',
  });
  const rackNode = buildKineticSubNode(RACK_NODE, rackFine, rackPivot, lodLevel, {
    alignY: 'top',
  });
  const valveNode = buildKineticSubNode(VALVE_NODE, valveFine, valvePivot, lodLevel, {
    alignY: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    turbineNode,
    rackNode,
    valveNode,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.375,7.75,8.375],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.15,"hz":3.35,"floorY":0,"ceiling":6.5875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
