/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/p4s2_waterwheel_master_smithy.js
 * Unified Variant B (0.0625m) Mastercraft Upgrade:
 * `c9_fpt_waterwheel_master_smithy` (Waterwheel Master Blacksmith Forge / 水轮大匠铁坊)
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_fpt_waterwheel_master_smithy';

const VS = 0.0625; // 16 voxels/m -> 12.4m x 13.8m x 10.8m Freeport waterwheel smithy
const S = 1.6;
const sc = (v) => Math.round(v * S);

const DIM_X = sc(132); // 211
const DIM_Y = sc(120); // 192
const DIM_Z = sc(116); // 186

// Exact symmetric occupied outer bounds scaled by S=1.6
const OCC_MIN_X = sc(4);   // 6
const OCC_MAX_X = sc(127); // 203
const OCC_MIN_Z = sc(4);   // 6
const OCC_MAX_Z = sc(111); // 178
const CENTER_X = (OCC_MIN_X + OCC_MAX_X + 1) * 0.5;
const CENTER_Z = (OCC_MIN_Z + OCC_MAX_Z + 1) * 0.5;

const DECK1_Y = sc(6);   // 10
const FLOOR2_Y = sc(40); // 64
const PLATE_Y = sc(68);  // 109

const A_WALL = sc(26);   // 42
const B_WALL = sc(118);  // 189
const C_WALL = sc(18);   // 29
const D_WALL = sc(90);   // 144

const toLX = (gx) => +((gx - CENTER_X) * VS).toFixed(4);
const toLY = (gy) => +(gy * VS).toFixed(4);
const toLZ = (gz) => +((gz - CENTER_Z) * VS).toFixed(4);

function qPaint(fn, q = 2) {
  return (x, y, z) => fn(Math.floor(x / q), Math.floor(y / q), Math.floor(z / q));
}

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
  sootBrick: 0x5c2b22,
  terracotta: 0xb85236,
  terracottaLight: 0xd06a48,
  terracottaDark: 0x8e3a24,
  timber: 0x6b472b,
  timberDark: 0x4c311d,
  oakWarm: 0x855935,
  oakFloor: 0x9c7248,
  iron: 0x32363e,
  ironLight: 0x525864,
  bronze: 0xc99638,
  copperPatina: 0x4f7c74,
  slagStone: 0x6b6058,
  forgeEmber: 0xff7828,
  forgeCore: 0xffd25a,
  bannerRed: 0xa63228,
  bannerGold: 0xdca636,
});

const P_BASALT = qPaint(paint('ashlar', PAL.basalt), 2);
const P_BASALT_DK = qPaint(paint('ashlar', PAL.basaltDark), 2);
const P_ASHLAR = qPaint(paint('ashlar', PAL.ashlar), 2);
const P_ASHLAR_LT = paint('ashlar', PAL.ashlarLight);
const P_SLAG = paint('ashlar', PAL.slagStone);
const P_STUCCO = qPaint(paint('plaster', PAL.stucco), 2);
const P_STUCCO_SH = paint('plaster', PAL.stuccoShade);
const P_BRICK = qPaint(paint('ashlar', PAL.firebrick), 2);
const P_BRICK_DK = paint('ashlar', PAL.firebrickDark);
const P_SOOT_BRICK = paint('ashlar', PAL.sootBrick);
const P_TERRA = qPaint(paint('tile', PAL.terracotta), 2);
const P_TERRA_LT = paint('tile', PAL.terracottaLight);
const P_TERRA_DK = paint('tile', PAL.terracottaDark);
const P_TIMBER = paint('timber', PAL.timber);
const P_TIMBER_DK = paint('timber', PAL.timberDark);
const P_OAK_WARM = paint('timber', PAL.oakWarm);
const P_FLOOR = qPaint(paint('timber', PAL.oakFloor), 2);
const P_IRON = paint('metal', PAL.iron);
const P_IRON_LT = paint('metal', PAL.ironLight);
const P_BRONZE = paint('metal', PAL.bronze);
const P_PATINA = paint('glaze', PAL.copperPatina);
const P_EMBER = paint('metal', PAL.forgeEmber);
const P_CORE = paint('metal', PAL.forgeCore);

// ---- Static top-level facadePlan, spec & interiorMeta ----
export const facadePlan = Object.freeze({
  a: A_WALL,
  b: B_WALL,
  c: C_WALL,
  d: D_WALL,
  mid: sc(72),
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
  plan: Object.freeze([A_WALL, B_WALL, C_WALL, D_WALL]),
  minY: 0,
  groundOffsetY: 0,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.4, 2.8]),
  door: Object.freeze({
    face: 'front',
    x: toLX(sc(68)),
    y: toLY(DECK1_Y + 1),
    z: toLZ(D_WALL),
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
        minX: toLX(sc(30)),
        maxX: toLX(sc(114)),
        minZ: toLZ(sc(22)),
        maxZ: toLZ(sc(86)),
      }),
    }),
    Object.freeze({
      id: 'upper_armory_drafting_loft',
      name: '二层甲叶纹饰与蓝图阁楼',
      story: 2,
      floorY: toLY(FLOOR2_Y + 1),
      ceilingY: toLY(PLATE_Y - 1),
      bounds: Object.freeze({
        minX: toLX(sc(30)),
        maxX: toLX(sc(114)),
        minZ: toLZ(sc(22)),
        maxZ: toLZ(sc(86)),
      }),
    }),
  ]),
});

// ---- Static top-level waterLayout v2 (West millrace canal + headrace flume pour + porch quench trough) ----


