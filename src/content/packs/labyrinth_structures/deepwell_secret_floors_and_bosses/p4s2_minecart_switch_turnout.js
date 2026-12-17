/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_minecart_switch_turnout.js
 * Phase 4 S2 Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_str_minecart_switch_turnout` (矿车滑轨岔口 / Minecart Switch-Track Secret Turnout).
 *
 * Deepwell dwarven subterranean minecart switchyard and signal turnout station:
 * - Solid grounded crushed-basalt ballast roadbed and dressed-stone apron resting flush on y = 0
 *   (`groundOffsetY = 0`), with dual forged-iron main-line rails running from the +Z approach
 *   through a vaulted rear main-line tunnel portal (`archRing` via `wallFrame`) and a diverging
 *   curved branch spur entering the east-side crystal-mining portal (`archRing`).
 * - Walkable west-side dwarven switchman's cabin (`switchman_signal_cabin`) with arched +Z entry
 *   doorway, front stone steps, pitched copper-shingle gable roof, interior interlocking rune
 *   panel (`emissive_rune`), wall-mounted miner's lamp (`emissive_glow`), dispatch log desk, and
 *   spare rail-spike storage rack.
 * - Overhead riveted-iron signal gantry straddling the +Z track approach with twin red/green
 *   semaphore signal lanterns (`emissive_glow` >= 2x2x2) and an illuminated turnout route rune
 *   plaque (`emissive_rune` >= 4x4x2).
 * - East-side dry-carved trackside ballast drainage trough (`trackside_drainage_trough`) fed by a
 *   copper seepage drainpipe driven by strict v2 `waterLayout` (1 pool + 1 pour flow, zero static
 *   water voxels).
 * - 6 iron-mullioned real glass windows (`glassPanes`), 4 signal pennants and oilcloth wind/tarp
 *   flaps (`clothParts`), and 3 pivot-centered kinetic sub-meshes (`localMinY === 0`, zero
 *   double-offset): weighted-ball throw lever (`actuator`), semaphore signal arm (`oscillate`),
 *   and junction rail turntable (`rotate`).
 */

import { archRing, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_minecart_switch_turnout';

const VS = 0.08; // 12.5 voxels/m
const W = 128; // 10.24m
const H = 104; // 8.32m
const D = 128; // 10.24m

const CX = 64;
const CZ = 64;
const FLOOR_Y = 8;
const PLATE_Y = 48;

const LEVER_NODE = 'turnout_throw_lever';
const SIGNAL_ARM_NODE = 'turnout_signal_arm';
const TURNTABLE_NODE = 'turnout_rail_turntable';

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
  a: 8,
  b: 46,
  c: 26,
  d: 92,
  grade: FLOOR_Y,
  plate: PLATE_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3((PLATE_Y - FLOOR_Y) * VS)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'switchman_signal_cabin',
      name: '矮人道岔值班扳道棚',
      floor: 1,
      floorYMeters: r3(FLOOR_Y * VS),
      boundsVoxels: Object.freeze({ x0: 12, x1: 42, y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: 30, z1: 88 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_cabin_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 18, x1: 36, y0: 0, y1: FLOOR_Y, z0: 92, z1: 102 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_cabin_arched_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(14 * VS),
      clearHeightMeters: r3(26 * VS),
      boundsVoxels: Object.freeze({ x0: 20, x1: 34, y0: FLOOR_Y + 1, y1: 35, z0: 88, z1: 93 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'trackside_drainage_trough',
      kind: 'rail_ballast_drainage_trough',
      bedYMeters: r4(4 * VS),
      rimYMeters: r4(9 * VS),
      surfaceYMeters: r4(8.0 * VS),
      boundsVoxels: Object.freeze({ x0: 94, y0: 4, z0: 86, x1: 112, y1: 9, z1: 106 }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_throw_lever_control',
    role: 'control',
    label: '扳动配重铸铁道岔拉杆切换矿车支轨',
    approachLocal: Object.freeze({ position: staticPos(50, FLOOR_Y, 84) }),
    contactLocal: Object.freeze({ position: staticPos(50, FLOOR_Y + 8, 74) }),
    exitLocal: Object.freeze({ position: staticPos(50, FLOOR_Y, 88) }),
  }),
  Object.freeze({
    id: 'sock_turntable_control',
    role: 'control',
    label: '转动道岔铁轨转盘对准采晶支巷',
    approachLocal: Object.freeze({ position: staticPos(52, FLOOR_Y, 64) }),
    contactLocal: Object.freeze({ position: staticPos(64, FLOOR_Y + 2, 54) }),
    exitLocal: Object.freeze({ position: staticPos(52, FLOOR_Y, 68) }),
  }),
  Object.freeze({
    id: 'sock_interlock_rune_board',
    role: 'clue',
    label: '查阅值班棚道岔联锁符文线路图',
    approachLocal: Object.freeze({ position: staticPos(26, FLOOR_Y, 44) }),
    contactLocal: Object.freeze({ position: staticPos(26, FLOOR_Y + 16, 33) }),
    exitLocal: Object.freeze({ position: staticPos(26, FLOOR_Y, 50) }),
  }),
  Object.freeze({
    id: 'sock_spike_oil_storage',
    role: 'storage',
    label: '取用备用道钉、润滑油壶与铁撬棍',
    approachLocal: Object.freeze({ position: staticPos(22, FLOOR_Y, 62) }),
    contactLocal: Object.freeze({ position: staticPos(15, FLOOR_Y + 9, 62) }),
    exitLocal: Object.freeze({ position: staticPos(26, FLOOR_Y, 62) }),
  }),
  Object.freeze({
    id: 'sock_switchman_dispatch_log',
    role: 'text',
    label: '翻阅矮人矿车调度簿与采晶支巷封禁记录',
    approachLocal: Object.freeze({ position: staticPos(32, FLOOR_Y, 68) }),
    contactLocal: Object.freeze({ position: staticPos(38, FLOOR_Y + 9, 68) }),
    exitLocal: Object.freeze({ position: staticPos(28, FLOOR_Y, 68) }),
  }),
  Object.freeze({
    id: 'sock_trackside_drainage_water',
    role: 'water',
    label: '检视轨旁石砌渗水排水槽与铜导水管',
    approachLocal: Object.freeze({ position: staticPos(88, 2, 96) }),
    contactLocal: Object.freeze({ position: staticPos(103, 8, 96) }),
    exitLocal: Object.freeze({ position: staticPos(84, 2, 96) }),
  }),
  Object.freeze({
    id: 'sock_signal_gantry_light',
    role: 'light',
    label: '检修道岔龙门架红绿信号灯与符文灯牌',
    approachLocal: Object.freeze({ position: staticPos(82, 2, 100) }),
    contactLocal: Object.freeze({ position: staticPos(80, 48, 91) }),
    exitLocal: Object.freeze({ position: staticPos(82, 2, 106) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'deepwell_minecart_switch_turnouts',
  variantId: 'p4s2_minecart_switch_turnout',
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: LEVER_NODE,
    node: LEVER_NODE,
    label: '配重铸铁扳道闸杆',
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.48,
    speed: 0.65,
    phase: 0.0,
    pivot: staticVec3(50, 12, 74),
  }),
  Object.freeze({
    id: SIGNAL_ARM_NODE,
    node: SIGNAL_ARM_NODE,
    label: '龙门架号志信号灯臂',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.36,
    speed: 0.9,
    phase: 0.5,
    pivot: staticVec3(80, 58, 91),
  }),
  Object.freeze({
    id: TURNTABLE_NODE,
    node: TURNTABLE_NODE,
    label: '道岔铸铁矿车转盘',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.0,
    speed: 0.35,
    phase: 0.0,
    pivot: staticVec3(64, 8, 54),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_throw_lever_control',
      kind: 'control',
      socket: 'sock_throw_lever_control',
      node: LEVER_NODE,
      at: staticVec3(50, FLOOR_Y + 8, 74),
    }),
    Object.freeze({
      id: 'port_turntable_control',
      kind: 'control',
      socket: 'sock_turntable_control',
      node: TURNTABLE_NODE,
      at: staticVec3(64, FLOOR_Y + 2, 54),
    }),
    Object.freeze({
      id: 'port_interlock_rune_clue',
      kind: 'clue',
      socket: 'sock_interlock_rune_board',
      at: staticVec3(26, FLOOR_Y + 16, 33),
    }),
    Object.freeze({
      id: 'port_spike_oil_storage',
      kind: 'storage',
      socket: 'sock_spike_oil_storage',
      slots: 12,
      accepts: Object.freeze(['rail_spike', 'oil_can', 'iron_crowbar', 'miner_lantern']),
      at: staticVec3(15, FLOOR_Y + 9, 62),
    }),
    Object.freeze({
      id: 'port_dispatch_log_text',
      kind: 'text',
      socket: 'sock_switchman_dispatch_log',
      at: staticVec3(38, FLOOR_Y + 9, 68),
    }),
    Object.freeze({
      id: 'port_drainage_trough_water',
      kind: 'water',
      socket: 'sock_trackside_drainage_water',
      at: staticVec3(103, 8, 96),
    }),
    Object.freeze({
      id: 'port_signal_gantry_light',
      kind: 'light',
      socket: 'sock_signal_gantry_light',
      at: staticVec3(80, 48, 91),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '矿车滑轨岔口',
  nameEn: 'Minecart Switch-Track Secret Turnout',
  lore: '荒废铁轨尽头由矮人道岔值班棚、红绿号志龙门架与铸铁转盘组成的深井扳道枢纽，撬动配重铁叉即可将矿车导入封闭采晶支巷。',
  category: 'building',
  baseClass: 'SubterraneanSparseEnclaveBase',
  familyId: 'deepwell_minecart_switch_turnouts',
  variantId: 'p4s2_minecart_switch_turnout',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  doorClearWidthM: r3(14 * VS),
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

function setVoxel(g, x, y, z, col) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  const gx = g.dimX ?? g.w ?? g.width ?? g.nx;
  const gy = g.dimY ?? g.h ?? g.height ?? g.ny;
  const gz = g.dimZ ?? g.d ?? g.depth ?? g.nz;
  if (ix < 0 || ix >= gx || iy < 0 || iy >= gy || iz < 0 || iz >= gz) return;
  g.set(ix, iy, iz, col);
}

function drawRailStrand(g, pts, colBase, colTop) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      const pz = Math.round(z0 + (z1 - z0) * t);
      // Anchor rail web solidly down to ballast/sleepers (y = 8..py+1)
      g.box(px, 8, pz, px, py, pz, colBase);
      setVoxel(g, px, py + 1, pz, colTop);
    }
  }
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.72,
    metalness: 0.44,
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
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // Material palette (evaluated immediately to integers, high richness across stone/timber/metal/copper)
  const basaltDark = paint('ashlar', 0x262324);
  const basaltMid = paint('ashlar', 0x3a3434);
  const ashlarWarm = paint('ashlar', 0x524944);
  const ashlarTrim = paint('ashlar', 0x6b6058);
  const ballastGravel = paint('ashlar', 0x4c4643);
  const plasterWall = paint('plaster', 0x7d7164);
  const oakDark = paint('timber', 0x432d1e);
  const oakBeam = paint('timber', 0x5f412a);
  const oakWarm = paint('timber', 0x7a5538);
  const ironDark = paint('metal', 0x252a33);
  const ironCast = paint('metal', 0x424a58);
  const steelRail = paint('metal', 0x8d9aa9);
  const copperRoof = paint('tile', 0x3f6e66);
  const copperBright = paint('tile', 0x52887d);
  const bronzeTrim = paint('metal', 0x8f6430);
  const brassAccent = paint('metal', 0xdca53e);
  const signalRed = paint('plaster', 0xa63127);
  const signalCream = paint('plaster', 0xe5dcc8);

  // =========================================================================
  // 1. GROUNDED BASALT BALLAST ROADBED & STATION PLINTH (y = 0..8, flush y=0)
  // =========================================================================
  g.box(4, 0, 6, 124, 4, 124, basaltDark);
  g.box(6, 4, 8, 122, 7, 122, basaltMid);
  // Crushed gravel ballast bed under main track & curved branch
  g.box(48, 7, 10, 84, 8, 122, ballastGravel);
  g.box(76, 7, 24, 120, 8, 74, ballastGravel);
  // Raised dressed-stone plinth for west-side switchman's cabin (x=8..46, z=26..92, y=0..8)
  g.box(8, 0, 26, 46, 8, 92, basaltMid);
  g.box(7, 7, 25, 47, 8, 93, ashlarTrim);
  // Cabin front stepped stone entrance stairs facing +Z (x=18..36, z=92..102)
  g.box(18, 0, 92, 36, 6, 96, ashlarWarm);
  g.box(18, 0, 96, 36, 4, 99, ashlarWarm);
  g.box(18, 0, 99, 36, 2, 102, ashlarTrim);
  g.box(16, 0, 92, 18, 9, 102, basaltMid);
  g.box(36, 0, 92, 38, 9, 102, basaltMid);

  // =========================================================================
  // 2. REAR MAIN-LINE TUNNEL PORTAL (-Z) & EAST CRYSTAL-SPUR PORTAL (+X)
  //    (Carved before rail laying so rails run seamlessly into both tunnels)
  // =========================================================================
  g.box(44, 7, 8, 84, 46, 22, basaltMid);
  g.box(42, 44, 7, 86, 48, 23, ashlarTrim);
  g.clearBox(52, 9, 7, 76, 36, 23);
  const rearPortalStamp = wallFrame(g, 'front', 22);
  archRing(rearPortalStamp, {
    center: 64,
    spring: 26,
    radius: 13,
    thickness: 4,
    depth: 3,
    stone: ashlarTrim,
    joint: basaltDark,
    key: bronzeTrim,
  });
  for (let px = 44; px <= 80; px += 8) {
    g.box(px, 48, 8, px + 5, 52, 13, ashlarWarm);
  }

  g.box(106, 7, 20, 122, 42, 68, basaltMid);
  g.box(104, 40, 18, 123, 44, 70, ashlarTrim);
  g.clearBox(104, 9, 30, 123, 32, 56);
  const eastPortalStamp = wallFrame(g, 'left', 106);
  archRing(eastPortalStamp, {
    center: 43,
    spring: 22,
    radius: 12,
    thickness: 4,
    depth: 3,
    stone: ashlarTrim,
    joint: basaltDark,
    key: bronzeTrim,
  });
  // Spur portal warning lamp anchored on east masonry face
  g.box(103, 28, 58, 106, 31, 62, ironDark);
  g.box(102, 25, 59, 105, 28, 62, 0xff9a3c, 'emissive_glow'); // 3x3x3

  // =========================================================================
  // 3. RAILWAYS: OAK SLEEPERS, MAIN-LINE RAILS, TURNTABLE PIT & CURVED BRANCH
  // =========================================================================
  for (let z = 12; z <= 118; z += 5) {
    if (z >= 40 && z <= 68) continue;
    g.box(52, 7, z, 76, 9, z + 2, z % 10 === 2 ? oakDark : oakBeam);
    for (const rx of [57, 71]) {
      g.box(rx - 1, 9, z, rx + 2, 10, z + 2, ironDark);
      setVoxel(g, rx - 1, 10, z + 1, brassAccent);
      setVoxel(g, rx + 2, 10, z + 1, brassAccent);
    }
  }
  for (const rx of [57, 71]) {
    // South approach (+Z: z=68..121)
    g.box(rx - 1, 8, 68, rx + 1, 11, 121, ironCast);
    g.box(rx, 11, 68, rx + 1, 12, 121, steelRail);
    // North continuation (-Z: z=10..40) running cleanly into rear tunnel portal
    g.box(rx - 1, 8, 10, rx + 1, 11, 40, ironCast);
    g.box(rx, 11, 10, rx + 1, 12, 40, steelRail);
    // Bolted fishplates
    for (const fz of [82, 106, 24]) {
      g.box(rx - 2, 10, fz, rx + 2, 12, fz + 4, ironDark);
      setVoxel(g, rx - 2, 11, fz + 1, brassAccent);
      setVoxel(g, rx + 2, 11, fz + 2, brassAccent);
    }
  }
  // Recessed circular stone-lined turntable pit centered at (64, 54)
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 15.2 && dist >= 13.5) {
        g.box(64 + dx, 7, 54 + dz, 65 + dx, 10, 55 + dz, ashlarTrim);
      } else if (dist < 13.5) {
        g.box(64 + dx, 6, 54 + dz, 65 + dx, 8, 55 + dz, basaltDark);
      }
    }
  }
  // Curved branch spur sleepers & rails diverging east (+X) from turntable (78, 54) -> (118, 43)
  const branchInner = [];
  const branchOuter = [];
  for (let s = 0; s <= 18; s += 1) {
    const t = s / 18;
    const bx = 78 + t * 40;
    const bz = 54 - t * t * 11;
    if (s % 2 === 0) {
      const ix = Math.round(bx);
      const iz = Math.round(bz);
      g.box(ix - 1, 7, iz - 9, ix + 1, 9, iz + 9, oakDark);
    }
    branchInner.push([bx, 10, bz - 6]);
    branchOuter.push([bx, 10, bz + 6]);
  }
  drawRailStrand(g, branchInner, ironCast, steelRail);
  drawRailStrand(g, branchOuter, ironCast, steelRail);

  // Switch throw-lever cast-iron quadrant pedestal at west trackside (x=47..53, z=71..77, y=8..12)
  g.box(47, 8, 71, 53, 12, 77, ironDark);
  g.box(48, 12, 72, 52, 13, 76, brassAccent);
  g.box(52, 9, 73, 62, 11, 75, ironCast);
  g.box(60, 9, 68, 62, 11, 75, ironCast);

  // =========================================================================
  // 4. WEST-SIDE WALKABLE DWARVEN SWITCHMAN'S CABIN (x=8..46, z=26..92)
  // =========================================================================
  g.box(8, FLOOR_Y, 26, 46, PLATE_Y, 92, ashlarWarm);
  g.clearBox(12, FLOOR_Y + 1, 30, 42, PLATE_Y - 2, 88);
  for (let z = 30; z < 88; z += 4) {
    g.box(12, FLOOR_Y, z, 42, FLOOR_Y + 1, z + 4, z % 8 === 0 ? oakDark : oakBeam);
  }
  for (const cx of [8, 43]) {
    for (const cz of [26, 89]) {
      g.box(cx, FLOOR_Y, cz, cx + 3, PLATE_Y, cz + 3, ashlarTrim);
    }
  }
  g.box(7, 24, 25, 47, 26, 93, oakDark);
  g.box(7, PLATE_Y - 2, 25, 47, PLATE_Y, 93, oakBeam);
  g.clearBox(12, FLOOR_Y + 1, 30, 42, PLATE_Y - 2, 88);

  // Front (+Z) arched doorway into switchman's cabin (x=20..34, y=9..35, z=88..93)
  g.clearBox(20, FLOOR_Y + 1, 87, 34, 34, 94);
  const cabinFrontStamp = wallFrame(g, 'front', 92);
  archRing(cabinFrontStamp, {
    center: 27,
    spring: 27,
    radius: 8,
    thickness: 3,
    depth: 3,
    stone: ashlarTrim,
    joint: basaltDark,
    key: bronzeTrim,
  });
  g.box(19, FLOOR_Y + 1, 88, 20, 29, 93, ironDark);
  g.box(34, FLOOR_Y + 1, 88, 35, 29, 93, ironDark);
  g.box(20, FLOOR_Y, 88, 34, FLOOR_Y + 1, 93, ironCast);

  // Window openings with iron mullions (6 real glass panes)
  g.clearBox(12, 20, 87, 17, 32, 94);
  g.clearBox(37, 20, 87, 42, 32, 94);
  g.box(11, 19, 91, 18, 20, 93, ashlarTrim);
  g.box(36, 19, 91, 43, 20, 93, ashlarTrim);
  g.clearBox(41, 20, 38, 48, 34, 52);
  g.clearBox(41, 20, 64, 48, 34, 78);
  g.box(45, 19, 37, 47, 20, 53, ashlarTrim);
  g.box(45, 19, 63, 47, 20, 79, ashlarTrim);
  g.box(44, 20, 44, 46, 34, 46, ironDark);
  g.box(44, 20, 70, 46, 34, 72, ironDark);
  g.clearBox(6, 22, 52, 13, 34, 66);
  g.box(7, 21, 51, 9, 22, 67, ashlarTrim);
  g.box(8, 22, 58, 10, 34, 60, ironDark);
  g.clearBox(21, 22, 24, 33, 34, 31);
  g.box(20, 21, 25, 34, 22, 27, ashlarTrim);
  g.box(26, 22, 26, 28, 34, 28, ironDark);

  // Pitched copper-shingle gabled roof over switchman's cabin (y=48..70)
  for (let step = 0; step < 22; step += 1) {
    const ry = PLATE_Y + step;
    const x0 = 5 + step;
    const x1 = 49 - step;
    if (x0 >= x1) break;
    g.box(x0, ry, 23, x1, ry + 1, 95, step % 3 === 0 ? copperBright : copperRoof);
    if (x0 + 3 < x1 - 3) {
      g.box(x0 + 3, ry, 26, x1 - 3, ry + 1, 29, plasterWall);
      g.box(x0 + 3, ry, 89, x1 - 3, ry + 1, 92, plasterWall);
    }
  }
  g.box(25, 69, 22, 29, 72, 96, bronzeTrim);
  g.box(16, 56, 36, 22, 78, 42, basaltMid);
  g.box(15, 76, 35, 23, 79, 43, ironDark);

  // Cabin interior furnishings (physically anchored)
  g.box(18, FLOOR_Y + 1, 30, 34, FLOOR_Y + 10, 35, ironDark);
  g.box(19, FLOOR_Y + 10, 30, 33, FLOOR_Y + 22, 33, bronzeTrim);
  g.box(24, FLOOR_Y + 14, 32, 28, FLOOR_Y + 18, 34, 0x4ce8ff, 'emissive_rune'); // 4x4x2
  g.box(12, FLOOR_Y + 1, 52, 18, FLOOR_Y + 2, 72, oakDark);
  g.box(12, FLOOR_Y + 1, 52, 14, FLOOR_Y + 18, 54, oakBeam);
  g.box(12, FLOOR_Y + 1, 70, 14, FLOOR_Y + 18, 72, oakBeam);
  g.box(12, FLOOR_Y + 8, 52, 18, FLOOR_Y + 10, 72, oakWarm);
  g.box(12, FLOOR_Y + 15, 52, 18, FLOOR_Y + 17, 72, oakWarm);
  g.box(14, FLOOR_Y + 10, 56, 17, FLOOR_Y + 13, 60, brassAccent);
  g.box(14, FLOOR_Y + 10, 64, 17, FLOOR_Y + 12, 68, ironCast);
  g.box(34, FLOOR_Y + 1, 60, 36, FLOOR_Y + 9, 62, oakDark);
  g.box(34, FLOOR_Y + 1, 74, 36, FLOOR_Y + 9, 76, oakDark);
  g.box(39, FLOOR_Y + 1, 60, 41, FLOOR_Y + 9, 62, oakDark);
  g.box(39, FLOOR_Y + 1, 74, 41, FLOOR_Y + 9, 76, oakDark);
  g.box(33, FLOOR_Y + 8, 59, 41, FLOOR_Y + 10, 77, oakWarm);
  g.box(35, FLOOR_Y + 10, 64, 39, FLOOR_Y + 11, 70, plasterWall);
  // Cabin interior wall-mounted miner's lamp
  g.box(39, 32, 56, 42, 34, 60, ironDark);
  g.box(37, 29, 57, 40, 32, 60, 0xffc966, 'emissive_glow'); // 3x3x3
  // Cabin exterior front portal warning lamp
  g.box(35, 30, 92, 39, 32, 95, ironDark);
  g.box(36, 27, 93, 39, 30, 96, 0xffb84d, 'emissive_glow'); // 3x3x3

  // =========================================================================
  // 5. OVERHEAD SIGNAL GANTRY ARCH (+Z TRACK APPROACH, z = 88..94)
  // =========================================================================
  g.box(46, 7, 88, 50, 56, 94, ironDark);
  g.box(45, 7, 87, 51, 12, 95, basaltMid);
  g.box(78, 7, 88, 83, 56, 94, ironDark);
  g.box(77, 7, 87, 84, 12, 95, basaltMid);
  g.box(79, 56, 89, 82, 82, 93, ironCast);
  g.box(78, 82, 88, 83, 85, 94, brassAccent);
  g.box(46, 46, 88, 83, 49, 94, ironDark);
  g.box(46, 53, 88, 83, 56, 94, ironDark);
  for (let gx = 48; gx <= 80; gx += 6) {
    g.box(gx, 49, 89, gx + 2, 53, 93, ironCast);
  }
  // Central gantry turnout rune route plaque (6x4x2)
  g.box(59, 46, 93, 69, 54, 95, bronzeTrim);
  g.box(61, 48, 94, 67, 52, 96, 0x4ce8ff, 'emissive_rune');
  // Red stop lantern (3x3x3)
  g.box(51, 47, 93, 56, 53, 96, ironDark);
  g.box(52, 49, 94, 55, 52, 97, 0xff4428, 'emissive_glow');
  // Green clear lantern (3x3x3)
  g.box(72, 47, 93, 77, 53, 96, ironDark);
  g.box(73, 49, 94, 76, 52, 97, 0x38ff8c, 'emissive_glow');

  // =========================================================================
  // 6. EAST TRACKSIDE STONE DRAINAGE TROUGH & COPPER SEEPAGE PIPE (DRY CAVITY)
  // =========================================================================
  g.box(92, 0, 84, 114, 9, 108, basaltMid);
  g.box(91, 8, 83, 115, 10, 109, ashlarTrim);
  g.clearBox(94, 4, 86, 112, 11, 106);
  g.box(114, 0, 88, 122, 24, 104, basaltMid);
  g.box(113, 22, 87, 123, 25, 105, ashlarTrim);
  g.box(110, 15, 95, 116, 17, 97, bronzeTrim);
  g.box(110, 14, 94, 112, 18, 98, brassAccent);

  // Trackside tool-rack wooden awning posts
  g.box(88, 7, 72, 90, 26, 74, oakDark);
  g.box(88, 7, 80, 90, 26, 82, oakDark);
  g.box(87, 25, 71, 95, 27, 83, oakBeam);
  g.box(90, 7, 74, 94, 14, 80, signalRed);

  // Mandatory pre-AO grid inspection
  ctx?.inspectGrid?.(g, 'root');

  // Align all dynamic channels & kinetic pivots strictly to occupied bounding box midpoint
  const occ = measureOccupied(g);
  const wx = (vx) => r4((vx - occ.cx) * VS);
  const wy = (vy) => r4((vy - occ.minY) * VS);
  const wz = (vz) => r4((vz - occ.cz) * VS);

  // 6 real glass panes aligned with carved window cavities
  const glassPanes = [
    {
      id: 'cabin_front_window_left',
      position: [wx(14.5), wy(26), wz(90.5)],
      size: [r3(5 * VS), r3(12 * VS)],
      rotation: [0, 0, 0],
      tint: 0x9fd0de,
      opacity: 0.42,
    },
    {
      id: 'cabin_front_window_right',
      position: [wx(39.5), wy(26), wz(90.5)],
      size: [r3(5 * VS), r3(12 * VS)],
      rotation: [0, 0, 0],
      tint: 0x9fd0de,
      opacity: 0.42,
    },
    {
      id: 'cabin_east_bay_north',
      position: [wx(44.5), wy(27), wz(45)],
      size: [r3(14 * VS), r3(14 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xa6d6e2,
      opacity: 0.4,
    },
    {
      id: 'cabin_east_bay_south',
      position: [wx(44.5), wy(27), wz(71)],
      size: [r3(14 * VS), r3(14 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xa6d6e2,
      opacity: 0.4,
    },
    {
      id: 'cabin_west_window',
      position: [wx(9.5), wy(28), wz(59)],
      size: [r3(14 * VS), r3(12 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x9bcad8,
      opacity: 0.42,
    },
    {
      id: 'cabin_rear_window',
      position: [wx(27), wy(28), wz(27.5)],
      size: [r3(12 * VS), r3(12 * VS)],
      rotation: [0, 0, 0],
      tint: 0x9bcad8,
      opacity: 0.42,
    },
  ];

  // 4 cloth parts (gantry warning pennants, cabin door wind curtain, tool awning canvas)
  const clothParts = [
    {
      id: 'gantry_pennant_west',
      position: [wx(55), wy(42), wz(91)],
      size: [r3(4 * VS), r3(9 * VS)],
      rotation: [0, 0, 0],
      tint: 0xa83228,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.2,
    },
    {
      id: 'gantry_pennant_east',
      position: [wx(73), wy(42), wz(91)],
      size: [r3(4 * VS), r3(9 * VS)],
      rotation: [0, 0, 0],
      tint: 0xc88a2e,
      pin: 'top',
      amplitude: 0.04,
      phase: 1.4,
    },
    {
      id: 'cabin_door_wind_curtain',
      position: [wx(21.5), wy(22), wz(92.2)],
      size: [r3(4 * VS), r3(14 * VS)],
      rotation: [0, 0, 0],
      tint: 0x6b5842,
      pin: 'top',
      amplitude: 0.03,
      phase: 0.8,
    },
    {
      id: 'tool_awning_tarp',
      position: [wx(88.5), wy(21), wz(77)],
      size: [r3(10 * VS), r3(8 * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x5c4f3d,
      pin: 'top',
      amplitude: 0.025,
      phase: 2.1,
    },
  ];

  // Strict v2 waterLayout inside dry-carved trackside stone drainage trough
  const waterLayout = {
    version: 2,
    pools: [
      {
        id: 'trackside_drainage_pool',
        outlineXZ: [
          [wx(95), wz(87)],
          [wx(111), wz(87)],
          [wx(111), wz(105)],
          [wx(95), wz(105)],
        ],
        bottomY: wy(4.2),
        levelY: wy(8.0),
        rimY: wy(9.2),
        waveM: 0.012,
      },
    ],
    flows: [
      {
        id: 'trackside_seepage_pour',
        kind: 'pour',
        source: [wx(110), wy(15.0), wz(96)],
        receiver: 'trackside_drainage_pool',
        landingXZ: [wx(107), wz(96)],
        widthM: r3(1.6 * VS),
      },
    ],
  };

  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(50), wy(12), wz(74)],
    },
    {
      ...kineticParts[1],
      pivot: [wx(80), wy(58), wz(91)],
    },
    {
      ...kineticParts[2],
      pivot: [wx(64), wy(8), wz(54)],
    },
  ];

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.8,
    metalness: 0.28,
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

  // Build 3 pivot-centered separable kinetic sub-meshes (`localMinY === 0`, zero double-offset)
  // 1. Weighted-ball cast-iron throw lever (`12x26x12`)
  const leverGrid = new VoxelCraftGrid(12, 26, 12, { voxelSizeMeters: VS });
  leverGrid.box(4, 0, 4, 8, 4, 8, ironDark);
  leverGrid.box(3, 1, 5, 9, 3, 7, brassAccent);
  leverGrid.box(5, 4, 5, 7, 19, 7, ironCast);
  leverGrid.box(3, 11, 4, 9, 16, 8, ironDark);
  leverGrid.box(4, 10, 4, 8, 17, 8, signalRed);
  leverGrid.box(4, 13, 3, 8, 14, 9, brassAccent);
  leverGrid.box(4, 19, 4, 8, 24, 8, brassAccent);
  leverGrid.box(5, 24, 5, 7, 25, 7, signalRed);

  const leverNode = buildKineticSubNode(
    LEVER_NODE,
    leverGrid,
    resolvedKineticParts[0].pivot,
    lodLevel
  );

  // 2. Mechanical semaphore signal arm (`24x10x6`)
  const signalArmGrid = new VoxelCraftGrid(24, 10, 6, { voxelSizeMeters: VS });
  signalArmGrid.box(1, 2, 1, 6, 8, 5, ironDark);
  signalArmGrid.box(2, 3, 1, 5, 7, 5, brassAccent);
  signalArmGrid.box(6, 3, 2, 23, 7, 4, signalRed);
  signalArmGrid.box(10, 3, 2, 13, 7, 4, signalCream);
  signalArmGrid.box(17, 3, 2, 20, 7, 4, signalCream);
  signalArmGrid.box(6, 2, 2, 22, 3, 4, ironDark);
  signalArmGrid.box(6, 7, 2, 22, 8, 4, ironDark);

  const signalArmNode = buildKineticSubNode(
    SIGNAL_ARM_NODE,
    signalArmGrid,
    resolvedKineticParts[1].pivot,
    lodLevel
  );

  // 3. Circular forged-iron & oak-decked rail turntable (`28x6x28`)
  const turntableGrid = new VoxelCraftGrid(28, 6, 28, { voxelSizeMeters: VS });
  const tc = 14;
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= 13.2) {
        const isRim = dist >= 11.4;
        turntableGrid.set(tc + dx, 0, tc + dz, ironDark);
        turntableGrid.set(tc + dx, 1, tc + dz, isRim ? ironDark : (dx + dz) % 2 === 0 ? oakDark : oakWarm);
        if (isRim) {
          turntableGrid.set(tc + dx, 2, tc + dz, (dx * dz) % 5 === 0 ? brassAccent : ironDark);
        }
      }
    }
  }
  turntableGrid.box(tc - 2, 2, tc - 2, tc + 3, 4, tc + 3, brassAccent);
  for (const rx of [tc - 5, tc + 5]) {
    turntableGrid.box(rx - 1, 2, 2, rx + 1, 3, 26, ironDark);
    turntableGrid.box(rx, 3, 2, rx + 1, 5, 26, steelRail);
  }
  turntableGrid.box(tc - 1, 2, 1, tc + 2, 4, 3, brassAccent);
  turntableGrid.box(tc - 1, 2, 25, tc + 2, 4, 27, brassAccent);
  turntableGrid.box(1, 2, tc - 1, 3, 4, tc + 2, brassAccent);
  turntableGrid.box(25, 2, tc - 1, 27, 4, tc + 2, brassAccent);

  const turntableNode = buildKineticSubNode(
    TURNTABLE_NODE,
    turntableGrid,
    resolvedKineticParts[2].pivot,
    lodLevel
  );

  handle.object3D.children = [
    ...(handle.object3D.children || []),
    leverNode,
    signalArmNode,
    turntableNode,
  ];

  return handle;
}

export const buildVisual = build;
export default build;
