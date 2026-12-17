/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_waterwheel_master_smithy.js
 * Phase 4 (Wave P4B08 Seat neon04) Building Upgrade Module:
 * `c9_fpt_waterwheel_master_smithy` (Waterwheel Master Blacksmith Forge / 水轮大匠铁坊)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_fpt_waterwheel_master_smithy';

const VS = 0.1; // 0.10m per voxel -> 12.4m x 11.5m x 10.8m Freeport waterwheel smithy
const DIM_X = 132;
const DIM_Y = 120;
const DIM_Z = 116;

// Exact symmetric occupied outer bounds: x = 4..127, y = 0..114, z = 4..111
const OCC_MIN_X = 4;
const OCC_MAX_X = 127;
const OCC_MIN_Z = 4;
const OCC_MAX_Z = 111;
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5; // 66.0
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5; // 58.0

const DECK1_Y = 6;
const FLOOR2_Y = 40;
const PLATE_Y = 68;

const toLX = (gx) => +((gx - CENTER_X) * VS).toFixed(4);
const toLY = (gy) => +(gy * VS).toFixed(4);
const toLZ = (gz) => +((gz - CENTER_Z) * VS).toFixed(4);

// ---- Palette (Freeport artisan terracotta, warm stucco, dark forged timber, firebrick, ember glow) ----
const PAL = Object.freeze({
  basalt: 0x545963,
  basaltDark: 0x3b3f47,
  ashlar: 0x8f8b80,
  ashlarLight: 0xb0aba0,
  stucco: 0xe6dac4,
  stuccoShade: 0xd0c1a8,
  firebrick: 0x9b4432,
  firebrickDark: 0x733022,
  terracotta: 0xb85236,
  terracottaLight: 0xd06a48,
  terracottaDark: 0x8e3a24,
  timber: 0x6b472b,
  timberDark: 0x4c311d,
  oakFloor: 0x9c7248,
  iron: 0x32363e,
  ironLight: 0x525864,
  bronze: 0xc99638,
  waterDeep: 0x24748c,
  waterBright: 0x44a6c0,
  waterFoam: 0x92dfe8,
  forgeEmber: 0xff7828,
  forgeCore: 0xffd25a,
  bannerRed: 0xa63228,
  bannerGold: 0xdca636,
});

const P_BASALT = paint('ashlar', PAL.basalt);
const P_BASALT_DK = paint('ashlar', PAL.basaltDark);
const P_ASHLAR = paint('ashlar', PAL.ashlar);
const P_ASHLAR_LT = paint('ashlar', PAL.ashlarLight);
const P_STUCCO = paint('plaster', PAL.stucco);
const P_STUCCO_SH = paint('plaster', PAL.stuccoShade);
const P_BRICK = paint('ashlar', PAL.firebrick);
const P_BRICK_DK = paint('ashlar', PAL.firebrickDark);
const P_TERRA = paint('tile', PAL.terracotta);
const P_TERRA_LT = paint('tile', PAL.terracottaLight);
const P_TERRA_DK = paint('tile', PAL.terracottaDark);
const P_TIMBER = paint('timber', PAL.timber);
const P_TIMBER_DK = paint('timber', PAL.timberDark);
const P_FLOOR = paint('timber', PAL.oakFloor);
const P_IRON = paint('metal', PAL.iron);
const P_IRON_LT = paint('metal', PAL.ironLight);
const P_BRONZE = paint('metal', PAL.bronze);
const P_WATER_DP = paint('silk', PAL.waterDeep);
const P_WATER_BR = paint('silk', PAL.waterBright);
const P_WATER_FM = paint('silk', PAL.waterFoam);
const P_EMBER = paint('metal', PAL.forgeEmber);
const P_CORE = paint('metal', PAL.forgeCore);

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: 26,
  b: 118,
  c: 18,
  d: 90,
  mid: 72,
  grade: DECK1_Y,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'waterwheel_master_smithy',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: DECK1_Y,
  plate: PLATE_Y,
  plan: Object.freeze([26, 118, 18, 90]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.4, 2.8]),
  door: Object.freeze({
    face: 'front',
    x: toLX(68),
    y: toLY(DECK1_Y + 1),
    z: toLZ(90),
    widthMeters: 3.0,
    heightMeters: 3.2,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_blast_forge_hall',
      name: '一层高炉精锻大厅',
      story: 1,
      floorY: toLY(DECK1_Y + 1),
      ceilingY: toLY(FLOOR2_Y - 1),
      bounds: Object.freeze({
        minX: toLX(30),
        maxX: toLX(114),
        minZ: toLZ(22),
        maxZ: toLZ(86),
      }),
    }),
    Object.freeze({
      id: 'upper_armory_drafting_loft',
      name: '二层甲叶纹饰与蓝图阁楼',
      story: 2,
      floorY: toLY(FLOOR2_Y + 1),
      ceilingY: toLY(PLATE_Y - 1),
      bounds: Object.freeze({
        minX: toLX(30),
        maxX: toLX(114),
        minZ: toLZ(22),
        maxZ: toLZ(86),
      }),
    }),
  ]),
});

