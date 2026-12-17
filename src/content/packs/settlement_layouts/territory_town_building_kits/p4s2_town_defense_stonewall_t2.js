/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_defense_stonewall_t2.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c7_town_defense_stonewall_t2` - 青石护城墙 (Bluestone Crenellated Rampart T2).
 *
 * Upgraded Tier-2 territory fortification rampart segment featuring:
 *  1. Ground-flush granite glacis apron (`y = 0..2`, `groundOffsetY = 0`) with
 *     battered outer (+Z) fortification plinth, four stepped stone buttresses,
 *     and a rainwater drainage trough fed by twin carved stone gargoyle spouts.
 *  2. Outer (+Z) bluestone ashlar curtain wall with central arched sally-port
 *     postern entrance, deeply recessed cruciform arrow slits, projecting stone
 *     machicolation corbels, and overhanging crenellated battlements.
 *  3. Inner (-Z) vaulted stone armory alcoves stocked with weapon racks and
 *     munition crates, paired with a continuous solid stone rampart staircase
 *     connecting the courtyard (`0.2m`) to the upper patrol wall-walk (`4.0m`).
 *  4. Central timber-and-stone sentry watch pavilion with pitched slate roof,
 *     glazed lookout windows (`glassPanes`), twin wall-walk iron braziers and
 *     beacon cupola (`emissive_glow`), protective bastion runes (`emissive_rune`),
 *     hanging war banners (`clothParts`), and four local-space kinetic parts.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_town_defense_stonewall_t2';

const VS = 0.1;
const DIM_X = 128;
const DIM_Y = 96;
const DIM_Z = 84;

const OCC_MIN_X = 4;
const OCC_MAX_X = 123;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 79;

const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) / 2; // 64.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) / 2; // 42.0
const CX = 64;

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
const P_LIMESTONE = paint('ashlar', 0xbcb5a6);
const P_LIMESTONE_DK = paint('ashlar', 0x9b9485);
const P_COBBLE = paint('ashlar', 0x7c7a74);
const P_SLATE_ROOF = paint('tile', 0x3a4654);
const P_SLATE_LT = paint('tile', 0x4f5e70);
const P_TIMBER_DK = paint('timber', 0x4f3825);
const P_TIMBER = paint('timber', 0x6e4f34);
const P_TIMBER_LT = paint('timber', 0x8a6645);
const P_IRON_DK = paint('metal', 0x2e333a);
const P_IRON = paint('metal', 0x4b535e);
const P_BRONZE = paint('metal', 0xa67c3b);
const P_BRONZE_BR = paint('metal', 0xd4a44d);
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
  grade: 2,
  plate: 40,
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
    z: toLocalZ(63),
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
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'outer_drainage_trough',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(16), toLocalZ(72)]),
        Object.freeze([toLocalX(112), toLocalZ(72)]),
        Object.freeze([toLocalX(112), toLocalZ(78)]),
        Object.freeze([toLocalX(16), toLocalZ(78)]),
      ]),
      bottomY: toLocalY(1),
      levelY: toLocalY(2.4),
      rimY: toLocalY(3.2),
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'west_gargoyle_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(44), toLocalY(39.5), toLocalZ(68)]),
      receiver: 'outer_drainage_trough',
      landingXZ: Object.freeze([toLocalX(44), toLocalZ(74)]),
      widthM: 0.25,
    }),
    Object.freeze({
      id: 'east_gargoyle_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(84), toLocalY(39.5), toLocalZ(68)]),
      receiver: 'outer_drainage_trough',
      landingXZ: Object.freeze([toLocalX(84), toLocalZ(74)]),
      widthM: 0.25,
    }),
  ]),
});

// ---- Glass Panes (4 recessed sentry pavilion lookout windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(54), toLocalY(50.5), toLocalZ(58.5)]),
    size: Object.freeze([0.8, 0.9]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xaad4ec,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(74), toLocalY(50.5), toLocalZ(58.5)]),
    size: Object.freeze([0.8, 0.9]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xaad4ec,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(54), toLocalY(50.5), toLocalZ(36.5)]),
    size: Object.freeze([0.8, 0.9]),
    rotation: Object.freeze([0, 3.1416, 0]),
    tint: 0xaad4ec,
    opacity: 0.42,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(74), toLocalY(50.5), toLocalZ(36.5)]),
    size: Object.freeze([0.8, 0.9]),
    rotation: Object.freeze([0, 3.1416, 0]),
    tint: 0xaad4ec,
    opacity: 0.42,
  }),
]);

// ---- Cloth Parts (4 territory defense war banners) ----
export const clothParts = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(52), toLocalY(28), toLocalZ(65.5)]),
    size: Object.freeze([0.7, 1.8]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8f2424,
    pin: 'top',
    amplitude: 0.06,
    phase: 0.0,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(76), toLocalY(28), toLocalZ(65.5)]),
    size: Object.freeze([0.7, 1.8]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x8f2424,
    pin: 'top',
    amplitude: 0.06,
    phase: 1.2,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(36), toLocalY(58), toLocalZ(63.5)]),
    size: Object.freeze([0.55, 1.4]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0x264875,
    pin: 'top',
    amplitude: 0.07,
    phase: 2.4,
  }),
  Object.freeze({
    position: Object.freeze([toLocalX(92), toLocalY(58), toLocalZ(63.5)]),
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
    pivot: Object.freeze([toLocalX(58), toLocalY(2), toLocalZ(58)]),
    position: Object.freeze([toLocalX(58), toLocalY(2), toLocalZ(58)]),
    rangeRad: 1.35,
    speed: 1.2,
  }),
  Object.freeze({
    id: 'portcullis_winch_wheel',
    node: 'portcullis_winch_wheel',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(64), toLocalY(49), toLocalZ(43)]),
    position: Object.freeze([toLocalX(64), toLocalY(49), toLocalZ(43)]),
    rangeRad: 3.14,
    speed: 1.1,
  }),
  Object.freeze({
    id: 'watch_bell_clapper',
    node: 'watch_bell_clapper',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(64), toLocalY(59), toLocalZ(59)]),
    position: Object.freeze([toLocalX(64), toLocalY(59), toLocalZ(59)]),
    rangeRad: 0.35,
    speed: 2.1,
  }),
  Object.freeze({
    id: 'sentry_weathervane',
    node: 'sentry_weathervane',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(64), toLocalY(82), toLocalZ(47)]),
    position: Object.freeze([toLocalX(64), toLocalY(82), toLocalZ(47)]),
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
    makeSocket('sock_sally_port_door', toLocalX(64), toLocalY(2), toLocalZ(70), toLocalX(64), toLocalY(2), toLocalZ(63), toLocalX(64), toLocalY(2), toLocalZ(72), 'sally_port_gate_leaf'),
    makeSocket('sock_winch_control', toLocalX(64), toLocalY(40), toLocalZ(47), toLocalX(64), toLocalY(40), toLocalZ(44), toLocalX(64), toLocalY(40), toLocalZ(49), 'portcullis_winch_wheel'),
    makeSocket('sock_drainage_trough', toLocalX(44), toLocalY(2), toLocalZ(79), toLocalX(44), toLocalY(2), toLocalZ(76), toLocalX(44), toLocalY(2), toLocalZ(79)),
    makeSocket('sock_armory_rack', toLocalX(28), toLocalY(2), toLocalZ(26), toLocalX(28), toLocalY(2), toLocalZ(32), toLocalX(28), toLocalY(2), toLocalZ(24)),
    makeSocket('sock_sentry_bench', toLocalX(52), toLocalY(40), toLocalZ(45), toLocalX(52), toLocalY(40), toLocalZ(42), toLocalX(52), toLocalY(40), toLocalZ(46)),
    makeSocket('sock_watch_brazier', toLocalX(24), toLocalY(40), toLocalZ(52), toLocalX(22), toLocalY(40), toLocalZ(56), toLocalX(25), toLocalY(40), toLocalZ(50)),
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
      at: Object.freeze([toLocalX(64), toLocalY(12), toLocalZ(63)]),
    }),
    Object.freeze({
      id: 'port_winch_control',
      kind: 'control',
      socket: 'sock_winch_control',
      node: 'portcullis_winch_wheel',
      at: Object.freeze([toLocalX(64), toLocalY(49), toLocalZ(43)]),
    }),
    Object.freeze({
      id: 'port_drainage_water',
      kind: 'water',
      socket: 'sock_drainage_trough',
      at: Object.freeze([toLocalX(44), toLocalY(2.4), toLocalZ(75)]),
    }),
    Object.freeze({
      id: 'port_armory_workstation',
      kind: 'counter',
      socket: 'sock_armory_rack',
      at: Object.freeze([toLocalX(28), toLocalY(10), toLocalZ(34)]),
    }),
    Object.freeze({
      id: 'port_sentry_seat',
      kind: 'seat',
      socket: 'sock_sentry_bench',
      at: Object.freeze([toLocalX(52), toLocalY(44), toLocalZ(41)]),
    }),
    Object.freeze({
      id: 'port_brazier_light',
      kind: 'light',
      socket: 'sock_watch_brazier',
      at: Object.freeze([toLocalX(20), toLocalY(50), toLocalZ(58)]),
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
  const sg = new VoxelCraftGrid(14, 22, 4, { voxelSizeMeters: VS });
  sg.box(1, 0, 1, 12, 19, 2, P_TIMBER_DK, 'wood_planks');
  sg.box(1, 4, 0, 12, 5, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 14, 0, 12, 15, 3, P_IRON_DK, 'forged_metal');
  sg.box(10, 9, 0, 11, 10, 3, P_BRONZE_BR, 'forged_metal');
  // Width is 12 voxels (1.2m), centered at 0 by meshWithBakedAO -> shift +0.6m so hinge sits at x=0
  return meshLocalGrid(sg, lodStep, 0.6, 0, 0);
}

function buildPortcullisWinchWheelBuffers(lodStep) {
  const sg = new VoxelCraftGrid(11, 11, 4, { voxelSizeMeters: VS });
  const cx = 5;
  const cy = 5;
  for (let x = 1; x <= 9; x++) {
    for (let y = 1; y <= 9; y++) {
      const d = Math.hypot(x - cx, y - cy);
      if ((d >= 3.2 && d <= 4.3) || Math.abs(x - cx) <= 0.5 || Math.abs(y - cy) <= 0.5) {
        if (d <= 4.3) sg.set(x, y, 2, P_IRON(x, y, 2), 'forged_metal');
      }
    }
  }
  sg.box(cx - 1, cy - 1, 0, cx + 1, cy + 1, 2, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.45, 0);
}

function buildWatchBellClapperBuffers(lodStep) {
  // Hanging bronze alarm bell: pivot at top y = 0, body hangs down to y = -0.7m
  const sg = new VoxelCraftGrid(8, 8, 8, { voxelSizeMeters: VS });
  sg.box(3, 6, 3, 4, 7, 4, P_IRON_DK, 'forged_metal');
  sg.box(2, 3, 2, 5, 5, 5, P_BRONZE, 'forged_metal');
  sg.box(1, 1, 1, 6, 2, 6, P_BRONZE_BR, 'forged_metal');
  sg.box(3, 0, 3, 4, 1, 4, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.7, 0);
}

function buildSentryWeathervaneBuffers(lodStep) {
  const sg = new VoxelCraftGrid(15, 8, 4, { voxelSizeMeters: VS });
  const cx = 7;
  const cz = 2;
  sg.box(cx, 0, cz, cx, 6, cz, P_IRON_DK, 'forged_metal');
  sg.box(2, 4, cz, 12, 4, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(10, 3, cz, 13, 5, cz, P_BRONZE_BR, 'forged_metal');
  sg.box(1, 3, cz, 3, 6, cz, P_BRONZE, 'forged_metal');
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
      position: [toLocalX(58), toLocalY(2), toLocalZ(58)],
      pivot: [toLocalX(58), toLocalY(2), toLocalZ(58)],
      rotation: [0, 0, 0],
      buffers: buildSallyPortGateLeafBuffers(lodStep),
    },
    {
      name: 'portcullis_winch_wheel',
      isBone: true,
      position: [toLocalX(64), toLocalY(49), toLocalZ(43)],
      pivot: [toLocalX(64), toLocalY(49), toLocalZ(43)],
      rotation: [0, 0, 0],
      buffers: buildPortcullisWinchWheelBuffers(lodStep),
    },
    {
      name: 'watch_bell_clapper',
      isBone: true,
      position: [toLocalX(64), toLocalY(59), toLocalZ(59)],
      pivot: [toLocalX(64), toLocalY(59), toLocalZ(59)],
      rotation: [0, 0, 0],
      buffers: buildWatchBellClapperBuffers(lodStep),
    },
    {
      name: 'sentry_weathervane',
      isBone: true,
      position: [toLocalX(64), toLocalY(82), toLocalZ(47)],
      pivot: [toLocalX(64), toLocalY(82), toLocalZ(47)],
      rotation: [0, 0, 0],
      buffers: buildSentryWeathervaneBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptBluestoneRampartT2(g) {
  // 1. Ground-flush Cobblestone Courtyard & Outer Glacis Base (y = 0..1, exact x=4..123, z=4..79)
  for (let x = OCC_MIN_X; x <= OCC_MAX_X; x++) {
    for (let z = OCC_MIN_Z; z <= OCC_MAX_Z; z++) {
      const isBorder = x <= OCC_MIN_X + 2 || x >= OCC_MAX_X - 2 || z <= OCC_MIN_Z + 2 || z >= OCC_MAX_Z - 2;
      const inTrough = x >= 16 && x <= 112 && z >= 72 && z <= 78;
      let fn = P_COBBLE;
      if (isBorder) fn = P_BLUESTONE_DK;
      else if (inTrough) fn = P_BLUESTONE_DK;
      else if (((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0) fn = P_BLUESTONE_LT;
      g.set(x, 0, z, fn(x, 0, z), 'stone_masonry');
      if (!inTrough || z === 72 || z === 78 || x === 16 || x === 112) {
        g.set(x, 1, z, fn(x, 1, z), 'stone_masonry');
      }
    }
  }
  // Outer drainage trough low curb (y = 2..3) & water surface (y = 2)
  g.box(15, 2, 71, 113, 3, 72, P_BLUESTONE, 'stone_masonry');
  g.box(15, 2, 78, 113, 3, 79, P_BLUESTONE, 'stone_masonry');
  g.box(15, 2, 72, 16, 3, 78, P_BLUESTONE, 'stone_masonry');
  g.box(112, 2, 72, 113, 3, 78, P_BLUESTONE, 'stone_masonry');
  // Causeway bridge slab over the drainage trough in front of the +Z sally-port (x = 57..71)
  g.box(57, 1, 65, 71, 3, 79, P_LIMESTONE, 'stone_masonry');
  g.box(57, 2, 72, 58, 4, 79, P_BLUESTONE_DK, 'stone_masonry');
  g.box(70, 2, 72, 71, 4, 79, P_BLUESTONE_DK, 'stone_masonry');
  // Water surface inside trough on west and east sides of causeway
  for (let x = 17; x <= 111; x++) {
    if (x >= 57 && x <= 71) continue;
    for (let z = 73; z <= 77; z++) {
      const foam = (Math.abs(x - 44) <= 2 || Math.abs(x - 84) <= 2) && z <= 75;
      g.set(x, 2, z, (foam ? P_WATER_FM : P_WATER)(x, 2, z), 'water_surface');
    }
  }

  // 2. Battered Granite Glacis Apron along outer +Z base (y = 2..12)
  for (let y = 2; y <= 12; y++) {
    const zMax = 69 - Math.floor((y - 2) * 0.45);
    g.box(6, y, 63, 121, y, zMax, y <= 5 ? P_BLUESTONE_DK : P_BLUESTONE, 'stone_masonry');
  }

  // 3. Main Bluestone Ashlar Curtain Wall (x = 6..121, z = 44..63, y = 2..39)
  for (let x = 6; x <= 121; x++) {
    for (let z = 44; z <= 63; z++) {
      for (let y = 2; y <= 39; y++) {
        const isCourse = y === 14 || y === 28 || y === 38;
        const isCorner = x <= 9 || x >= 118;
        const fn = isCourse ? P_LIMESTONE : (isCorner ? P_BLUESTONE_LT : (y < 14 ? P_BLUESTONE_DK : P_BLUESTONE));
        g.set(x, y, z, fn(x, y, z), 'stone_masonry');
      }
    }
  }

  // Carve central +Z Sally-Port Archway Passage (x = 58..70, z = 44..69, y = 2..24)
  for (let x = 58; x <= 70; x++) {
    for (let y = 2; y <= 24; y++) {
      const dx = x - CX;
      const inArch = y <= 18 || (dx * dx + (y - 18) * (y - 18) <= 36);
      if (!inArch) continue;
      for (let z = 44; z <= 69; z++) {
        g.clear(x, y, z);
      }
    }
  }
  // Limestone voussoir arch ring & iron portcullis teeth on +Z sally-port face
  for (let x = 55; x <= 73; x++) {
    for (let y = 2; y <= 27; y++) {
      const dx = x - CX;
      const d = Math.hypot(dx, Math.max(0, y - 18));
      if (d >= 6.0 && d <= 8.2 && (y >= 18 || Math.abs(dx) >= 6)) {
        g.box(x, y, 62, x, y, 65, P_LIMESTONE, 'stone_masonry');
        g.box(x, y, 43, x, y, 45, P_LIMESTONE_DK, 'stone_masonry');
      }
    }
  }
  // Raised iron portcullis grille teeth at top of sally-port arch (y = 20..23, z = 61)
  for (let px = 59; px <= 69; px += 2) {
    g.box(px, 20, 61, px, 23, 61, P_IRON_DK, 'forged_metal');
  }
  g.box(58, 22, 61, 70, 22, 61, P_IRON_DK, 'forged_metal');
  // Twin glowing storm lanterns flanking the +Z sally-port (x = 53, 75, y = 18..22, z = 65..67)
  for (const lx of [53, 75]) {
    g.box(lx, 17, 64, lx + 1, 18, 66, P_IRON_DK, 'forged_metal');
    g.box(lx, 19, 65, lx + 1, 21, 66, P_LANTERN_GLOW, 'emissive_glow');
    g.box(lx, 22, 65, lx + 1, 22, 66, P_IRON, 'forged_metal');
  }

  // 4. Four Heavy Stepped Defensive Buttresses on +Z face (x = 15, 44, 84, 113)
  for (const bx of [15, 44, 84, 113]) {
    g.box(bx - 3, 2, 63, bx + 3, 14, 71, P_BLUESTONE_DK, 'stone_masonry');
    g.box(bx - 3, 15, 63, bx + 3, 26, 69, P_BLUESTONE, 'stone_masonry');
    g.box(bx - 2, 27, 63, bx + 2, 36, 67, P_BLUESTONE_LT, 'stone_masonry');
    g.box(bx - 2, 37, 63, bx + 2, 38, 67, P_LIMESTONE, 'stone_masonry');
  }

  // Cruciform Arrow Slits on outer +Z bays (x = 30, 98, y = 18..31)
  for (const ax of [30, 98]) {
    g.box(ax - 1, 18, 60, ax + 1, 31, 64, P_BLUESTONE_DK, 'stone_masonry');
    g.clear(ax, 19, 61);
    for (let y = 19; y <= 30; y++) {
      g.clear(ax, y, 62);
      g.clear(ax, y, 63);
    }
    for (let dx = -2; dx <= 2; dx++) {
      g.clear(ax + dx, 25, 62);
      g.clear(ax + dx, 25, 63);
    }
    // Glowing protective bastion rune inset above each arrow slit (2x2x2)
    g.box(ax - 1, 33, 63, ax, 34, 64, P_RUNE_GLOW, 'emissive_rune');
  }

  // Twin Carved Stone Gargoyle Drainage Spouts & Continuous Rainwater Streams (x = 44, 84)
  for (const sx of [44, 84]) {
    g.box(sx - 1, 38, 63, sx + 1, 40, 68, P_LIMESTONE, 'stone_masonry');
    g.clear(sx, 39, 68);
    for (let t = 0; t <= 24; t++) {
      const frac = t / 24;
      const z = Math.round(68 + frac * 6);
      const y = Math.round(39 - frac * frac * 37);
      g.box(sx, Math.max(2, y - 5), z, sx, y, z, P_WATER_FM, 'water_surface');
    }
  }

  // 5. Inner (-Z) Vaulted Stone Armory Alcoves (x = 10..56, z = 30..44, y = 2..39)
  g.box(10, 2, 30, 56, 39, 44, P_BLUESTONE, 'stone_masonry');
  for (const alcX of [22, 44]) {
    for (let dx = -7; dx <= 7; dx++) {
      for (let y = 2; y <= 24; y++) {
        const inVault = y <= 17 || (dx * dx + (y - 17) * (y - 17) <= 49);
        if (!inVault) continue;
        for (let z = 30; z <= 41; z++) {
          g.clear(alcX + dx, y, z);
        }
      }
    }
    for (let dx = -8; dx <= 8; dx++) {
      for (let y = 17; y <= 26; y++) {
        const d = Math.hypot(dx, y - 17);
        if (d >= 7.0 && d <= 8.5) {
          g.set(alcX + dx, y, 30, P_LIMESTONE(alcX + dx, y, 30), 'stone_masonry');
        }
      }
    }
    // Munition crates & spear rack inside each alcove
    g.box(alcX - 5, 2, 35, alcX - 1, 6, 39, P_TIMBER, 'wood_planks');
    g.box(alcX - 5, 4, 35, alcX - 1, 4, 39, P_IRON_DK, 'forged_metal');
    g.box(alcX + 2, 2, 36, alcX + 5, 3, 39, P_TIMBER_DK, 'wood_planks');
    for (let sp = 2; sp <= 5; sp += 2) {
      g.box(alcX + sp, 4, 38, alcX + sp, 14, 38, P_TIMBER_LT, 'wood_planks');
      g.box(alcX + sp, 15, 38, alcX + sp, 17, 38, P_IRON, 'forged_metal');
    }
  }

  // 6. Inner (-Z) Continuous Solid Stone Rampart Staircase (x = 74..116, z = 26..43, y = 2..40)
  for (let x = 74; x <= 116; x++) {
    const stepY = Math.min(40, Math.max(2, 2 + (114 - x)));
    g.box(x, 2, 26, x, stepY, 43, P_BLUESTONE, 'stone_masonry');
    g.box(x, stepY, 27, x, stepY, 42, P_LIMESTONE, 'stone_masonry');
    g.box(x, stepY + 1, 26, x, Math.min(46, stepY + 6), 27, P_BLUESTONE_LT, 'stone_masonry');
    g.set(x, Math.min(47, stepY + 7), 26, P_LIMESTONE(x, stepY + 7, 26), 'stone_masonry');
  }
  // Decorative vaulted under-stair storage arch (x = 80..94, y = 2..15, z = 26..35)
  for (let dx = -6; dx <= 6; dx++) {
    for (let y = 2; y <= 15; y++) {
      if (y > 9 && dx * dx + (y - 9) * (y - 9) > 36) continue;
      for (let z = 26; z <= 35; z++) {
        g.clear(86 + dx, y, z);
      }
    }
  }
  g.box(116, 2, 26, 118, 9, 28, P_BLUESTONE_LT, 'stone_masonry');
  g.box(116, 10, 26, 118, 11, 28, P_LIMESTONE, 'stone_masonry');

  // 7. Upper Patrol Wall-Walk Deck (y = 39..40), Machicolations & Crenellated Battlements
  for (let cx = 8; cx <= 118; cx += 6) {
    g.box(cx, 38, 64, cx + 2, 40, 66, P_BLUESTONE_DK, 'stone_masonry');
    g.box(cx, 39, 66, cx + 2, 40, 67, P_LIMESTONE_DK, 'stone_masonry');
  }
  for (let x = 6; x <= 121; x++) {
    for (let z = 30; z <= 66; z++) {
      if (x >= 77 && z <= 43) continue;
      const isBand = z === 30 || z === 66 || (x % 8 === 0);
      const fn = isBand ? P_LIMESTONE : (((Math.floor(x / 4) + Math.floor(z / 4)) & 1) === 0 ? P_COBBLE : P_BLUESTONE_LT);
      g.set(x, 39, z, P_BLUESTONE_DK(x, 39, z), 'stone_masonry');
      g.set(x, 40, z, fn(x, 40, z), 'stone_masonry');
    }
  }

  // Overhanging +Z Crenellated Battlement Parapet (z = 63..67, y = 41..55)
  g.box(6, 41, 63, 121, 46, 67, P_BLUESTONE, 'stone_masonry');
  g.box(6, 47, 63, 121, 47, 67, P_LIMESTONE_DK, 'stone_masonry');
  for (let m = 0; m < 7; m++) {
    const mx0 = 7 + m * 17;
    const mx1 = Math.min(120, mx0 + 10);
    g.box(mx0, 48, 63, mx1, 53, 67, P_BLUESTONE_LT, 'stone_masonry');
    g.box(mx0 - 1, 54, 62, mx1 + 1, 55, 68, P_LIMESTONE, 'stone_masonry');
    const midM = Math.floor((mx0 + mx1) / 2);
    g.box(midM, 49, 63, midM, 52, 67, P_BLUESTONE_DK, 'stone_masonry');
    g.clear(midM, 50, 64);
    g.clear(midM, 50, 65);
    g.clear(midM, 50, 66);
    g.clear(midM, 51, 64);
    g.clear(midM, 51, 65);
    g.clear(midM, 51, 66);
  }
  // Inner (-Z) low safety parapet along west half (x = 6..74, z = 30..32, y = 41..47)
  g.box(6, 41, 30, 74, 46, 32, P_BLUESTONE, 'stone_masonry');
  g.box(6, 47, 30, 74, 47, 32, P_LIMESTONE, 'stone_masonry');

  // Side Wall-Walk Connection Archways at West (x = 6..9) and East (x = 118..121) ends
  for (const ex of [6, 118]) {
    g.box(ex, 41, 44, ex + 3, 55, 48, P_BLUESTONE_LT, 'stone_masonry');
    g.box(ex, 41, 60, ex + 3, 55, 63, P_BLUESTONE_LT, 'stone_masonry');
    g.box(ex, 55, 44, ex + 3, 58, 63, P_LIMESTONE, 'stone_masonry');
  }

  // Twin Wall-Walk Wrought-Iron Watch Braziers (x = 20, 108, z = 58, y = 41..51)
  for (const bx of [20, 108]) {
    g.box(bx - 2, 41, 56, bx + 2, 44, 60, P_BLUESTONE_DK, 'stone_masonry');
    g.box(bx - 1, 45, 57, bx + 1, 47, 59, P_IRON_DK, 'forged_metal');
    g.box(bx - 2, 48, 56, bx + 2, 49, 60, P_IRON, 'forged_metal');
    g.box(bx - 1, 49, 57, bx + 1, 51, 59, P_BRAZIER_GLOW, 'emissive_glow');
  }

  // Tall War Banner Poles flanking the sentry shelter (x = 36, 92, z = 62)
  for (const px of [36, 92]) {
    g.box(px, 41, 62, px, 68, 62, P_IRON_DK, 'forged_metal');
    g.box(px, 69, 62, px, 70, 62, P_BRONZE_BR, 'forged_metal');
    g.box(px - 2, 66, 62, px + 2, 66, 63, P_IRON, 'forged_metal');
  }

  // 8. Central Timber-and-Stone Watch Shelter / Sentry Pavilion (x = 48..80, z = 36..58, y = 41..82)
  for (const sx of [48, 80]) {
    for (const sz of [36, 58]) {
      g.box(sx - 1, 41, sz - 1, sx + 1, 47, sz + 1, P_BLUESTONE_LT, 'stone_masonry');
      g.box(sx - 1, 48, sz - 1, sx + 1, 60, sz + 1, P_TIMBER_DK, 'wood_planks');
    }
  }
  for (const sz of [36, 58]) {
    g.box(49, 41, sz, 79, 46, sz, P_BLUESTONE, 'stone_masonry');
    g.box(49, 47, sz, 79, 60, sz, P_TIMBER, 'wood_planks');
    for (const wx of [54, 74]) {
      for (let x = wx - 3; x <= wx + 3; x++) {
        for (let y = 47; y <= 54; y++) {
          g.clear(x, y, sz);
        }
      }
      g.box(wx - 4, 46, sz - 1, wx + 4, 46, sz + 1, P_LIMESTONE, 'stone_masonry');
      g.box(wx - 4, 55, sz - 1, wx + 4, 55, sz + 1, P_TIMBER_DK, 'wood_planks');
    }
  }
  for (let x = 61; x <= 67; x++) {
    for (let y = 48; y <= 57; y++) {
      g.clear(x, y, 58);
    }
  }
  g.box(49, 41, 39, 56, 44, 42, P_TIMBER_LT, 'wood_planks');
  g.box(61, 41, 40, 67, 48, 42, P_TIMBER_DK, 'wood_planks');
  g.box(62, 48, 41, 66, 50, 42, P_IRON_DK, 'forged_metal');

  // Pitched Slate-Shingle Hip Roof (y = 60..75)
  for (let dy = 0; dy <= 14; dy++) {
    const x0 = 45 + Math.round(dy * 1.15);
    const x1 = 83 - Math.round(dy * 1.15);
    const z0 = 33 + Math.round(dy * 0.85);
    const z1 = 61 - Math.round(dy * 0.85);
    if (x0 > x1 || z0 > z1) break;
    const fn = (dy & 1) === 0 ? P_SLATE_ROOF : P_SLATE_LT;
    g.box(x0, 60 + dy, z0, x1, 60 + dy, z1, fn, 'stone_masonry');
  }
  // Bronze ridge beam & Lookout Beacon Cupola (x = 61..67, z = 44..50, y = 74..82)
  g.box(58, 74, 46, 70, 75, 48, P_BRONZE, 'forged_metal');
  for (const cx of [62, 66]) {
    for (const cz of [45, 49]) {
      g.box(cx, 75, cz, cx, 80, cz, P_IRON_DK, 'forged_metal');
    }
  }
  g.box(63, 76, 46, 65, 79, 48, P_LANTERN_GLOW, 'emissive_glow');
  g.box(61, 80, 44, 67, 81, 50, P_BRONZE_BR, 'forged_metal');
  g.box(63, 82, 46, 65, 82, 48, P_BRONZE, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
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
    waterLayout,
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
  waterLayout,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  glassPanes,
  clothParts,
  build,
  buildVisual,
});