// ---- Static top-level kineticParts (4 local-space mechanisms, ZERO double-offset!) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'smithy_waterwheel',
    node: 'smithy_waterwheel',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLX(sc(15)), toLY(sc(32)), toLZ(sc(56))]),
    position: Object.freeze([toLX(sc(15)), toLY(sc(32)), toLZ(sc(56))]),
    speed: 0.55,
  }),
  Object.freeze({
    id: 'smithy_trip_hammer',
    node: 'smithy_trip_hammer',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(sc(40)), toLY(sc(18)), toLZ(sc(96))]),
    position: Object.freeze([toLX(sc(40)), toLY(sc(18)), toLZ(sc(96))]),
    rangeRad: 0.35,
    speed: 1.6,
  }),
  Object.freeze({
    id: 'smithy_door_left',
    node: 'smithy_door_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLX(sc(55)), toLY(DECK1_Y + 1), toLZ(D_WALL)]),
    position: Object.freeze([toLX(sc(55)), toLY(DECK1_Y + 1), toLZ(D_WALL)]),
    rangeRad: 1.45,
    speed: 0.95,
  }),
  Object.freeze({
    id: 'smithy_guild_sign',
    node: 'smithy_guild_sign',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLX(sc(108)), toLY(sc(46)), toLZ(sc(95))]),
    position: Object.freeze([toLX(sc(108)), toLY(sc(46)), toLZ(sc(95))]),
    rangeRad: 0.14,
    speed: 1.1,
  }),
]);

// ---- Static top-level glassPanes (10 mullioned forge & loft windows) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(sc(40)), toLY(sc(22)), toLZ(D_WALL)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd890, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(sc(100)), toLY(sc(22)), toLZ(D_WALL)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffd890, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(sc(44)), toLY(sc(54)), toLZ(D_WALL)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(sc(72)), toLY(sc(54)), toLZ(D_WALL)]), size: Object.freeze([1.8, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(sc(100)), toLY(sc(54)), toLZ(D_WALL)]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(B_WALL), toLY(sc(22)), toLZ(sc(42))]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffd890, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(B_WALL), toLY(sc(22)), toLZ(sc(68))]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffd890, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(B_WALL), toLY(sc(54)), toLZ(sc(42))]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(B_WALL), toLY(sc(54)), toLZ(sc(68))]), size: Object.freeze([1.4, 1.4]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe4a8, opacity: 0.44 }),
  Object.freeze({ position: Object.freeze([toLX(sc(72)), toLY(sc(54)), toLZ(C_WALL)]), size: Object.freeze([1.6, 1.4]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe4a8, opacity: 0.44 }),
]);

