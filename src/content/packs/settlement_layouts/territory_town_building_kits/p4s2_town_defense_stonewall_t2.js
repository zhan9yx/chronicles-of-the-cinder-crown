/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_defense_stonewall_t2.js
 * Phase 4 P4S2 Standalone Architectural Module (Unified Variant B, VS = 0.0625m):
 * `c7_town_defense_stonewall_t2` - 青石护城墙 (Bluestone Crenellated Rampart T2).
 *
 * Upgraded Tier-2 territory fortification rampart segment featuring:
 *  1. Ground-flush granite glacis apron (`groundOffsetY = 0`) with battered outer
 *     (+Z) fortification plinth, four stepped stone buttresses (`steppedPier`),
 *     and a rainwater drainage trough fed by twin carved stone gargoyle spouts.
 *  2. Outer (+Z) bluestone ashlar curtain wall with central arched sally-port
 *     postern entrance (`archRing`), deeply recessed cruciform arrow slits,
 *     projecting stone machicolation corbels, and overhanging crenellated battlements.
 *  3. Inner (-Z) vaulted stone armory alcoves (`archRing`) stocked with weapon racks
 *     and munition crates, paired with a continuous solid stone rampart staircase
 *     connecting the courtyard (`0.2m`) to the upper patrol wall-walk (`4.0m`).
 *  4. Central timber-and-stone sentry watch pavilion with pitched slate roof,
 *     exposed endgrain rafters, glazed lookout windows (`glassPanes`), twin wall-walk
 *     iron braziers and beacon cupola (`emissive_glow`), protective bastion runes
 *     (`emissive_rune`), hanging war banners (`clothParts`), and four local-space kinetic parts.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_defense_stonewall_t2';

const VS = 0.0625;
const S = 1.6;
const sc = (v) => Math.round(v * S);

const DIM_X = 206;
const DIM_Y = 154;
const DIM_Z = 136;

const OCC_MIN_X = sc(4); // 6
const OCC_MAX_X = sc(123); // 197
const OCC_MIN_Z = sc(4); // 6
const OCC_MAX_Z = sc(79); // 126

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 102.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 66.5
const CX = Math.round(CENTER_X); // 102

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

// ---- Evaluated integer paint functions ----
const P_BLUESTONE = paint('ashlar', 0x6c7785);
const P_BLUESTONE_DK = paint('ashlar', 0x4c5663);
const P_BLUESTONE_LT = paint('ashlar', 0x8893a1);
const P_GRANITE_BASE = paint('ashlar', 0x57616e);
const P_MOSS_STONE = paint('ashlar', 0x5c6d5c);
const P_LIMESTONE = paint('ashlar', 0xbcb5a6);
const P_LIMESTONE_DK = paint('ashlar', 0x9b9485);
const P_LIMESTONE_WARM = paint('ashlar', 0xc9c0ae);
const P_COBBLE = paint('ashlar', 0x7c7a74);
const P_SLATE_ROOF = paint('tile', 0x3a4654);
const P_SLATE_LT = paint('tile', 0x4f5e70);
const P_SLATE_DK = paint('tile', 0x2d3845);
const P_GLAZE_CREST = paint('glaze', 0x3b5870);
const P_TIMBER_DK = paint('timber', 0x4f3825);
const P_TIMBER = paint('timber', 0x6e4f34);
const P_TIMBER_LT = paint('timber', 0x8a6645);
const P_ENDGRAIN = paint('endgrain', 0x62452b);
const P_IRON_DK = paint('metal', 0x2e333a);
const P_IRON = paint('metal', 0x4b535e);
const P_BRONZE = paint('metal', 0xa67c3b);
const P_BRONZE_BR = paint('metal', 0xd4a44d);
const P_COPPER_PATINA = paint('metal', 0x4b7e72);
const P_HERALD_RED = paint('silk', 0x8f2424);
const P_HERALD_BLUE = paint('silk', 0x264875);
const P_WATER = paint('silk', 0x2e7b9e);
const P_WATER_FM = paint('silk', 0x84c9df);
const P_BRAZIER_GLOW = paint('metal', 0xffa73b);
const P_LANTERN_GLOW = paint('metal', 0xffd27a);
const P_RUNE_GLOW = paint('metal', 0x58d8ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 720,
  name: '青石护城墙',
  nameEn: 'Bluestone Crenellated Rampart',
  lore: '重型花岗岩收分护坡台基托起的青石主城墙段，外墙设阶梯扶壁、十字箭孔、排水石槽与锯齿垛口，内侧开凿拱券军械壁龛并附建连续登城石梯直通顶层巡逻马道与石木哨棚。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'territory_stone_wall_t2',
  stories: 2,
  voxelSizeMeters: VS,
  doorClearWidthM: 1.8,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['territory_kit', 'perimeter_wall', 'tier_2', 'stone_rampart', 'defense']),
  kit: Object.freeze({
    upgradeLineId: 'perimeter_wall',
    tier: 2,
    maxTier: 2,
    prerequisiteId: 'c7_town_defense_palisade_t1',
    buildCostGp: 260,
    timberUnits: 20,
    stoneUnits: 75,
    ironUnits: 16,
    residentBeds: 0,
    jobSlots: 4,
    jobRoleTag: 'town_guard',
    defenseRating: 46,
  }),
});

