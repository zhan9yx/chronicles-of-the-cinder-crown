/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/p5b_minecart_turntable_switchhouse.js
 * Phase 5 (Wave P5B01) Pure Hard-Voxel Mastercraft Building Module:
 * `c4_ca_lab_minecart_turntable_switchhouse` (深脉八角阶梯矿车转盘调度站 / Deepvein Stepped-Octagon Minecart Turntable Switchhouse).
 * Pack: `pack_c4_culture_copperanvil_deepforge_railworks`.
 *
 * Pure deterministic hard-voxel architectural composition:
 * - Grounded stepped basalt & cast-iron plinth flush on y = 0 (`groundOffsetY = 0`) carrying a
 *   sunken octagonal stepped cast-iron & brass-rimmed minecart turntable pit on the +Z forecourt
 *   with 4-way converging forged-iron steel spur rails and a rotating octagonal turntable bridge.
 * - Two-story Copperanvil basalt-ashlar & riveted-copper switchhouse lodge with stepped bastion
 *   buttresses on all 4 facades, corbelled arched +Z entrance portal (`archRing` via `wallFrame`),
 *   northwest duty coal-stove hearth with a rising basalt-and-iron smokestack chimney, and an
 *   overhanging cantilevered 2F signal observation cabin with panoramic mullioned glass windows.
 * - Continuous even-aligned 1F-to-2F interior staircase (`rise = 2, run = 2, width = 10` voxels)
 *   connecting walkable 1F toolroom/desk (`y = 0.64m`) to 2F signal lever gallery (`y = 3.52m`).
 * - Steep dark-slate & verdigris-copper pitched gable roof crowned by an east-wing red-copper
 *   signal lantern tower and semaphore gantry.
 * - Three pivot-centered kinetic sub-meshes (`position: { x, y, z }`, `isBone: true`, `localMinY === 0`):
 *   rotating octagonal rail turntable (`rotate`), weighted-ball switch throw lever (`actuator`),
 *   and east-wing semaphore signal arm (`oscillate`).
 * - Rich 4-side night emissive lighting (`emissive_glow` & `emissive_rune`, all >= 2x2x2) visible
 *   from Front, Rear, and East/West Side angles.
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_ca_lab_minecart_turntable_switchhouse';

const VS = 0.08; // 12.5 voxels/m
const W = 128; // 10.24m
const H = 120; // 9.60m
const D = 128; // 10.24m

const CX = 64;
const CZ = 64;
const FLOOR1_Y = 8; // 0.64m
const FLOOR2_Y = 36; // 2.88m (28 voxels rise = 14 steps of rise=2, run=4)
const PLATE_Y = 78; // 6.24m

// Switchhouse lodge body (X: 20..108, Z: 14..70)
const SH_X0 = 20;
const SH_X1 = 108;
const SH_Z0 = 14;
const SH_Z1 = 70;

// Front (+Z) sunken octagonal turntable pit (center X: 64, Z: 99, outer radius 20)
const TT_CX = 64;
const TT_CZ = 99;

const TURNTABLE_NODE = 'switchhouse_rail_turntable';
const LEVER_NODE = 'switchhouse_throw_lever';
const SEMAPHORE_NODE = 'switchhouse_semaphore_arm';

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

const PAL = Object.freeze({
  basaltDeep: 0x20252d,
  basaltDark: 0x313844,
  basaltMid: 0x465060,
  ashlarWarm: 0x5d5a55,
  ashlarTrim: 0x767c87,
  ironDark: 0x1e2229,
  ironCast: 0x39404c,
  steelRail: 0x909eae,
  copperDark: 0x7d3b14,
  copperBand: 0xb2581d,
  brassGold: 0xd99e30,
  verdigrisDark: 0x1b5752,
  verdigrisMid: 0x2b756d,
  slateDark: 0x242d38,
  slateEdge: 0x3c4a5b,
  oakDark: 0x3f2818,
  oakMid: 0x624027,
  oakWarm: 0x7e5435,
  plasterCream: 0xc9bfa9,
  signalRed: 0xa92d24,
  lampAmber: 0xffb347,
  emberFire: 0xff6e24,
  runeCyan: 0x4ce8ff,
});