// ---- Static top-level waterLayout v2 (West millrace canal + headrace flume pour + porch quench trough) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'millrace_canal_pool',
      outlineXZ: Object.freeze([
        Object.freeze([toLX(8), toLZ(10)]),
        Object.freeze([toLX(22), toLZ(10)]),
        Object.freeze([toLX(22), toLZ(104)]),
        Object.freeze([toLX(8), toLZ(104)]),
      ]),
      bottomY: 0.2,
      levelY: 0.55,
      rimY: 0.8,
      waveM: 0.03,
    }),
    Object.freeze({
      id: 'quench_trough_pool',
      outlineXZ: Object.freeze([
        Object.freeze([toLX(92), toLZ(94)]),
        Object.freeze([toLX(104), toLZ(94)]),
        Object.freeze([toLX(104), toLZ(102)]),
        Object.freeze([toLX(92), toLZ(102)]),
      ]),
      bottomY: 0.7,
      levelY: 1.05,
      rimY: 1.2,
      waveM: 0.015,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'headrace_flume_pour',
      kind: 'pour',
      source: Object.freeze([toLX(15), 5.35, toLZ(38)]),
      receiver: 'millrace_canal_pool',
      landingXZ: Object.freeze([toLX(15), toLZ(56)]),
      widthM: 0.65,
    }),
    Object.freeze({
      id: 'quench_tap_pour',
      kind: 'pour',
      source: Object.freeze([toLX(98), 1.45, toLZ(92)]),
      receiver: 'quench_trough_pool',
      landingXZ: Object.freeze([toLX(98), toLZ(97)]),
      widthM: 0.16,
    }),
  ]),
});

// ---- Static top-level kineticParts (4 local-space mechanisms, ZERO double-offset!) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'smithy_waterwheel',
    node: 'smithy_waterwheel',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(15), toLY(32), toLZ(56)]),
    position: Object.freeze([toLX(15), toLY(32), toLZ(56)]),
    speed: 0.55,
  }),
  Object.freeze({
    id: 'smithy_trip_hammer',
    node: 'smithy_trip_hammer',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(40), toLY(18), toLZ(96)]),
    position: Object.freeze([toLX(40), toLY(18), toLZ(96)]),
    rangeRad: 0.35,
    speed: 1.6,
  }),
  Object.freeze({
    id: 'smithy_door_left',
    node: 'smithy_door_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(55), toLY(DECK1_Y + 1), toLZ(90)]),
    position: Object.freeze([toLX(55), toLY(DECK1_Y + 1), toLZ(90)]),
    rangeRad: 1.45,
    speed: 0.95,
  }),
  Object.freeze({
    id: 'smithy_guild_sign',
    node: 'smithy_guild_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(108), toLY(46), toLZ(95)]),
    position: Object.freeze([toLX(108), toLY(46), toLZ(95)]),
    rangeRad: 0.14,
    speed: 1.1,
  }),
]);

// ---- Static top-level glassPanes (10 mullioned forge & loft windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(40), toLY(22), toLZ(90)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd890, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(100), toLY(22), toLZ(90)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd890, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(44), toLY(54), toLZ(90)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(72), toLY(54), toLZ(90)]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(100), toLY(54), toLZ(90)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(118), toLY(22), toLZ(42)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffd890, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(118), toLY(22), toLZ(68)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffd890, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(118), toLY(54), toLZ(42)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(118), toLY(54), toLZ(68)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(72), toLY(54), toLZ(18)]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe4a8, opacity: 0.44 }),
]);

