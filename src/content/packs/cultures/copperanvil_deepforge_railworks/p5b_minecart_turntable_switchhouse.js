/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/p5b_minecart_turntable_switchhouse.js
 * Phase 5 (Wave P5B01) Pure Hard-Voxel Mastercraft Building Module
 * (Unified Variant B 0.0625m Architectural Relief Upgrade):
 * `c4_ca_lab_minecart_turntable_switchhouse` (深脉八角阶梯矿车转盘调度站 / Deepvein Stepped-Octagon Minecart Turntable Switchhouse).
 * Pack: `pack_c4_culture_copperanvil_deepforge_railworks`.
 *
 * Pure deterministic hard-voxel architectural composition (`VS = 0.0625m`):
 * - Grounded stepped basalt & cast-iron plinth flush on y = 0 (`groundOffsetY = 0`) carrying a
 *   sunken octagonal stepped cast-iron & brass-rimmed minecart turntable pit on the +Z forecourt
 *   with 4-way converging forged-iron steel spur rails and a rotating octagonal turntable bridge.
 * - Two-story Copperanvil basalt-ashlar & riveted-copper switchhouse lodge sculpted with
 *   `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) stepped bastion pilasters,
 *   corbelled arched +Z entrance portal, arched window hoods, alternating corner quoins,
 *   northwest duty coal-stove hearth with a corbelled basalt-and-iron smokestack chimney, and an
 *   overhanging cantilevered 2F signal observation cabin with panoramic mullioned glass windows.
 * - Continuous even-aligned 1F-to-2F interior staircase (`rise = 2, run = 4`, 18 steps)
 *   connecting walkable 1F toolroom/desk (`y = 0.625m`) to 2F signal lever gallery (`y = 2.875m`).
 * - Steep dark-slate & verdigris-copper pitched gable roof crowned by an east-wing red-copper
 *   signal lantern tower and semaphore gantry.
 * - Three pivot-centered kinetic sub-meshes (`switchhouse_rail_turntable`,
 *   `switchhouse_throw_lever`, `switchhouse_semaphore_arm`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_ca_lab_minecart_turntable_switchhouse';

const VS = 0.0625; // Unified 16 voxels/m
const W = 166; // 10.375m
const H = 156; // 9.75m
const D = 166; // 10.375m

const CX = 83;
const CZ = 83;
const FLOOR1_Y = 10; // 0.625m
const FLOOR2_Y = 46; // 2.875m (36 voxels rise = 18 steps of rise=2, run=4)
const PLATE_Y = 100; // 6.25m

// Switchhouse lodge body (X: 26..138, Z: 18..90)
const SH_X0 = 26;
const SH_X1 = 138;
const SH_Z0 = 18;
const SH_Z1 = 90;

// Front (+Z) sunken octagonal turntable pit (center X: 83, Z: 127, outer radius 26)
const TT_CX = 83;
const TT_CZ = 127;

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
      boundsVoxels: Object.freeze({ x0: 32, x1: 132, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 2, z0: 24, z1: 84 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'switchhouse_2f_signal_gallery',
      name: '二层悬挑道岔信号调度厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VS),
      boundsVoxels: Object.freeze({ x0: 32, x1: 132, y0: FLOOR2_Y + 1, y1: PLATE_Y - 2, z0: 24, z1: 91 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_forecourt_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 67, x1: 98, y0: 0, y1: FLOOR1_Y, z0: 90, z1: 101 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'interior_1f_to_2f_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 42, x1: 113, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 28, z1: 45 }),
      direction: 'east',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_switchhouse_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(26 * VS),
      clearHeightMeters: r3(36 * VS),
      boundsVoxels: Object.freeze({ x0: 70, x1: 96, y0: FLOOR1_Y + 1, y1: 47, z0: 84, z1: 92 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_main_portal_south',
    role: 'door',
    label: '进出铜砧深脉调度站正门券洞',
    approachLocal: Object.freeze({ position: staticPos(83, FLOOR1_Y, 97) }),
    contactLocal: Object.freeze({ position: staticPos(83, FLOOR1_Y, 90) }),
    exitLocal: Object.freeze({ position: staticPos(83, FLOOR1_Y, 77) }),
  }),
  Object.freeze({
    id: 'sock_turntable_bridge',
    role: 'control',
    label: '旋转前坪八角阶梯矿车转盘桥',
    approachLocal: Object.freeze({ position: staticPos(54, 8, TT_CZ) }),
    contactLocal: Object.freeze({ position: staticPos(TT_CX, 10, TT_CZ) }),
    exitLocal: Object.freeze({ position: staticPos(49, 8, TT_CZ) }),
  }),
  Object.freeze({
    id: 'sock_throw_lever',
    role: 'control',
    label: '扳动西轨旁配重铁球道岔闸杆',
    approachLocal: Object.freeze({ position: staticPos(41, 8, 118) }),
    contactLocal: Object.freeze({ position: staticPos(49, 15, 110) }),
    exitLocal: Object.freeze({ position: staticPos(36, 8, 118) }),
  }),
  Object.freeze({
    id: 'sock_semaphore_tower',
    role: 'control',
    label: '调节东翼红铜信号塔机械臂板',
    approachLocal: Object.freeze({ position: staticPos(118, FLOOR2_Y, 72) }),
    contactLocal: Object.freeze({ position: staticPos(136, 118, 77) }),
    exitLocal: Object.freeze({ position: staticPos(113, FLOOR2_Y, 72) }),
  }),
  Object.freeze({
    id: 'sock_duty_journal_desk',
    role: 'text',
    label: '翻阅深脉三号转盘扳道长换班手记',
    approachLocal: Object.freeze({ position: staticPos(108, FLOOR1_Y, 56) }),
    contactLocal: Object.freeze({ position: staticPos(120, FLOOR1_Y + 12, 56) }),
    exitLocal: Object.freeze({ position: staticPos(102, FLOOR1_Y, 56) }),
  }),
  Object.freeze({
    id: 'sock_tool_locker_storage',
    role: 'storage',
    label: '取用备用矿车道钉、制动楔与铜油壶',
    approachLocal: Object.freeze({ position: staticPos(108, FLOOR1_Y, 36) }),
    contactLocal: Object.freeze({ position: staticPos(120, FLOOR1_Y + 12, 31) }),
    exitLocal: Object.freeze({ position: staticPos(102, FLOOR1_Y, 41) }),
  }),
  Object.freeze({
    id: 'sock_2f_route_rune_console',
    role: 'clue',
    label: '查看二层调度台深脉矿轨联锁符文图',
    approachLocal: Object.freeze({ position: staticPos(83, FLOOR2_Y, 74) }),
    contactLocal: Object.freeze({ position: staticPos(83, FLOOR2_Y + 15, 86) }),
    exitLocal: Object.freeze({ position: staticPos(83, FLOOR2_Y, 69) }),
  }),
  Object.freeze({
    id: 'sock_1f_guard_bench',
    role: 'seat',
    label: '在煤炉旁橡木值班凳歇脚烤暖',
    approachLocal: Object.freeze({ position: staticPos(64, FLOOR1_Y, 41) }),
    contactLocal: Object.freeze({ position: staticPos(59, FLOOR1_Y + 6, 33) }),
    exitLocal: Object.freeze({ position: staticPos(67, FLOOR1_Y, 46) }),
  }),
  Object.freeze({
    id: 'sock_lantern_tower_beacon',
    role: 'light',
    label: '检修红铜煤油信号灯塔与四面警示灯',
    approachLocal: Object.freeze({ position: staticPos(115, FLOOR2_Y, 77) }),
    contactLocal: Object.freeze({ position: staticPos(122, 125, 76) }),
    exitLocal: Object.freeze({ position: staticPos(110, FLOOR2_Y, 77) }),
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
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.0,
    speed: 0.32,
    phase: 0.0,
    pivot: staticVec3(TT_CX, 8, TT_CZ),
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
    pivot: staticVec3(49, 13, 110),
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
    pivot: staticVec3(136, 118, 77),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_main_portal_door',
      kind: 'door',
      socket: 'sock_main_portal_south',
      at: staticVec3(83, FLOOR1_Y + 18, 90),
    }),
    Object.freeze({
      id: 'port_turntable_control',
      kind: 'control',
      socket: 'sock_turntable_bridge',
      node: TURNTABLE_NODE,
      at: staticVec3(TT_CX, 10, TT_CZ),
    }),
    Object.freeze({
      id: 'port_throw_lever_control',
      kind: 'control',
      socket: 'sock_throw_lever',
      node: LEVER_NODE,
      at: staticVec3(49, 20, 110),
    }),
    Object.freeze({
      id: 'port_semaphore_control',
      kind: 'control',
      socket: 'sock_semaphore_tower',
      node: SEMAPHORE_NODE,
      at: staticVec3(136, 118, 77),
    }),
    Object.freeze({
      id: 'port_duty_journal_text',
      kind: 'text',
      socket: 'sock_duty_journal_desk',
      at: staticVec3(120, FLOOR1_Y + 12, 56),
    }),
    Object.freeze({
      id: 'port_tool_locker_storage',
      kind: 'storage',
      socket: 'sock_tool_locker_storage',
      slots: 12,
      accepts: Object.freeze(['rail_spike', 'brake_wedge', 'oil_can', 'ore_sample']),
      at: staticVec3(120, FLOOR1_Y + 12, 31),
    }),
    Object.freeze({
      id: 'port_route_rune_clue',
      kind: 'clue',
      socket: 'sock_2f_route_rune_console',
      at: staticVec3(83, FLOOR2_Y + 15, 86),
    }),
    Object.freeze({
      id: 'port_guard_bench_seat',
      kind: 'seat',
      socket: 'sock_1f_guard_bench',
      at: staticVec3(59, FLOOR1_Y + 6, 33),
    }),
    Object.freeze({
      id: 'port_lantern_beacon_light',
      kind: 'light',
      socket: 'sock_lantern_tower_beacon',
      at: staticVec3(122, 125, 76),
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
  voxelSizeMeters: VS,
  dimensions: Object.freeze([W, H, D]),
  stories: 2,
  doorClearWidthM: r3(26 * VS),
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
  const course = Math.floor(y / 4);
  const bx = Math.floor((x + (course & 1) * 4) / 8);
  const bz = Math.floor((z + (course & 1) * 4) / 8);
  const h = hash3(bx, course, bz);
  if (y % 4 === 0 && hash3(x, y, z) < 96) return PAL.basaltDeep;
  if (h < 42) return PAL.basaltDeep;
  if (h < 82) return 0x28303b;
  if (h < 126) return PAL.basaltDark;
  if (h < 164) return 0x3b4453;
  if (h < 198) return PAL.basaltMid;
  if (h < 224) return 0x524e4b;
  if (h < 236) return PAL.ashlarWarm;
  if (h < 246) return 0x676b75;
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

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const blk = (fn) => fn;
  const C_BASALT_DEEP = paint('ashlar', PAL.basaltDeep);
  const C_BASALT_DARK = blk(paint('ashlar', PAL.basaltDark));
  const C_BASALT_MID = blk(paint('ashlar', PAL.basaltMid));
  const C_ASHLAR_TRIM = paint('ashlar', PAL.ashlarTrim);
  const C_IRON_DARK = paint('metal', PAL.ironDark);
  const C_IRON_CAST = paint('metal', PAL.ironCast);
  const C_STEEL_RAIL = paint('metal', PAL.steelRail);
  const C_COPPER_DARK = paint('metal', PAL.copperDark);
  const C_COPPER_BAND = paint('metal', PAL.copperBand);
  const C_BRASS_GOLD = paint('metal', PAL.brassGold);
  const C_VERDIGRIS_DARK = blk(paint('tile', PAL.verdigrisDark));
  const C_VERDIGRIS_MID = blk(paint('tile', PAL.verdigrisMid));
  const C_SLATE_DARK = blk(paint('tile', PAL.slateDark));
  const C_SLATE_EDGE = paint('tile', PAL.slateEdge);
  const C_OAK_DARK = blk(paint('timber', PAL.oakDark));
  const C_OAK_MID = blk(paint('timber', PAL.oakMid));
  const C_OAK_WARM = blk(paint('timber', PAL.oakWarm));
  const C_PLASTER = paint('plaster', PAL.plasterCream);
  const C_SIGNAL_RED = paint('plaster', PAL.signalRed);

  const frontStamp = wallFrame(g, 'front', SH_Z1);
  const rearStamp = wallFrame(g, 'rear', SH_Z0);
  const leftStamp = wallFrame(g, 'left', SH_X0);
  const rightStamp = wallFrame(g, 'right', SH_X1);

  // =========================================================================
  // 1. GROUNDED BASALT & CAST-IRON PLINTH (y = 0..10, flush on y = 0)
  // =========================================================================
  paintBox(g, 8, 0, 13, 156, 6, 157, 'ashlar', (x, y, z) =>
    y <= 2 ? PAL.basaltDeep : basaltTone(x, y, z));
  paintBox(g, 20, 6, 15, 144, FLOOR1_Y, 92, 'ashlar', (x, y, z) =>
    y === FLOOR1_Y ? PAL.ashlarTrim : basaltTone(x, y, z));

  // Front (+Z) wide stepped stone entrance stairs from forecourt y=6 up to lodge FLOOR1_Y=10
  g.box(67, 0, 92, 98, 8, 97, C_BASALT_MID);
  g.box(67, 8, 92, 98, 8, 96, C_ASHLAR_TRIM);
  g.box(67, 0, 97, 98, 5, 101, C_BASALT_DARK);
  g.box(64, 0, 92, 66, 12, 100, C_BASALT_DEEP);
  g.box(99, 0, 92, 101, 12, 100, C_BASALT_DEEP);

  // =========================================================================
  // 2. FORECOURT OCTAGONAL STEPPED TURNTABLE PIT & 4-WAY CONVERGING RAILS
  // =========================================================================
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      const px = TT_CX + dx;
      const pz = TT_CZ + dz;
      if (oct <= 27.5 && oct >= 23.3) {
        g.box(px, 6, pz, px, 9, pz, (dx + dz) % 5 === 0 ? C_BRASS_GOLD : C_ASHLAR_TRIM);
      } else if (oct < 23.3 && oct >= 20.2) {
        g.box(px, 6, pz, px, 8, pz, C_IRON_DARK);
      } else if (oct < 20.2) {
        g.box(px, 5, pz, px, 6, pz, C_BASALT_DEEP);
      }
    }
  }
  // Center brass pivot bearing pedestal inside pit
  g.box(TT_CX - 4, 6, TT_CZ - 4, TT_CX + 4, 8, TT_CZ + 4, C_IRON_CAST);
  g.box(TT_CX - 3, 8, TT_CZ - 3, TT_CX + 3, 9, TT_CZ + 3, C_BRASS_GOLD);

  // 4-way converging steel rail approaches (+Z south, -X west, +X east)
  for (const rx of [75, 91]) {
    g.box(rx - 1, 7, 150, rx + 1, 9, 157, C_IRON_CAST);
    g.box(rx, 9, 150, rx, 10, 157, C_STEEL_RAIL);
  }
  g.box(70, 6, 152, 96, 8, 155, C_OAK_DARK);
  // West (-X) spur rails
  for (let x = 10; x <= 57; x += 6) {
    g.box(x, 6, 114, x + 2, 8, 140, C_OAK_DARK);
  }
  for (const rz of [119, 135]) {
    g.box(9, 7, rz - 1, 58, 9, rz + 1, C_IRON_CAST);
    g.box(9, 9, rz, 58, 10, rz, C_STEEL_RAIL);
  }
  // East (+X) spur rails
  for (let x = 108; x <= 153; x += 6) {
    g.box(x, 6, 114, x + 2, 8, 140, C_OAK_DARK);
  }
  for (const rz of [119, 135]) {
    g.box(107, 7, rz - 1, 156, 9, rz + 1, C_IRON_CAST);
    g.box(107, 9, rz, 156, 10, rz, C_STEEL_RAIL);
  }

  // West trackside cast-iron throw-lever quadrant pedestal
  g.box(45, 6, 106, 53, 12, 114, C_IRON_DARK);
  g.box(46, 12, 107, 52, 13, 113, C_BRASS_GOLD);
  g.box(53, 8, 109, 64, 9, 111, C_IRON_CAST);

  // 4 Octagonal Corner Brass Deck Lantern Beacons
  for (const [bx, bz] of [[58, 102], [104, 102], [58, 148], [104, 148]]) {
    g.box(bx, 7, bz, bx + 3, 9, bz + 3, C_IRON_DARK);
    g.box(bx, 10, bz, bx + 2, 12, bz + 2, PAL.lampAmber, 'emissive_glow');
    g.box(bx, 13, bz, bx + 3, 13, bz + 3, C_COPPER_BAND);
  }

  // =========================================================================
  // 3. TWO-STORY COPPERANVIL SWITCHHOUSE LODGE (X: 26..138, Z: 18..90)
  // =========================================================================
  paintBox(g, SH_X0, FLOOR1_Y, SH_Z0, SH_X1, PLATE_Y, SH_Z1, 'ashlar', (x, y, z) => {
    if (y === FLOOR1_Y + 1 || y === FLOOR2_Y || y === PLATE_Y) return PAL.ashlarTrim;
    return basaltTone(x, y, z);
  });
  // Hollow walkable 1F interior
  g.clearBox(32, FLOOR1_Y + 1, 24, 132, FLOOR2_Y - 2, 84);
  // Hollow walkable 2F interior
  g.clearBox(32, FLOOR2_Y + 1, 24, 132, PLATE_Y - 2, 84);

  // Overhanging cantilevered 2F front signal observation bay
  paintBox(g, 38, FLOOR2_Y, 90, 126, PLATE_Y, 97, 'ashlar', (x, y, z) =>
    y === FLOOR2_Y || y === PLATE_Y ? PAL.ashlarTrim : basaltTone(x, y, z));
  g.clearBox(43, FLOOR2_Y + 1, 84, 121, PLATE_Y - 2, 92);
  // Heavy riveted-iron & timber corbel knee-braces supporting cantilevered 2F bay
  for (const kx of [41, 59, 105, 123]) {
    g.box(kx, FLOOR2_Y - 10, 90, kx + 3, FLOOR2_Y, 92, C_IRON_DARK);
    g.box(kx, FLOOR2_Y - 6, 92, kx + 3, FLOOR2_Y, 95, C_IRON_CAST);
    g.box(kx, FLOOR2_Y - 3, 95, kx + 3, FLOOR2_Y, 97, C_COPPER_BAND);
  }

  // Interior floors: 1F timber deck & 2F plank deck
  for (let z = 24; z <= 84; z += 5) {
    g.box(32, FLOOR1_Y, z, 132, FLOOR1_Y, Math.min(84, z + 4), z % 10 === 4 ? C_OAK_DARK : C_OAK_MID);
    g.box(32, FLOOR2_Y, z, 132, FLOOR2_Y, Math.min(84, z + 4), z % 10 === 4 ? C_OAK_MID : C_OAK_WARM);
  }
  g.box(43, FLOOR2_Y, 85, 121, FLOOR2_Y, 92, C_OAK_MID);

  // =========================================================================
  // 4. CONTINUOUS EVEN-ALIGNED 1F -> 2F INTERIOR STAIRCASE (18 steps, rise=2, run=4)
  // =========================================================================
  g.clearBox(38, FLOOR2_Y - 1, 28, 113, FLOOR2_Y + 36, 45);
  for (let step = 0; step < 18; step += 1) {
    const sy = FLOOR1_Y + 2 + step * 2; // 12..46
    const sxMin = 42 + step * 4;
    const sxMax = sxMin + 3;
    g.box(sxMin, FLOOR1_Y + 1, 28, sxMax, sy, 45, step % 2 === 0 ? C_OAK_DARK : C_OAK_MID);
  }
  g.box(38, FLOOR2_Y + 1, 46, 113, FLOOR2_Y + 9, 46, C_IRON_DARK);
  g.box(38, FLOOR2_Y + 10, 46, 113, FLOOR2_Y + 11, 46, C_BRASS_GOLD);

  // =========================================================================
  // 5. FOUR-SIDE ARCHITECTURAL RELIEF: STEPPED PIERS, QUOINS, BANDS, PORTAL & CHIMNEY
  // =========================================================================
  // Stepped corner & mid-wall pilasters via ArchitecturalRelief
  for (const bx of [SH_X0 + 3, SH_X1 - 3]) {
    steppedPier(frontStamp, { center: bx, base: FLOOR1_Y, spring: PLATE_Y - 4, half: 3, stone: C_BASALT_DARK, trim: C_ASHLAR_TRIM });
    steppedPier(rearStamp, { center: bx, base: FLOOR1_Y, spring: PLATE_Y - 4, half: 3, stone: C_BASALT_DARK, trim: C_ASHLAR_TRIM });
  }
  for (const bx of [64, 100]) {
    steppedPier(rearStamp, { center: bx, base: FLOOR1_Y, spring: PLATE_Y - 4, half: 2, stone: C_BASALT_DARK, trim: C_ASHLAR_TRIM });
  }
  steppedPier(leftStamp, { center: 53, base: FLOOR1_Y, spring: PLATE_Y - 4, half: 3, stone: C_BASALT_DARK, trim: C_ASHLAR_TRIM });
  steppedPier(rightStamp, { center: 53, base: FLOOR1_Y, spring: PLATE_Y - 4, half: 3, stone: C_BASALT_DARK, trim: C_ASHLAR_TRIM });

  // Alternating corner stone quoins on all 4 lodge corners
  for (let qy = FLOOR1_Y + 4; qy < PLATE_Y - 6; qy += 8) {
    const qCol = ((qy >> 3) % 2 === 0) ? C_ASHLAR_TRIM : C_BASALT_DEEP;
    for (const [qx, qz] of [
      [SH_X0 - 2, SH_Z0 - 2],
      [SH_X1 - 2, SH_Z0 - 2],
      [SH_X0 - 2, SH_Z1 - 2],
      [SH_X1 - 2, SH_Z1 - 2],
    ]) {
      g.box(qx, qy, qz, qx + 4, qy + 3, qz + 4, qCol);
    }
  }

  // Riveted copper & iron horizontal belt bands wrapping all 4 walls
  for (const by of [31, FLOOR2_Y - 1, 77, PLATE_Y - 2]) {
    const bandCol = by === FLOOR2_Y - 1 || by === PLATE_Y - 2 ? C_COPPER_BAND : C_IRON_DARK;
    g.box(SH_X0 - 1, by, SH_Z0 - 1, SH_X1 + 1, by + 1, SH_Z0 - 1, bandCol);
    if (by >= FLOOR2_Y) {
      g.box(SH_X0 - 1, by, SH_Z1 + 1, 38, by + 1, SH_Z1 + 1, bandCol);
      g.box(126, by, SH_Z1 + 1, SH_X1 + 1, by + 1, SH_Z1 + 1, bandCol);
      g.box(38, by, 97, 126, by + 1, 97, bandCol);
    } else {
      g.box(SH_X0 - 1, by, SH_Z1 + 1, SH_X1 + 1, by + 1, SH_Z1 + 1, bandCol);
    }
    g.box(SH_X0 - 1, by, SH_Z0 - 1, SH_X0 - 1, by + 1, SH_Z1 + 1, bandCol);
    g.box(SH_X1 + 1, by, SH_Z0 - 1, SH_X1 + 1, by + 1, SH_Z1 + 1, bandCol);
  }

  // Front (+Z) corbelled basalt-and-bronze arched main portal
  g.clearBox(70, FLOOR1_Y + 1, 82, 96, 44, 94);
  archRing(frontStamp, {
    center: CX,
    spring: 33,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: C_ASHLAR_TRIM,
    joint: C_BASALT_DEEP,
    key: C_BRASS_GOLD,
  });
  // Arch keystone dispatch rune plaque
  g.box(79, 48, 90, 87, 53, 92, C_COPPER_DARK);
  g.box(80, 49, 91, 85, 52, 92, PAL.runeCyan, 'emissive_rune');

  // Northwest Duty Coal-Stove Hearth (1F) & Continuous Rising Basalt-and-Iron Chimney Stack
  paintBox(g, 36, FLOOR1_Y, 13, 56, PLATE_Y + 33, 26, 'ashlar', (x, y, z) =>
    y % 14 === 0 ? PAL.ashlarTrim : basaltTone(x, y, z));
  g.box(35, PLATE_Y + 26, 12, 57, PLATE_Y + 28, 27, C_IRON_DARK);
  g.box(38, PLATE_Y + 33, 15, 54, PLATE_Y + 41, 23, C_IRON_CAST);
  g.box(37, PLATE_Y + 40, 14, 55, PLATE_Y + 42, 24, C_COPPER_BAND);
  g.clearBox(42, FLOOR1_Y + 3, 22, 50, FLOOR1_Y + 13, 28);
  g.box(44, FLOOR1_Y + 3, 20, 48, FLOOR1_Y + 7, 24, PAL.emberFire, 'emissive_glow');

  // =========================================================================
  // 6. WINDOW EMBRASURES (10 REAL GLASS PANES + ARCH RING HOODS)
  // =========================================================================
  // 1F Front (+Z) twin windows flanking portal
  for (const wx0 of [39, 111]) {
    g.clearBox(wx0, 23, 82, wx0 + 15, 38, 94);
    g.box(wx0 - 2, 21, 88, wx0 + 17, 23, 92, C_ASHLAR_TRIM);
    g.box(wx0 - 2, 39, 88, wx0 + 17, 41, 92, C_COPPER_DARK);
    g.box(wx0 + 7, 23, 90, wx0 + 8, 38, 91, C_IRON_DARK);
    archRing(frontStamp, { center: wx0 + 8, spring: 38, radius: 7, thickness: 2, depth: 2, stone: C_ASHLAR_TRIM, joint: C_BASALT_DEEP, key: C_BRASS_GOLD });
  }
  // 2F Cantilevered Front (+Z) panoramic 3-bay signal windows
  for (const wx0 of [49, 75, 101]) {
    g.clearBox(wx0, 67, 91, wx0 + 15, 87, 98);
    g.box(wx0 - 1, 65, 95, wx0 + 16, 67, 98, C_COPPER_BAND);
    g.box(wx0 - 1, 88, 95, wx0 + 16, 90, 98, C_ASHLAR_TRIM);
    g.box(wx0 + 7, 67, 96, wx0 + 8, 87, 97, C_IRON_DARK);
  }
  // East (+X) & West (-X) 2F side signal bay windows
  for (const wz0 of [33, 62]) {
    g.clearBox(23, 67, wz0, 33, 85, wz0 + 13);
    g.box(24, 65, wz0 - 2, 27, 67, wz0 + 15, C_COPPER_BAND);
    g.box(24, 86, wz0 - 2, 27, 88, wz0 + 15, C_ASHLAR_TRIM);
    archRing(leftStamp, { center: wz0 + 6, spring: 85, radius: 6, thickness: 2, depth: 2, stone: C_ASHLAR_TRIM, joint: C_BASALT_DEEP, key: C_BRASS_GOLD });

    g.clearBox(131, 67, wz0, 141, 85, wz0 + 13);
    g.box(137, 65, wz0 - 2, 140, 67, wz0 + 15, C_COPPER_BAND);
    g.box(137, 86, wz0 - 2, 140, 88, wz0 + 15, C_ASHLAR_TRIM);
    archRing(rightStamp, { center: wz0 + 6, spring: 85, radius: 6, thickness: 2, depth: 2, stone: C_ASHLAR_TRIM, joint: C_BASALT_DEEP, key: C_BRASS_GOLD });
  }
  // Rear (-Z) 2F signal watch window
  g.clearBox(75, 67, 16, 91, 85, 25);
  g.box(74, 65, 16, 92, 67, 19, C_COPPER_BAND);
  g.box(74, 86, 16, 92, 88, 19, C_ASHLAR_TRIM);
  g.box(83, 67, 18, 84, 85, 19, C_IRON_DARK);
  archRing(rearStamp, { center: CX, spring: 85, radius: 7, thickness: 2, depth: 2, stone: C_ASHLAR_TRIM, joint: C_BASALT_DEEP, key: C_BRASS_GOLD });

  // =========================================================================
  // 7. STEEP DARK-SLATE & VERDIGRIS-COPPER GABLE ROOF + EAST SIGNAL LANTERN TOWER
  // =========================================================================
  for (let step = 0; step < 33; step += 1) {
    const ry = PLATE_Y + step;
    const z0 = 14 + Math.round(step * 1.28);
    const z1 = 101 - Math.round(step * 1.28);
    if (z0 > z1) break;
    const col = step % 4 === 0 ? C_VERDIGRIS_MID : step % 2 === 0 ? C_SLATE_DARK : C_VERDIGRIS_DARK;
    g.box(22, ry, z0, 142, ry, z1, col);
    g.box(22, ry, z0, 142, ry, z0 + 1, C_SLATE_EDGE);
    g.box(22, ry, z1 - 1, 142, ry, z1, C_SLATE_EDGE);
    if (z0 + 4 < z1 - 4) {
      g.box(26, ry, z0 + 3, 29, ry, z1 - 3, C_BASALT_MID);
      g.box(135, ry, z0 + 3, 138, ry, z1 - 3, C_BASALT_MID);
    }
  }
  // Riveted bronze ridge beam & finials
  g.box(21, PLATE_Y + 32, 56, 143, PLATE_Y + 35, 59, C_COPPER_BAND);
  for (const fx of [28, CX, 136]) {
    g.box(fx - 1, PLATE_Y + 35, 56, fx + 1, PLATE_Y + 40, 59, C_BRASS_GOLD);
  }

  // East-Wing Red-Copper Signal Lantern Tower (X: 108..136, Z: 61..90, Y: PLATE_Y..149)
  paintBox(g, 108, PLATE_Y, 61, 136, 120, 90, 'ashlar', (x, y, z) =>
    y === 120 ? PAL.copperBand : basaltTone(x, y, z));
  // Open 4-sided lantern gallery
  g.box(109, 121, 63, 113, 133, 67, C_COPPER_BAND);
  g.box(131, 121, 63, 135, 133, 67, C_COPPER_BAND);
  g.box(109, 121, 84, 113, 133, 88, C_COPPER_BAND);
  g.box(131, 121, 84, 135, 133, 88, C_COPPER_BAND);
  // Central 4-way kerosene lantern beacon
  g.box(118, 121, 72, 126, 123, 80, C_IRON_DARK);
  g.box(118, 124, 72, 125, 131, 79, PAL.lampAmber, 'emissive_glow');
  // Tapered verdigris & red-copper pyramidal tower cupola (Y: 133..149)
  for (let s = 0; s < 16; s += 1) {
    const ty = 133 + s;
    const inset = Math.floor(s * 0.85);
    g.box(108 + inset, ty, 61 + inset, 136 - inset, ty, 90 - inset, s % 2 === 0 ? C_COPPER_BAND : C_VERDIGRIS_MID);
  }
  g.box(121, 149, 74, 123, 153, 77, C_BRASS_GOLD);

  // =========================================================================
  // 8. 1F & 2F INTERIOR FURNISHINGS (DESK, BENCH, TOOL RACK, 2F LEVER BANK)
  // =========================================================================
  g.box(115, FLOOR1_Y + 1, 46, 118, FLOOR1_Y + 10, 49, C_OAK_DARK);
  g.box(115, FLOOR1_Y + 1, 64, 118, FLOOR1_Y + 10, 67, C_OAK_DARK);
  g.box(127, FLOOR1_Y + 1, 46, 130, FLOOR1_Y + 10, 49, C_OAK_DARK);
  g.box(127, FLOOR1_Y + 1, 64, 130, FLOOR1_Y + 10, 67, C_OAK_DARK);
  g.box(114, FLOOR1_Y + 10, 45, 131, FLOOR1_Y + 12, 68, C_OAK_WARM);
  g.box(119, FLOOR1_Y + 13, 52, 124, FLOOR1_Y + 14, 60, C_PLASTER);

  g.box(113, FLOOR1_Y + 1, 26, 130, FLOOR1_Y + 20, 35, C_OAK_DARK);
  g.box(114, FLOOR1_Y + 10, 27, 129, FLOOR1_Y + 12, 35, C_OAK_WARM);
  g.box(117, FLOOR1_Y + 13, 28, 121, FLOOR1_Y + 17, 32, C_BRASS_GOLD);

  g.box(37, FLOOR1_Y + 1, 70, 40, FLOOR1_Y + 6, 75, C_OAK_DARK);
  g.box(47, FLOOR1_Y + 1, 70, 50, FLOOR1_Y + 6, 75, C_OAK_DARK);
  g.box(36, FLOOR1_Y + 6, 69, 51, FLOOR1_Y + 8, 77, C_OAK_WARM);

  g.box(59, FLOOR2_Y + 1, 82, 105, FLOOR2_Y + 12, 90, C_IRON_DARK);
  g.box(61, FLOOR2_Y + 12, 83, 103, FLOOR2_Y + 14, 89, C_COPPER_BAND);
  for (let lx = 64; lx <= 100; lx += 6) {
    g.box(lx, FLOOR2_Y + 14, 85, lx + 1, FLOOR2_Y + 20, 86, C_STEEL_RAIL);
    g.box(lx, FLOOR2_Y + 20, 85, lx + 1, FLOOR2_Y + 22, 86, lx % 12 === 0 ? C_SIGNAL_RED : C_BRASS_GOLD);
  }
  g.box(78, FLOOR2_Y + 14, 87, 85, FLOOR2_Y + 17, 89, PAL.runeCyan, 'emissive_rune');

  // =========================================================================
  // 9. FOUR-SIDE EXTERIOR WALL LANTERNS & RUNE ROUTE PLAQUES
  // =========================================================================
  for (const lx of [61, 100]) {
    g.box(lx, 31, 90, lx + 3, 32, 94, C_IRON_DARK);
    g.box(lx, 33, 91, lx + 3, 36, 94, PAL.lampAmber, 'emissive_glow');
    g.box(lx, 37, 91, lx + 3, 38, 94, C_COPPER_BAND);
  }
  for (const lx of [44, 118]) {
    g.box(lx, 31, 14, lx + 3, 32, 18, C_IRON_DARK);
    g.box(lx, 33, 14, lx + 3, 36, 17, PAL.lampAmber, 'emissive_glow');
    g.box(lx, 37, 14, lx + 3, 38, 17, C_COPPER_BAND);
  }
  g.box(77, 33, 15, 88, 41, 18, C_COPPER_DARK);
  g.box(80, 36, 15, 85, 39, 17, PAL.runeCyan, 'emissive_rune');

  for (const lz of [33, 72]) {
    g.box(22, 31, lz, 26, 32, lz + 3, C_IRON_DARK);
    g.box(22, 33, lz, 25, 36, lz + 3, PAL.lampAmber, 'emissive_glow');
    g.box(22, 37, lz, 25, 38, lz + 3, C_COPPER_BAND);

    g.box(138, 31, lz, 142, 32, lz + 3, C_IRON_DARK);
    g.box(139, 33, lz, 142, 36, lz + 3, PAL.lampAmber, 'emissive_glow');
    g.box(139, 37, lz, 142, 38, lz + 3, C_COPPER_BAND);
  }
  g.box(23, 47, 50, 26, 55, 55, C_COPPER_DARK);
  g.box(23, 49, 51, 25, 53, 54, PAL.runeCyan, 'emissive_rune');
  g.box(138, 47, 50, 141, 55, 55, C_COPPER_DARK);
  g.box(139, 49, 51, 141, 53, 54, PAL.runeCyan, 'emissive_rune');

  // Mandatory pre-AO grid inspection
  ctx?.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 10 real glass panes aligned with carved window cavities
  const glassPanes = [
    { id: 'glass_1f_front_west', position: [wx(46.5), wy(30.5), wz(90.5)], size: [r3(15 * VS), r3(15 * VS)], rotation: [0, 0, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_1f_front_east', position: [wx(118.5), wy(30.5), wz(90.5)], size: [r3(15 * VS), r3(15 * VS)], rotation: [0, 0, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_bay_west', position: [wx(56.5), wy(77), wz(96.5)], size: [r3(15 * VS), r3(20 * VS)], rotation: [0, 0, 0], tint: 0xffd584, opacity: 0.42 },
    { id: 'glass_2f_bay_center', position: [wx(82.5), wy(77), wz(96.5)], size: [r3(15 * VS), r3(20 * VS)], rotation: [0, 0, 0], tint: 0xffd584, opacity: 0.42 },
    { id: 'glass_2f_bay_east', position: [wx(108.5), wy(77), wz(96.5)], size: [r3(15 * VS), r3(20 * VS)], rotation: [0, 0, 0], tint: 0xffd584, opacity: 0.42 },
    { id: 'glass_2f_west_north', position: [wx(26.5), wy(76), wz(39.5)], size: [r3(13 * VS), r3(18 * VS)], rotation: [0, Math.PI * 0.5, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_west_south', position: [wx(26.5), wy(76), wz(68.5)], size: [r3(13 * VS), r3(18 * VS)], rotation: [0, Math.PI * 0.5, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_east_north', position: [wx(137.5), wy(76), wz(39.5)], size: [r3(13 * VS), r3(18 * VS)], rotation: [0, Math.PI * 0.5, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_east_south', position: [wx(137.5), wy(76), wz(68.5)], size: [r3(13 * VS), r3(18 * VS)], rotation: [0, Math.PI * 0.5, 0], tint: 0xf4c87a, opacity: 0.44 },
    { id: 'glass_2f_rear_center', position: [wx(83), wy(76), wz(18.5)], size: [r3(16 * VS), r3(18 * VS)], rotation: [0, 0, 0], tint: 0xf4c87a, opacity: 0.44 },
  ];

  const resolvedKineticParts = [
    { ...kineticParts[0], pivot: [wx(TT_CX), wy(8), wz(TT_CZ)] },
    { ...kineticParts[1], pivot: [wx(49), wy(13), wz(110)] },
    { ...kineticParts[2], pivot: [wx(136), wy(118), wz(77)] },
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

  // 1. Octagonal cast-iron & oak-decked minecart turntable bridge (`41x8x41`)
  const ttGrid = new VoxelCraftGrid(41, 8, 41, { voxelSizeMeters: VS });
  const tc = 20;
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
      if (oct <= 19.4) {
        const isRim = oct >= 17.1;
        ttGrid.set(tc + dx, 0, tc + dz, C_IRON_DARK(tc + dx, 0, tc + dz));
        const topFn = isRim ? C_COPPER_BAND : (dx + dz) % 2 === 0 ? C_OAK_DARK : C_OAK_WARM;
        ttGrid.set(tc + dx, 1, tc + dz, topFn(tc + dx, 1, tc + dz));
        if (isRim) {
          const rFn = (dx * dz) % 5 === 0 ? C_BRASS_GOLD : C_IRON_DARK;
          ttGrid.set(tc + dx, 2, tc + dz, rFn(tc + dx, 2, tc + dz));
        }
      }
    }
  }
  ttGrid.box(tc - 3, 2, tc - 3, tc + 3, 5, tc + 3, C_BRASS_GOLD);
  for (const rx of [tc - 8, tc + 8]) {
    ttGrid.box(rx - 1, 2, 3, rx + 1, 4, 37, C_IRON_CAST);
    ttGrid.box(rx, 4, 3, rx, 6, 37, C_STEEL_RAIL);
  }
  const ttNode = buildKineticSubNode(TURNTABLE_NODE, ttGrid, resolvedKineticParts[0].pivot, lodLevel);

  // 2. Weighted-ball cast-iron & brass throw lever (`13x31x13`)
  const leverGrid = new VoxelCraftGrid(13, 31, 13, { voxelSizeMeters: VS });
  leverGrid.box(4, 0, 4, 8, 4, 8, C_IRON_DARK);
  leverGrid.box(3, 1, 5, 9, 3, 7, C_BRASS_GOLD);
  leverGrid.box(5, 4, 5, 7, 22, 7, C_IRON_CAST);
  leverGrid.box(3, 12, 4, 9, 18, 8, C_SIGNAL_RED);
  leverGrid.box(4, 14, 3, 8, 16, 9, C_BRASS_GOLD);
  leverGrid.box(4, 22, 4, 8, 28, 8, C_BRASS_GOLD);
  const leverNode = buildKineticSubNode(LEVER_NODE, leverGrid, resolvedKineticParts[1].pivot, lodLevel);

  // 3. East-wing semaphore signal arm (`31x10x5`)
  const semGrid = new VoxelCraftGrid(31, 10, 5, { voxelSizeMeters: VS });
  semGrid.box(0, 1, 0, 6, 8, 4, C_IRON_DARK);
  semGrid.box(1, 2, 0, 5, 7, 4, C_BRASS_GOLD);
  semGrid.box(7, 3, 1, 30, 6, 3, C_SIGNAL_RED);
  semGrid.box(13, 3, 1, 17, 6, 3, C_PLASTER);
  semGrid.box(22, 3, 1, 26, 6, 3, C_PLASTER);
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0.625,2.875]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0.625,0],"yaw":0,"sizeM":[9.375,9,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.75,"hz":3.65,"floorY":0,"ceiling":7.65}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export const fluidContainers = Object.freeze([{"id":"c4_ca_lab_minecart_turntable_switchhouse_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_ca_lab_minecart_turntable_switchhouse_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    if (!Array.isArray(handle.fluidContainers) || !handle.fluidContainers.length) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