export const facadePlan = Object.freeze({
  a: SH_X0,
  b: SH_X1,
  c: SH_Z0,
  d: SH_Z1,
  grade: FLOOR1_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  floors: Object.freeze([r3(FLOOR1_Y * VS), r3(FLOOR2_Y * VS)]),
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - FLOOR1_Y) * VS),
    r3((PLATE_Y - FLOOR2_Y) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'switchhouse_1f_toolroom',
      name: '一层扳道值守与煤炉工具室',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VS),
      boundsVoxels: Object.freeze({ x0: 25, x1: 103, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 2, z0: 19, z1: 65 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'switchhouse_2f_signal_gallery',
      name: '二层悬挑道岔信号调度厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 25, x1: 103, y0: FLOOR2_Y + 1, y1: PLATE_Y - 2, z0: 19, z1: 71 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_forecourt_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 52, x1: 76, y0: 0, y1: FLOOR1_Y, z0: 70, z1: 79 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'interior_1f_to_2f_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 34, x1: 89, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 22, z1: 35 }),
      direction: 'east',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_switchhouse_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(20 * VS),
      clearHeightMeters: r3(28 * VS),
      boundsVoxels: Object.freeze({ x0: 54, x1: 74, y0: FLOOR1_Y + 1, y1: 37, z0: 65, z1: 72 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_portal_south',
    role: 'door',
    label: '进出铜砧深脉调度站正门券洞',
    approachLocal: Object.freeze({ position: staticPos(64, FLOOR1_Y, 76) }),
    contactLocal: Object.freeze({ position: staticPos(64, FLOOR1_Y, 70) }),
    exitLocal: Object.freeze({ position: staticPos(64, FLOOR1_Y, 60) }),
  }),
  Object.freeze({
    id: 'sock_turntable_bridge',
    role: 'control',
    label: '旋转前坪八角阶梯矿车转盘桥',
    approachLocal: Object.freeze({ position: staticPos(42, 6, 99) }),
    contactLocal: Object.freeze({ position: staticPos(64, 8, 99) }),
    exitLocal: Object.freeze({ position: staticPos(38, 6, 99) }),
  }),
  Object.freeze({
    id: 'sock_throw_lever',
    role: 'control',
    label: '扳动西轨旁配重铁球道岔闸杆',
    approachLocal: Object.freeze({ position: staticPos(32, 6, 92) }),
    contactLocal: Object.freeze({ position: staticPos(38, 12, 86) }),
    exitLocal: Object.freeze({ position: staticPos(28, 6, 92) }),
  }),
  Object.freeze({
    id: 'sock_semaphore_tower',
    role: 'control',
    label: '调节东翼红铜信号塔机械臂板',
    approachLocal: Object.freeze({ position: staticPos(92, FLOOR2_Y, 56) }),
    contactLocal: Object.freeze({ position: staticPos(106, 92, 60) }),
    exitLocal: Object.freeze({ position: staticPos(88, FLOOR2_Y, 56) }),
  }),
  Object.freeze({
    id: 'sock_duty_journal_desk',
    role: 'text',
    label: '翻阅深脉三号转盘扳道长换班手记',
    approachLocal: Object.freeze({ position: staticPos(84, FLOOR1_Y, 44) }),
    contactLocal: Object.freeze({ position: staticPos(94, FLOOR1_Y + 9, 44) }),
    exitLocal: Object.freeze({ position: staticPos(80, FLOOR1_Y, 44) }),
  }),
  Object.freeze({
    id: 'sock_tool_locker_storage',
    role: 'storage',
    label: '取用备用矿车道钉、制动楔与铜油壶',
    approachLocal: Object.freeze({ position: staticPos(84, FLOOR1_Y, 28) }),
    contactLocal: Object.freeze({ position: staticPos(94, FLOOR1_Y + 9, 24) }),
    exitLocal: Object.freeze({ position: staticPos(80, FLOOR1_Y, 32) }),
  }),
  Object.freeze({
    id: 'sock_2f_route_rune_console',
    role: 'clue',
    label: '查看二层调度台深脉矿轨联锁符文图',
    approachLocal: Object.freeze({ position: staticPos(64, FLOOR2_Y, 58) }),
    contactLocal: Object.freeze({ position: staticPos(64, FLOOR2_Y + 12, 67) }),
    exitLocal: Object.freeze({ position: staticPos(64, FLOOR2_Y, 54) }),
  }),
  Object.freeze({
    id: 'sock_1f_guard_bench',
    role: 'seat',
    label: '在煤炉旁橡木值班凳歇脚烤暖',
    approachLocal: Object.freeze({ position: staticPos(50, FLOOR1_Y, 32) }),
    contactLocal: Object.freeze({ position: staticPos(46, FLOOR1_Y + 5, 26) }),
    exitLocal: Object.freeze({ position: staticPos(52, FLOOR1_Y, 36) }),
  }),
  Object.freeze({
    id: 'sock_lantern_tower_beacon',
    role: 'light',
    label: '检修红铜煤油信号灯塔与四面警示灯',
    approachLocal: Object.freeze({ position: staticPos(90, FLOOR2_Y, 60) }),
    contactLocal: Object.freeze({ position: staticPos(95, 98, 59) }),
    exitLocal: Object.freeze({ position: staticPos(86, FLOOR2_Y, 60) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'copperanvil_minecart_turntable_switchhouses',
  variantId: 'p5b_minecart_turntable_switchhouse',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: TURNTABLE_NODE,
    node: TURNTABLE_NODE,
    label: '八角铸铁阶梯矿车转盘桥',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.0,
    speed: 0.32,
    phase: 0.0,
    pivot: staticVec3(TT_CX, 6, TT_CZ),
  }),
  Object.freeze({
    id: LEVER_NODE,
    node: LEVER_NODE,
    label: '配重铁球道岔扳道闸杆',
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.45,
    speed: 0.7,
    phase: 0.0,
    pivot: staticVec3(38, 10, 86),
  }),
  Object.freeze({
    id: SEMAPHORE_NODE,
    node: SEMAPHORE_NODE,
    label: '东翼信号塔机械臂板',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.34,
    speed: 0.85,
    phase: 0.4,
    pivot: staticVec3(106, 92, 60),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_main_portal_door',
      kind: 'door',
      socket: 'sock_main_portal_south',
      at: staticVec3(64, FLOOR1_Y + 14, 70),
    }),
    Object.freeze({
      id: 'port_turntable_control',
      kind: 'control',
      socket: 'sock_turntable_bridge',
      node: TURNTABLE_NODE,
      at: staticVec3(TT_CX, 8, TT_CZ),
    }),
    Object.freeze({
      id: 'port_throw_lever_control',
      kind: 'control',
      socket: 'sock_throw_lever',
      node: LEVER_NODE,
      at: staticVec3(38, 16, 86),
    }),
    Object.freeze({
      id: 'port_semaphore_control',
      kind: 'control',
      socket: 'sock_semaphore_tower',
      node: SEMAPHORE_NODE,
      at: staticVec3(106, 92, 60),
    }),
    Object.freeze({
      id: 'port_duty_journal_text',
      kind: 'text',
      socket: 'sock_duty_journal_desk',
      at: staticVec3(94, FLOOR1_Y + 9, 44),
    }),
    Object.freeze({
      id: 'port_tool_locker_storage',
      kind: 'storage',
      socket: 'sock_tool_locker_storage',
      slots: 12,
      accepts: Object.freeze(['rail_spike', 'brake_wedge', 'oil_can', 'ore_sample']),
      at: staticVec3(94, FLOOR1_Y + 9, 24),
    }),
    Object.freeze({
      id: 'port_route_rune_clue',
      kind: 'clue',
      socket: 'sock_2f_route_rune_console',
      at: staticVec3(64, FLOOR2_Y + 12, 67),
    }),
    Object.freeze({
      id: 'port_guard_bench_seat',
      kind: 'seat',
      socket: 'sock_1f_guard_bench',
      at: staticVec3(46, FLOOR1_Y + 5, 26),
    }),
    Object.freeze({
      id: 'port_lantern_beacon_light',
      kind: 'light',
      socket: 'sock_lantern_tower_beacon',
      at: staticVec3(95, 98, 59),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '深脉八角阶梯矿车转盘调度站',
  nameEn: 'Deepvein Stepped-Octagon Minecart Turntable Switchhouse',
  lore: '地下迷宫一至四层矿脉交汇处的玄武岩与铆铜调度站，前坪嵌有八角阶梯黄铜齿轮转盘与四向钢轨，二层悬挑信号楼内设联锁扳道台，屋顶东翼矗立红铜煤油信号灯塔。',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  polityId: 'commonwealth_copperanvil',
  familyId: 'copperanvil_minecart_turntable_switchhouses',
  variantId: 'p5b_minecart_turntable_switchhouse',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  stories: 2,
  doorClearWidthM: r3(20 * VS),
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) & 255;
}

function basaltTone(x, y, z) {
  const course = Math.floor(y / 3);
  const bx = Math.floor((x + (course & 1) * 3) / 6);
  const bz = Math.floor((z + (course & 1) * 3) / 6);
  const h = hash3(bx, course, bz);
  if (y % 3 === 0 && hash3(x, y, z) < 96) return PAL.basaltDeep;
  if (h < 68) return PAL.basaltDeep;
  if (h < 146) return PAL.basaltDark;
  if (h < 204) return PAL.basaltMid;
  if (h < 236) return PAL.ashlarWarm;
  return PAL.ashlarTrim;
}

const _PAINTER_CACHE = new Map();
function samplePaint(surface, hex, x, y, z) {
  const key = `${surface}:${hex}`;
  let fn = _PAINTER_CACHE.get(key);
  if (!fn) {
    fn = paint(surface, hex);
    _PAINTER_CACHE.set(key, fn);
  }
  return fn(x, y, z);
}

function paintBox(g, x0, y0, z0, x1, y1, z1, surface, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : null;
  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        const hex = fn ? fn(x, y, z) : colorOrFn;
        if (surface === 'emissive_glow' || surface === 'emissive_rune') {
          g.box(x, y, z, x, y, z, hex, surface);
        } else {
          g.set(x, y, z, samplePaint(surface, hex, x, y, z));
        }
      }
    }
  }
}

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.get(x, y, z) !== 0) {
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.68,
    metalness: 0.48,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    const mk = (typeof buf.materialKey === 'string' && buf.materialKey) ? buf.materialKey : name;
    buf.materialKey = mk;
    buf.name = mk;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: { x: pivot[0], y: pivot[1], z: pivot[2] },
    pivot: { x: pivot[0], y: pivot[1], z: pivot[2] },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    children: [],
  };
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const C_BASALT_DEEP = paint('ashlar', PAL.basaltDeep);
  const C_BASALT_DARK = paint('ashlar', PAL.basaltDark);
  const C_BASALT_MID = paint('ashlar', PAL.basaltMid);
  const C_ASHLAR_TRIM = paint('ashlar', PAL.ashlarTrim);
  const C_IRON_DARK = paint('metal', PAL.ironDark);
  const C_IRON_CAST = paint('metal', PAL.ironCast);
  const C_STEEL_RAIL = paint('metal', PAL.steelRail);
  const C_COPPER_DARK = paint('metal', PAL.copperDark);
  const C_COPPER_BAND = paint('metal', PAL.copperBand);
  const C_BRASS_GOLD = paint('metal', PAL.brassGold);
  const C_VERDIGRIS_DARK = paint('tile', PAL.verdigrisDark);
  const C_VERDIGRIS_MID = paint('tile', PAL.verdigrisMid);
  const C_SLATE_DARK = paint('tile', PAL.slateDark);
  const C_SLATE_EDGE = paint('tile', PAL.slateEdge);
  const C_OAK_DARK = paint('timber', PAL.oakDark);
  const C_OAK_MID = paint('timber', PAL.oakMid);
  const C_OAK_WARM = paint('timber', PAL.oakWarm);
  const C_PLASTER = paint('plaster', PAL.plasterCream);
  const C_SIGNAL_RED = paint('plaster', PAL.signalRed);

  // =========================================================================
  // 1. GROUNDED BASALT & CAST-IRON PLINTH (y = 0..8, flush on y = 0)
  // =========================================================================
  // Broad rail-yard & lodge plinth (X: 6..122, Z: 10..122, y: 0..5)
  paintBox(g, 6, 0, 10, 122, 5, 122, 'ashlar', (x, y, z) =>
    y <= 1 ? PAL.basaltDeep : basaltTone(x, y, z));
  // Raised lodge deck plinth (X: 16..112, Z: 12..72, y: 5..FLOOR1_Y)
  paintBox(g, 16, 5, 12, 112, FLOOR1_Y, 72, 'ashlar', (x, y, z) =>
    y === FLOOR1_Y ? PAL.ashlarTrim : basaltTone(x, y, z));

  // Front (+Z) wide stepped stone entrance stairs from forecourt y=5 up to lodge FLOOR1_Y=8 (rise=2, run=3)
  g.box(52, 0, 72, 76, 6, 76, C_BASALT_MID);
  g.box(52, 6, 72, 76, 6, 75, C_ASHLAR_TRIM);
  g.box(52, 0, 76, 76, 4, 79, C_BASALT_DARK);
  g.box(50, 0, 72, 52, 9, 78, C_BASALT_DEEP);
  g.box(76, 0, 72, 78, 9, 78, C_BASALT_DEEP);

  // =========================================================================
  // 2. FORECOURT OCTAGONAL STEPPED TURNTABLE PIT & 4-WAY CONVERGING RAILS
  // =========================================================================
  // Octagonal stepped basalt & brass-trimmed pit curb centered at (TT_CX=64, TT_CZ=99)
  for (let dz = -22; dz <= 22; dz += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      const px = TT_CX + dx;
      const pz = TT_CZ + dz;
      if (oct <= 21.5 && oct >= 18.2) {
        g.box(px, 5, pz, px, 7, pz, (dx + dz) % 4 === 0 ? C_BRASS_GOLD : C_ASHLAR_TRIM);
      } else if (oct < 18.2 && oct >= 15.8) {
        g.box(px, 5, pz, px, 6, pz, C_IRON_DARK);
      } else if (oct < 15.8) {
        g.box(px, 4, pz, px, 5, pz, C_BASALT_DEEP);
      }
    }
  }
  // Center brass pivot bearing pedestal inside pit
  g.box(TT_CX - 3, 5, TT_CZ - 3, TT_CX + 3, 6, TT_CZ + 3, C_IRON_CAST);
  g.box(TT_CX - 2, 6, TT_CZ - 2, TT_CX + 2, 7, TT_CZ + 2, C_BRASS_GOLD);

  // 4-way converging steel rail approaches (+Z south, -X west, +X east)
  // South (+Z) spur rails (z = 118..122, x = 58 & 70)
  for (const rx of [58, 70]) {
    g.box(rx - 1, 6, 117, rx + 1, 7, 122, C_IRON_CAST);
    g.box(rx, 7, 117, rx, 8, 122, C_STEEL_RAIL);
  }
  g.box(54, 5, 119, 74, 6, 121, C_OAK_DARK);
  // West (-X) spur rails (x = 7..45, z = 93 & 105)
  for (let x = 8; x <= 44; x += 5) {
    g.box(x, 5, 89, x + 2, 6, 109, C_OAK_DARK);
  }
  for (const rz of [93, 105]) {
    g.box(7, 6, rz - 1, 45, 7, rz + 1, C_IRON_CAST);
    g.box(7, 7, rz, 45, 8, rz, C_STEEL_RAIL);
  }
  // East (+X) spur rails (x = 83..121, z = 93 & 105)
  for (let x = 84; x <= 119; x += 5) {
    g.box(x, 5, 89, x + 2, 6, 109, C_OAK_DARK);
  }
  for (const rz of [93, 105]) {
    g.box(83, 6, rz - 1, 121, 7, rz + 1, C_IRON_CAST);
    g.box(83, 7, rz, 121, 8, rz, C_STEEL_RAIL);
  }

  // West trackside cast-iron throw-lever quadrant pedestal (x = 35..41, z = 83..89, y = 5..10)
  g.box(35, 5, 83, 41, 9, 89, C_IRON_DARK);
  g.box(36, 9, 84, 40, 10, 88, C_BRASS_GOLD);
  // Iron switch linkage rod running from pedestal to turntable pit edge
  g.box(41, 6, 85, 50, 7, 87, C_IRON_CAST);

  // 4 Octagonal Corner Brass Deck Lantern Beacons (emissive_glow 2x2x2, visible from all sides)
  for (const [bx, bz] of [[45, 80], [81, 80], [45, 116], [81, 116]]) {
    g.box(bx, 6, bz, bx + 2, 7, bz + 2, C_IRON_DARK);
    g.box(bx, 8, bz, bx + 1, 9, bz + 1, PAL.lampAmber, 'emissive_glow');
    g.box(bx, 10, bz, bx + 2, 10, bz + 2, C_COPPER_BAND);
  }

  // =========================================================================
  // 3. TWO-STORY COPPERANVIL SWITCHHOUSE LODGE (X: 20..108, Z: 14..70)
  // =========================================================================
  // 1F + 2F dressed basalt ashlar walls (y = FLOOR1_Y..PLATE_Y)
  paintBox(g, SH_X0, FLOOR1_Y, SH_Z0, SH_X1, PLATE_Y, SH_Z1, 'ashlar', (x, y, z) => {
    if (y === FLOOR1_Y + 1 || y === FLOOR2_Y || y === PLATE_Y) return PAL.ashlarTrim;
    return basaltTone(x, y, z);
  });
  // Hollow walkable 1F interior (x = 25..103, z = 19..65, y = FLOOR1_Y+1..FLOOR2_Y-2)
  g.clearBox(25, FLOOR1_Y + 1, 19, 103, FLOOR2_Y - 2, 65);
  // Hollow walkable 2F interior (x = 25..103, z = 19..65, y = FLOOR2_Y+1..PLATE_Y-2)
  g.clearBox(25, FLOOR2_Y + 1, 19, 103, PLATE_Y - 2, 65);

  // Overhanging cantilevered 2F front signal observation bay (X: 30..98, Z: 70..76, Y: FLOOR2_Y..PLATE_Y)
  paintBox(g, 30, FLOOR2_Y, 70, 98, PLATE_Y, 76, 'ashlar', (x, y, z) =>
    y === FLOOR2_Y || y === PLATE_Y ? PAL.ashlarTrim : basaltTone(x, y, z));
  g.clearBox(34, FLOOR2_Y + 1, 65, 94, PLATE_Y - 2, 72);
  // Heavy riveted-iron & timber corbel knee-braces supporting cantilevered 2F bay
  for (const kx of [32, 46, 82, 96]) {
    g.box(kx, FLOOR2_Y - 8, 70, kx + 2, FLOOR2_Y, 72, C_IRON_DARK);
    g.box(kx, FLOOR2_Y - 5, 72, kx + 2, FLOOR2_Y, 74, C_IRON_CAST);
    g.box(kx, FLOOR2_Y - 2, 74, kx + 2, FLOOR2_Y, 76, C_COPPER_BAND);
  }

  // Interior floors: 1F timber deck & 2F plank deck
  for (let z = 19; z <= 65; z += 4) {
    g.box(25, FLOOR1_Y, z, 103, FLOOR1_Y, Math.min(65, z + 3), z % 8 === 3 ? C_OAK_DARK : C_OAK_MID);
    g.box(25, FLOOR2_Y, z, 103, FLOOR2_Y, Math.min(65, z + 3), z % 8 === 3 ? C_OAK_MID : C_OAK_WARM);
  }
  g.box(34, FLOOR2_Y, 66, 94, FLOOR2_Y, 72, C_OAK_MID);

  // =========================================================================
  // 4. CONTINUOUS EVEN-ALIGNED 1F -> 2F INTERIOR STAIRCASE (ZERO DISCONNECTED)
  //    X = 27..37 (width 11), climbing North from Z = 60 to Z = 24
  //    18 steps: rise = 2, run = 2 (y = 10, 12, ..., 44)
  // =========================================================================
  // Clear stairwell opening in 2F slab (x = 34..85, z = 22..35, leaving x = 86..103 solid 2F landing)
  g.clearBox(30, FLOOR2_Y - 1, 22, 85, FLOOR2_Y + 28, 35);
  for (let step = 0; step < 14; step += 1) {
    const sy = FLOOR1_Y + 2 + step * 2; // 10..36
    const sxMin = 34 + step * 4;
    const sxMax = sxMin + 3;
    // Solid stair carriage down to FLOOR1_Y, full 14-voxel unobstructed tread width (z = 22..35)
    g.box(sxMin, FLOOR1_Y + 1, 22, sxMax, sy, 35, step % 2 === 0 ? C_OAK_DARK : C_OAK_MID);
  }
  // Upper 2F guardrail along south edge of stairwell (z = 36, x = 34..85)
  g.box(30, FLOOR2_Y + 1, 36, 85, FLOOR2_Y + 7, 36, C_IRON_DARK);
  g.box(30, FLOOR2_Y + 8, 36, 85, FLOOR2_Y + 8, 36, C_BRASS_GOLD);

  // =========================================================================
  // 5. FOUR-SIDE ARCHITECTURAL RELIEF: BUTTRESSES, COPPER BANDS, PORTAL & CHIMNEY
  // =========================================================================
  // Stepped corner & mid-wall basalt buttresses on all 4 facades
  const buttresses = [
    [17, 21, 12, 16],
    [107, 111, 12, 16],
    [17, 21, 68, 72],
    [107, 111, 68, 72],
    [17, 20, 38, 44],
    [108, 111, 38, 44],
    [48, 53, 11, 15],
    [75, 80, 11, 15],
  ];
  for (const [x0, x1, z0, z1] of buttresses) {
    paintBox(g, x0, FLOOR1_Y, z0, x1, FLOOR2_Y, z1, 'ashlar', (x, y, z) =>
      y === 24 || y === FLOOR2_Y ? PAL.ashlarTrim : basaltTone(x, y, z));
    paintBox(g, x0, FLOOR2_Y + 1, z0, x1, PLATE_Y, z1, 'ashlar', (x, y, z) =>
      y === PLATE_Y ? PAL.ashlarTrim : basaltTone(x, y, z));
  }
  // Riveted copper & iron horizontal belt bands wrapping all 4 walls
  for (const by of [24, FLOOR2_Y - 1, 60, PLATE_Y - 1]) {
    const bandCol = by === FLOOR2_Y - 1 || by === PLATE_Y - 1 ? C_COPPER_BAND : C_IRON_DARK;
    g.box(SH_X0 - 1, by, SH_Z0 - 1, SH_X1 + 1, by + 1, SH_Z0 - 1, bandCol);
    if (by >= FLOOR2_Y) { g.box(SH_X0 - 1, by, SH_Z1 + 1, 30, by + 1, SH_Z1 + 1, bandCol); g.box(98, by, SH_Z1 + 1, SH_X1 + 1, by + 1, SH_Z1 + 1, bandCol); g.box(30, by, 76, 98, by + 1, 76, bandCol); } else { g.box(SH_X0 - 1, by, SH_Z1 + 1, SH_X1 + 1, by + 1, SH_Z1 + 1, bandCol); }
    g.box(SH_X0 - 1, by, SH_Z0 - 1, SH_X0 - 1, by + 1, SH_Z1 + 1, bandCol);
    g.box(SH_X1 + 1, by, SH_Z0 - 1, SH_X1 + 1, by + 1, SH_Z1 + 1, bandCol);
  }

  // Front (+Z) corbelled basalt-and-bronze arched main portal (x = 54..74, y = 9..37, z = 65..72)
  g.clearBox(54, FLOOR1_Y + 1, 64, 74, 34, 73);
  const frontPortalStamp = wallFrame(g, 'front', 70);
  archRing(frontPortalStamp, {
    center: 64,
    spring: 26,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: C_ASHLAR_TRIM,
    joint: C_BASALT_DEEP,
    key: C_BRASS_GOLD,
  });
  // Arch keystone dispatch rune plaque (emissive_rune 4x3x2)
  g.box(61, 37, 70, 67, 41, 72, C_COPPER_DARK);
  g.box(62, 38, 71, 65, 40, 72, PAL.runeCyan, 'emissive_rune');

  // Northwest Duty Coal-Stove Hearth (1F) & Continuous Rising Basalt-and-Iron Chimney Stack
  paintBox(g, 28, FLOOR1_Y, 10, 44, PLATE_Y + 26, 20, 'ashlar', (x, y, z) =>
    y % 12 === 0 ? PAL.ashlarTrim : basaltTone(x, y, z));
  g.box(27, PLATE_Y + 20, 9, 45, PLATE_Y + 22, 21, C_IRON_DARK);
  g.box(30, PLATE_Y + 26, 12, 42, PLATE_Y + 32, 18, C_IRON_CAST);
  g.box(29, PLATE_Y + 31, 11, 43, PLATE_Y + 33, 19, C_COPPER_BAND);
  // 1F open firebox arch & glowing coal ember core (3x3x3)
  g.clearBox(33, FLOOR1_Y + 2, 17, 39, FLOOR1_Y + 10, 22);
  g.box(34, FLOOR1_Y + 2, 16, 37, FLOOR1_Y + 5, 19, PAL.emberFire, 'emissive_glow');

  // =========================================================================
  // 6. WINDOW EMBRASURES (10 REAL GLASS PANES ACROSS ALL 4 FACADES)
  // =========================================================================
  // 1F Front (+Z) twin windows flanking portal (x = 30..42 & 86..98, y = 18..30)
  for (const wx0 of [30, 86]) {
    g.clearBox(wx0, 18, 64, wx0 + 12, 30, 73);
    g.box(wx0 - 1, 17, 69, wx0 + 13, 18, 72, C_ASHLAR_TRIM);
    g.box(wx0 - 1, 31, 69, wx0 + 13, 32, 72, C_COPPER_DARK);
    g.box(wx0 + 6, 18, 70, wx0 + 6, 30, 71, C_IRON_DARK);
  }
  // 2F Cantilevered Front (+Z) panoramic 3-bay signal windows (x = 38..50, 58..70, 78..90, y = 52..68)
  for (const wx0 of [38, 58, 78]) {
    g.clearBox(wx0, 52, 71, wx0 + 12, 68, 77);
    g.box(wx0 - 1, 51, 74, wx0 + 13, 52, 77, C_COPPER_BAND);
    g.box(wx0 - 1, 69, 74, wx0 + 13, 70, 77, C_ASHLAR_TRIM);
    g.box(wx0 + 6, 52, 75, wx0 + 6, 68, 76, C_IRON_DARK);
  }
  // East (+X) & West (-X) 2F side signal bay windows (z = 26..36 & 48..58, y = 52..66)
  for (const wz0 of [26, 48]) {
    g.clearBox(18, 52, wz0, 26, 66, wz0 + 10);
    g.box(19, 51, wz0 - 1, 21, 52, wz0 + 11, C_COPPER_BAND);
    g.box(19, 67, wz0 - 1, 21, 68, wz0 + 11, C_ASHLAR_TRIM);

    g.clearBox(102, 52, wz0, 110, 66, wz0 + 10);
    g.box(107, 51, wz0 - 1, 109, 52, wz0 + 11, C_COPPER_BAND);
    g.box(107, 67, wz0 - 1, 109, 68, wz0 + 11, C_ASHLAR_TRIM);
  }
  // Rear (-Z) 2F signal watch window (x = 58..70, y = 52..66, z = 13..20)
  g.clearBox(58, 52, 13, 70, 66, 20);
  g.box(57, 51, 13, 71, 52, 15, C_COPPER_BAND);
  g.box(57, 67, 13, 71, 68, 15, C_ASHLAR_TRIM);
  g.box(64, 52, 14, 64, 66, 15, C_IRON_DARK);

  // =========================================================================
  // 7. STEEP DARK-SLATE & VERDIGRIS-COPPER GABLE ROOF + EAST SIGNAL LANTERN TOWER
  // =========================================================================
  for (let step = 0; step < 26; step += 1) {
    const ry = PLATE_Y + step;
    const z0 = 11 + step;
    const z1 = 79 - step;
    if (z0 > z1) break;
    const col = step % 4 === 0 ? C_VERDIGRIS_MID : step % 2 === 0 ? C_SLATE_DARK : C_VERDIGRIS_DARK;
    g.box(17, ry, z0, 111, ry, z1, col);
    // Slate gable trim edges
    g.box(17, ry, z0, 111, ry, z0, C_SLATE_EDGE);
    g.box(17, ry, z1, 111, ry, z1, C_SLATE_EDGE);
    // Stone gable infill on East & West ends
    if (z0 + 3 < z1 - 3) {
      g.box(20, ry, z0 + 2, 23, ry, z1 - 2, C_BASALT_MID);
      g.box(105, ry, z0 + 2, 108, ry, z1 - 2, C_BASALT_MID);
    }
  }
  // Riveted bronze ridge beam & finials
  g.box(16, PLATE_Y + 25, 44, 112, PLATE_Y + 27, 46, C_COPPER_BAND);
  for (const fx of [22, 64, 106]) {
    g.box(fx - 1, PLATE_Y + 27, 44, fx + 1, PLATE_Y + 31, 46, C_BRASS_GOLD);
  }

  // East-Wing Red-Copper Signal Lantern Tower (X: 84..106, Z: 48..70, Y: PLATE_Y..116)
  paintBox(g, 84, PLATE_Y, 48, 106, 94, 70, 'ashlar', (x, y, z) =>
    y === 94 ? PAL.copperBand : basaltTone(x, y, z));
  // Open 4-sided lantern gallery (Y: 95..103) with corner copper pillars & huge 4-way beacon core
  g.box(85, 95, 49, 88, 104, 52, C_COPPER_BAND);
  g.box(102, 95, 49, 105, 104, 52, C_COPPER_BAND);
  g.box(85, 95, 66, 88, 104, 69, C_COPPER_BAND);
  g.box(102, 95, 66, 105, 104, 69, C_COPPER_BAND);
  // Central 4-way kerosene lantern beacon (emissive_glow 6x6x6, blazing from Front, Rear, East, West!)
  g.box(92, 95, 56, 98, 96, 62, C_IRON_DARK);
  g.box(92, 97, 56, 97, 102, 61, PAL.lampAmber, 'emissive_glow');
  // Tapered verdigris & red-copper pyramidal tower cupola (Y: 104..116)
  for (let s = 0; s < 12; s += 1) {
    const ty = 104 + s;
    const inset = Math.floor(s * 0.85);
    g.box(84 + inset, ty, 48 + inset, 106 - inset, ty, 70 - inset, s % 2 === 0 ? C_COPPER_BAND : C_VERDIGRIS_MID);
  }
  g.box(94, 116, 58, 96, 119, 60, C_BRASS_GOLD);

  // =========================================================================
  // 8. 1F & 2F INTERIOR FURNISHINGS (DESK, BENCH, TOOL RACK, 2F LEVER BANK)
  // =========================================================================
  // 1F East switchman's duty desk & open logbook (x = 90..101, z = 36..52)
  g.box(90, FLOOR1_Y + 1, 36, 92, FLOOR1_Y + 8, 38, C_OAK_DARK);
  g.box(90, FLOOR1_Y + 1, 50, 92, FLOOR1_Y + 8, 52, C_OAK_DARK);
  g.box(99, FLOOR1_Y + 1, 36, 101, FLOOR1_Y + 8, 38, C_OAK_DARK);
  g.box(99, FLOOR1_Y + 1, 50, 101, FLOOR1_Y + 8, 52, C_OAK_DARK);
  g.box(89, FLOOR1_Y + 8, 35, 102, FLOOR1_Y + 9, 53, C_OAK_WARM);
  g.box(93, FLOOR1_Y + 10, 41, 97, FLOOR1_Y + 11, 47, C_PLASTER);
  // 1F Northeast spare rail-spike & oil-can storage locker (x = 88..101, z = 20..27)
  g.box(88, FLOOR1_Y + 1, 20, 101, FLOOR1_Y + 16, 27, C_OAK_DARK);
  g.box(89, FLOOR1_Y + 8, 21, 100, FLOOR1_Y + 9, 27, C_OAK_WARM);
  g.box(91, FLOOR1_Y + 10, 22, 94, FLOOR1_Y + 13, 25, C_BRASS_GOLD);
  // 1F Hearthside oak guard bench (x = 42..52, z = 24..28)
  g.box(29, FLOOR1_Y + 1, 55, 31, FLOOR1_Y + 5, 59, C_OAK_DARK);
  g.box(37, FLOOR1_Y + 1, 55, 39, FLOOR1_Y + 5, 59, C_OAK_DARK);
  g.box(28, FLOOR1_Y + 5, 54, 40, FLOOR1_Y + 6, 60, C_OAK_WARM);
  // 2F Panoramic interlocking lever bank & glowing rune track-map console (x = 46..82, z = 64..70)
  g.box(46, FLOOR2_Y + 1, 64, 82, FLOOR2_Y + 9, 70, C_IRON_DARK);
  g.box(48, FLOOR2_Y + 9, 65, 80, FLOOR2_Y + 11, 69, C_COPPER_BAND);
  for (let lx = 50; lx <= 78; lx += 5) {
    g.box(lx, FLOOR2_Y + 11, 66, lx + 1, FLOOR2_Y + 16, 67, C_STEEL_RAIL);
    g.box(lx, FLOOR2_Y + 16, 66, lx + 1, FLOOR2_Y + 17, 67, lx % 10 === 0 ? C_SIGNAL_RED : C_BRASS_GOLD);
  }
  // Glowing rune track-diagram core in 2F console (6x3x2)
  g.box(61, FLOOR2_Y + 11, 68, 66, FLOOR2_Y + 13, 69, PAL.runeCyan, 'emissive_rune');

  // =========================================================================
  // 9. FOUR-SIDE EXTERIOR WALL LANTERNS & RUNE ROUTE PLAQUES (NIGHT VISIBILITY)
  // =========================================================================
  // Front (+Z) twin portal lanterns (x = 48 & 78, y = 26..28, z = 71..73)
  for (const lx of [48, 78]) {
    g.box(lx, 24, 70, lx + 2, 25, 73, C_IRON_DARK);
    g.box(lx, 26, 71, lx + 2, 28, 73, PAL.lampAmber, 'emissive_glow');
    g.box(lx, 29, 71, lx + 2, 29, 73, C_COPPER_BAND);
  }
  // Rear (-Z) twin wall lanterns (x = 34 & 92, y = 26..28, z = 11..13) + rear rune plaque
  for (const lx of [34, 92]) {
    g.box(lx, 24, 11, lx + 2, 25, 14, C_IRON_DARK);
    g.box(lx, 26, 11, lx + 2, 28, 13, PAL.lampAmber, 'emissive_glow');
    g.box(lx, 29, 11, lx + 2, 29, 13, C_COPPER_BAND);
  }
  g.box(60, 26, 12, 68, 32, 14, C_COPPER_DARK);
  g.box(62, 28, 12, 65, 30, 13, PAL.runeCyan, 'emissive_rune');
  // West (-X) & East (+X) twin exterior wall lanterns (y = 26..28, z = 26 & 56) + side rune slits
  for (const lz of [26, 56]) {
    // West (-X)
    g.box(17, 24, lz, 20, 25, lz + 2, C_IRON_DARK);
    g.box(17, 26, lz, 19, 28, lz + 2, PAL.lampAmber, 'emissive_glow');
    g.box(17, 29, lz, 19, 29, lz + 2, C_COPPER_BAND);
    // East (+X)
    g.box(108, 24, lz, 111, 25, lz + 2, C_IRON_DARK);
    g.box(109, 26, lz, 111, 28, lz + 2, PAL.lampAmber, 'emissive_glow');
    g.box(109, 29, lz, 111, 29, lz + 2, C_COPPER_BAND);
  }
  // Side-wall upper glowing rune route panels (West x=18..19, East x=109..110, y=38..42, z=40..42)
  g.box(18, 37, 39, 20, 43, 43, C_COPPER_DARK);
  g.box(18, 38, 40, 19, 41, 42, PAL.runeCyan, 'emissive_rune');
  g.box(108, 37, 39, 110, 43, 43, C_COPPER_DARK);
  g.box(109, 38, 40, 110, 41, 42, PAL.runeCyan, 'emissive_rune');

  // Mandatory pre-AO grid inspection
  ctx?.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 10 real glass panes aligned with carved window cavities (strict 2-tuple size & 3-tuple rotation)
  const glassPanes = [
    { id: 'glass_1f_front_west', position: [wx(36), wy(24), wz(70.5)], size: [r3(12 * VS), r3(12 * VS)], rotation: [0, 0, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_1f_front_east', position: [wx(92), wy(24), wz(70.5)], size: [r3(12 * VS), r3(12 * VS)], rotation: [0, 0, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_bay_west', position: [wx(44), wy(60), wz(75.5)], size: [r3(12 * VS), r3(16 * VS)], rotation: [0, 0, 0], tint: 0xffd584, opacity: 0.42 },
    { id: 'glass_2f_bay_center', position: [wx(64), wy(60), wz(75.5)], size: [r3(12 * VS), r3(16 * VS)], rotation: [0, 0, 0], tint: 0xffd584, opacity: 0.42 },
    { id: 'glass_2f_bay_east', position: [wx(84), wy(60), wz(75.5)], size: [r3(12 * VS), r3(16 * VS)], rotation: [0, 0, 0], tint: 0xffd584, opacity: 0.42 },
    { id: 'glass_2f_west_north', position: [wx(20.5), wy(59), wz(31)], size: [r3(10 * VS), r3(14 * VS)], rotation: [0, Math.PI * 0.5, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_west_south', position: [wx(20.5), wy(59), wz(53)], size: [r3(10 * VS), r3(14 * VS)], rotation: [0, Math.PI * 0.5, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_east_north', position: [wx(107.5), wy(59), wz(31)], size: [r3(10 * VS), r3(14 * VS)], rotation: [0, Math.PI * 0.5, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_east_south', position: [wx(107.5), wy(59), wz(53)], size: [r3(10 * VS), r3(14 * VS)], rotation: [0, Math.PI * 0.5, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_rear_center', position: [wx(64), wy(59), wz(14.5)], size: [r3(12 * VS), r3(14 * VS)], rotation: [0, 0, 0], tint: 0xf4c87a, opacity: 0.44 },
  ];

  const resolvedKineticParts = [
    { ...kineticParts[0], pivot: [wx(TT_CX), wy(6), wz(TT_CZ)] },
    { ...kineticParts[1], pivot: [wx(38), wy(10), wz(86)] },
    { ...kineticParts[2], pivot: [wx(106), wy(92), wz(60)] },
  ];

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
    metalness: 0.3,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  // Build 3 pivot-centered separable kinetic sub-meshes (`localMinY === 0`, position: {x,y,z})
  // 1. Octagonal cast-iron & oak-decked minecart turntable bridge (`32x6x32`)
  const ttGrid = new VoxelCraftGrid(32, 6, 32, { voxelSizeMeters: VS });
  const tc = 16;
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      if (oct <= 15.2) {
        const isRim = oct >= 13.4;
        ttGrid.set(tc + dx, 0, tc + dz, C_IRON_DARK);
        ttGrid.set(tc + dx, 1, tc + dz, isRim ? C_COPPER_BAND : (dx + dz) % 2 === 0 ? C_OAK_DARK : C_OAK_WARM);
        if (isRim) {
          ttGrid.set(tc + dx, 2, tc + dz, (dx * dz) % 5 === 0 ? C_BRASS_GOLD : C_IRON_DARK);
        }
      }
    }
  }
  ttGrid.box(tc - 2, 2, tc - 2, tc + 2, 4, tc + 2, C_BRASS_GOLD);
  for (const rx of [tc - 6, tc + 6]) {
    ttGrid.box(rx - 1, 2, 2, rx + 1, 3, 29, C_IRON_CAST);
    ttGrid.box(rx, 3, 2, rx, 5, 29, C_STEEL_RAIL);
  }
  const ttNode = buildKineticSubNode(TURNTABLE_NODE, ttGrid, resolvedKineticParts[0].pivot, lodLevel);

  // 2. Weighted-ball cast-iron & brass throw lever (`10x24x10`)
  const leverGrid = new VoxelCraftGrid(10, 24, 10, { voxelSizeMeters: VS });
  leverGrid.box(3, 0, 3, 6, 3, 6, C_IRON_DARK);
  leverGrid.box(2, 1, 4, 7, 2, 5, C_BRASS_GOLD);
  leverGrid.box(4, 3, 4, 5, 17, 5, C_IRON_CAST);
  leverGrid.box(2, 9, 3, 7, 14, 6, C_SIGNAL_RED);
  leverGrid.box(3, 11, 2, 6, 12, 7, C_BRASS_GOLD);
  leverGrid.box(3, 17, 3, 6, 22, 6, C_BRASS_GOLD);
  const leverNode = buildKineticSubNode(LEVER_NODE, leverGrid, resolvedKineticParts[1].pivot, lodLevel);

  // 3. East-wing semaphore signal arm (`24x8x4`)
  const semGrid = new VoxelCraftGrid(24, 8, 4, { voxelSizeMeters: VS });
  semGrid.box(0, 1, 0, 5, 6, 3, C_IRON_DARK);
  semGrid.box(1, 2, 0, 4, 5, 3, C_BRASS_GOLD);
  semGrid.box(6, 2, 1, 23, 5, 2, C_SIGNAL_RED);
  semGrid.box(10, 2, 1, 13, 5, 2, C_PLASTER);
  semGrid.box(17, 2, 1, 20, 5, 2, C_PLASTER);
  const semNode = buildKineticSubNode(SEMAPHORE_NODE, semGrid, resolvedKineticParts[2].pivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    ttNode,
    leverNode,
    semNode,
  ];

  return handle;
}

export const buildVisual = build;
export default build;
