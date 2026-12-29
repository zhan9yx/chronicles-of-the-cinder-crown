/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_minecart_switch_turnout.js
 * Unified Variant B (0.0625m) Mastercraft upgrade module for `pack_c9_deepwell_secret_floors_and_bosses`:
 * `c9_dws_str_minecart_switch_turnout` (矿车滑轨岔口 / Minecart Switch-Track Secret Turnout).
 *
 * Deepwell dwarven subterranean minecart switchyard and signal turnout station:
 * - Solid grounded crushed-basalt ballast roadbed and dressed-stone apron resting flush on y = 0
 *   (`groundOffsetY = 0`), with dual forged-iron main-line rails running from the +Z approach
 *   through a vaulted rear main-line tunnel portal (`archRing` & `steppedPier` via `wallFrame`)
 *   and a diverging curved branch spur entering the east-side crystal-mining portal (`archRing`).
 * - Walkable west-side dwarven switchman's cabin (`switchman_signal_cabin`) with arched +Z entry
 *   doorway, front stone steps, pitched copper-shingle gable roof with eaves rafters, interior
 *   interlocking rune panel (`emissive_rune`), wall-mounted miner's lamp (`emissive_glow`),
 *   dispatch log desk, and spare rail-spike storage rack.
 * - Overhead riveted-iron signal gantry straddling the +Z track approach with twin red/green
 *   semaphore signal lanterns (`emissive_glow`) and an illuminated turnout route rune plaque.
 * - East-side dry-carved trackside ballast drainage trough (`trackside_drainage_trough`) fed by a
 *   copper seepage drainpipe driven by strict v2 `waterLayout` (1 pool + 1 pour flow, zero static
 *   water voxels).
 * - 6 iron-mullioned real glass windows (`glassPanes`), 4 signal pennants and oilcloth wind/tarp
 *   flaps (`clothParts`), and 3 pivot-centered kinetic sub-meshes (`localMinY === 0`, zero
 *   double-offset): weighted-ball throw lever (`actuator`), semaphore signal arm (`oscillate`),
 *   and junction rail turntable (`rotate`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_minecart_switch_turnout';

const VS = 0.0625; // 16 voxels/m (scaled from 0.08m by S=1.28)
const S = 1.28;
const sc = (n) => Math.round(n * S);

const W = sc(128); // 164 (10.25m)
const H = sc(104); // 133 (8.3125m)
const D = sc(128); // 164 (10.25m)

const CX = sc(64); // 82
const CZ = sc(64); // 82
const FLOOR_Y = sc(8); // 10
const PLATE_Y = sc(48); // 61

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
  a: sc(8),
  b: sc(46),
  c: sc(26),
  d: sc(92),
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
      boundsVoxels: Object.freeze({ x0: sc(12), x1: sc(42), y0: FLOOR_Y + 1, y1: PLATE_Y - 2, z0: sc(30), z1: sc(88) }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_cabin_entry_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: sc(18), x1: sc(36), y0: 0, y1: FLOOR_Y, z0: sc(92), z1: sc(102) }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_cabin_arched_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3((sc(34) - sc(20)) * VS),
      clearHeightMeters: r3((sc(35) - (FLOOR_Y + 1)) * VS),
      boundsVoxels: Object.freeze({ x0: sc(20), x1: sc(34), y0: FLOOR_Y + 1, y1: sc(35), z0: sc(88), z1: sc(93) }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'trackside_drainage_trough',
      kind: 'rail_ballast_drainage_trough',
      bedYMeters: r4(sc(4) * VS),
      rimYMeters: r4(sc(9) * VS),
      surfaceYMeters: r4(sc(8) * VS),
      boundsVoxels: Object.freeze({ x0: sc(94), y0: sc(4), z0: sc(86), x1: sc(112), y1: sc(9), z1: sc(106) }),
    }),
  ]),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_throw_lever_control',
    role: 'control',
    label: '扳动配重铸铁道岔拉杆切换矿车支轨',
    approachLocal: Object.freeze({ position: staticPos(sc(50), FLOOR_Y, sc(84)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(50), FLOOR_Y + sc(8), sc(74)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(50), FLOOR_Y, sc(88)) }),
  }),
  Object.freeze({
    id: 'sock_turntable_control',
    role: 'control',
    label: '转动道岔铁轨转盘对准采晶支巷',
    approachLocal: Object.freeze({ position: staticPos(sc(52), FLOOR_Y, sc(64)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(64), FLOOR_Y + sc(2), sc(54)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(52), FLOOR_Y, sc(68)) }),
  }),
  Object.freeze({
    id: 'sock_interlock_rune_board',
    role: 'clue',
    label: '查阅值班棚道岔联锁符文线路图',
    approachLocal: Object.freeze({ position: staticPos(sc(26), FLOOR_Y, sc(44)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(26), FLOOR_Y + sc(16), sc(33)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(26), FLOOR_Y, sc(50)) }),
  }),
  Object.freeze({
    id: 'sock_spike_oil_storage',
    role: 'storage',
    label: '取用备用道钉、润滑油壶与铁撬棍',
    approachLocal: Object.freeze({ position: staticPos(sc(22), FLOOR_Y, sc(62)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(15), FLOOR_Y + sc(9), sc(62)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(26), FLOOR_Y, sc(62)) }),
  }),
  Object.freeze({
    id: 'sock_switchman_dispatch_log',
    role: 'text',
    label: '翻阅矮人矿车调度簿与采晶支巷封禁记录',
    approachLocal: Object.freeze({ position: staticPos(sc(32), FLOOR_Y, sc(68)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(38), FLOOR_Y + sc(9), sc(68)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(28), FLOOR_Y, sc(68)) }),
  }),
  Object.freeze({
    id: 'sock_trackside_drainage_water',
    role: 'water',
    label: '检视轨旁石砌渗水排水槽与铜导水管',
    approachLocal: Object.freeze({ position: staticPos(sc(88), sc(2), sc(96)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(103), sc(8), sc(96)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(84), sc(2), sc(96)) }),
  }),
  Object.freeze({
    id: 'sock_signal_gantry_light',
    role: 'light',
    label: '检修道岔龙门架红绿信号灯与符文灯牌',
    approachLocal: Object.freeze({ position: staticPos(sc(82), sc(2), sc(100)) }),
    contactLocal: Object.freeze({ position: staticPos(sc(80), sc(48), sc(91)) }),
    exitLocal: Object.freeze({ position: staticPos(sc(82), sc(2), sc(106)) }),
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
    pivot: staticVec3(sc(50), sc(12), sc(74)),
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
    pivot: staticVec3(sc(80), sc(58), sc(91)),
  }),
  Object.freeze({
    id: TURNTABLE_NODE,
    node: TURNTABLE_NODE,
    label: '道岔铸铁矿车转盘',
    mode: 'oscillate',
    axis: Object.freeze([0, 1, 0]),
    amplitude: 1.0,
    speed: 0.35,
    phase: 0.0,
    pivot: staticVec3(sc(64), sc(8), sc(54)),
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
      at: staticVec3(sc(50), FLOOR_Y + sc(8), sc(74)),
    }),
    Object.freeze({
      id: 'port_turntable_control',
      kind: 'control',
      socket: 'sock_turntable_control',
      node: TURNTABLE_NODE,
      at: staticVec3(sc(64), FLOOR_Y + sc(2), sc(54)),
    }),
    Object.freeze({
      id: 'port_interlock_rune_clue',
      kind: 'clue',
      socket: 'sock_interlock_rune_board',
      at: staticVec3(sc(26), FLOOR_Y + sc(16), sc(33)),
    }),
    Object.freeze({
      id: 'port_spike_oil_storage',
      kind: 'storage',
      socket: 'sock_spike_oil_storage',
      slots: 12,
      accepts: Object.freeze(['rail_spike', 'oil_can', 'iron_crowbar', 'miner_lantern']),
      at: staticVec3(sc(15), FLOOR_Y + sc(9), sc(62)),
    }),
    Object.freeze({
      id: 'port_dispatch_log_text',
      kind: 'text',
      socket: 'sock_switchman_dispatch_log',
      at: staticVec3(sc(38), FLOOR_Y + sc(9), sc(68)),
    }),
    Object.freeze({
      id: 'port_drainage_trough_water',
      kind: 'water',
      socket: 'sock_trackside_drainage_water',
      at: staticVec3(sc(103), sc(8), sc(96)),
    }),
    Object.freeze({
      id: 'port_signal_gantry_light',
      kind: 'light',
      socket: 'sock_signal_gantry_light',
      at: staticVec3(sc(80), sc(48), sc(91)),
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
  doorClearWidthM: r3((sc(34) - sc(20)) * VS),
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
  const baseY = FLOOR_Y;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = Math.round(x0 + (x1 - x0) * t);
      const py = Math.round(y0 + (y1 - y0) * t);
      const pz = Math.round(z0 + (z1 - z0) * t);
      g.box(px, baseY, pz, px, py, pz, colBase);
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


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "trackside_drainage_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 786,
    spillRimY: 0.75,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "trackside_drainage_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.0938,
          y: 0.75,
          z: 2.4063,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.5,
      }),
      Object.freeze({
        id: "trackside_drainage_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.0938,
          y: 0.9,
          z: 1.8375,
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
    id: "trackside_drainage_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.0938,
      y: 1,
      z: 2.4063,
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
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // Material palette with expanded surface richness across stone/timber/metal/copper
  const basaltDark = paint('ashlar', 0x262324);
  const basaltMid = paint('ashlar', 0x3a3434);
  const basaltMoss = paint('ashlar', 0x363d34);
  const ashlarWarm = paint('ashlar', 0x524944);
  const ashlarCourse = paint('ashlar', 0x5f554e);
  const ashlarTrim = paint('ashlar', 0x6b6058);
  const ballastGravel = paint('ashlar', 0x4c4643);
  const plasterWall = paint('plaster', 0x7d7164);
  const oakDark = paint('timber', 0x432d1e);
  const oakBeam = paint('timber', 0x5f412a);
  const oakWarm = paint('timber', 0x7a5538);
  const oakAged = paint('timber', 0x503826);
  const ironDark = paint('metal', 0x252a33);
  const ironCast = paint('metal', 0x424a58);
  const ironRivet = paint('metal', 0x576172);
  const steelRail = paint('metal', 0x8d9aa9);
  const copperRoof = paint('tile', 0x3f6e66);
  const copperBright = paint('tile', 0x52887d);
  const copperVerdi = paint('tile', 0x365c56);
  const bronzeTrim = paint('metal', 0x8f6430);
  const brassAccent = paint('metal', 0xdca53e);
  const signalRed = paint('plaster', 0xa63127);
  const signalCream = paint('plaster', 0xe5dcc8);

  const _fnMats = new WeakMap([
    [basaltDark, 'ashlar'],
    [basaltMid, 'ashlar'],
    [basaltMoss, 'ashlar'],
    [ashlarWarm, 'ashlar'],
    [ashlarCourse, 'ashlar'],
    [ashlarTrim, 'ashlar'],
    [ballastGravel, 'ashlar'],
    [plasterWall, 'plaster'],
    [oakDark, 'timber'],
    [oakBeam, 'timber'],
    [oakWarm, 'timber'],
    [oakAged, 'timber'],
    [ironDark, 'iron'],
    [ironCast, 'iron'],
    [ironRivet, 'iron'],
    [steelRail, 'forged_metal'],
    [copperRoof, 'tile'],
    [copperBright, 'tile'],
    [copperVerdi, 'tile'],
    [bronzeTrim, 'brass'],
    [brassAccent, 'brass'],
    [signalRed, 'plaster'],
    [signalCream, 'plaster'],
  ]);
  const _installMatWrap = (target) => {
    const _origSet = target.set.bind(target);
    const _origBox = target.box.bind(target);
    const _resolveMat = (color, mat) => {
      if (mat !== undefined && mat !== 1 && mat !== 'matte' && mat !== 'matte_voxel') return mat;
      if (typeof color === 'function') return _fnMats.get(color) ?? 'ashlar';
      return 'ashlar';
    };
    target.set = (x, y, z, color, mat) => _origSet(x, y, z, color, _resolveMat(color, mat));
    target.box = (x0, y0, z0, x1, y1, z1, color, mat) => _origBox(x0, y0, z0, x1, y1, z1, color, _resolveMat(color, mat));
  };
  _installMatWrap(g);

  // =========================================================================
  // 1. GROUNDED BASALT BALLAST ROADBED & STATION PLINTH (y = 0..FLOOR_Y)
  // =========================================================================
  g.box(sc(4), 0, sc(6), sc(124), sc(4), sc(124), basaltDark);
  g.box(sc(6), sc(4), sc(8), sc(122), FLOOR_Y - 1, sc(122), basaltMid);
  // Crushed gravel ballast bed under main track & curved branch
  g.box(sc(48), FLOOR_Y - 1, sc(10), sc(84), FLOOR_Y, sc(122), ballastGravel);
  g.box(sc(76), FLOOR_Y - 1, sc(24), sc(120), FLOOR_Y, sc(74), ballastGravel);
  // Raised dressed-stone plinth for west-side switchman's cabin
  g.box(sc(8), 0, sc(26), sc(46), FLOOR_Y, sc(92), basaltMid);
  g.box(sc(7), FLOOR_Y - 1, sc(25), sc(47), FLOOR_Y, sc(93), ashlarTrim);
  // Cabin front stepped stone entrance stairs facing +Z
  g.box(sc(18), 0, sc(92), sc(36), sc(6), sc(96), ashlarWarm);
  g.box(sc(18), 0, sc(96), sc(36), sc(4), sc(99), ashlarCourse);
  g.box(sc(18), 0, sc(99), sc(36), sc(2), sc(102), ashlarTrim);
  g.box(sc(16), 0, sc(92), sc(18), FLOOR_Y + 1, sc(102), basaltMid);
  g.box(sc(36), 0, sc(92), sc(38), FLOOR_Y + 1, sc(102), basaltMid);

  // =========================================================================
  // 2. REAR MAIN-LINE TUNNEL PORTAL (-Z) & EAST CRYSTAL-SPUR PORTAL (+X)
  // =========================================================================
  const rearPortalZ = sc(22);
  g.box(sc(44), FLOOR_Y - 1, sc(8), sc(84), sc(46), rearPortalZ, basaltMid);
  g.box(sc(42), sc(44), sc(7), sc(86), sc(48), rearPortalZ + 1, ashlarTrim);
  g.clearBox(sc(52), FLOOR_Y + 1, sc(7), sc(76), sc(36), rearPortalZ + 1);
  const rearPortalStamp = wallFrame(g, 'front', rearPortalZ);
  archRing(rearPortalStamp, {
    center: sc(64),
    spring: sc(26),
    radius: sc(13),
    thickness: sc(4),
    depth: 3,
    stone: ashlarTrim,
    joint: basaltDark,
    key: bronzeTrim,
  });
  if (!isLod1) {
    steppedPier(rearPortalStamp, {
      center: sc(47),
      base: FLOOR_Y,
      spring: sc(44),
      half: 3,
      stone: ashlarCourse,
      trim: ashlarTrim,
    });
    steppedPier(rearPortalStamp, {
      center: sc(81),
      base: FLOOR_Y,
      spring: sc(44),
      half: 3,
      stone: ashlarCourse,
      trim: ashlarTrim,
    });
    rearPortalStamp(sc(43), sc(42), 0, sc(85), sc(44), 2, ashlarTrim);
  }
  for (let px = sc(44); px <= sc(80); px += sc(8)) {
    g.box(px, sc(48), sc(8), px + sc(5), sc(52), sc(13), ashlarWarm);
  }

  const eastPortalX = sc(106);
  g.box(eastPortalX, FLOOR_Y - 1, sc(20), sc(122), sc(42), sc(68), basaltMid);
  g.box(eastPortalX - 2, sc(40), sc(18), sc(123), sc(44), sc(70), ashlarTrim);
  g.clearBox(eastPortalX - 2, FLOOR_Y + 1, sc(30), sc(123), sc(32), sc(56));
  const eastPortalStamp = wallFrame(g, 'left', eastPortalX);
  archRing(eastPortalStamp, {
    center: sc(43),
    spring: sc(22),
    radius: sc(12),
    thickness: sc(4),
    depth: 3,
    stone: ashlarTrim,
    joint: basaltDark,
    key: bronzeTrim,
  });
  if (!isLod1) {
    steppedPier(eastPortalStamp, {
      center: sc(24),
      base: FLOOR_Y,
      spring: sc(40),
      half: 3,
      stone: ashlarCourse,
      trim: ashlarTrim,
    });
    steppedPier(eastPortalStamp, {
      center: sc(62),
      base: FLOOR_Y,
      spring: sc(40),
      half: 3,
      stone: ashlarCourse,
      trim: ashlarTrim,
    });
  }
  // Spur portal warning lamp anchored on east masonry face
  g.box(sc(103), sc(28), sc(58), sc(106), sc(31), sc(62), ironDark);
  g.box(sc(102), sc(25), sc(59), sc(105), sc(28), sc(62), 0xff9a3c, 'emissive_glow');

  // =========================================================================
  // 3. RAILWAYS: OAK SLEEPERS, MAIN-LINE RAILS, TURNTABLE PIT & CURVED BRANCH
  // =========================================================================
  const railX0 = sc(57);
  const railX1 = sc(71);
  for (let z = sc(12); z <= sc(118); z += 6) {
    if (z >= sc(40) && z <= sc(68)) continue;
    g.box(sc(52), FLOOR_Y - 1, z, sc(76), FLOOR_Y + 1, z + 2, (z % 12 === 0) ? oakDark : oakBeam);
    for (const rx of [railX0, railX1]) {
      g.box(rx - 1, FLOOR_Y + 1, z, rx + 2, FLOOR_Y + 2, z + 2, ironDark);
      setVoxel(g, rx - 1, FLOOR_Y + 2, z + 1, brassAccent);
      setVoxel(g, rx + 2, FLOOR_Y + 2, z + 1, brassAccent);
    }
  }
  for (const rx of [railX0, railX1]) {
    // South approach (+Z)
    g.box(rx - 1, FLOOR_Y, sc(68), rx + 1, FLOOR_Y + 3, sc(121), ironCast);
    g.box(rx, FLOOR_Y + 3, sc(68), rx + 1, FLOOR_Y + 4, sc(121), steelRail);
    // North continuation (-Z) running cleanly into rear tunnel portal
    g.box(rx - 1, FLOOR_Y, sc(10), rx + 1, FLOOR_Y + 3, sc(40), ironCast);
    g.box(rx, FLOOR_Y + 3, sc(10), rx + 1, FLOOR_Y + 4, sc(40), steelRail);
    // Bolted fishplates
    for (const fz of [sc(82), sc(106), sc(24)]) {
      g.box(rx - 2, FLOOR_Y + 2, fz, rx + 2, FLOOR_Y + 4, fz + sc(4), ironDark);
      setVoxel(g, rx - 2, FLOOR_Y + 3, fz + 1, brassAccent);
      setVoxel(g, rx + 2, FLOOR_Y + 3, fz + 3, brassAccent);
    }
  }
  // Recessed circular stone-lined turntable pit centered at (sc(64), sc(54))
  const pitCx = sc(64);
  const pitCz = sc(54);
  const pitR = sc(15);
  const pitInnerR = pitR - 2;
  for (let dz = -pitR; dz <= pitR; dz += 1) {
    for (let dx = -pitR; dx <= pitR; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= pitR + 0.3 && dist >= pitInnerR) {
        g.box(pitCx + dx, FLOOR_Y - 1, pitCz + dz, pitCx + dx, FLOOR_Y + 2, pitCz + dz, ashlarTrim);
      } else if (dist < pitInnerR) {
        g.box(pitCx + dx, FLOOR_Y - 2, pitCz + dz, pitCx + dx, FLOOR_Y, pitCz + dz, basaltDark);
      }
    }
  }
  // Curved branch spur sleepers & rails diverging east (+X) from turntable
  const branchInner = [];
  const branchOuter = [];
  for (let s = 0; s <= 22; s += 1) {
    const t = s / 22;
    const bx = sc(78) + t * sc(40);
    const bz = sc(54) - t * t * sc(11);
    if (s % 2 === 0) {
      const ix = Math.round(bx);
      const iz = Math.round(bz);
      g.box(ix - 1, FLOOR_Y - 1, iz - sc(9), ix + 1, FLOOR_Y + 1, iz + sc(9), oakDark);
    }
    branchInner.push([bx, FLOOR_Y + 2, bz - sc(6)]);
    branchOuter.push([bx, FLOOR_Y + 2, bz + sc(6)]);
  }
  drawRailStrand(g, branchInner, ironCast, steelRail);
  drawRailStrand(g, branchOuter, ironCast, steelRail);

  // Switch throw-lever cast-iron quadrant pedestal at west trackside
  g.box(sc(47), FLOOR_Y, sc(71), sc(53), sc(12), sc(77), ironDark);
  g.box(sc(48), sc(12), sc(72), sc(52), sc(13), sc(76), brassAccent);
  g.box(sc(52), FLOOR_Y + 1, sc(73), sc(62), FLOOR_Y + 3, sc(75), ironCast);
  g.box(sc(60), FLOOR_Y + 1, sc(68), sc(62), FLOOR_Y + 3, sc(75), ironCast);

  // =========================================================================
  // 4. WEST-SIDE WALKABLE DWARVEN SWITCHMAN'S CABIN (x=sc(8)..sc(46), z=sc(26)..sc(92))
  // =========================================================================
  const cabX0 = sc(8);
  const cabX1 = sc(46);
  const cabZ0 = sc(26);
  const cabZ1 = sc(92);
  g.box(cabX0, FLOOR_Y, cabZ0, cabX1, PLATE_Y, cabZ1, ashlarWarm);
  g.clearBox(sc(12), FLOOR_Y + 1, sc(30), sc(42), PLATE_Y - 2, sc(88));
  for (let z = sc(30); z < sc(88); z += 5) {
    g.box(sc(12), FLOOR_Y, z, sc(42), FLOOR_Y + 1, Math.min(sc(88), z + 5), (z % 10 === 0) ? oakDark : oakBeam);
  }
  for (const cx of [cabX0, cabX1 - 4]) {
    for (const cz of [cabZ0, cabZ1 - 4]) {
      g.box(cx, FLOOR_Y, cz, cx + 4, PLATE_Y, cz + 4, ashlarTrim);
    }
  }
  g.box(cabX0 - 1, sc(24), cabZ0 - 1, cabX1 + 1, sc(26), cabZ1 + 1, oakDark);
  g.box(cabX0 - 1, PLATE_Y - 2, cabZ0 - 1, cabX1 + 1, PLATE_Y, cabZ1 + 1, oakBeam);
  g.clearBox(sc(12), FLOOR_Y + 1, sc(30), sc(42), PLATE_Y - 2, sc(88));

  // Front (+Z) arched doorway into switchman's cabin
  g.clearBox(sc(20), FLOOR_Y + 1, sc(87), sc(34), sc(34), sc(94));
  const cabinFrontStamp = wallFrame(g, 'front', cabZ1);
  archRing(cabinFrontStamp, {
    center: sc(27),
    spring: sc(27),
    radius: sc(8),
    thickness: sc(3),
    depth: 3,
    stone: ashlarTrim,
    joint: basaltDark,
    key: bronzeTrim,
  });
  if (!isLod1) {
    // Corner stepped piers on cabin front, east, west, and rear facades
    steppedPier(cabinFrontStamp, { center: cabX0 + 2, base: FLOOR_Y, spring: PLATE_Y - 2, half: 2, stone: ashlarCourse, trim: ashlarTrim });
    steppedPier(cabinFrontStamp, { center: cabX1 - 2, base: FLOOR_Y, spring: PLATE_Y - 2, half: 2, stone: ashlarCourse, trim: ashlarTrim });
    cabinFrontStamp(cabX0, sc(24), 0, cabX1, sc(26), 2, oakAged);

    const cabinEastStamp = wallFrame(g, 'right', cabX1);
    steppedPier(cabinEastStamp, { center: cabZ0 + 2, base: FLOOR_Y, spring: PLATE_Y - 2, half: 2, stone: ashlarCourse, trim: ashlarTrim });
    steppedPier(cabinEastStamp, { center: sc(58), base: FLOOR_Y, spring: PLATE_Y - 2, half: 2, stone: ashlarCourse, trim: bronzeTrim });
    steppedPier(cabinEastStamp, { center: cabZ1 - 2, base: FLOOR_Y, spring: PLATE_Y - 2, half: 2, stone: ashlarCourse, trim: ashlarTrim });
    archRing(cabinEastStamp, { center: sc(45), spring: sc(31), radius: sc(7), thickness: 2, depth: 2, stone: ashlarTrim, joint: basaltDark, key: bronzeTrim });
    archRing(cabinEastStamp, { center: sc(71), spring: sc(31), radius: sc(7), thickness: 2, depth: 2, stone: ashlarTrim, joint: basaltDark, key: bronzeTrim });

    const cabinWestStamp = wallFrame(g, 'left', cabX0);
    steppedPier(cabinWestStamp, { center: cabZ0 + 2, base: FLOOR_Y, spring: PLATE_Y - 2, half: 2, stone: ashlarCourse, trim: ashlarTrim });
    steppedPier(cabinWestStamp, { center: cabZ1 - 2, base: FLOOR_Y, spring: PLATE_Y - 2, half: 2, stone: ashlarCourse, trim: ashlarTrim });
    archRing(cabinWestStamp, { center: sc(59), spring: sc(32), radius: sc(7), thickness: 2, depth: 2, stone: ashlarTrim, joint: basaltDark, key: bronzeTrim });

    const cabinRearStamp = wallFrame(g, 'rear', cabZ0);
    steppedPier(cabinRearStamp, { center: cabX0 + 2, base: FLOOR_Y, spring: PLATE_Y - 2, half: 2, stone: ashlarCourse, trim: ashlarTrim });
    steppedPier(cabinRearStamp, { center: cabX1 - 2, base: FLOOR_Y, spring: PLATE_Y - 2, half: 2, stone: ashlarCourse, trim: ashlarTrim });
  }
  g.box(sc(19), FLOOR_Y + 1, sc(88), sc(20), sc(29), sc(93), ironDark);
  g.box(sc(34), FLOOR_Y + 1, sc(88), sc(35), sc(29), sc(93), ironDark);
  g.box(sc(20), FLOOR_Y, sc(88), sc(34), FLOOR_Y + 1, sc(93), ironCast);

  // Window openings with deep recessed sills & iron mullions (6 real glass panes)
  g.clearBox(sc(12), sc(20), sc(87), sc(17), sc(32), sc(94));
  g.clearBox(sc(37), sc(20), sc(87), sc(42), sc(32), sc(94));
  g.box(sc(11), sc(19), sc(91), sc(18), sc(20), sc(93), ashlarTrim);
  g.box(sc(36), sc(19), sc(91), sc(43), sc(20), sc(93), ashlarTrim);
  g.clearBox(sc(41), sc(20), sc(38), sc(48), sc(34), sc(52));
  g.clearBox(sc(41), sc(20), sc(64), sc(48), sc(34), sc(78));
  g.box(sc(45), sc(19), sc(37), sc(47), sc(20), sc(53), ashlarTrim);
  g.box(sc(45), sc(19), sc(63), sc(47), sc(20), sc(79), ashlarTrim);
  g.box(sc(44), sc(20), sc(44), sc(46), sc(34), sc(46), ironDark);
  g.box(sc(44), sc(20), sc(70), sc(46), sc(34), sc(72), ironDark);
  g.clearBox(sc(6), sc(22), sc(52), sc(13), sc(34), sc(66));
  g.box(sc(7), sc(21), sc(51), sc(9), sc(22), sc(67), ashlarTrim);
  g.box(sc(8), sc(22), sc(58), sc(10), sc(34), sc(60), ironDark);
  g.clearBox(sc(21), sc(22), sc(24), sc(33), sc(34), sc(31));
  g.box(sc(20), sc(21), sc(25), sc(34), sc(22), sc(27), ashlarTrim);
  g.box(sc(26), sc(22), sc(26), sc(28), sc(34), sc(28), ironDark);
  if (!isLod1) {
    // Horizontal iron muntin bars across side & rear windows
    g.box(sc(44), sc(27), sc(38), sc(46), sc(28), sc(52), ironRivet);
    g.box(sc(44), sc(27), sc(64), sc(46), sc(28), sc(78), ironRivet);
    g.box(sc(8), sc(28), sc(52), sc(10), sc(29), sc(66), ironRivet);
    g.box(sc(21), sc(28), sc(26), sc(33), sc(29), sc(28), ironRivet);
  }

  // Pitched copper-shingle gabled roof over switchman's cabin
  const roofSteps = sc(22);
  for (let step = 0; step < roofSteps; step += 1) {
    const ry = PLATE_Y + step;
    const x0 = sc(5) + step;
    const x1 = sc(49) - step;
    if (x0 >= x1) break;
    const roofCol = step % 4 === 0 ? copperBright : step % 4 === 2 ? copperVerdi : copperRoof;
    g.box(x0, ry, sc(23), x1, ry + 1, sc(95), roofCol);
    if (x0 + 4 < x1 - 4) {
      g.box(x0 + 4, ry, cabZ0, x1 - 4, ry + 1, cabZ0 + 3, plasterWall);
      g.box(x0 + 4, ry, cabZ1 - 3, x1 - 4, ry + 1, cabZ1, plasterWall);
    }
  }
  if (!isLod1) {
    // Exposed oak eaves rafters along east & west roof eaves
    for (let rz = sc(25); rz <= sc(93); rz += 6) {
      g.box(sc(5), PLATE_Y - 1, rz, sc(8), PLATE_Y, rz + 1, oakAged);
      g.box(sc(46), PLATE_Y - 1, rz, sc(49), PLATE_Y, rz + 1, oakAged);
    }
  }
  g.box(sc(25), PLATE_Y + roofSteps - 2, sc(22), sc(29), PLATE_Y + roofSteps + 1, sc(96), bronzeTrim);
  g.box(sc(16), sc(56), sc(36), sc(22), sc(78), sc(42), basaltMid);
  g.box(sc(15), sc(76), sc(35), sc(23), sc(79), sc(43), ironDark);
  if (!isLod1) {
    g.box(sc(16), sc(79), sc(36), sc(22), sc(81), sc(42), ashlarTrim);
  }

  // Cabin interior furnishings (physically anchored)
  g.box(sc(18), FLOOR_Y + 1, sc(30), sc(34), FLOOR_Y + sc(10), sc(35), ironDark);
  g.box(sc(19), FLOOR_Y + sc(10), sc(30), sc(33), FLOOR_Y + sc(22), sc(33), bronzeTrim);
  g.box(sc(24), FLOOR_Y + sc(14), sc(32), sc(28), FLOOR_Y + sc(18), sc(34), 0x4ce8ff, 'emissive_rune');
  g.box(sc(12), FLOOR_Y + 1, sc(52), sc(18), FLOOR_Y + 3, sc(72), oakDark);
  g.box(sc(12), FLOOR_Y + 1, sc(52), sc(14), FLOOR_Y + sc(18), sc(54), oakBeam);
  g.box(sc(12), FLOOR_Y + 1, sc(70), sc(14), FLOOR_Y + sc(18), sc(72), oakBeam);
  g.box(sc(12), FLOOR_Y + sc(8), sc(52), sc(18), FLOOR_Y + sc(10), sc(72), oakWarm);
  g.box(sc(12), FLOOR_Y + sc(15), sc(52), sc(18), FLOOR_Y + sc(17), sc(72), oakWarm);
  g.box(sc(14), FLOOR_Y + sc(10), sc(56), sc(17), FLOOR_Y + sc(13), sc(60), brassAccent);
  g.box(sc(14), FLOOR_Y + sc(10), sc(64), sc(17), FLOOR_Y + sc(12), sc(68), ironCast);
  g.box(sc(34), FLOOR_Y + 1, sc(60), sc(36), FLOOR_Y + sc(9), sc(62), oakDark);
  g.box(sc(34), FLOOR_Y + 1, sc(74), sc(36), FLOOR_Y + sc(9), sc(76), oakDark);
  g.box(sc(39), FLOOR_Y + 1, sc(60), sc(41), FLOOR_Y + sc(9), sc(62), oakDark);
  g.box(sc(39), FLOOR_Y + 1, sc(74), sc(41), FLOOR_Y + sc(9), sc(76), oakDark);
  g.box(sc(33), FLOOR_Y + sc(8), sc(59), sc(41), FLOOR_Y + sc(10), sc(77), oakWarm);
  g.box(sc(35), FLOOR_Y + sc(10), sc(64), sc(39), FLOOR_Y + sc(11), sc(70), plasterWall);
  // Cabin interior wall-mounted miner's lamp
  g.box(sc(39), sc(32), sc(56), sc(42), sc(34), sc(60), ironDark);
  g.box(sc(37), sc(29), sc(57), sc(40), sc(32), sc(60), 0xffc966, 'emissive_glow');
  // Cabin exterior front portal warning lamp
  g.box(sc(35), sc(30), sc(92), sc(39), sc(32), sc(95), ironDark);
  g.box(sc(36), sc(27), sc(93), sc(39), sc(30), sc(96), 0xffb84d, 'emissive_glow');

  // =========================================================================
  // 5. OVERHEAD SIGNAL GANTRY ARCH (+Z TRACK APPROACH)
  // =========================================================================
  g.box(sc(46), FLOOR_Y - 1, sc(88), sc(50), sc(56), sc(94), ironDark);
  g.box(sc(45), FLOOR_Y - 1, sc(87), sc(51), sc(12), sc(95), basaltMid);
  g.box(sc(78), FLOOR_Y - 1, sc(88), sc(83), sc(56), sc(94), ironDark);
  g.box(sc(77), FLOOR_Y - 1, sc(87), sc(84), sc(12), sc(95), basaltMid);
  g.box(sc(79), sc(56), sc(89), sc(82), sc(82), sc(93), ironCast);
  g.box(sc(78), sc(82), sc(88), sc(83), sc(85), sc(94), brassAccent);
  g.box(sc(46), sc(46), sc(88), sc(83), sc(49), sc(94), ironDark);
  g.box(sc(46), sc(53), sc(88), sc(83), sc(56), sc(94), ironDark);
  for (let gx = sc(48); gx <= sc(80); gx += sc(6)) {
    g.box(gx, sc(49), sc(89), gx + 2, sc(53), sc(93), ironCast);
  }
  if (!isLod1) {
    // Riveted iron gusset plates & diagonal knee braces under gantry beam
    for (let k = 0; k < 6; k += 1) {
      g.box(sc(50) + k, sc(46) - 6 + k, sc(89), sc(51) + k, sc(47) - 6 + k, sc(93), ironRivet);
      g.box(sc(78) - k - 1, sc(46) - 6 + k, sc(89), sc(78) - k, sc(47) - 6 + k, sc(93), ironRivet);
    }
  }
  // Central gantry turnout rune route plaque
  g.box(sc(59), sc(46), sc(93), sc(69), sc(54), sc(95), bronzeTrim);
  g.box(sc(61), sc(48), sc(94), sc(67), sc(52), sc(96), 0x4ce8ff, 'emissive_rune');
  // Red stop lantern
  g.box(sc(51), sc(47), sc(93), sc(56), sc(53), sc(96), ironDark);
  g.box(sc(52), sc(49), sc(94), sc(55), sc(52), sc(97), 0xff4428, 'emissive_glow');
  // Green clear lantern
  g.box(sc(72), sc(47), sc(93), sc(77), sc(53), sc(96), ironDark);
  g.box(sc(73), sc(49), sc(94), sc(76), sc(52), sc(97), 0x38ff8c, 'emissive_glow');

  // =========================================================================
  // 6. EAST TRACKSIDE STONE DRAINAGE TROUGH & COPPER SEEPAGE PIPE (DRY CAVITY)
  // =========================================================================
  g.box(sc(92), 0, sc(84), sc(114), sc(9), sc(108), basaltMoss);
  g.box(sc(91), sc(8), sc(83), sc(115), sc(10), sc(109), ashlarTrim);
  g.clearBox(sc(94), sc(4), sc(86), sc(112), sc(11), sc(106));
  g.box(sc(114), 0, sc(88), sc(122), sc(24), sc(104), basaltMid);
  g.box(sc(113), sc(22), sc(87), sc(123), sc(25), sc(105), ashlarTrim);
  g.box(sc(110), sc(15), sc(95), sc(116), sc(17), sc(97), bronzeTrim);
  g.box(sc(110), sc(14), sc(94), sc(112), sc(18), sc(98), brassAccent);

  // Trackside tool-rack wooden awning posts
  g.box(sc(88), FLOOR_Y - 1, sc(72), sc(90), sc(26), sc(74), oakDark);
  g.box(sc(88), FLOOR_Y - 1, sc(80), sc(90), sc(26), sc(82), oakDark);
  g.box(sc(87), sc(25), sc(71), sc(95), sc(27), sc(83), oakBeam);
  g.box(sc(90), FLOOR_Y - 1, sc(74), sc(94), sc(14), sc(80), signalRed);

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
      position: [wx(sc(14.5)), wy(sc(26)), wz(sc(90.5))],
      size: [r3(sc(5) * VS), r3(sc(12) * VS)],
      rotation: [0, 0, 0],
      tint: 0x9fd0de,
      opacity: 0.42,
    },
    {
      id: 'cabin_front_window_right',
      position: [wx(sc(39.5)), wy(sc(26)), wz(sc(90.5))],
      size: [r3(sc(5) * VS), r3(sc(12) * VS)],
      rotation: [0, 0, 0],
      tint: 0x9fd0de,
      opacity: 0.42,
    },
    {
      id: 'cabin_east_bay_north',
      position: [wx(sc(44.5)), wy(sc(27)), wz(sc(45))],
      size: [r3(sc(14) * VS), r3(sc(14) * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xa6d6e2,
      opacity: 0.4,
    },
    {
      id: 'cabin_east_bay_south',
      position: [wx(sc(44.5)), wy(sc(27)), wz(sc(71))],
      size: [r3(sc(14) * VS), r3(sc(14) * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0xa6d6e2,
      opacity: 0.4,
    },
    {
      id: 'cabin_west_window',
      position: [wx(sc(9.5)), wy(sc(28)), wz(sc(59))],
      size: [r3(sc(14) * VS), r3(sc(12) * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x9bcad8,
      opacity: 0.42,
    },
    {
      id: 'cabin_rear_window',
      position: [wx(sc(27)), wy(sc(28)), wz(sc(27.5))],
      size: [r3(sc(12) * VS), r3(sc(12) * VS)],
      rotation: [0, 0, 0],
      tint: 0x9bcad8,
      opacity: 0.42,
    },
  ];

  // 4 cloth parts (gantry warning pennants, cabin door wind curtain, tool awning canvas)
  const clothParts = [
    {
      id: 'gantry_pennant_west',
      position: [wx(sc(55)), wy(sc(42)), wz(sc(91))],
      size: [r3(sc(4) * VS), r3(sc(9) * VS)],
      rotation: [0, 0, 0],
      tint: 0xa83228,
      pin: 'top',
      amplitude: 0.04,
      phase: 0.2,
    },
    {
      id: 'gantry_pennant_east',
      position: [wx(sc(73)), wy(sc(42)), wz(sc(91))],
      size: [r3(sc(4) * VS), r3(sc(9) * VS)],
      rotation: [0, 0, 0],
      tint: 0xc88a2e,
      pin: 'top',
      amplitude: 0.04,
      phase: 1.4,
    },
    {
      id: 'cabin_door_wind_curtain',
      position: [wx(sc(21.5)), wy(sc(22)), wz(sc(92.2))],
      size: [r3(sc(4) * VS), r3(sc(14) * VS)],
      rotation: [0, 0, 0],
      tint: 0x6b5842,
      pin: 'top',
      amplitude: 0.03,
      phase: 0.8,
    },
    {
      id: 'tool_awning_tarp',
      position: [wx(sc(88.5)), wy(sc(21)), wz(sc(77))],
      size: [r3(sc(10) * VS), r3(sc(8) * VS)],
      rotation: [0, Math.PI * 0.5, 0],
      tint: 0x5c4f3d,
      pin: 'top',
      amplitude: 0.025,
      phase: 2.1,
    },
  ];

  // Strict v2 waterLayout inside dry-carved trackside stone drainage trough
  

  const resolvedKineticParts = [
    {
      ...kineticParts[0],
      pivot: [wx(sc(50)), wy(sc(12)), wz(sc(74))],
    },
    {
      ...kineticParts[1],
      pivot: [wx(sc(80)), wy(sc(58)), wz(sc(91))],
    },
    {
      ...kineticParts[2],
      pivot: [wx(sc(64)), wy(FLOOR_Y), wz(sc(54))],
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
    kineticParts: resolvedKineticParts,
  });

  // Build 3 pivot-centered separable kinetic sub-meshes (`localMinY === 0`, zero double-offset)
  // 1. Weighted-ball cast-iron throw lever (`15x33x15`)
  const leverGrid = new VoxelCraftGrid(sc(12), sc(26), sc(12), { voxelSizeMeters: VS });
  _installMatWrap(leverGrid);
  leverGrid.box(sc(4), 0, sc(4), sc(8), sc(4), sc(8), ironDark);
  leverGrid.box(sc(3), sc(1), sc(5), sc(9), sc(3), sc(7), brassAccent);
  leverGrid.box(sc(5), sc(4), sc(5), sc(7), sc(19), sc(7), ironCast);
  leverGrid.box(sc(3), sc(11), sc(4), sc(9), sc(16), sc(8), ironDark);
  leverGrid.box(sc(4), sc(10), sc(4), sc(8), sc(17), sc(8), signalRed);
  leverGrid.box(sc(4), sc(13), sc(3), sc(8), sc(14), sc(9), brassAccent);
  leverGrid.box(sc(4), sc(19), sc(4), sc(8), sc(24), sc(8), brassAccent);
  leverGrid.box(sc(5), sc(24), sc(5), sc(7), sc(25), sc(7), signalRed);

  const leverNode = buildKineticSubNode(
    LEVER_NODE,
    leverGrid,
    resolvedKineticParts[0].pivot,
    lodLevel
  );

  // 2. Mechanical semaphore signal arm (`31x13x8`)
  const signalArmGrid = new VoxelCraftGrid(sc(24), sc(10), sc(6), { voxelSizeMeters: VS });
  _installMatWrap(signalArmGrid);
  signalArmGrid.box(sc(1), sc(2), sc(1), sc(6), sc(8), sc(5), ironDark);
  signalArmGrid.box(sc(2), sc(3), sc(1), sc(5), sc(7), sc(5), brassAccent);
  signalArmGrid.box(sc(6), sc(3), sc(2), sc(23), sc(7), sc(4), signalRed);
  signalArmGrid.box(sc(10), sc(3), sc(2), sc(13), sc(7), sc(4), signalCream);
  signalArmGrid.box(sc(17), sc(3), sc(2), sc(20), sc(7), sc(4), signalCream);
  signalArmGrid.box(sc(6), sc(2), sc(2), sc(22), sc(3), sc(4), ironDark);
  signalArmGrid.box(sc(6), sc(7), sc(2), sc(22), sc(8), sc(4), ironDark);

  const signalArmNode = buildKineticSubNode(
    SIGNAL_ARM_NODE,
    signalArmGrid,
    resolvedKineticParts[1].pivot,
    lodLevel
  );

  // 3. Circular forged-iron & oak-decked rail turntable (`36x8x36`)
  const ttDim = sc(28);
  const turntableGrid = new VoxelCraftGrid(ttDim, sc(6), ttDim, { voxelSizeMeters: VS });
  _installMatWrap(turntableGrid);
  const tc = Math.floor(ttDim * 0.5);
  const ttRad = tc - 1;
  for (let dz = -ttRad; dz <= ttRad; dz += 1) {
    for (let dx = -ttRad; dx <= ttRad; dx += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist <= ttRad + 0.2) {
        const isRim = dist >= ttRad - 2.0;
        turntableGrid.set(tc + dx, 0, tc + dz, ironDark);
        turntableGrid.set(tc + dx, 1, tc + dz, isRim ? ironDark : (dx + dz) % 2 === 0 ? oakDark : oakWarm);
        if (isRim) {
          turntableGrid.set(tc + dx, 2, tc + dz, (dx * dz) % 5 === 0 ? brassAccent : ironDark);
        }
      }
    }
  }
  turntableGrid.box(tc - 3, 2, tc - 3, tc + 3, 4, tc + 3, brassAccent);
  for (const rx of [tc - sc(5), tc + sc(5)]) {
    turntableGrid.box(rx - 1, 2, 2, rx + 1, 4, ttDim - 3, ironDark);
    turntableGrid.box(rx, 4, 2, rx + 1, 6, ttDim - 3, steelRail);
  }
  turntableGrid.box(tc - 1, 2, 1, tc + 2, 4, 3, brassAccent);
  turntableGrid.box(tc - 1, 2, ttDim - 4, tc + 2, 4, ttDim - 2, brassAccent);
  turntableGrid.box(1, 2, tc - 1, 3, 4, tc + 2, brassAccent);
  turntableGrid.box(ttDim - 4, 2, tc - 1, ttDim - 2, 4, tc + 2, brassAccent);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.75,6.875,9.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":3.9,"hz":3.8,"floorY":0,"ceiling":5.8438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