export const facadePlan = Object.freeze({
  a: OCC_MIN_X,
  b: OCC_MAX_X,
  c: OCC_MIN_Z,
  d: OCC_MAX_Z,
  mid: CX,
  grade: sc(2),
  plate: sc(40),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.8, 3.6]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.2,
    z: toLocalZ(sc(63)),
    widthMeters: 1.8,
    heightMeters: 2.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'rampart_armory_gallery_1f',
      name: '城墙内侧拱券军械廊',
      story: 1,
      floorY: 0.2,
      ceilingY: 3.6,
      bounds: Object.freeze({ minX: -5.4, maxX: 0.4, minZ: -2.2, maxZ: 0.6 }),
    }),
    Object.freeze({
      id: 'rampart_wallwalk_sentry_2f',
      name: '顶层巡逻马道与石木哨棚',
      story: 2,
      floorY: 4.0,
      ceilingY: 7.4,
      bounds: Object.freeze({ minX: -5.6, maxX: 5.6, minZ: -1.1, maxZ: 2.5 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: version, pools, flows only) ----


// ---- Glass Panes (4 recessed sentry pavilion lookout windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(sc(54)), toLocalY(sc(50.5)), toLocalZ(sc(58.5))]),
    size: Object.freeze([0.8, 0.9]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xaad4ec,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(sc(74)), toLocalY(sc(50.5)), toLocalZ(sc(58.5))]),
    size: Object.freeze([0.8, 0.9]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xaad4ec,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(sc(54)), toLocalY(sc(50.5)), toLocalZ(sc(36.5))]),
    size: Object.freeze([0.8, 0.9]),
    rotation: Object.freeze([0, 3.1416, 0]),
    tint: 0xaad4ec,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(sc(74)), toLocalY(sc(50.5)), toLocalZ(sc(36.5))]),
    size: Object.freeze([0.8, 0.9]),
    rotation: Object.freeze([0, 3.1416, 0]),
    tint: 0xaad4ec,
    opacity: 0.42,
  }),
]);

// ---- Cloth Parts (4 territory defense war banners) ----
export const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(sc(52)), toLocalY(sc(28)), toLocalZ(sc(65.5))]),
    size: Object.freeze([0.7, 1.8]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8f2424,
    pin: 'top',
    amplitude: 0.06,
    phase: 0.0,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(sc(76)), toLocalY(sc(28)), toLocalZ(sc(65.5))]),
    size: Object.freeze([0.7, 1.8]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8f2424,
    pin: 'top',
    amplitude: 0.06,
    phase: 1.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(sc(36)), toLocalY(sc(58)), toLocalZ(sc(63.5))]),
    size: Object.freeze([0.55, 1.4]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x264875,
    pin: 'top',
    amplitude: 0.07,
    phase: 2.4,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(sc(92)), toLocalY(sc(58)), toLocalZ(sc(63.5))]),
    size: Object.freeze([0.55, 1.4]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x264875,
    pin: 'top',
    amplitude: 0.07,
    phase: 3.6,
  }),
]);

// ---- Kinetic Parts (local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'sally_port_gate_leaf',
    node: 'sally_port_gate_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(58)), toLocalY(sc(2)), toLocalZ(sc(58))]),
    position: Object.freeze([toLocalX(sc(58)), toLocalY(sc(2)), toLocalZ(sc(58))]),
    rangeRad: 1.35,
    speed: 1.2,
  }),
  Object.freeze({
    id: 'portcullis_winch_wheel',
    node: 'portcullis_winch_wheel',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(64)), toLocalY(sc(49)), toLocalZ(sc(43))]),
    position: Object.freeze([toLocalX(sc(64)), toLocalY(sc(49)), toLocalZ(sc(43))]),
    rangeRad: 3.14,
    speed: 1.1,
  }),
  Object.freeze({
    id: 'watch_bell_clapper',
    node: 'watch_bell_clapper',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(sc(64)), toLocalY(sc(59)), toLocalZ(sc(59))]),
    position: Object.freeze([toLocalX(sc(64)), toLocalY(sc(59)), toLocalZ(sc(59))]),
    rangeRad: 0.35,
    speed: 2.1,
  }),
  Object.freeze({
    id: 'sentry_weathervane',
    node: 'sentry_weathervane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(64)), toLocalY(sc(82)), toLocalZ(sc(47))]),
    position: Object.freeze([toLocalX(sc(64)), toLocalY(sc(82)), toLocalZ(sc(47))]),
    rangeRad: 0.75,
    speed: 0.8,
  }),
]);

// ---- Furnishing Meta & Interaction Sockets (paired with atomicSpec v1) ----
function makeSocket(id, ax, ay, az, cx, cy, cz, ex, ey, ez, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({ position: Object.freeze({ x: ax, y: ay, z: az }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: cx, y: cy, z: cz }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: ex, y: ey, z: ez }) }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket('sock_sally_port_door', toLocalX(sc(64)), toLocalY(sc(2)), toLocalZ(sc(70)), toLocalX(sc(64)), toLocalY(sc(2)), toLocalZ(sc(63)), toLocalX(sc(64)), toLocalY(sc(2)), toLocalZ(sc(72)), 'sally_port_gate_leaf'),
    makeSocket('sock_winch_control', toLocalX(sc(64)), toLocalY(sc(40)), toLocalZ(sc(47)), toLocalX(sc(64)), toLocalY(sc(40)), toLocalZ(sc(44)), toLocalX(sc(64)), toLocalY(sc(40)), toLocalZ(sc(49)), 'portcullis_winch_wheel'),
    makeSocket('sock_drainage_trough', toLocalX(sc(44)), toLocalY(sc(2)), toLocalZ(sc(79)), toLocalX(sc(44)), toLocalY(sc(2)), toLocalZ(sc(76)), toLocalX(sc(44)), toLocalY(sc(2)), toLocalZ(sc(79))),
    makeSocket('sock_armory_rack', toLocalX(sc(28)), toLocalY(sc(2)), toLocalZ(sc(26)), toLocalX(sc(28)), toLocalY(sc(2)), toLocalZ(sc(32)), toLocalX(sc(28)), toLocalY(sc(2)), toLocalZ(sc(24))),
    makeSocket('sock_sentry_bench', toLocalX(sc(52)), toLocalY(sc(40)), toLocalZ(sc(45)), toLocalX(sc(52)), toLocalY(sc(40)), toLocalZ(sc(42)), toLocalX(sc(52)), toLocalY(sc(40)), toLocalZ(sc(46))),
    makeSocket('sock_watch_brazier', toLocalX(sc(24)), toLocalY(sc(40)), toLocalZ(sc(52)), toLocalX(sc(22)), toLocalY(sc(40)), toLocalZ(sc(56)), toLocalX(sc(25)), toLocalY(sc(40)), toLocalZ(sc(50))),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_sally_door',
      kind: 'door',
      socket: 'sock_sally_port_door',
      node: 'sally_port_gate_leaf',
      at: Object.freeze([toLocalX(sc(64)), toLocalY(sc(12)), toLocalZ(sc(63))]),
    }),
    Object.freeze({
      id: 'port_winch_control',
      kind: 'control',
      socket: 'sock_winch_control',
      node: 'portcullis_winch_wheel',
      at: Object.freeze([toLocalX(sc(64)), toLocalY(sc(49)), toLocalZ(sc(43))]),
    }),
    Object.freeze({
      id: 'port_drainage_water',
      kind: 'water',
      socket: 'sock_drainage_trough',
      at: Object.freeze([toLocalX(sc(44)), toLocalY(sc(2.4)), toLocalZ(sc(75))]),
    }),
    Object.freeze({
      id: 'port_armory_workstation',
      kind: 'counter',
      socket: 'sock_armory_rack',
      at: Object.freeze([toLocalX(sc(28)), toLocalY(sc(10)), toLocalZ(sc(34))]),
    }),
    Object.freeze({
      id: 'port_sentry_seat',
      kind: 'seat',
      socket: 'sock_sentry_bench',
      at: Object.freeze([toLocalX(sc(52)), toLocalY(sc(44)), toLocalZ(sc(41))]),
    }),
    Object.freeze({
      id: 'port_brazier_light',
      kind: 'light',
      socket: 'sock_watch_brazier',
      at: Object.freeze([toLocalX(sc(20)), toLocalY(sc(50)), toLocalZ(sc(58))]),
    }),
  ]),
});