// ---- Static top-level clothParts (6 Freeport master smithy guild pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(32), toLY(52), toLZ(91.5)]), size: Object.freeze([0.7, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLX(112), toLY(52), toLZ(91.5)]), size: Object.freeze([0.7, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.9 }),
  Object.freeze({ position: Object.freeze([toLX(119.5), toLY(52), toLZ(30)]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 1.8 }),
  Object.freeze({ position: Object.freeze([toLX(119.5), toLY(52), toLZ(80)]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 2.7 }),
  Object.freeze({ position: Object.freeze([toLX(60), toLY(52), toLZ(16.5)]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 3.6 }),
  Object.freeze({ position: Object.freeze([toLX(84), toLY(52), toLZ(16.5)]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 4.5 }),
]);

// ---- Static top-level furnishingMeta & atomicSpec v1 ----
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
  storageProfile: Object.freeze({ slots: 20 }),
  interactionSockets: Object.freeze([
    makeSocket('sock_smithy_door', toLX(68), toLY(DECK1_Y + 1), toLZ(98), toLX(62), toLY(DECK1_Y + 1), toLZ(91), toLX(68), toLY(DECK1_Y + 1), toLZ(100), 'smithy_door_left'),
    makeSocket('sock_trip_hammer', toLX(50), toLY(DECK1_Y + 1), toLZ(102), toLX(45), toLY(DECK1_Y + 1), toLZ(97), toLX(52), toLY(DECK1_Y + 1), toLZ(104), 'smithy_trip_hammer'),
    makeSocket('sock_master_anvil', toLX(72), toLY(DECK1_Y + 1), toLZ(104), toLX(72), toLY(DECK1_Y + 1), toLZ(98), toLX(72), toLY(DECK1_Y + 1), toLZ(106)),
    makeSocket('sock_ingot_rack', toLX(58), toLY(DECK1_Y + 1), toLZ(60), toLX(50), toLY(DECK1_Y + 1), toLZ(54), toLX(60), toLY(DECK1_Y + 1), toLZ(62)),
    makeSocket('sock_quench_trough', toLX(98), toLY(DECK1_Y + 1), toLZ(106), toLX(98), toLY(DECK1_Y + 1), toLZ(102), toLX(98), toLY(DECK1_Y + 1), toLZ(108)),
    makeSocket('sock_forge_hearth', toLX(50), toLY(DECK1_Y + 1), toLZ(38), toLX(48), toLY(DECK1_Y + 1), toLZ(30), toLX(52), toLY(DECK1_Y + 1), toLZ(40)),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_smithy_door',
      kind: 'door',
      socket: 'sock_smithy_door',
      node: 'smithy_door_left',
      at: Object.freeze([toLX(55), toLY(DECK1_Y + 1), toLZ(90)]),
    }),
    Object.freeze({
      id: 'port_trip_hammer',
      kind: 'control',
      socket: 'sock_trip_hammer',
      node: 'smithy_trip_hammer',
      at: Object.freeze([toLX(40), toLY(18), toLZ(96)]),
    }),
    Object.freeze({
      id: 'port_master_anvil',
      kind: 'counter',
      socket: 'sock_master_anvil',
      at: Object.freeze([toLX(72), toLY(13), toLZ(96)]),
    }),
    Object.freeze({
      id: 'port_ingot_rack',
      kind: 'storage',
      socket: 'sock_ingot_rack',
      at: Object.freeze([toLX(48), toLY(14), toLZ(52)]),
      accepts: Object.freeze(['ingot', 'ore', 'weapon', 'armor']),
      slots: 20,
    }),
    Object.freeze({
      id: 'port_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toLX(98), 1.05, toLZ(98)]),
    }),
    Object.freeze({
      id: 'port_forge_hearth',
      kind: 'light',
      socket: 'sock_forge_hearth',
      at: Object.freeze([toLX(48), toLY(18), toLZ(26)]),
    }),
  ]),
});

// ---- Geometry helpers ----
function fixInvertedWinding(node) {
  if (!node) return;
  if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const p = buf?.positions;
      const n = buf?.normals;
      const idx = buf?.indices;
      if (!p || !n || !idx || idx.length < 3) continue;
      for (let t = 0; t + 2 < idx.length; t += 3) {
        const i0 = idx[t];
        const i1 = idx[t + 1];
        const i2 = idx[t + 2];
        const o0 = i0 * 3;
        const o1 = i1 * 3;
        const o2 = i2 * 3;
        const ax = p[o1] - p[o0];
        const ay = p[o1 + 1] - p[o0 + 1];
        const az = p[o1 + 2] - p[o0 + 2];
        const bx = p[o2] - p[o0];
        const by = p[o2 + 1] - p[o0 + 1];
        const bz = p[o2 + 2] - p[o0 + 2];
        const dot = (ay * bz - az * by) * n[o0]
          + (az * bx - ax * bz) * n[o0 + 1]
          + (ax * by - ay * bx) * n[o0 + 2];
        if (dot < 0) {
          idx[t + 1] = i2;
          idx[t + 2] = i1;
        }
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const ch of node.children) fixInvertedWinding(ch);
  }
}

function meshLocalGrid(subGrid, lodStep, originX, originY, originZ) {
  const res = subGrid.meshWithBakedAO({ lodStep });
  const bufs = Array.isArray(res) ? res : (res?.buffers || []);
  for (const b of bufs) {
    if (b && b.materialKey) b.name = b.materialKey;
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += originX;
      pos[i + 1] += originY;
      pos[i + 2] += originZ;
    }
  }
  return bufs;
}