// ---- Static top-level clothParts (6 Freeport master smithy guild pennants) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLX(sc(32)), toLY(sc(52)), toLZ(sc(91.5))]), size: Object.freeze([0.7, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLX(sc(112)), toLY(sc(52)), toLZ(sc(91.5))]), size: Object.freeze([0.7, 1.7]), rotation: Object.freeze([0, 0, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 0.9 }),
  Object.freeze({ position: Object.freeze([toLX(sc(119.5)), toLY(sc(52)), toLZ(sc(30))]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 1.8 }),
  Object.freeze({ position: Object.freeze([toLX(sc(119.5)), toLY(sc(52)), toLZ(sc(80))]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, -1.5708, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 2.7 }),
  Object.freeze({ position: Object.freeze([toLX(sc(60)), toLY(sc(52)), toLZ(sc(16.5))]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerGold, pin: 'top', amplitude: 0.06, phase: 3.6 }),
  Object.freeze({ position: Object.freeze([toLX(sc(84)), toLY(sc(52)), toLZ(sc(16.5))]), size: Object.freeze([0.65, 1.6]), rotation: Object.freeze([0, 3.1416, 0]), tint: PAL.bannerRed, pin: 'top', amplitude: 0.06, phase: 4.5 }),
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
    makeSocket('sock_smithy_door', toLX(sc(68)), toLY(DECK1_Y + 1), toLZ(sc(98)), toLX(sc(62)), toLY(DECK1_Y + 1), toLZ(sc(91)), toLX(sc(68)), toLY(DECK1_Y + 1), toLZ(sc(100)), 'smithy_door_left'),
    makeSocket('sock_trip_hammer', toLX(sc(50)), toLY(DECK1_Y + 1), toLZ(sc(102)), toLX(sc(45)), toLY(DECK1_Y + 1), toLZ(sc(97)), toLX(sc(52)), toLY(DECK1_Y + 1), toLZ(sc(104)), 'smithy_trip_hammer'),
    makeSocket('sock_master_anvil', toLX(sc(72)), toLY(DECK1_Y + 1), toLZ(sc(104)), toLX(sc(72)), toLY(DECK1_Y + 1), toLZ(sc(98)), toLX(sc(72)), toLY(DECK1_Y + 1), toLZ(sc(106))),
    makeSocket('sock_ingot_rack', toLX(sc(58)), toLY(DECK1_Y + 1), toLZ(sc(60)), toLX(sc(50)), toLY(DECK1_Y + 1), toLZ(sc(54)), toLX(sc(60)), toLY(DECK1_Y + 1), toLZ(sc(62))),
    makeSocket('sock_quench_trough', toLX(sc(98)), toLY(DECK1_Y + 1), toLZ(sc(106)), toLX(sc(98)), toLY(DECK1_Y + 1), toLZ(sc(102)), toLX(sc(98)), toLY(DECK1_Y + 1), toLZ(sc(108))),
    makeSocket('sock_forge_hearth', toLX(sc(50)), toLY(DECK1_Y + 1), toLZ(sc(38)), toLX(sc(48)), toLY(DECK1_Y + 1), toLZ(sc(30)), toLX(sc(52)), toLY(DECK1_Y + 1), toLZ(sc(40))),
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
      at: Object.freeze([toLX(sc(55)), toLY(DECK1_Y + 1), toLZ(D_WALL)]),
    }),
    Object.freeze({
      id: 'port_trip_hammer',
      kind: 'control',
      socket: 'sock_trip_hammer',
      node: 'smithy_trip_hammer',
      at: Object.freeze([toLX(sc(40)), toLY(sc(18)), toLZ(sc(96))]),
    }),
    Object.freeze({
      id: 'port_master_anvil',
      kind: 'counter',
      socket: 'sock_master_anvil',
      at: Object.freeze([toLX(sc(72)), toLY(sc(13)), toLZ(sc(96))]),
    }),
    Object.freeze({
      id: 'port_ingot_rack',
      kind: 'storage',
      socket: 'sock_ingot_rack',
      at: Object.freeze([toLX(sc(48)), toLY(sc(14)), toLZ(sc(52))]),
      accepts: Object.freeze(['ingot', 'ore', 'weapon', 'armor']),
      slots: 20,
    }),
    Object.freeze({
      id: 'port_quench_trough',
      kind: 'water',
      socket: 'sock_quench_trough',
      at: Object.freeze([toLX(sc(98)), 1.05, toLZ(sc(98))]),
    }),
    Object.freeze({
      id: 'port_forge_hearth',
      kind: 'light',
      socket: 'sock_forge_hearth',
      at: Object.freeze([toLX(sc(48)), toLY(sc(18)), toLZ(sc(26))]),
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

// ---- Build local-space kinetic child meshes scaled to 0.0625m (ZERO double-offset!) ----
function buildWaterwheelBuffers(lodStep) {
  // Overshot waterwheel rotating around X axis, centered strictly at (0, 0, 0), outer radius = 2.1m (~33.6 voxels)
  const sg = new VoxelCraftGrid(19, 74, 74, { voxelSizeMeters: VS });
  const cx = 9;
  const cy = 37;
  const cz = 37;
  // Iron hub & central axle boss
  sg.box(2, cy - 5, cz - 5, 16, cy + 5, cz + 5, P_IRON, 'forged_metal');
  sg.box(3, cy - 6, cz - 6, 15, cy + 6, cz + 6, P_BRONZE, 'forged_metal');

  // Outer & inner wooden shroud rims (x = 3..5 and x = 13..15)
  for (let y = 2; y <= 72; y++) {
    for (let z = 2; z <= 72; z++) {
      const d = Math.hypot(y - cy, z - cz);
      if (d >= 26.5 && d <= 33.8) {
        sg.set(3, y, z, P_TIMBER_DK(3, y, z), 'timber_oak');
        sg.set(4, y, z, P_TIMBER(4, y, z), 'timber_oak');
        sg.set(5, y, z, P_TIMBER(5, y, z), 'timber_oak');
        sg.set(13, y, z, P_TIMBER(13, y, z), 'timber_oak');
        sg.set(14, y, z, P_TIMBER(14, y, z), 'timber_oak');
        sg.set(15, y, z, P_TIMBER_DK(15, y, z), 'timber_oak');
        if (d >= 32.3) {
          sg.set(3, y, z, P_IRON(3, y, z), 'forged_metal');
          sg.set(15, y, z, P_IRON(15, y, z), 'forged_metal');
        }
      }
      // 8 heavy radial spokes connecting hub to rim
      if (d >= 5 && d <= 28) {
        const dy = y - cy;
        const dz = z - cz;
        const onAxis = Math.abs(dy) <= 1 || Math.abs(dz) <= 1;
        const onDiag = Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1;
        if (onAxis || onDiag) {
          sg.set(4, y, z, P_TIMBER(4, y, z), 'timber_oak');
          sg.set(5, y, z, P_OAK_WARM(5, y, z), 'timber_oak');
          sg.set(13, y, z, P_OAK_WARM(13, y, z), 'timber_oak');
          sg.set(14, y, z, P_TIMBER(14, y, z), 'timber_oak');
        }
      }
    }
  }

  // 12 horizontal wooden water-bucket paddles spanning across x = 5..13 around the rim
  for (let k = 0; k < 12; k++) {
    const ang = (k / 12) * Math.PI * 2;
    for (let r = 27; r <= 33; r++) {
      const py = Math.round(cy + Math.sin(ang) * r);
      const pz = Math.round(cz + Math.cos(ang) * r);
      sg.box(5, py, pz, 13, py, pz, P_OAK_WARM, 'timber_oak');
    }
  }
  return meshLocalGrid(sg, lodStep, -cx * VS, -cy * VS, -cz * VS);
}

function buildTripHammerBuffers(lodStep) {
  const sg = new VoxelCraftGrid(32, 16, 10, { voxelSizeMeters: VS });
  sg.box(0, 5, 3, 26, 8, 5, P_TIMBER, 'timber_oak');
  sg.box(2, 3, 2, 5, 10, 6, P_BRONZE, 'forged_metal');
  sg.box(21, 0, 2, 29, 11, 7, P_IRON, 'forged_metal');
  sg.box(22, 1, 2, 28, 3, 7, P_IRON_LT, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -3 * VS, -6.5 * VS, -4 * VS);
}

function buildForgeDoorLeafBuffers(lodStep) {
  const sg = new VoxelCraftGrid(29, 48, 6, { voxelSizeMeters: VS });
  sg.box(0, 0, 2, 24, 45, 3, P_TIMBER_DK, 'timber_oak');
  sg.box(0, 0, 1, 24, 3, 4, P_IRON, 'forged_metal');
  sg.box(0, 21, 1, 24, 24, 4, P_IRON, 'forged_metal');
  sg.box(0, 42, 1, 24, 45, 4, P_IRON, 'forged_metal');
  sg.box(17, 19, 0, 21, 26, 5, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, 0, -2.5 * VS);
}

function buildGuildSignBuffers(lodStep) {
  const sg = new VoxelCraftGrid(19, 19, 6, { voxelSizeMeters: VS });
  sg.box(2, 14, 2, 16, 16, 3, P_IRON, 'forged_metal');
  sg.box(2, 3, 2, 16, 13, 3, P_TIMBER_DK, 'timber_oak');
  sg.box(5, 6, 1, 13, 10, 4, P_BRONZE, 'forged_metal');
  return meshLocalGrid(sg, lodStep, -9 * VS, -16.5 * VS, -2.5 * VS);
}

function attachKineticChildren(handle, isLod1) {
  const lodStep = isLod1 ? 2 : 1;
  if (!handle?.object3D) return;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(
    {
      name: 'smithy_waterwheel',
      isBone: true,
      position: [toLX(sc(15)), toLY(sc(32)), toLZ(sc(56))],
      pivot: [toLX(sc(15)), toLY(sc(32)), toLZ(sc(56))],
      rotation: [0, 0, 0],
      buffers: buildWaterwheelBuffers(lodStep),
    },
    {
      name: 'smithy_trip_hammer',
      isBone: true,
      position: [toLX(sc(40)), toLY(sc(18)), toLZ(sc(96))],
      pivot: [toLX(sc(40)), toLY(sc(18)), toLZ(sc(96))],
      rotation: [0, 0, 0],
      buffers: buildTripHammerBuffers(lodStep),
    },
    {
      name: 'smithy_door_left',
      isBone: true,
      position: [toLX(sc(55)), toLY(DECK1_Y + 1), toLZ(D_WALL)],
      pivot: [toLX(sc(55)), toLY(DECK1_Y + 1), toLZ(D_WALL)],
      rotation: [0, 0, 0],
      buffers: buildForgeDoorLeafBuffers(lodStep),
    },
    {
      name: 'smithy_guild_sign',
      isBone: true,
      position: [toLX(sc(108)), toLY(sc(46)), toLZ(sc(95))],
      pivot: [toLX(sc(108)), toLY(sc(46)), toLZ(sc(95))],
      rotation: [0, 0, 0],
      buffers: buildGuildSignBuffers(lodStep),
    },
  );
}

// ---- Main voxel sculpting ----
function sculptWaterwheelSmithy(g) {
  // 1. Foundation Plinth & West Millrace Canal (y = 0..DECK1_Y, flush at y = 0)
  g.box(OCC_MIN_X, 0, OCC_MIN_Z, OCC_MAX_X, 2, OCC_MAX_Z, P_BASALT_DK, 'stone_masonry');
  g.box(OCC_MIN_X, 3, OCC_MIN_Z, OCC_MAX_X, DECK1_Y, OCC_MAX_Z, P_ASHLAR, 'stone_masonry');

  // Carve recessed West millrace canal (x = sc(8)..sc(22), z = sc(10)..sc(104))
  const CAN_X0 = sc(8);
  const CAN_X1 = sc(22);
  const CAN_Z0 = sc(10);
  const CAN_Z1 = sc(104);
  g.clearBox(CAN_X0, 3, CAN_Z0, CAN_X1, DECK1_Y + 2, CAN_Z1);
  g.box(CAN_X0, 3, CAN_Z0, CAN_X1, 3, CAN_Z1, P_BASALT_DK, 'stone_masonry');
  // Dry closed-shell millrace canal floor + north/south end weir bulkheads (zero static water voxels)
  g.box(sc(5), 3, sc(8), sc(25), sc(8), sc(9), P_ASHLAR_LT, 'stone_masonry');
  g.box(sc(5), 3, sc(105), sc(25), sc(8), sc(106), P_ASHLAR_LT, 'stone_masonry');
  // Stone canal curb walls
  g.box(sc(5), 3, sc(8), sc(7), sc(8), sc(106), P_ASHLAR_LT, 'stone_masonry');
  g.box(sc(23), 3, sc(8), sc(25), sc(8), sc(106), P_ASHLAR_LT, 'stone_masonry');

  // Heavy iron waterwheel drive axle shaft projecting from West stone wall
  g.box(sc(14), sc(31), sc(55), sc(28), sc(33), sc(57), P_IRON, 'forged_metal');
  // Outer stone bearing pier supporting the West end of the waterwheel axle
  g.box(sc(6), 3, sc(53), sc(10), sc(35), sc(59), P_SLAG, 'stone_masonry');
  g.box(sc(8), sc(31), sc(55), sc(14), sc(33), sc(57), P_IRON, 'forged_metal');

  // Elevated Wooden Headrace Aqueduct Flume feeding top of overshot waterwheel
  g.box(sc(11), sc(52), sc(8), sc(19), sc(53), sc(46), P_TIMBER_DK, 'timber_oak');
  g.box(sc(11), sc(54), sc(8), sc(12), sc(57), sc(46), P_TIMBER, 'timber_oak');
  g.box(sc(18), sc(54), sc(8), sc(19), sc(57), sc(46), P_TIMBER, 'timber_oak');
  for (const tzRaw of [12, 26, 40]) {
    const tz = sc(tzRaw);
    g.box(sc(6), sc(8), tz - 2, sc(8), sc(53), tz + 2, P_TIMBER_DK, 'timber_oak');
    g.box(sc(22), sc(8), tz - 2, sc(24), sc(53), tz + 2, P_TIMBER_DK, 'timber_oak');
    g.box(sc(6), sc(51), tz - 2, sc(24), sc(52), tz + 2, P_OAK_WARM, 'timber_oak');
  }
  // Dry closed-shell headrace trough north end bulkhead (zero static water voxels)
  g.box(sc(11), sc(54), sc(8), sc(19), sc(57), sc(9), P_TIMBER_DK, 'timber_oak');

  // 2. Main Two-Story Forge Building Shell (x = A_WALL..B_WALL, z = C_WALL..D_WALL)
  const IN_X0 = sc(30);
  const IN_X1 = sc(114);
  const IN_Z0 = sc(22);
  const IN_Z1 = sc(86);

  // 1F Stone & Timber Exterior Walls
  g.box(A_WALL, DECK1_Y + 1, C_WALL, B_WALL, FLOOR2_Y - 1, D_WALL, P_ASHLAR, 'stone_masonry');
  g.clearBox(IN_X0, DECK1_Y + 1, IN_Z0, IN_X1, FLOOR2_Y - 1, IN_Z1);
  g.box(IN_X0 - 1, DECK1_Y, IN_Z0 - 1, IN_X1 + 1, DECK1_Y, IN_Z1 + 1, P_BASALT, 'stone_masonry');

  // 2F Timber-Framed Warm Stucco Walls
  g.box(A_WALL, FLOOR2_Y, C_WALL, B_WALL, PLATE_Y, D_WALL, P_STUCCO, 'stone_masonry');
  g.clearBox(IN_X0, FLOOR2_Y + 1, IN_Z0, IN_X1, PLATE_Y, IN_Z1);
  g.box(IN_X0 - 1, FLOOR2_Y, IN_Z0 - 1, IN_X1 + 1, FLOOR2_Y, IN_Z1 + 1, P_FLOOR, 'timber_oak');

  // Heavy Timber Belt Course, Corner Posts & Half-Timbering Relief across all 4 facades
  g.box(A_WALL - 2, FLOOR2_Y - 2, C_WALL - 2, B_WALL + 2, FLOOR2_Y + 1, D_WALL + 2, P_TIMBER_DK, 'timber_oak');
  g.clearBox(IN_X0, FLOOR2_Y - 2, IN_Z0, IN_X1, FLOOR2_Y + 1, IN_Z1);
  g.box(IN_X0 - 1, FLOOR2_Y, IN_Z0 - 1, IN_X1 + 1, FLOOR2_Y, IN_Z1 + 1, P_FLOOR, 'timber_oak');
  for (const px of [A_WALL, sc(56), sc(86), B_WALL]) {
    g.box(px - 2, DECK1_Y + 1, C_WALL - 2, px + 2, PLATE_Y, C_WALL + 3, P_TIMBER_DK, 'timber_oak');
    g.box(px - 2, DECK1_Y + 1, D_WALL - 3, px + 2, PLATE_Y, D_WALL + 2, P_TIMBER_DK, 'timber_oak');
  }
  for (const pz of [C_WALL, sc(42), sc(66), D_WALL]) {
    g.box(A_WALL - 2, DECK1_Y + 1, pz - 2, A_WALL + 3, PLATE_Y, pz + 2, P_TIMBER_DK, 'timber_oak');
    g.box(B_WALL - 3, DECK1_Y + 1, pz - 2, B_WALL + 2, PLATE_Y, pz + 2, P_TIMBER_DK, 'timber_oak');
  }
  // Eaves cornice beam
  g.box(A_WALL - 2, PLATE_Y - 2, C_WALL - 2, B_WALL + 2, PLATE_Y, D_WALL + 2, P_TIMBER_DK, 'timber_oak');
  g.clearBox(IN_X0, PLATE_Y - 2, IN_Z0, IN_X1, PLATE_Y, IN_Z1);

  // ArchitecturalRelief: Stepped stone buttress piers & grand forge archway across 4 facades
  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C_WALL);
  const leftStamp = wallFrame(g, 'left', A_WALL);
  const rightStamp = wallFrame(g, 'right', B_WALL);

  for (const u of [A_WALL + 4, B_WALL - 4]) {
    steppedPier(frontStamp, { center: u, base: 0, spring: FLOOR2_Y - 2, half: 4, stone: P_SLAG, trim: P_ASHLAR_LT });
    steppedPier(rearStamp, { center: u, base: 0, spring: FLOOR2_Y - 2, half: 4, stone: P_SLAG, trim: P_ASHLAR_LT });
  }
  for (const u of [C_WALL + 5, sc(42), sc(66), D_WALL - 5]) {
    steppedPier(rightStamp, { center: u, base: 0, spring: FLOOR2_Y - 2, half: 4, stone: P_SLAG, trim: P_ASHLAR_LT });
  }
  for (const u of [C_WALL + 5, D_WALL - 5]) {
    steppedPier(leftStamp, { center: u, base: DECK1_Y, spring: FLOOR2_Y - 2, half: 3, stone: P_SLAG, trim: P_ASHLAR_LT });
  }

  // 3. Carve Main South (+Z) Forge Doorway & 10 Mullioned Workshop Windows
  // Main South (+Z) forge archway (x = sc(55)..sc(85), y = DECK1_Y+1..DECK1_Y+sc(32))
  const DOOR_X0 = sc(55);
  const DOOR_X1 = sc(85);
  const DOOR_MID = Math.round((DOOR_X0 + DOOR_X1) * 0.5);
  g.clearBox(DOOR_X0, DECK1_Y + 1, D_WALL - 8, DOOR_X1, DECK1_Y + sc(32), D_WALL + 6);
  g.box(DOOR_X0 - 3, DECK1_Y + 1, D_WALL - 3, DOOR_X0, DECK1_Y + sc(33), D_WALL + 3, P_ASHLAR_LT, 'stone_masonry');
  g.box(DOOR_X1, DECK1_Y + 1, D_WALL - 3, DOOR_X1 + 3, DECK1_Y + sc(33), D_WALL + 3, P_ASHLAR_LT, 'stone_masonry');
  g.box(DOOR_X0 - 3, DECK1_Y + sc(33), D_WALL - 3, DOOR_X1 + 3, DECK1_Y + sc(35), D_WALL + 3, P_TIMBER_DK, 'timber_oak');
  archRing(frontStamp, {
    center: DOOR_MID,
    spring: DECK1_Y + sc(22),
    radius: Math.round((DOOR_X1 - DOOR_X0) * 0.5) + 1,
    thickness: 4,
    depth: 4,
    stone: P_ASHLAR_LT,
    joint: P_SLAG,
    key: P_BRONZE,
  });

  // Carve windows aligned with glassPanes (South 1F/2F, East 1F/2F, North 2F) with deep sills & mullions
  const southWins = [
    [33, 47, 15, 29], [93, 107, 15, 29],
    [37, 51, 47, 61], [63, 81, 47, 61], [93, 107, 47, 61],
  ];
  for (const [rx0, rx1, ry0, ry1] of southWins) {
    const x0 = sc(rx0), x1 = sc(rx1), y0 = sc(ry0), y1 = sc(ry1);
    const xm = Math.round((x0 + x1) * 0.5);
    const ym = Math.round((y0 + y1) * 0.5);
    g.clearBox(x0, y0, D_WALL - 6, x1, y1, D_WALL + 5);
    g.box(x0 - 2, y0 - 3, D_WALL - 2, x1 + 2, y0 - 1, D_WALL + 3, P_ASHLAR_LT, 'stone_masonry');
    g.box(x0 - 2, y1 + 1, D_WALL - 2, x1 + 2, y1 + 3, D_WALL + 3, P_OAK_WARM, 'timber_oak');
    g.box(x0 - 2, y0, D_WALL - 1, x0 - 1, y1, D_WALL + 2, P_TIMBER, 'timber_oak');
    g.box(x1 + 1, y0, D_WALL - 1, x1 + 2, y1, D_WALL + 2, P_TIMBER, 'timber_oak');
    g.box(xm, y0, D_WALL, xm, y1, D_WALL + 1, P_IRON, 'forged_metal');
    g.box(x0, ym, D_WALL, x1, ym, D_WALL + 1, P_IRON, 'forged_metal');
  }
  const eastWins = [
    [35, 49, 15, 29], [61, 75, 15, 29],
    [35, 49, 47, 61], [61, 75, 47, 61],
  ];
  for (const [rz0, rz1, ry0, ry1] of eastWins) {
    const z0 = sc(rz0), z1 = sc(rz1), y0 = sc(ry0), y1 = sc(ry1);
    const zm = Math.round((z0 + z1) * 0.5);
    const ym = Math.round((y0 + y1) * 0.5);
    g.clearBox(B_WALL - 6, y0, z0, B_WALL + 5, y1, z1);
    g.box(B_WALL - 2, y0 - 3, z0 - 2, B_WALL + 3, y0 - 1, z1 + 2, P_ASHLAR_LT, 'stone_masonry');
    g.box(B_WALL - 2, y1 + 1, z0 - 2, B_WALL + 3, y1 + 3, z1 + 2, P_OAK_WARM, 'timber_oak');
    g.box(B_WALL - 1, y0, z0 - 2, B_WALL + 2, y1, z0 - 1, P_TIMBER, 'timber_oak');
    g.box(B_WALL - 1, y0, z1 + 1, B_WALL + 2, y1, z1 + 2, P_TIMBER, 'timber_oak');
    g.box(B_WALL, y0, zm, B_WALL + 1, y1, zm, P_IRON, 'forged_metal');
    g.box(B_WALL, ym, z0, B_WALL + 1, ym, z1, P_IRON, 'forged_metal');
  }
  // North 2F window between twin chimneys with archRing hood
  const nwX0 = sc(64), nwX1 = sc(80), nwY0 = sc(47), nwY1 = sc(61);
  g.clearBox(nwX0, nwY0, C_WALL - 5, nwX1, nwY1, C_WALL + 6);
  g.box(nwX0 - 2, nwY0 - 3, C_WALL - 3, nwX1 + 2, nwY0 - 1, C_WALL + 2, P_ASHLAR_LT, 'stone_masonry');
  g.box(nwX0 - 2, nwY1 + 1, C_WALL - 3, nwX1 + 2, nwY1 + 3, C_WALL + 2, P_OAK_WARM, 'timber_oak');
  g.box(Math.round((nwX0 + nwX1) * 0.5), nwY0, C_WALL - 1, Math.round((nwX0 + nwX1) * 0.5), nwY1, C_WALL, P_IRON, 'forged_metal');
  archRing(rearStamp, {
    center: Math.round((nwX0 + nwX1) * 0.5),
    spring: nwY1 - 4,
    radius: Math.round((nwX1 - nwX0) * 0.5) + 1,
    thickness: 3,
    depth: 3,
    stone: P_ASHLAR_LT,
    joint: P_SLAG,
    key: P_BRONZE,
  });

  // 4. Walkable Two-Story Interior: Continuous 54-Step Oak Staircase (East interior wall, levels_disconnected = false!)
  const ST_X0 = sc(97);
  const ST_X1 = sc(113);
  const ST_STEPS = FLOOR2_Y - DECK1_Y; // 54 steps
  const ST_Z_BOT = sc(72); // 115
  const ST_Z_TOP = ST_Z_BOT - ST_STEPS + 1; // 62
  g.clearBox(ST_X0, FLOOR2_Y - 2, ST_Z_TOP, ST_X1, PLATE_Y - 3, ST_Z_BOT + 3);
  for (let s = 0; s < ST_STEPS; s++) {
    const sy = DECK1_Y + 1 + s;
    const sz = ST_Z_BOT - s;
    g.box(ST_X0, DECK1_Y + 1, sz, ST_X1, sy, sz, (s & 1) ? P_FLOOR : P_OAK_WARM, 'timber_oak');
  }
  g.box(ST_X0, FLOOR2_Y, IN_Z0, IN_X1, FLOOR2_Y, ST_Z_TOP - 1, P_FLOOR, 'timber_oak');
  g.box(ST_X0 - 3, FLOOR2_Y + 1, ST_Z_TOP - 1, ST_X0 - 2, FLOOR2_Y + sc(10), ST_Z_BOT + 4, P_TIMBER, 'timber_oak');
  g.box(ST_X0 - 3, FLOOR2_Y + sc(10), ST_Z_TOP - 1, ST_X0 - 2, FLOOR2_Y + sc(10) + 1, ST_Z_BOT + 4, P_BRONZE, 'forged_metal');

  // 5. Twin Towering Firebrick Blast-Furnace Chimneys & Blazing Forge Hearths (North -Z flank)
  for (const cxRaw of [48, 86]) {
    const cx = sc(cxRaw);
    g.box(cx - sc(7), DECK1_Y + 1, sc(8), cx + sc(7), sc(46), sc(28), P_BRICK, 'stone_masonry');
    g.box(cx - sc(6), sc(47), sc(9), cx + sc(6), sc(86), sc(22), P_BRICK, 'stone_masonry');
    g.box(cx - sc(5), sc(87), sc(10), cx + sc(5), sc(112), sc(21), P_SOOT_BRICK, 'stone_masonry');
    for (const byRaw of [54, 72, 92, 104]) {
      const by = sc(byRaw);
      g.box(cx - sc(6) - 1, by, sc(9) - 1, cx + sc(6) + 1, by + 2, sc(22) + 1, P_IRON, 'forged_metal');
    }
    // Stepped corbelled chimney crown with copper-patina spark rim
    g.box(cx - sc(7), sc(110), sc(8), cx + sc(7), sc(112), sc(23), P_ASHLAR_LT, 'stone_masonry');
    g.box(cx - sc(7) - 1, sc(112), sc(8) - 1, cx + sc(7) + 1, sc(114), sc(23) + 1, P_PATINA, 'forged_metal');
    g.clearBox(cx - sc(3), sc(110), sc(12), cx + sc(3), sc(115), sc(19));

    // Interior blazing blast-furnace hearth cavity facing +Z into 1F forge hall
    g.clearBox(cx - sc(4), DECK1_Y + sc(6), sc(20), cx + sc(4), DECK1_Y + sc(20), sc(29));
    g.box(cx - sc(3), DECK1_Y + sc(6), sc(21), cx + sc(3), DECK1_Y + sc(10), sc(26), P_EMBER, 'emissive_rune');
    g.box(cx - sc(2), DECK1_Y + sc(11), sc(22), cx + sc(2), DECK1_Y + sc(14), sc(25), P_CORE, 'emissive_glow');
    g.box(cx - sc(5), DECK1_Y + sc(5), sc(28), cx + sc(5), DECK1_Y + sc(6) + 1, sc(29), P_IRON, 'forged_metal');
  }

  // Interior 1F weapon/ingot storage rack
  g.box(sc(42), DECK1_Y + 1, sc(48), sc(52), DECK1_Y + sc(12), sc(54), P_TIMBER_DK, 'timber_oak');
  g.box(sc(44), DECK1_Y + sc(6), sc(49), sc(50), DECK1_Y + sc(8), sc(53), P_BRONZE, 'forged_metal');

  // 6. South (+Z) Open Arched Anvil Porch, Master Anvil, Trip-Hammer Fulcrum & Quenching Trough
  for (let s = 0; s < 8; s++) {
    const sy = Math.max(3, DECK1_Y - s);
    g.box(sc(48), 3, sc(107) + s, sc(90), sy, sc(107) + s, s % 2 === 0 ? P_ASHLAR_LT : P_SLAG, 'stone_masonry');
  }
  // Timber porch columns with stone plinths & knee braces
  for (const pxRaw of [30, 52, 88, 112]) {
    const px = sc(pxRaw);
    g.box(px - 2, DECK1_Y + 1, sc(102), px + 2, sc(36), sc(104), P_TIMBER_DK, 'timber_oak');
    g.box(px - 3, DECK1_Y + 1, sc(101), px + 3, DECK1_Y + sc(4), sc(105), P_ASHLAR_LT, 'stone_masonry');
    for (let k = 0; k < 5; k++) {
      g.box(px - 1, sc(32) + k, sc(102) - k, px + 1, sc(32) + k + 1, sc(103) - k, P_OAK_WARM, 'timber_oak');
    }
  }
  g.box(sc(28), sc(35), sc(101), sc(114), sc(37), sc(105), P_TIMBER_DK, 'timber_oak');
  // Watertight sloped terracotta porch roof
  const porchSteps = sc(15);
  for (let dz = 0; dz <= porchSteps; dz++) {
    const ry = Math.round(sc(44) - dz * 0.45);
    g.box(sc(27), ry, sc(91) + dz, sc(115), ry + 2, sc(91) + dz, dz % 3 === 0 ? P_TERRA_LT : P_TERRA, 'stone_masonry');
  }

  // Forged-Steel Master Anvil on oak stump on South Porch
  g.box(sc(70), DECK1_Y + 1, sc(94), sc(75), DECK1_Y + sc(6), sc(98), P_TIMBER, 'timber_oak');
  g.box(sc(69), DECK1_Y + sc(7), sc(95), sc(76), DECK1_Y + sc(10), sc(97), P_IRON, 'forged_metal');
  g.box(sc(68), DECK1_Y + sc(9), sc(95), sc(77), DECK1_Y + sc(10), sc(97), P_IRON_LT, 'forged_metal');

  // Trip-Hammer Timber Fulcrum Post & Anvil Block on SW Porch
  g.box(sc(38), DECK1_Y + 1, sc(94), sc(42), sc(18), sc(98), P_TIMBER_DK, 'timber_oak');
  g.box(sc(50), DECK1_Y + 1, sc(94), sc(54), sc(13), sc(98), P_IRON, 'forged_metal');

  // Stone Quenching Water Trough on SE Porch matching waterLayout
  g.box(sc(90), DECK1_Y + 1, sc(92), sc(106), sc(12), sc(104), P_SLAG, 'stone_masonry');
  g.clearBox(sc(92), DECK1_Y + 2, sc(94), sc(104), sc(13) + 1, sc(102));
  // Dry closed-shell quenching trough cavity (zero static water voxels)
  // Bronze & patina water tap above quenching trough
  g.box(sc(97), sc(13), D_WALL, sc(99), sc(15), sc(94), P_BRONZE, 'forged_metal');
  g.box(sc(97), sc(15), sc(92), sc(99), sc(16), sc(93), P_PATINA, 'forged_metal');

  // Forged-iron sign bracket on SE corner pier for swinging smithy_guild_sign
  g.box(sc(106), sc(46), D_WALL, sc(110), sc(47) + 1, sc(96), P_IRON, 'forged_metal');

  // Pair of warm forge porch lanterns flanking South doorway
  for (const lxRaw of [50, 90]) {
    const lx = sc(lxRaw);
    g.box(lx - 2, sc(26), D_WALL + 1, lx + 2, sc(26) + 1, D_WALL + 5, P_IRON, 'forged_metal');
    g.box(lx - 2, sc(27), D_WALL + 2, lx + 1, sc(29) + 1, D_WALL + 4, P_CORE, 'emissive_glow');
    g.box(lx - 2, sc(30), D_WALL + 1, lx + 2, sc(30) + 1, D_WALL + 5, P_BRONZE, 'forged_metal');
  }

  // 7. Watertight Pitched Terracotta Monitor Roof with Exposed Eave Rafters
  const roofHalf = sc(40);
  for (let step = 0; step <= roofHalf; step++) {
    const zN = sc(14) + step;
    const zS = sc(94) - step;
    const ry = sc(67) + Math.round(step * 0.62);
    if (zN > zS) break;
    const tileFn = step % 4 === 0 ? P_TERRA_DK : step % 2 === 0 ? P_TERRA : P_TERRA_LT;
    g.box(sc(22), ry, zN, sc(122), ry + 3, zN + 1, tileFn, 'stone_masonry');
    g.box(sc(22), ry, zS - 1, sc(122), ry + 3, zS, tileFn, 'stone_masonry');
    // Solid timber roof sheathing under tiles
    g.box(sc(24), ry - 2, zN + 1, sc(120), ry - 1, zN + 2, P_TIMBER_DK, 'timber_oak');
    g.box(sc(24), ry - 2, zS - 2, sc(120), ry - 1, zS - 1, P_TIMBER_DK, 'timber_oak');
    // Solid West & East gable end walls filling up under roof
    if (zN >= C_WALL && zS <= D_WALL) {
      g.box(A_WALL, PLATE_Y, zN, A_WALL + 5, ry, zS, P_STUCCO_SH, 'stone_masonry');
      g.box(B_WALL - 5, PLATE_Y, zN, B_WALL, ry, zS, P_STUCCO_SH, 'stone_masonry');
    }
  }
  // Exposed oak eave rafters under North & South roof overhangs
  for (let rx = sc(24); rx <= sc(120); rx += 10) {
    g.box(rx, PLATE_Y - 3, sc(15), rx + 1, PLATE_Y - 2, C_WALL, P_OAK_WARM, 'timber_oak');
    g.box(rx, PLATE_Y - 3, D_WALL, rx + 1, PLATE_Y - 2, sc(93), P_OAK_WARM, 'timber_oak');
  }

  // Vented Ridge Monitor Cupola along roof crown
  g.box(sc(40), sc(88), sc(46), sc(104), sc(95), sc(62), P_TIMBER_DK, 'timber_oak');
  g.box(sc(44), sc(91), sc(46), sc(100), sc(93), sc(47) + 1, P_EMBER, 'emissive_rune');
  g.box(sc(44), sc(91), sc(61), sc(100), sc(93), sc(62) + 1, P_EMBER, 'emissive_rune');
  // Solid monitor cap roof with copper-patina ridge crest
  const monSteps = sc(5);
  for (let dy = 0; dy <= monSteps; dy++) {
    const zPad = Math.max(1, Math.round(sc(10) - (dy / monSteps) * sc(10)));
    g.box(sc(38), sc(95) + dy, sc(54) - zPad, sc(106), sc(95) + dy, sc(54) + zPad, dy === monSteps ? P_PATINA : dy % 2 === 0 ? P_TERRA_DK : P_TERRA, 'stone_masonry');
  }
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "millrace_canal_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 7734,
    spillRimY: 0.8,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "millrace_canal_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -5.0625,
          y: 0.8,
          z: -0.0938,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.55,
      }),
      Object.freeze({
        id: "millrace_canal_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -5.0625,
          y: 0.95,
          z: -4.6313,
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
    id: "quench_trough_pool",
    closedShell: true,
    initialMass: 0,
    capacityL: 482,
    spillRimY: 1.2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "quench_trough_pool_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.2188,
          y: 1.2,
          z: 4,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.325,
      }),
      Object.freeze({
        id: "quench_trough_pool_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.2188,
          y: 1.35,
          z: 3.7438,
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
    id: "millrace_canal_pool_source",
    kind: "channel_inlet",
    flowRateLs: 18,
    localPos: Object.freeze({
      x: -5.0625,
      y: 1.05,
      z: -0.0938,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);
export const hydroRotors = Object.freeze([
  Object.freeze({
    id: "p4s2_waterwheel_master_smithy_hydro_rotor",
    pivot: Object.freeze({
      x: -5.0625,
      y: 3.1875,
      z: -0.1563,
    }),
    axis: Object.freeze({
      x: 1,
      y: 0,
      z: 0,
    }),
    bladeRadiusM: 1.8,
    bucketCount: 12,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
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
    h.hydroRotors = hydroRotors;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.375,11.5,10.875],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.452,0,-2.439],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.452,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-2.439],"yaw":0,"sizeM":[3.27,4.4,0.99],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":-2.452,"z":0,"hx":2.6355,"hz":4.3375,"floorY":0,"ceiling":4.02},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":2.6555,"z":-2.0053,"hx":2.432,"hz":2.3323,"floorY":0,"ceiling":4.02},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.6555,"z":2.3523,"hx":2.432,"hz":1.9853,"floorY":0,"ceiling":4.02},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":-2.452,"z":0,"hx":2.6355,"hz":4.3375,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":2.6555,"z":0,"hx":2.432,"hz":4.3375,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-0.8707,0,-2.0053],[1.1963,0,-2.0053]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[2.6555,0,-0.6059],[2.6555,0,1.1611]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[-0.8707,4.2,0],[1.1963,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[-2.452,0,0]},{"id":"target_f0_supply_vault","kind":"room","at":[2.6555,0,-2.0053]},{"id":"target_f0_intake_counter","kind":"room","at":[2.6555,0,2.3523]},{"id":"target_f1_master_loft","kind":"room","at":[-2.452,4.2,0]},{"id":"target_f1_drafting_bay","kind":"room","at":[2.6555,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.2,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_work_floor","floorId":0,"kind":"workshop","x":0,"z":-2.439,"hx":5.0875,"hz":1.8985,"floorY":0,"ceiling":4.02},{"roomId":"f0_supply_vault","floorId":0,"kind":"storage","x":-2.7573,"z":1.9185,"hx":2.3303,"hz":2.419,"floorY":0,"ceiling":4.02},{"roomId":"f0_intake_counter","floorId":0,"kind":"counter","x":2.3503,"z":1.9185,"hx":2.7373,"hz":2.419,"floorY":0,"ceiling":4.02},{"roomId":"f1_master_loft","floorId":1,"kind":"office","x":0,"z":-2.439,"hx":5.0875,"hz":1.8985,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_drafting_bay","floorId":1,"kind":"workshop","x":0,"z":1.9185,"hx":5.0875,"hz":2.419,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_work_floor","to":"f0_supply_vault","points":[[-2.7573,0,-1.2999],[-2.7573,0,0.4671]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_supply_vault","to":"f0_intake_counter","points":[[-1.3591,0,1.9185],[0.7079,0,1.9185]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_master_loft","to":"f1_drafting_bay","points":[[0,4.2,-1.2999],[0,4.2,0.4671]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_work_floor","to":"f1_master_loft"}],"targets":[{"id":"target_f0_work_floor","kind":"room","at":[0,0,-2.439]},{"id":"target_f0_supply_vault","kind":"room","at":[-2.7573,0,1.9185]},{"id":"target_f0_intake_counter","kind":"room","at":[2.3503,0,1.9185]},{"id":"target_f1_master_loft","kind":"room","at":[0,4.2,-2.439]},{"id":"target_f1_drafting_bay","kind":"room","at":[0,4.2,1.9185]}],"parts":[{"id":"finish_trim","roomId":"f0_work_floor"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