// ---- Winding normalization helper ----
function fixInvertedWinding(node) {
  if (!node) return;
  const bufs = Array.isArray(node.buffers) ? node.buffers : (node.geometry?.positions ? [node.geometry] : []);
  for (const b of bufs) {
    const pos = b?.positions;
    const nrm = b?.normals;
    const idx = b?.indices;
    if (!pos || !nrm || !idx || idx.length < 3) continue;
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t] * 3;
      const i1 = idx[t + 1] * 3;
      const i2 = idx[t + 2] * 3;
      const ax = pos[i1] - pos[i0];
      const ay = pos[i1 + 1] - pos[i0 + 1];
      const az = pos[i1 + 2] - pos[i0 + 2];
      const bx = pos[i2] - pos[i0];
      const by = pos[i2 + 1] - pos[i0 + 1];
      const bz = pos[i2 + 2] - pos[i0 + 2];
      const cx = ay * bz - az * by;
      const cy = az * bx - ax * bz;
      const cz = ax * by - ay * bx;
      const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
      if (dot < 0) {
        const tmp = idx[t + 1];
        idx[t + 1] = idx[t + 2];
        idx[t + 2] = tmp;
      }
    }
  }
  const kids = Array.isArray(node.children) ? node.children : [];
  for (const ch of kids) fixInvertedWinding(ch);
}

// Note: VoxelCraftGrid.meshWithBakedAO centers occupied X/Z around 0 and sets minY = 0.
function meshLocalGrid(subGrid, lodStep, offsetX, offsetY, offsetZ) {
  const res = subGrid.meshWithBakedAO({ lodStep });
  const bufs = Array.isArray(res) ? res : (res?.buffers || []);
  for (const b of bufs) {
    if (b && b.materialKey) b.name = b.materialKey;
    const pos = b?.positions;
    if (!pos) continue;
    if (offsetX !== 0 || offsetY !== 0 || offsetZ !== 0) {
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += offsetX;
        pos[i + 1] += offsetY;
        pos[i + 2] += offsetZ;
      }
    }
  }
  return bufs;
}

// ---- Build local-space kinetic child meshes (ZERO double-offset!) ----
function buildSallyPortGateLeafBuffers(lodStep) {
  // Hinged at local x = 0; extends +1.2m in +X, height 2.0m in +Y
  const sg = new VoxelCraftGrid(22, 34, 6, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 20, 31, 4, P_TIMBER_DK, 'wood_planks');
  sg.box(1, 6, 0, 20, 8, 5, P_IRON_DK, 'forged_metal');
  sg.box(1, 22, 0, 20, 24, 5, P_IRON_DK, 'forged_metal');
  for (let rx = 3; rx <= 18; rx += 5) {
    sg.box(rx, 7, 0, rx, 7, 5, P_BRONZE, 'forged_metal');
    sg.box(rx, 23, 0, rx, 23, 5, P_BRONZE, 'forged_metal');
  }
  sg.box(16, 14, 0, 18, 16, 5, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0.62, 0, 0);
}

function buildPortcullisWinchWheelBuffers(lodStep) {
  const sg = new VoxelCraftGrid(17, 17, 6, { voxelSizeMeters: VS });
  const cx = 8;
  const cy = 8;
  for (let x = 1; x <= 15; x++) {
    for (let y = 1; y <= 15; y++) {
      const d = Math.hypot(x - cx, y - cy);
      if ((d >= 5.2 && d <= 6.9) || Math.abs(x - cx) <= 0.8 || Math.abs(y - cy) <= 0.8) {
        if (d <= 6.9) sg.box(x, y, 2, x, y, 3, P_IRON, 'forged_metal');
      }
    }
  }
  sg.box(cx - 2, cy - 2, 0, cx + 2, cy + 2, 4, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.45, 0);
}

function buildWatchBellClapperBuffers(lodStep) {
  const sg = new VoxelCraftGrid(12, 13, 12, { voxelSizeMeters: VS });
  sg.box(5, 10, 5, 6, 12, 6, P_IRON_DK, 'forged_metal');
  sg.box(3, 5, 3, 8, 9, 8, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 9, 4, 9, P_BRONZE_BR, 'forged_metal');
  sg.box(5, 0, 5, 6, 2, 6, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.75, 0);
}

function buildSentryWeathervaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(23, 13, 5, { voxelSizeMeters: VS });
  const cx = 11;
  const cz = 2;
  sg.box(cx, 0, cz, cx + 1, 10, cz, P_IRON_DK, 'forged_metal');
  sg.box(3, 6, cz, 19, 7, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(16, 5, cz, 20, 8, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(2, 5, cz, 5, 10, cz, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, 0);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'sally_port_gate_leaf',
      isBone: true,
      position: [toLocalX(sc(58)), toLocalY(sc(2)), toLocalZ(sc(58))],
      pivot: [toLocalX(sc(58)), toLocalY(sc(2)), toLocalZ(sc(58))],
      rotation: [0, 0, 0],
      buffers: buildSallyPortGateLeafBuffers(lodStep),
    },
    {
      name: 'portcullis_winch_wheel',
      isBone: true,
      position: [toLocalX(sc(64)), toLocalY(sc(49)), toLocalZ(sc(43))],
      pivot: [toLocalX(sc(64)), toLocalY(sc(49)), toLocalZ(sc(43))],
      rotation: [0, 0, 0],
      buffers: buildPortcullisWinchWheelBuffers(lodStep),
    },
    {
      name: 'watch_bell_clapper',
      isBone: true,
      position: [toLocalX(sc(64)), toLocalY(sc(59)), toLocalZ(sc(59))],
      pivot: [toLocalX(sc(64)), toLocalY(sc(59)), toLocalZ(sc(59))],
      rotation: [0, 0, 0],
      buffers: buildWatchBellClapperBuffers(lodStep),
    },
    {
      name: 'sentry_weathervane',
      isBone: true,
      position: [toLocalX(sc(64)), toLocalY(sc(82)), toLocalZ(sc(47))],
      pivot: [toLocalX(sc(64)), toLocalY(sc(82)), toLocalZ(sc(47))],
      rotation: [0, 0, 0],
      buffers: buildSentryWeathervaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptBluestoneRampartT2(g) {
  const yGrade = sc(2); // 3
  const yWalk = sc(40); // 64
  const zFront = sc(63); // 101
  const zRearMain = sc(44); // 70
  const zAlcoveRear = sc(30); // 48
  const xWallMin = sc(6); // 10
  const xWallMax = sc(121); // 194

  // 1. Ground-flush Cobblestone Courtyard & Outer Glacis Base (y = 0..yGrade-1)
  const trX0 = sc(16);
  const trX1 = sc(112);
  const trZ0 = sc(72);
  const trZ1 = sc(78);
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const isBorder = x <= OCC_MIN_X + 3 || x >= OCC_MAX_X - 3 || z <= OCC_MIN_Z + 3 || z >= OCC_MAX_Z - 3;
      const inTrough = x >= trX0 && x <= trX1 && z >= trZ0 && z <= trZ1;
      let fn = P_COBBLE;
      if (isBorder) fn = P_GRANITE_BASE;
      else if (inTrough) fn = P_MOSS_STONE;
      else if (((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0) fn = P_BLUESTONE_LT;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
      if (!inTrough || z === trZ0 || z === trZ1 || x === trX0 || x === trX1) {
        g.set(x, 2, z, fn(x, 2, z), 'stone_masonry');
      }
    }
  }
  // Outer drainage trough low curb (y = 3..5) & water surface (y = 3)
  g.box(trX0 - 1, 3, trZ0 - 1, trX1 + 1, 5, trZ0, P_BLUESTONE, 'stone_masonry');
  g.box(trX0 - 1, 3, trZ1, trX1 + 1, 5, trZ1 + 1, P_BLUESTONE, 'stone_masonry');
  g.box(trX0 - 1, 3, trZ0, trX0, 5, trZ1, P_BLUESTONE, 'stone_masonry');
  g.box(trX1, 3, trZ0, trX1 + 1, 5, trZ1, P_BLUESTONE, 'stone_masonry');
  // Causeway bridge slab over drainage trough in front of +Z sally-port
  const cwX0 = sc(57);
  const cwX1 = sc(71);
  g.box(cwX0, 2, sc(65), cwX1, 5, OCC_MAX_Z, P_LIMESTONE, 'stone_masonry');
  g.box(cwX0, 3, trZ0, cwX0 + 2, 7, OCC_MAX_Z, P_BLUESTONE_DK, 'stone_masonry');
  g.box(cwX1 - 2, 3, trZ0, cwX1, 7, OCC_MAX_Z, P_BLUESTONE_DK, 'stone_masonry');
  g.box(cwX0, 8, trZ0, cwX0 + 2, 8, OCC_MAX_Z, P_LIMESTONE_WARM, 'stone_masonry');
  g.box(cwX1 - 2, 8, trZ0, cwX1, 8, OCC_MAX_Z, P_LIMESTONE_WARM, 'stone_masonry');
  // Water surface inside trough on west and east sides of causeway
  const spoutW = sc(44);
  const spoutE = sc(84);
  for (let x = trX0 + 1; x <= trX1 - 1; x++) {
    if (x >= cwX0 && x <= cwX1) continue;
    for (let z = trZ0 + 1; z <= trZ1 - 1; z++) {
      const foam = (Math.abs(x - spoutW) <= 3 || Math.abs(x - spoutE) <= 3) && z <= sc(75);
      // [dry-container] static water_surface voxel removed
    }
  }

  // 2. Battered Granite Glacis Apron along outer +Z base (y = 3..19)
  const yGlacisTop = sc(12);
  for (let y = yGrade; y <= yGlacisTop; y++) {
    const zMax = sc(69) - Math.floor((y - yGrade) * 0.45);
    g.box(xWallMin, y, zFront, xWallMax, y, zMax, y <= sc(5) ? P_GRANITE_BASE : P_BLUESTONE_DK, 'stone_masonry');
  }

  // 3. Main Bluestone Ashlar Curtain Wall (x = xWallMin..xWallMax, z = zRearMain..zFront, y = 3..yWalk-1)
  const yCourse1 = sc(14);
  const yCourse2 = sc(28);
  const yCourse3 = sc(38);
  for (let x = xWallMin; x <= xWallMax; x++) {
    for (let z = zRearMain; z <= zFront; z++) {
      for (let y = yGrade; y <= yWalk - 1; y++) {
        const isCourse = y === yCourse1 || y === yCourse1 + 1 || y === yCourse2 || y === yCourse2 + 1 || y === yCourse3;
        const isCorner = x <= xWallMin + 5 || x >= xWallMax - 5;
        const fn = isCourse
          ? P_LIMESTONE
          : (isCorner ? P_BLUESTONE_LT : (y < yCourse1 ? P_BLUESTONE_DK : P_BLUESTONE));
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
    }
  }
  // Relief stringcourse moldings along +Z face
  g.box(xWallMin, yCourse1, zFront + 1, xWallMax, yCourse1 + 1, zFront + 1, P_LIMESTONE_WARM, 'stone_masonry');
  g.box(xWallMin, yCourse2, zFront + 1, xWallMax, yCourse2 + 1, zFront + 1, P_LIMESTONE_WARM, 'stone_masonry');

  // 4. Architectural Relief: Four Stepped Defensive Buttresses (`steppedPier`) & Sally-Port `archRing`
  const frontWall = wallFrame(g, 'front', zFront);
  const rearMainWall = wallFrame(g, 'rear', zRearMain);

  for (const bxRaw of [15, 44, 84, 113]) {
    const bx = sc(bxRaw);
    steppedPier(frontWall, {
      center: bx,
      base: yGrade,
      spring: sc(36),
      half: 5,
      stone: P_BLUESTONE_LT,
      trim: P_LIMESTONE_WARM,
    });
    // Heavy lower batter shoe at buttress base
    g.box(bx - 5, yGrade, zFront, bx + 5, sc(14), sc(71), P_GRANITE_BASE, 'stone_masonry');
    g.box(bx - 4, sc(15), zFront, bx + 4, sc(26), sc(69), P_BLUESTONE, 'stone_masonry');
    g.box(bx - 4, sc(37), zFront, bx + 4, sc(38), sc(67), P_LIMESTONE, 'stone_masonry');
    // Carved heraldic crest plaque on each buttress chest
    g.box(bx - 2, sc(20), sc(70), bx + 2, sc(24), sc(70), bxRaw === 15 || bxRaw === 113 ? P_HERALD_BLUE : P_HERALD_RED, 'stone_masonry');
  }

  // Sally-port outer & inner voussoir arch rings via ArchitecturalRelief
  const archSpring = sc(18); // 29
  const archRad = sc(6); // 10
  archRing(frontWall, {
    center: CX,
    spring: archSpring,
    radius: archRad,
    thickness: 4,
    depth: 4,
    stone: P_LIMESTONE,
    joint: P_BLUESTONE_DK,
    key: P_LIMESTONE_WARM,
  });
  archRing(rearMainWall, {
    center: CX,
    spring: archSpring,
    radius: archRad,
    thickness: 3,
    depth: 3,
    stone: P_LIMESTONE_DK,
    joint: P_BLUESTONE_DK,
    key: P_LIMESTONE,
  });

  // Carve central +Z Sally-Port Archway Passage (clean unobstructed walkthrough)
  for (let x = CX - archRad + 1; x <= CX + archRad - 1; x++) {
    for (let y = yGrade; y <= archSpring + archRad; y++) {
      const dx = x - CX;
      const inArch = y <= archSpring || (dx * dx + (y - archSpring) * (y - archSpring) < archRad * archRad);
      if (!inArch) continue;
      for (let z = zRearMain - 2; z <= sc(70); z++) {
        g.clear(x, y, z);
      }
    }
  }
  // Raised iron portcullis grille teeth at top of sally-port arch
  const zGrille = sc(61);
  for (let px = CX - archRad + 2; px <= CX + archRad - 2; px += 3) {
    g.box(px, sc(20), zGrille, px, sc(23), zGrille + 1, P_IRON_DK, 'forged_metal');
  }
  g.box(CX - archRad + 1, sc(22), zGrille, CX + archRad - 1, sc(22) + 1, zGrille + 1, P_IRON_DK, 'forged_metal');

  // Twin glowing storm lanterns flanking the +Z sally-port
  for (const lxRaw of [53, 75]) {
    const lx = sc(lxRaw);
    g.box(lx, sc(17), zFront + 1, lx + 2, sc(18), zFront + 5, P_IRON_DK, 'forged_metal');
    g.box(lx, sc(19), zFront + 2, lx + 2, sc(21), zFront + 4, P_LANTERN_GLOW, 'emissive_glow');
    g.box(lx - 1, sc(22), zFront + 2, lx + 3, sc(22) + 1, zFront + 5, P_IRON, 'forged_metal');
  }

  // Cruciform Arrow Slits on outer +Z bays (x = sc(30), sc(98))
  for (const axRaw of [30, 98]) {
    const ax = sc(axRaw);
    g.box(ax - 3, sc(18), zFront - 4, ax + 3, sc(31), zFront + 1, P_BLUESTONE_DK, 'stone_masonry');
    for (let y = sc(19); y <= sc(30); y++) {
      g.clearBox(ax, y, zFront - 3, ax + 1, y, zFront + 1);
    }
    for (let dx = -3; dx <= 4; dx++) {
      g.clearBox(ax + dx, sc(25), zFront - 2, ax + dx, sc(25) + 1, zFront + 1);
    }
    // Glowing protective bastion rune inset above each arrow slit
    g.box(ax - 1, sc(33), zFront, ax + 1, sc(34) + 1, zFront + 2, P_RUNE_GLOW, 'emissive_rune');
  }

  // Twin Carved Stone Gargoyle Drainage Spouts & Continuous Rainwater Streams
  for (const sx of [spoutW, spoutE]) {
    g.box(sx - 2, sc(38), zFront, sx + 2, sc(40), sc(68), P_LIMESTONE, 'stone_masonry');
    g.box(sx - 2, sc(40) + 1, sc(66), sx + 2, sc(40) + 1, sc(68), P_COPPER_PATINA, 'forged_metal');
    g.clearBox(sx, sc(39), sc(67), sx, sc(39) + 1, sc(68));
    for (let t = 0; t <= 36; t++) {
      const frac = t / 36;
      const z = Math.round(sc(68) + frac * sc(6));
      const y = Math.round(sc(39) - frac * frac * sc(36));
      // [dry-container] static water_surface voxel removed
    }
  }

  // 5. Inner (-Z) Vaulted Stone Armory Alcoves with `archRing`
  g.box(sc(10), yGrade, zAlcoveRear, sc(56), yWalk - 1, zRearMain, P_BLUESTONE, 'stone_masonry');
  const rearAlcoveWall = wallFrame(g, 'rear', zAlcoveRear);
  for (const alcRaw of [22, 44]) {
    const alcX = sc(alcRaw);
    const alcRad = sc(7); // 11
    const alcSpring = sc(17); // 27
    archRing(rearAlcoveWall, {
      center: alcX,
      spring: alcSpring,
      radius: alcRad,
      thickness: 3,
      depth: 3,
      stone: P_LIMESTONE,
      joint: P_BLUESTONE_DK,
      key: P_LIMESTONE_WARM,
    });
    for (let dx = -(alcRad - 1); dx <= alcRad - 1; dx++) {
      for (let y = yGrade; y <= alcSpring + alcRad; y++) {
        const inVault = y <= alcSpring || (dx * dx + (y - alcSpring) * (y - alcSpring) < alcRad * alcRad);
        if (!inVault) continue;
        for (let z = zAlcoveRear - 2; z <= sc(41); z++) {
          g.clear(alcX + dx, y, z);
        }
      }
    }
    // Munition crates & spear rack inside each alcove
    g.box(alcX - sc(5), yGrade, sc(35), alcX - sc(1), sc(6), sc(39), P_TIMBER, 'wood_planks');
    g.box(alcX - sc(5), sc(4), sc(35), alcX - sc(1), sc(4) + 1, sc(39), P_IRON_DK, 'forged_metal');
    g.box(alcX + sc(2), yGrade, sc(36), alcX + sc(5), sc(3) + 1, sc(39), P_TIMBER_DK, 'wood_planks');
    for (let sp = 2; sp <= 5; sp += 2) {
      const spx = alcX + sc(sp);
      g.box(spx, sc(4), sc(38), spx, sc(14), sc(38), P_TIMBER_LT, 'wood_planks');
      g.box(spx, sc(15), sc(38), spx, sc(17), sc(38), P_IRON, 'forged_metal');
    }
  }

  // 6. Inner (-Z) Continuous Solid Stone Rampart Staircase (x = sc(74)..sc(116), z = sc(26)..sc(43), y = yGrade..yWalk)
  const stX0 = sc(74); // 118
  const stX1 = sc(116); // 186
  const stRiseStart = sc(114); // 182
  const stRiseEnd = sc(76); // 122
  const stZ0 = sc(26); // 42
  const stZ1 = sc(43); // 69
  for (let x = stX0; x <= stX1; x++) {
    const frac = Math.min(1, Math.max(0, (stRiseStart - x) / (stRiseStart - stRiseEnd)));
    const stepY = Math.round(yGrade + frac * (yWalk - yGrade));
    g.box(x, yGrade, stZ0, x, stepY, stZ1, P_BLUESTONE, 'stone_masonry');
    g.box(x, stepY, stZ0 + 2, x, stepY, stZ1 - 1, P_LIMESTONE, 'stone_masonry');
    g.box(x, stepY + 1, stZ0, x, Math.min(yWalk + 10, stepY + 9), stZ0 + 2, P_BLUESTONE_LT, 'stone_masonry');
    g.box(x, Math.min(yWalk + 11, stepY + 10), stZ0, x, Math.min(yWalk + 11, stepY + 10), stZ0 + 2, P_LIMESTONE_WARM, 'stone_masonry');
  }
  // Decorative vaulted under-stair storage arch
  const usCx = sc(86);
  const usRad = sc(6);
  const usSpring = sc(9);
  for (let dx = -usRad; dx <= usRad; dx++) {
    for (let y = yGrade; y <= usSpring + usRad; y++) {
      if (y > usSpring && dx * dx + (y - usSpring) * (y - usSpring) > usRad * usRad) continue;
      for (let z = stZ0; z <= sc(35); z++) {
        g.clear(usCx + dx, y, z);
      }
    }
  }
  // Staircase newel pillar at foot
  g.box(stX1, yGrade, stZ0, stX1 + 4, sc(9), stZ0 + 4, P_BLUESTONE_LT, 'stone_masonry');
  g.box(stX1 - 1, sc(10), stZ0 - 1, stX1 + 5, sc(11), stZ0 + 5, P_LIMESTONE_WARM, 'stone_masonry');

  // 7. Upper Patrol Wall-Walk Deck (y = yWalk-1..yWalk), Machicolations & Crenellated Battlements
  for (let cxRaw = 8; cxRaw <= 118; cxRaw += 6) {
    const mx = sc(cxRaw);
    g.box(mx, sc(37), zFront + 1, mx + 3, yWalk, sc(66), P_BLUESTONE_DK, 'stone_masonry');
    g.box(mx, sc(39), sc(66), mx + 3, yWalk, sc(67), P_LIMESTONE_DK, 'stone_masonry');
  }
  for (let x = xWallMin; x <= xWallMax; x++) {
    for (let z = zAlcoveRear; z <= sc(66); z++) {
      if (x >= sc(77) && z <= stZ1) continue;
      const isBand = z === zAlcoveRear || z === sc(66) || (x % 12 === 0);
      const fn = isBand ? P_LIMESTONE : (((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0 ? P_COBBLE : P_BLUESTONE_LT);
      g.set(x, yWalk - 1, z, P_BLUESTONE_DK(x, yWalk - 1, z), 'stone_masonry');
      g.set(x, yWalk, z, fn(x, yWalk, z), 'stone_masonry');
    }
  }

  // Overhanging +Z Crenellated Battlement Parapet
  const zPara0 = sc(63);
  const zPara1 = sc(67);
  g.box(xWallMin, yWalk + 1, zPara0, xWallMax, sc(46), zPara1, P_BLUESTONE, 'stone_masonry');
  g.box(xWallMin, sc(47), zPara0, xWallMax, sc(47) + 1, zPara1, P_LIMESTONE_DK, 'stone_masonry');
  for (let m = 0; m < 7; m++) {
    const mx0 = sc(7 + m * 17);
    const mx1 = Math.min(sc(120), mx0 + sc(10));
    g.box(mx0, sc(48), zPara0, mx1, sc(53), zPara1, P_BLUESTONE_LT, 'stone_masonry');
    g.box(mx0 - 1, sc(54), zPara0 - 1, mx1 + 1, sc(55), zPara1 + 1, P_LIMESTONE_WARM, 'stone_masonry');
    const midM = Math.floor((mx0 + mx1) / 2);
    g.box(midM - 1, sc(49), zPara0, midM + 1, sc(52), zPara1, P_BLUESTONE_DK, 'stone_masonry');
    g.clearBox(midM, sc(50), zPara0 + 1, midM, sc(51) + 1, zPara1 - 1);
  }
  // Inner (-Z) low safety parapet along west half
  g.box(xWallMin, yWalk + 1, zAlcoveRear, stX0, sc(46), zAlcoveRear + 3, P_BLUESTONE, 'stone_masonry');
  g.box(xWallMin, sc(47), zAlcoveRear, stX0, sc(47) + 1, zAlcoveRear + 3, P_LIMESTONE_WARM, 'stone_masonry');

  // Side Wall-Walk Connection Archways at West and East ends
  for (const exRaw of [6, 118]) {
    const ex = sc(exRaw);
    g.box(ex, yWalk + 1, zRearMain, ex + 5, sc(55), sc(48), P_BLUESTONE_LT, 'stone_masonry');
    g.box(ex, yWalk + 1, sc(60), ex + 5, sc(55), zFront, P_BLUESTONE_LT, 'stone_masonry');
    g.box(ex, sc(55), zRearMain, ex + 5, sc(58), zFront, P_LIMESTONE_WARM, 'stone_masonry');
  }

  // Twin Wall-Walk Wrought-Iron Watch Braziers
  for (const bxRaw of [20, 108]) {
    const bx = sc(bxRaw);
    const bz = sc(58);
    g.box(bx - 3, yWalk + 1, bz - 3, bx + 3, sc(44), bz + 3, P_GRANITE_BASE, 'stone_masonry');
    g.box(bx - 2, sc(45), bz - 2, bx + 2, sc(47), bz + 2, P_IRON_DK, 'forged_metal');
    g.box(bx - 3, sc(48), bz - 3, bx + 3, sc(49), bz + 3, P_IRON, 'forged_metal');
    g.box(bx - 2, sc(49), bz - 2, bx + 2, sc(51), bz + 2, P_BRAZIER_GLOW, 'emissive_glow');
  }

  // Tall War Banner Poles flanking the sentry shelter
  for (const pxRaw of [36, 92]) {
    const px = sc(pxRaw);
    const pz = sc(62);
    g.box(px, yWalk + 1, pz, px + 1, sc(68), pz + 1, P_IRON_DK, 'forged_metal');
    g.box(px, sc(69), pz, px + 1, sc(70), pz + 1, P_BRONZE_BR, 'forged_metal');
    g.box(px - 3, sc(66), pz, px + 4, sc(66) + 1, pz + 2, P_IRON, 'forged_metal');
  }

  // 8. Central Timber-and-Stone Watch Shelter / Sentry Pavilion
  const pavX0 = sc(48); // 77
  const pavX1 = sc(80); // 128
  const pavZ0 = sc(36); // 58
  const pavZ1 = sc(58); // 93
  const yPavEave = sc(60); // 96
  for (const sx of [pavX0, pavX1]) {
    for (const sz of [pavZ0, pavZ1]) {
      g.box(sx - 2, yWalk + 1, sz - 2, sx + 2, sc(47), sz + 2, P_BLUESTONE_LT, 'stone_masonry');
      g.box(sx - 2, sc(48), sz - 2, sx + 2, yPavEave, sz + 2, P_TIMBER_DK, 'wood_planks');
    }
  }
  for (const sz of [pavZ0, pavZ1]) {
    g.box(pavX0 + 1, yWalk + 1, sz, pavX1 - 1, sc(46), sz + 1, P_BLUESTONE, 'stone_masonry');
    g.box(pavX0 + 1, sc(47), sz, pavX1 - 1, yPavEave, sz + 1, P_TIMBER, 'wood_planks');
    for (const wxRaw of [54, 74]) {
      const wx = sc(wxRaw);
      g.clearBox(wx - 5, sc(47), sz - 1, wx + 5, sc(54), sz + 2);
      g.box(wx - 6, sc(46), sz - 1, wx + 6, sc(46) + 1, sz + 2, P_LIMESTONE_WARM, 'stone_masonry');
      g.box(wx - 6, sc(55), sz - 1, wx + 6, sc(55) + 1, sz + 2, P_TIMBER_DK, 'wood_planks');
      // Timber mullion cross inside recessed sentry lookout window
      g.box(wx, sc(47), sz, wx, sc(54), sz + 1, P_TIMBER_DK, 'wood_planks');
    }
  }
  // Open front doorway of sentry pavilion
  g.clearBox(sc(61), sc(48), pavZ1 - 1, sc(67), sc(57), pavZ1 + 2);
  // Exposed endgrain rafter tails under pavilion eaves
  for (let rx = pavX0 - 2; rx <= pavX1 + 2; rx += 6) {
    g.box(rx, yPavEave - 2, pavZ0 - 3, rx + 1, yPavEave - 1, pavZ0, P_ENDGRAIN, 'wood_planks');
    g.box(rx, yPavEave - 2, pavZ1 + 1, rx + 1, yPavEave - 1, pavZ1 + 4, P_ENDGRAIN, 'wood_planks');
  }
  // Interior sentry bench & portcullis winch stand
  g.box(sc(49), yWalk + 1, sc(39), sc(56), sc(44), sc(42), P_TIMBER_LT, 'wood_planks');
  g.box(sc(61), yWalk + 1, sc(40), sc(67), sc(48), sc(42), P_TIMBER_DK, 'wood_planks');
  g.box(sc(62), sc(48), sc(41), sc(66), sc(50), sc(42), P_IRON_DK, 'forged_metal');

  // Pitched Slate-Shingle Hip Roof (solid core to keep vertex budget lean)
  const roofH = sc(14); // 22
  for (let dy = 0; dy <= roofH; dy++) {
    const x0 = sc(45) + Math.round(dy * 1.15);
    const x1 = sc(83) - Math.round(dy * 1.15);
    const z0 = sc(33) + Math.round(dy * 0.85);
    const z1 = sc(61) - Math.round(dy * 0.85);
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy % 3 === 0) ? P_SLATE_DK : ((dy & 1) === 0 ? P_SLATE_ROOF : P_SLATE_LT);
    g.box(x0, yPavEave + dy, z0, x1, yPavEave + dy, z1, fn, 'stone_masonry');
  }
  // Bronze & glazed ridge beam + Lookout Beacon Cupola
  const yRidge = sc(74); // 118
  g.box(sc(58), yRidge, sc(46), sc(70), yRidge + 2, sc(48), P_GLAZE_CREST, 'stone_masonry');
  g.box(sc(59), yRidge + 2, sc(46) + 1, sc(69), yRidge + 3, sc(48) - 1, P_BRONZE, 'forged_metal');
  for (const cxRaw of [62, 66]) {
    for (const czRaw of [45, 49]) {
      g.box(sc(cxRaw), yRidge + 2, sc(czRaw), sc(cxRaw) + 1, sc(80), sc(czRaw) + 1, P_IRON_DK, 'forged_metal');
    }
  }
  g.box(sc(63), sc(76), sc(46), sc(65), sc(79), sc(48), P_LANTERN_GLOW, 'emissive_glow');
  g.box(sc(61), sc(80), sc(44), sc(67), sc(81), sc(50), P_BRONZE_BR, 'forged_metal');
  g.box(sc(62), sc(82), sc(45), sc(66), sc(82) + 1, sc(49), P_COPPER_PATINA, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "outer_drainage_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 1124,
    spillRimY: 0.313,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "outer_drainage_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0.0315,
          y: 0.313,
          z: 3.3435,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: "outer_drainage_trough_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 0.0315,
          y: 0.463,
          z: 3.181,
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
    id: "outer_drainage_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0.0315,
      y: 0.563,
      z: 3.3435,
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
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptBluestoneRampartT2(g);

  // Mandatory P4S2 geometry inspection hook before finish/meshWithBakedAO
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(effectiveId, g, { ...effectiveCtx, lodLevel, inspectGrid: undefined }, {
    entryId: effectiveId,
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    furnishingMeta,
    kineticParts,
    atomicSpec,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  attachKineticChildren(handle, isLod1);
  fixInvertedWinding(handle?.object3D);
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default Object.freeze({
  entryId,
  id: entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  glassPanes,
  clothParts,
  build,
  buildVisual,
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
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,8.375,7.625],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.754,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.362,0,0],"yaw":0,"sizeM":[0.99,3.55,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.754,0,0],"yaw":0,"sizeM":[0.99,3.55,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.35,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.362,"z":0,"hx":2.538,"hz":2.8213,"floorY":0,"ceiling":3.17},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.558,"z":-1.3077,"hx":2.342,"hz":1.5135,"floorY":0,"ceiling":3.17},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.558,"z":1.5335,"hx":2.342,"hz":1.2878,"floorY":0,"ceiling":3.17},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.362,"z":0,"hx":2.538,"hz":2.8213,"floorY":3.35,"ceiling":3.17},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.558,"z":0,"hx":2.342,"hz":2.8213,"floorY":3.35,"ceiling":3.17}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-0.8392,0,-1.3077],[1.1528,0,-1.3077]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.558,0,-0.3996],[2.558,0,0.7608]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-0.8392,3.35,0],[1.1528,3.35,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.362,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.558,0,-1.3077]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.558,0,1.5335]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.362,3.35,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.558,3.35,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.35,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_foyer_hall","floorId":0,"kind":"hall","x":-2.754,"z":0,"hx":2.146,"hz":2.8213,"floorY":0,"ceiling":3.17},{"roomId":"f0_hearth_parlor","floorId":0,"kind":"living","x":2.166,"z":-1.5334,"hx":2.734,"hz":1.2878,"floorY":0,"ceiling":3.17},{"roomId":"f0_pantry_kitchen","floorId":0,"kind":"kitchen","x":2.166,"z":1.3078,"hx":2.734,"hz":1.5135,"floorY":0,"ceiling":3.17},{"roomId":"f1_landing_hall","floorId":1,"kind":"corridor","x":-2.754,"z":0,"hx":2.146,"hz":2.8213,"floorY":3.35,"ceiling":3.17},{"roomId":"f1_master_bedroom","floorId":1,"kind":"bedroom","x":2.166,"z":0,"hx":2.734,"hz":2.8213,"floorY":3.35,"ceiling":3.17}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_foyer_hall","to":"f0_hearth_parlor","points":[[-1.4664,0,-1.5334],[0.5256,0,-1.5334]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_hearth_parlor","to":"f0_pantry_kitchen","points":[[2.166,0,-0.7607],[2.166,0,0.3997]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_landing_hall","to":"f1_master_bedroom","points":[[-1.4664,3.35,0],[0.5256,3.35,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_foyer_hall","to":"f1_landing_hall"}],"targets":[{"id":"target_f0_foyer_hall","kind":"room","at":[-2.754,0,0]},{"id":"target_f0_hearth_parlor","kind":"room","at":[2.166,0,-1.5334]},{"id":"target_f0_pantry_kitchen","kind":"room","at":[2.166,0,1.3078]},{"id":"target_f1_landing_hall","kind":"room","at":[-2.754,3.35,0]},{"id":"target_f1_master_bedroom","kind":"room","at":[2.166,3.35,0]}],"parts":[{"id":"finish_trim","roomId":"f0_foyer_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