// ---- Build local-space kinetic child meshes (ZERO double-offset!) ----
function buildWaterwheelBuffers(lodStep) {
  // Overshot waterwheel rotating around X axis, centered strictly at (0, 0, 0), outer radius = 2.1m (21 voxels)
  const sg = new VoxelCraftGrid(12, 46, 46, { voxelSizeMeters: VS });
  const cx = 6;
  const cy = 23;
  const cz = 23;
  // Iron hub & central axle boss
  sg.box(1, cy - 3, cz - 3, 10, cy + 3, cz + 3, P_IRON, 'forged_metal');
  sg.box(2, cy - 4, cz - 4, 9, cy + 4, cz + 4, P_BRONZE, 'forged_metal');

  // Outer & inner wooden shroud rims (x = 2..3 and x = 8..9)
  for (let y = 1; y <= 45; y++) {
    for (let z = 1; z <= 45; z++) {
      const d = Math.hypot(y - cy, z - cz);
      if (d >= 16.5 && d <= 21.2) {
        sg.set(2, y, z, P_TIMBER_DK(2, y, z), 'timber_oak');
        sg.set(3, y, z, P_TIMBER(3, y, z), 'timber_oak');
        sg.set(8, y, z, P_TIMBER(8, y, z), 'timber_oak');
        sg.set(9, y, z, P_TIMBER_DK(9, y, z), 'timber_oak');
        // Iron rim tire bands at outer edge
        if (d >= 20.2) {
          sg.set(2, y, z, P_IRON(2, y, z), 'forged_metal');
          sg.set(9, y, z, P_IRON(9, y, z), 'forged_metal');
        }
      }
      // 8 heavy radial spokes connecting hub to rim
      if (d >= 3 && d <= 18) {
        const dy = y - cy;
        const dz = z - cz;
        const onAxis = Math.abs(dy) <= 1 || Math.abs(dz) <= 1;
        const onDiag = Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1;
        if (onAxis || onDiag) {
          sg.set(3, y, z, P_TIMBER(3, y, z), 'timber_oak');
          sg.set(8, y, z, P_TIMBER(8, y, z), 'timber_oak');
        }
      }
    }
  }

  // 12 horizontal wooden water-bucket paddles spanning across x = 3..8 around the rim
  for (let k = 0; k < 12; k++) {
    const ang = (k / 12) * Math.PI * 2;
    for (let r = 17; r <= 21; r++) {
      const py = Math.round(cy + Math.sin(ang) * r);
      const pz = Math.round(cz + Math.cos(ang) * r);
      sg.box(3, py, pz, 8, py, pz, P_FLOOR, 'timber_oak');
    }
  }
  return meshLocalGrid(sg, lodStep, -cx * VS, -cy * VS, -cz * VS);
}

function buildTripHammerBuffers(lodStep) {
  // Oscillating pivoted forge trip-hammer beam + heavy iron hammerhead (pivot at local 0,0,0)
  const sg = new VoxelCraftGrid(20, 10, 6, { voxelSizeMeters: VS });
  sg.box(0, 3, 2, 16, 5, 3, P_TIMBER, 'timber_oak');
  sg.box(1, 2, 1, 3, 6, 4, P_BRONZE, 'forged_metal');
  // Heavy iron hammerhead at tip (x = 13..18)
  sg.box(13, 0, 1, 18, 7, 4, P_IRON, 'forged_metal');
  sg.box(14, 1, 1, 17, 2, 4, P_IRON_LT, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -2 * VS, -4 * VS, -2.5 * VS);
}

function buildForgeDoorLeafBuffers(lodStep) {
  const sg = new VoxelCraftGrid(18, 30, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 1, 15, 28, 2, P_TIMBER_DK, 'timber_oak');
  sg.box(0, 0, 1, 15, 2, 2, P_IRON, 'forged_metal');
  sg.box(0, 13, 1, 15, 15, 2, P_IRON, 'forged_metal');
  sg.box(0, 26, 1, 15, 28, 2, P_IRON, 'forged_metal');
  sg.box(11, 12, 0, 13, 16, 3, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, -1.5 * VS);
}

function buildGuildSignBuffers(lodStep) {
  const sg = new VoxelCraftGrid(12, 12, 4, { voxelSizeMeters: VS });
  sg.box(1, 9, 1, 10, 10, 2, P_IRON, 'forged_metal');
  sg.box(1, 2, 1, 10, 8, 2, P_TIMBER_DK, 'timber_oak');
  // Gilded anvil silhouette in center of signboard
  sg.box(3, 4, 0, 8, 6, 3, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -5.5 * VS, -10.5 * VS, -1.5 * VS);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'smithy_waterwheel',
      isBone: true,
      position: [toLX(15), toLY(32), toLZ(56)],
      pivot: [toLX(15), toLY(32), toLZ(56)],
      rotation: [0, 0, 0],
      buffers: buildWaterwheelBuffers(lodStep),
    },
    {
      name: 'smithy_trip_hammer',
      isBone: true,
      position: [toLX(40), toLY(18), toLZ(96)],
      pivot: [toLX(40), toLY(18), toLZ(96)],
      rotation: [0, 0, 0],
      buffers: buildTripHammerBuffers(lodStep),
    },
    {
      name: 'smithy_door_left',
      isBone: true,
      position: [toLX(55), toLY(DECK1_Y + 1), toLZ(90)],
      pivot: [toLX(55), toLY(DECK1_Y + 1), toLZ(90)],
      rotation: [0, 0, 0],
      buffers: buildForgeDoorLeafBuffers(lodStep),
    },
    {
      name: 'smithy_guild_sign',
      isBone: true,
      position: [toLX(108), toLY(46), toLZ(95)],
      pivot: [toLX(108), toLY(46), toLZ(95)],
      rotation: [0, 0, 0],
      buffers: buildGuildSignBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptWaterwheelSmithy(g) {
  // 1. Foundation Plinth & West Millrace Canal (y = 0..6, flush at y = 0, exact x = 4..127, z = 4..111)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 1, OCC_MAX_Z, P_BASALT_DK, 'stone_masonry');
  g.box(OCC_MIN_X, 2, OCC_MIN_Z, OCC_MAX_X, DECK1_Y, OCC_MAX_Z, P_ASHLAR, 'stone_masonry');

  // Carve recessed West millrace canal (x = 8..22, z = 10..104, bed at y = 2, water at y = 5)
  g.clearBox(8, 2, 10, 22, DECK1_Y + 1, 104);
  g.box(8, 2, 10, 22, 2, 104, P_BASALT_DK, 'stone_masonry');
  for (let x = 8; x <= 22; x++) {
    for (let z = 10; z <= 104; z++) {
      const foam = (z >= 48 && z <= 64) || x <= 9 || x >= 21;
      const fn = foam ? P_WATER_FM : ((x + z) % 5 === 0 ? P_WATER_BR : P_WATER_DP);
      g.set(x, 5, z, fn(x, 5, z), 'water_surface');
    }
  }
  // Stone canal curb walls & low timber footbridge over South end of millrace
  g.box(5, 2, 8, 7, 8, 106, P_ASHLAR_LT, 'stone_masonry');
  g.box(23, 2, 8, 25, 8, 106, P_ASHLAR_LT, 'stone_masonry');

  // Heavy iron waterwheel drive axle shaft projecting from West stone wall (x = 15..28, y = 31..33, z = 55..57)
  g.box(14, 31, 55, 28, 33, 57, P_IRON, 'forged_metal');
  // Outer stone bearing pier supporting the West end of the waterwheel axle (x = 6..10, y = 2..36, z = 53..59)
  g.box(6, 2, 53, 10, 35, 59, P_ASHLAR, 'stone_masonry');
  g.box(8, 31, 55, 14, 33, 57, P_IRON, 'forged_metal');

  // Elevated Wooden Headrace Aqueduct Flume feeding top of overshot waterwheel (x = 12..18, z = 8..44, y = 53..58)
  g.box(11, 52, 8, 19, 53, 46, P_TIMBER_DK, 'timber_oak');
  g.box(11, 54, 8, 12, 57, 46, P_TIMBER, 'timber_oak');
  g.box(18, 54, 8, 19, 57, 46, P_TIMBER, 'timber_oak');
  // Timber trestle bents anchoring headrace flume down to stone canal curbs
  for (const tz of [12, 26, 40]) {
    g.box(6, 8, tz - 1, 8, 53, tz + 1, P_TIMBER_DK, 'timber_oak');
    g.box(22, 8, tz - 1, 24, 53, tz + 1, P_TIMBER_DK, 'timber_oak');
    g.box(6, 51, tz - 1, 24, 52, tz + 1, P_TIMBER, 'timber_oak');
  }
  // Flowing water inside headrace trough + cascading waterfall down onto waterwheel crown
  g.box(13, 54, 9, 17, 55, 46, P_WATER_BR, 'water_surface');
  for (let t = 0; t <= 12; t++) {
    const frac = t / 12;
    const z = Math.round(46 + frac * 8);
    const y = Math.round(54 - frac * frac * 14);
    g.box(13, Math.max(40, y - 4), z, 17, y, z, P_WATER_FM, 'water_surface');
  }

  // 2. Main Two-Story Forge Building Shell (x = 26..118, z = 18..90, 1F y = 7..39, 2F y = 41..68)
  // 1F Stone & Timber Exterior Walls
  g.box(26, DECK1_Y + 1, 18, 118, FLOOR2_Y - 1, 90, P_ASHLAR, 'stone_masonry');
  g.clearBox(30, DECK1_Y + 1, 22, 114, FLOOR2_Y - 1, 86);
  // 1F Stone flagstone floor
  g.box(29, DECK1_Y, 21, 115, DECK1_Y, 87, P_BASALT, 'stone_masonry');

  // 2F Timber-Framed Warm Stucco Walls
  g.box(26, FLOOR2_Y, 18, 118, PLATE_Y, 90, P_STUCCO, 'stone_masonry');
  g.clearBox(30, FLOOR2_Y + 1, 22, 114, PLATE_Y, 86);
  // 2F Oak plank floor slab
  g.box(29, FLOOR2_Y, 21, 115, FLOOR2_Y, 87, P_FLOOR, 'timber_oak');

  // Heavy Timber Belt Course, Corner Posts & Half-Timbering Relief across all 4 facades
  g.box(25, FLOOR2_Y - 1, 17, 119, FLOOR2_Y + 1, 91, P_TIMBER_DK, 'timber_oak');
  g.clearBox(30, FLOOR2_Y - 1, 22, 114, FLOOR2_Y + 1, 86);
  g.box(29, FLOOR2_Y, 21, 115, FLOOR2_Y, 87, P_FLOOR, 'timber_oak');
  for (const px of [26, 56, 86, 118]) {
    g.box(px - 1, DECK1_Y + 1, 17, px + 1, PLATE_Y, 20, P_TIMBER_DK, 'timber_oak');
    g.box(px - 1, DECK1_Y + 1, 88, px + 1, PLATE_Y, 91, P_TIMBER_DK, 'timber_oak');
  }
  for (const pz of [18, 42, 66, 90]) {
    g.box(25, DECK1_Y + 1, pz - 1, 28, PLATE_Y, pz + 1, P_TIMBER_DK, 'timber_oak');
    g.box(116, DECK1_Y + 1, pz - 1, 119, PLATE_Y, pz + 1, P_TIMBER_DK, 'timber_oak');
  }
  // Eaves cornice beam
  g.box(25, PLATE_Y - 1, 17, 119, PLATE_Y, 91, P_TIMBER_DK, 'timber_oak');
  g.clearBox(30, PLATE_Y - 1, 22, 114, PLATE_Y, 86);

  // 3. Carve Main South (+Z) Forge Doorway & 10 Mullioned Workshop Windows
  // Main South (+Z) forge archway (x = 55..85, y = 7..38 -> 3.0m wide x 3.2m tall, completely unobstructed!)
  g.clearBox(55, DECK1_Y + 1, 85, 85, DECK1_Y + 32, 93);
  g.box(53, DECK1_Y + 1, 88, 55, DECK1_Y + 33, 92, P_ASHLAR_LT, 'stone_masonry');
  g.box(85, DECK1_Y + 1, 88, 87, DECK1_Y + 33, 92, P_ASHLAR_LT, 'stone_masonry');
  g.box(53, DECK1_Y + 33, 88, 87, DECK1_Y + 35, 92, P_TIMBER_DK, 'timber_oak');

  // Carve windows aligned with glassPanes (South 1F/2F, East 1F/2F, North 2F)
  const southWins = [
    [33, 47, 15, 29], [93, 107, 15, 29],
    [37, 51, 47, 61], [63, 81, 47, 61], [93, 107, 47, 61],
  ];
  for (const [x0, x1, y0, y1] of southWins) {
    g.clearBox(x0, y0, 86, x1, y1, 93);
    g.box(x0 - 1, y0 - 2, 88, x1 + 1, y0 - 1, 92, P_TIMBER, 'timber_oak');
    g.box(x0 - 1, y1 + 1, 88, x1 + 1, y1 + 2, 92, P_TIMBER, 'timber_oak');
  }
  const eastWins = [
    [35, 49, 15, 29], [61, 75, 15, 29],
    [35, 49, 47, 61], [61, 75, 47, 61],
  ];
  for (const [z0, z1, y0, y1] of eastWins) {
    g.clearBox(114, y0, z0, 121, y1, z1);
    g.box(116, y0 - 2, z0 - 1, 120, y0 - 1, z1 + 1, P_TIMBER, 'timber_oak');
    g.box(116, y1 + 1, z0 - 1, 120, y1 + 2, z1 + 1, P_TIMBER, 'timber_oak');
  }
  // North 2F window between twin chimneys
  g.clearBox(64, 47, 15, 80, 61, 23);
  g.box(63, 45, 16, 81, 46, 20, P_TIMBER, 'timber_oak');
  g.box(63, 62, 16, 81, 63, 20, P_TIMBER, 'timber_oak');

  // 4. Walkable Two-Story Interior: Continuous 34-Step Oak Staircase (East interior wall, levels_disconnected = false!)
  // Clear full stairwell hatch in 2F slab (x = 97..113, z = 28..76)
  g.clearBox(97, FLOOR2_Y - 1, 39, 113, PLATE_Y - 2, 74);
  // 34 continuous solid-riser oak steps (1.6m wide: x = 97..113) ascending Northward from z = 72 (y=7) to z = 39 (y=40)
  for (let s = 0; s < 34; s++) {
    const sy = DECK1_Y + 1 + s;
    const sz = 72 - s;
    g.box(97, DECK1_Y + 1, sz, 113, sy, sz, P_FLOOR, 'timber_oak');
  }
  // Upper landing bridge connecting top step (z = 38, y = 40) to 2F floor
  g.box(97, FLOOR2_Y, 22, 114, FLOOR2_Y, 38, P_FLOOR, 'timber_oak');
  // Interior 2F oak stairwell guardrail
  g.box(95, FLOOR2_Y + 1, 38, 96, FLOOR2_Y + 10, 76, P_TIMBER, 'timber_oak');

  // 5. Twin Towering Firebrick Blast-Furnace Chimneys & Blazing Forge Hearths (North -Z flank)
  for (const cx of [48, 86]) {
    // Exterior & interior massive firebrick blast furnace body (z = 8..28, y = 7..114)
    g.box(cx - 7, DECK1_Y + 1, 8, cx + 7, 46, 28, P_BRICK, 'stone_masonry');
    // Tapering upper chimney stack rising above roof to y = 114
    g.box(cx - 6, 47, 9, cx + 6, 86, 22, P_BRICK, 'stone_masonry');
    g.box(cx - 5, 87, 10, cx + 5, 112, 21, P_BRICK_DK, 'stone_masonry');
    // Iron tension bands & stepped stone chimney crown
    for (const by of [54, 72, 92, 104]) {
      g.box(cx - 6, by, 9, cx + 6, by + 1, 22, P_IRON, 'forged_metal');
    }
    g.box(cx - 7, 111, 8, cx + 7, 114, 23, P_ASHLAR_LT, 'stone_masonry');
    g.clearBox(cx - 3, 111, 12, cx + 3, 115, 19);

    // Interior blazing blast-furnace hearth cavity facing +Z into 1F forge hall
    g.clearBox(cx - 4, DECK1_Y + 6, 20, cx + 4, DECK1_Y + 20, 29);
    // Glowing coal bed & firebrick ember core (>= 4x4x4 emissive_glow + emissive_rune)
    g.box(cx - 3, DECK1_Y + 6, 21, cx + 3, DECK1_Y + 10, 26, P_EMBER, 'emissive_rune');
    g.box(cx - 2, DECK1_Y + 11, 22, cx + 2, DECK1_Y + 14, 25, P_CORE, 'emissive_glow');
    // Forged iron hearth grate bars
    g.box(cx - 5, DECK1_Y + 5, 28, cx + 5, DECK1_Y + 6, 29, P_IRON, 'forged_metal');
  }

  // Interior 1F weapon/ingot storage rack (x = 42..52, z = 48..56)
  g.box(42, DECK1_Y + 1, 48, 52, DECK1_Y + 12, 54, P_TIMBER_DK, 'timber_oak');
  g.box(44, DECK1_Y + 6, 49, 50, DECK1_Y + 8, 53, P_BRONZE, 'forged_metal');

  // 6. South (+Z) Open Arched Anvil Porch, Master Anvil, Trip-Hammer Fulcrum & Quenching Trough (z = 91..109)
  // Smooth South entrance steps (z = 106..111, y = 2..6)
  for (let s = 0; s < 5; s++) {
    g.box(48, 2, 107 + s, 90, 6 - s, 107 + s, P_ASHLAR_LT, 'stone_masonry');
  }
  // Timber porch columns & sloped terracotta porch awning (y = 7..42, z = 91..104)
  for (const px of [30, 52, 88, 112]) {
    g.box(px - 1, DECK1_Y + 1, 102, px + 1, 36, 104, P_TIMBER_DK, 'timber_oak');
    g.box(px - 2, DECK1_Y + 1, 101, px + 2, DECK1_Y + 4, 105, P_ASHLAR_LT, 'stone_masonry');
  }
  g.box(28, 35, 101, 114, 37, 105, P_TIMBER_DK, 'timber_oak');
  // Watertight sloped terracotta porch roof (z = 91..106, y = 37..44)
  for (let dz = 0; dz <= 15; dz++) {
    const ry = Math.round(44 - dz * 0.45);
    g.box(27, ry, 91 + dz, 115, ry + 1, 91 + dz, dz % 2 === 0 ? P_TERRA : P_TERRA_LT, 'stone_masonry');
  }

  // Forged-Steel Master Anvil on oak stump on South Porch (x = 70..75, z = 94..98)
  g.box(70, DECK1_Y + 1, 94, 75, DECK1_Y + 6, 98, P_TIMBER, 'timber_oak');
  g.box(69, DECK1_Y + 7, 95, 76, DECK1_Y + 10, 97, P_IRON, 'forged_metal');
  g.box(68, DECK1_Y + 9, 95, 77, DECK1_Y + 10, 97, P_IRON_LT, 'forged_metal');

  // Trip-Hammer Timber Fulcrum Post & Anvil Block on SW Porch (x = 38..42, z = 94..98)
  g.box(38, DECK1_Y + 1, 94, 42, 18, 98, P_TIMBER_DK, 'timber_oak');
  g.box(50, DECK1_Y + 1, 94, 54, 13, 98, P_IRON, 'forged_metal');

  // Stone Quenching Water Trough on SE Porch (x = 90..106, z = 92..104) matching waterLayout
  g.box(90, DECK1_Y + 1, 92, 106, 12, 104, P_ASHLAR, 'stone_masonry');
  g.clearBox(92, DECK1_Y + 2, 94, 104, 13, 102);
  g.box(92, DECK1_Y + 2, 94, 104, 10, 102, P_WATER_BR, 'water_surface');
  // Bronze water tap above quenching trough
  g.box(97, 13, 90, 99, 15, 94, P_BRONZE, 'forged_metal');

  // Forged-iron sign bracket on SE corner pier for swinging smithy_guild_sign
  g.box(106, 46, 90, 110, 47, 96, P_IRON, 'forged_metal');

  // Pair of warm forge porch lanterns flanking South doorway (y = 26..30)
  for (const lx of [50, 90]) {
    g.box(lx - 1, 26, 91, lx + 1, 26, 93, P_IRON, 'forged_metal');
    g.box(lx - 1, 27, 91, lx, 29, 92, P_CORE, 'emissive_glow');
    g.box(lx - 1, 30, 91, lx + 1, 30, 93, P_BRONZE, 'forged_metal');
  }

  // 7. Watertight Pitched Terracotta Monitor Roof (y = 67..98, thick 3-voxel shell — ZERO gaps!)
  // Pitched along Z (front/back slopes from z = 14..94, ridge at z = 54)
  for (let step = 0; step <= 40; step++) {
    const zN = 14 + step;
    const zS = 94 - step;
    const ry = 67 + Math.round(step * 0.62);
    if (zN > zS) break;
    const tileFn = step % 2 === 0 ? P_TERRA : P_TERRA_LT;
    g.box(22, ry, zN, 122, ry + 2, zN + 1, tileFn, 'stone_masonry');
    g.box(22, ry, zS - 1, 122, ry + 2, zS, tileFn, 'stone_masonry');
    // Solid timber roof sheathing under tiles
    g.box(24, ry - 1, zN + 1, 120, ry, zN + 2, P_TIMBER_DK, 'timber_oak');
    g.box(24, ry - 1, zS - 2, 120, ry, zS - 1, P_TIMBER_DK, 'timber_oak');
    // Solid West & East gable end walls filling up under roof
    if (zN >= 18 && zS <= 90) {
      g.box(26, PLATE_Y, zN, 29, ry, zS, P_STUCCO_SH, 'stone_masonry');
      g.box(115, PLATE_Y, zN, 118, ry, zS, P_STUCCO_SH, 'stone_masonry');
    }
  }

  // Vented Ridge Monitor Cupola along roof crown (x = 40..104, z = 46..62, y = 89..99)
  g.box(40, 88, 46, 104, 95, 62, P_TIMBER_DK, 'timber_oak');
  // Glowing warm ember vents along monitor louvers (visible at night)
  g.box(44, 91, 46, 100, 93, 47, P_EMBER, 'emissive_rune');
  g.box(44, 91, 61, 100, 93, 62, P_EMBER, 'emissive_rune');
  // Solid monitor cap roof
  for (let dy = 0; dy <= 5; dy++) {
    const zPad = 10 - dy * 2;
    g.box(38, 95 + dy, 54 - zPad, 106, 95 + dy, 54 + zPad, dy % 2 === 0 ? P_TERRA_DK : P_TERRA, 'stone_masonry');
  }
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptWaterwheelSmithy(g);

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
