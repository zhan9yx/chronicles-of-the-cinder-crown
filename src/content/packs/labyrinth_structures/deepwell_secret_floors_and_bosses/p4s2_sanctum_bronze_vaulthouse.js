/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_sanctum_bronze_vaulthouse.js
 * Unified Variant B (0.0625m) Standalone Architectural Module:
 * `c9_dws_enc_sanctum_bronze_vaulthouse` - 秘境青铜宝门 (Hidden-Stratum Bronze Treasury Gatehouse).
 *
 * Architectural craft:
 *  1. Ground-flush stepped basalt & cut-limestone sanctuary plinth (`y = 0`, `groundOffsetY = 0`)
 *     with broad `+Z` ceremonial stairs, twin front altar brazier pedestals (`emissive_glow` +
 *     `emissive_rune`), and a front-right dry-cavity ritual ablution fountain basin fed by a
 *     bronze spout (`waterLayout` v2, zero baked water voxels).
 *  2. Four-facade verdigris-bronze & monolithic stone treasury gatehouse with stepped corner
 *     buttresses (`steppedPier`), vaulted bronze portal (`archRing`) flanked by glowing seal-rune
 *     lock pillars, 8 arched bronze-mullioned treasury windows (`glassPanes = 8`), stepped
 *     verdigris-copper ribbed dome, and gilded sanctuary cupola lantern.
 *  3. Interior treasury hall with central glowing provenance relic dais, armored treasure
 *     chests, inspection lectern & bench; 6 sanctum banners (`clothParts = 6`); and 4
 *     pivot-centered local-space `kineticParts` scaled to 0.0625m.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_enc_sanctum_bronze_vaulthouse';

const VS = 0.0625;
const S = 1.6;
const sc = (v) => Math.round(v * S);

const DIM_X = 192;
const DIM_Y = 157;
const DIM_Z = 173;

const OCC_X0 = sc(4); // 6
const OCC_X1 = sc(115); // 184
const OCC_Z0 = sc(4); // 6
const OCC_Z1 = sc(103); // 165

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2;
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2;
const CX = sc(60); // 96
const CZ = sc(54); // 86

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * VS).toFixed(3));
}

function qPaint(fn, q = 2) {
  return (x, y, z) => fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

const P_BASALT_DEEP = qPaint(paint('ashlar', 0x2b2e33), 2);
const P_STONE_DK = qPaint(paint('ashlar', 0x454a52), 2);
const P_STONE_MID = qPaint(paint('ashlar', 0x666d75), 2);
const P_LIMESTONE = paint('plaster', 0xd6cfc0);
const P_BRONZE_DEEP = paint('metal', 0x6b4e23);
const P_BRONZE_MID = paint('metal', 0xa87c34);
const P_BRONZE_GOLD = paint('metal', 0xdeb04e);
const P_VERDIGRIS_DK = paint('tile', 0x356963);
const P_VERDIGRIS_LT = paint('tile', 0x4f8c83);
const P_IRON_DK = paint('metal', 0x24282e);
const P_TIMBER_DK = paint('timber', 0x4f3624);
const P_GOLD_GLOW = paint('metal', 0xffd059);
const P_FIRE_ALTAR = paint('metal', 0xff8b2e);
const P_SEAL_RUNE = paint('metal', 0x57ebff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 928,
  name: '秘境青铜宝门',
  nameEn: 'Hidden-Stratum Bronze Treasury Gatehouse',
  lore: '深井秘层尽头铆满绿锈浮雕的青铜重门宝库，正门设可旋密码锁轮盘与厚重青铜巨门，双侧祭坛火盆与长明金灯映照干槽净手泉盆。',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  buildingRole: 'deepwell_secret_sanctum_vaulthouse',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.2,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['labyrinth_structures', 'c9_lost_enclave', 'bronze_treasury', 'provenance_vault']),
});

export const facadePlan = Object.freeze({
  a: sc(18),
  b: sc(101),
  c: sc(18),
  d: sc(79),
  mid: CX,
  grade: sc(7),
  plate: sc(58),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([5.0]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 0.7,
    z: toLocalZ(sc(79)),
    widthMeters: 2.2,
    heightMeters: 2.6,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sanctum_bronze_treasury_chamber',
      name: '圣所青铜藏宝厅',
      story: 1,
      floorY: 0.7,
      ceilingY: 5.6,
      bounds: Object.freeze({ minX: -3.6, maxX: 3.6, minZ: -3.0, maxZ: 2.0 }),
    }),
  ]),
});



export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sc(33)), toLocalY(sc(40)), toLocalZ(sc(76.5))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(86)), toLocalY(sc(40)), toLocalZ(sc(76.5))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(35)), toLocalY(sc(40)), toLocalZ(sc(20.5))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(84)), toLocalY(sc(40)), toLocalZ(sc(20.5))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(20.5)), toLocalY(sc(40)), toLocalZ(sc(36))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(20.5)), toLocalY(sc(40)), toLocalZ(sc(58))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(98.5)), toLocalY(sc(40)), toLocalZ(sc(36))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(98.5)), toLocalY(sc(40)), toLocalZ(sc(58))]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49e, opacity: 0.46 }),
]);

export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(sc(41)), toLocalY(sc(50)), toLocalZ(sc(80.5))]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x2d6e68, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(78)), toLocalY(sc(50)), toLocalZ(sc(80.5))]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x2d6e68, pin: 'top', amplitude: 0.08, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(41)), toLocalY(sc(50)), toLocalZ(sc(16.5))]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xc99c3e, pin: 'top', amplitude: 0.08, phase: 2.7 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(78)), toLocalY(sc(50)), toLocalZ(sc(16.5))]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xc99c3e, pin: 'top', amplitude: 0.08, phase: 4.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(16.5)), toLocalY(sc(50)), toLocalZ(sc(48))]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x2d6e68, pin: 'top', amplitude: 0.08, phase: 5.1 }),
  Object.freeze({ position: Object.freeze([toLocalX(sc(102.5)), toLocalY(sc(50)), toLocalZ(sc(48))]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x2d6e68, pin: 'top', amplitude: 0.08, phase: 0.8 }),
]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'bronze_vault_giant_door',
    node: 'bronze_vault_giant_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(sc(49)), toLocalY(sc(20.5)), toLocalZ(sc(76))]),
    position: Object.freeze([toLocalX(sc(49)), toLocalY(sc(20.5)), toLocalZ(sc(76))]),
    rangeRad: 1.45,
    speed: 0.85,
  }),
  Object.freeze({
    id: 'vault_cipher_lock_wheel',
    node: 'vault_cipher_lock_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(CX), toLocalY(sc(43)), toLocalZ(sc(80.5))]),
    position: Object.freeze([toLocalX(CX), toLocalY(sc(43)), toLocalZ(sc(80.5))]),
    rangeRad: 6.28,
    speed: 0.72,
  }),
  Object.freeze({
    id: 'sanctum_gold_lantern_left',
    node: 'sanctum_gold_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(45)), toLocalY(sc(38)), toLocalZ(sc(82))]),
    position: Object.freeze([toLocalX(sc(45)), toLocalY(sc(38)), toLocalZ(sc(82))]),
    rangeRad: 0.12,
    speed: 1.32,
  }),
  Object.freeze({
    id: 'sanctum_gold_lantern_right',
    node: 'sanctum_gold_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(sc(74)), toLocalY(sc(38)), toLocalZ(sc(82))]),
    position: Object.freeze([toLocalX(sc(74)), toLocalY(sc(38)), toLocalZ(sc(82))]),
    rangeRad: 0.12,
    speed: 1.45,
  }),
]);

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
    makeSocket('sock_vault_giant_door', toLocalX(CX), toLocalY(sc(7)), toLocalZ(sc(90)), toLocalX(CX), toLocalY(sc(7)), toLocalZ(sc(81)), toLocalX(CX), toLocalY(sc(7)), toLocalZ(sc(67)), 'bronze_vault_giant_door'),
    makeSocket('sock_cipher_wheel', toLocalX(CX), toLocalY(sc(7)), toLocalZ(sc(87)), toLocalX(CX), toLocalY(sc(7)), toLocalZ(sc(82)), toLocalX(CX), toLocalY(sc(7)), toLocalZ(sc(92)), 'vault_cipher_lock_wheel'),
    makeSocket('sock_relic_lectern', toLocalX(CX), toLocalY(sc(7)), toLocalZ(sc(58)), toLocalX(CX), toLocalY(sc(7)), toLocalZ(sc(52)), toLocalX(CX), toLocalY(sc(7)), toLocalZ(sc(62))),
    makeSocket('sock_warden_bench', toLocalX(sc(38)), toLocalY(sc(7)), toLocalZ(sc(48)), toLocalX(sc(32)), toLocalY(sc(7)), toLocalZ(sc(48)), toLocalX(sc(40)), toLocalY(sc(7)), toLocalZ(sc(48))),
    makeSocket('sock_ablution_basin', toLocalX(sc(72)), toLocalY(sc(7)), toLocalZ(sc(88)), toLocalX(sc(76)), toLocalY(sc(7)), toLocalZ(sc(88)), toLocalX(sc(69)), toLocalY(sc(7)), toLocalZ(sc(92))),
    makeSocket('sock_altar_brazier', toLocalX(sc(26)), toLocalY(sc(7)), toLocalZ(sc(92)), toLocalX(sc(22)), toLocalY(sc(7)), toLocalZ(sc(92)), toLocalX(sc(29)), toLocalY(sc(7)), toLocalZ(sc(96))),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_bronze_vault_door',
      kind: 'door',
      socket: 'sock_vault_giant_door',
      node: 'bronze_vault_giant_door',
      at: Object.freeze([toLocalX(CX), toLocalY(sc(20)), toLocalZ(sc(76))]),
    }),
    Object.freeze({
      id: 'port_cipher_lock_dial',
      kind: 'control',
      socket: 'sock_cipher_wheel',
      node: 'vault_cipher_lock_wheel',
      at: Object.freeze([toLocalX(CX), toLocalY(sc(43)), toLocalZ(sc(80.5))]),
    }),
    Object.freeze({
      id: 'port_relic_display_dais',
      kind: 'counter',
      socket: 'sock_relic_lectern',
      at: Object.freeze([toLocalX(CX), toLocalY(sc(18)), toLocalZ(sc(46))]),
    }),
    Object.freeze({
      id: 'port_warden_stone_bench',
      kind: 'seat',
      socket: 'sock_warden_bench',
      at: Object.freeze([toLocalX(sc(28)), toLocalY(sc(12)), toLocalZ(sc(48))]),
    }),
    Object.freeze({
      id: 'port_ritual_ablution_font',
      kind: 'water',
      socket: 'sock_ablution_basin',
      at: Object.freeze([toLocalX(sc(84)), toLocalY(sc(12)), toLocalZ(sc(88))]),
    }),
    Object.freeze({
      id: 'port_sanctum_altar_flame',
      kind: 'light',
      socket: 'sock_altar_brazier',
      at: Object.freeze([toLocalX(sc(18)), toLocalY(sc(25)), toLocalZ(sc(92))]),
    }),
  ]),
});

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

function buildBronzeVaultDoorBuffers(lodStep) {
  const sg = new VoxelCraftGrid(35, 40, 6, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 34, 39, 5, P_BRONZE_DEEP, 'forged_metal');
  sg.box(3, 3, 0, 31, 36, 5, P_VERDIGRIS_DK, 'roof_tile');
  sg.box(0, 17, 0, 34, 21, 5, P_BRONZE_GOLD, 'forged_metal');
  sg.box(14, 3, 0, 19, 36, 5, P_BRONZE_MID, 'forged_metal');
  sg.box(14, 16, 0, 19, 22, 5, P_SEAL_RUNE, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 1.1, -1.25, 0);
}

function buildCipherLockWheelBuffers(lodStep) {
  const sg = new VoxelCraftGrid(22, 22, 5, { voxelSizeMeters: VS });
  for (let x = 0; x < 22; x += 1) {
    for (let y = 0; y < 22; y += 1) {
      const dx = x - 10.5;
      const dy = y - 10.5;
      const dist = Math.hypot(dx, dy);
      if (dist >= 7.0 && dist <= 10.2) {
        sg.box(x, y, 0, x, y, 4, P_BRONZE_GOLD, 'forged_metal');
      }
    }
  }
  sg.box(3, 9, 1, 18, 12, 3, P_BRONZE_MID, 'forged_metal');
  sg.box(9, 3, 1, 12, 18, 3, P_BRONZE_MID, 'forged_metal');
  sg.box(8, 8, 0, 13, 13, 4, P_SEAL_RUNE, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 0, -0.7, 0);
}

function buildGoldSanctumLanternBuffers(lodStep) {
  const sg = new VoxelCraftGrid(10, 14, 10, { voxelSizeMeters: VS });
  sg.box(4, 10, 4, 5, 13, 5, P_BRONZE_DEEP, 'forged_metal');
  sg.box(2, 8, 2, 7, 9, 7, P_BRONZE_GOLD, 'forged_metal');
  sg.box(3, 3, 3, 6, 7, 6, P_GOLD_GLOW, 'emissive_glow');
  sg.box(2, 1, 2, 7, 2, 7, P_BRONZE_GOLD, 'forged_metal');
  sg.box(4, 0, 4, 5, 1, 5, P_BRONZE_DEEP, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoor = [toLocalX(sc(49)), toLocalY(sc(20.5)), toLocalZ(sc(76))];
  const pWheel = [toLocalX(CX), toLocalY(sc(43)), toLocalZ(sc(80.5))];
  const pLampL = [toLocalX(sc(45)), toLocalY(sc(38)), toLocalZ(sc(82))];
  const pLampR = [toLocalX(sc(74)), toLocalY(sc(38)), toLocalZ(sc(82))];

  handle.object3D.children.push(
    {
      name: 'bronze_vault_giant_door',
      isBone: true,
      position: pDoor,
      pivot: pDoor,
      rotation: [0, 0, 0],
      buffers: buildBronzeVaultDoorBuffers(lodStep),
      children: [],
    },
    {
      name: 'vault_cipher_lock_wheel',
      isBone: true,
      position: pWheel,
      pivot: pWheel,
      rotation: [0, 0, 0],
      buffers: buildCipherLockWheelBuffers(lodStep),
      children: [],
    },
    {
      name: 'sanctum_gold_lantern_left',
      isBone: true,
      position: pLampL,
      pivot: pLampL,
      rotation: [0, 0, 0],
      buffers: buildGoldSanctumLanternBuffers(lodStep),
      children: [],
    },
    {
      name: 'sanctum_gold_lantern_right',
      isBone: true,
      position: pLampR,
      pivot: pLampR,
      rotation: [0, 0, 0],
      buffers: buildGoldSanctumLanternBuffers(lodStep),
      children: [],
    },
  );
}

function sculptSanctumBronzeVaulthouse(g) {
  const FLOOR_Y = sc(7); // 11
  const PLATE_Y = sc(58); // 93
  const A = facadePlan.a; // 29
  const B = facadePlan.b; // 162
  const C = facadePlan.c; // 29
  const DW = facadePlan.d; // 126

  // 1. Ground-flush Stepped Basalt & Limestone Sanctum Plinth
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 2, OCC_Z1, P_BASALT_DEEP, 'stone_masonry');
  g.box(sc(10), 3, sc(10), sc(109), sc(4), sc(97), P_STONE_DK, 'stone_masonry');
  g.box(sc(14), sc(5), sc(14), sc(105), FLOOR_Y, sc(94), P_STONE_MID, 'stone_masonry');
  g.box(sc(26), FLOOR_Y, sc(26), sc(93), FLOOR_Y, sc(76), P_LIMESTONE, 'stone_masonry');
  g.box(sc(55), FLOOR_Y, sc(44), sc(64), FLOOR_Y, sc(94), P_BRONZE_DEEP, 'forged_metal');

  // Broad front (+Z) ceremonial approach stairs
  for (let s = 0; s < 5; s += 1) {
    const sy = Math.max(3, FLOOR_Y - s * 2);
    const z0 = sc(95) + s * 3;
    g.box(sc(46), 3, z0, sc(73), sy, z0 + 2, (s % 2 === 0) ? P_LIMESTONE : P_STONE_MID, 'stone_masonry');
  }

  // Twin Front Ceremonial Altar Brazier Pedestals
  for (const bxRaw of [15, 96]) {
    const bx = sc(bxRaw);
    g.box(bx, FLOOR_Y + 1, sc(86), bx + sc(8), sc(22), sc(94), P_STONE_DK, 'stone_masonry');
    g.box(bx + 2, sc(23), sc(87), bx + sc(7), sc(24) + 1, sc(93), P_BRONZE_MID, 'forged_metal');
    g.box(bx + 3, sc(24) + 1, sc(88), bx + sc(6), sc(26) + 1, sc(92), P_FIRE_ALTAR, 'emissive_glow');
    g.box(bx + 5, sc(14), sc(93), bx + sc(5), sc(18), sc(94), P_SEAL_RUNE, 'emissive_rune');
  }

  // 2. Front-Right Dry-Cavity Ritual Ablution Fountain Basin (ZERO baked water)
  g.box(sc(76), FLOOR_Y + 1, sc(82), sc(92), sc(14), sc(94), P_LIMESTONE, 'stone_masonry');
  g.box(sc(77), sc(14), sc(83), sc(91), sc(14) + 1, sc(93), P_VERDIGRIS_LT, 'roof_tile');
  g.clearBox(sc(79), sc(9), sc(85), sc(89), sc(14) + 1, sc(91));
  g.box(sc(81), sc(14), sc(82), sc(87), sc(19), sc(83), P_LIMESTONE, 'stone_masonry');
  g.box(sc(82), sc(16), sc(83), sc(86), sc(18), sc(85), P_BRONZE_GOLD, 'forged_metal');

  // 3. Four-Facade Verdigris-Bronze & Monolithic Stone Treasury Gatehouse
  g.box(A, FLOOR_Y + 1, C, B, PLATE_Y, DW, P_STONE_MID, 'stone_masonry');
  g.clearBox(sc(24), FLOOR_Y + 1, sc(24), sc(95), PLATE_Y - 3, sc(73));

  // Heavy stepped corner armored fortress buttresses with bronze frieze caps + ArchitecturalRelief
  const frontW = wallFrame(g, 'front', DW);
  const rearW = wallFrame(g, 'rear', C);
  const leftW = wallFrame(g, 'left', A);
  const rightW = wallFrame(g, 'right', B);

  for (const pxRaw of [15, 95]) {
    for (const pzRaw of [15, 73]) {
      const px = sc(pxRaw);
      const pz = sc(pzRaw);
      const bw = sc(9);
      g.box(px, FLOOR_Y + 1, pz, px + bw, sc(32), pz + bw, P_STONE_DK, 'stone_masonry');
      g.box(px + 2, sc(33), pz + 2, px + bw - 2, PLATE_Y, pz + bw - 2, P_STONE_MID, 'stone_masonry');
      g.box(px, sc(31), pz, px + bw, sc(33), pz + bw, P_BRONZE_DEEP, 'forged_metal');
      g.box(px, sc(54), pz, px + bw, sc(56), pz + bw, P_BRONZE_MID, 'forged_metal');
    }
  }
  for (const ux of [A + 6, B - 6]) {
    steppedPier(frontW, { center: ux, base: FLOOR_Y, spring: PLATE_Y - 4, half: 4, stone: P_STONE_DK, trim: P_BRONZE_MID });
    steppedPier(rearW, { center: ux, base: FLOOR_Y, spring: PLATE_Y - 4, half: 4, stone: P_STONE_DK, trim: P_BRONZE_MID });
  }
  for (const uz of [C + 6, DW - 6]) {
    steppedPier(leftW, { center: uz, base: FLOOR_Y, spring: PLATE_Y - 4, half: 4, stone: P_STONE_DK, trim: P_BRONZE_MID });
    steppedPier(rightW, { center: uz, base: FLOOR_Y, spring: PLATE_Y - 4, half: 4, stone: P_STONE_DK, trim: P_BRONZE_MID });
  }

  // Horizontal verdigris-bronze relief frieze courses wrapping all 4 facades
  for (const fyRaw of [26, 54]) {
    const fy = sc(fyRaw);
    g.box(A - 2, fy, C - 2, B + 2, fy + 2, C + 2, P_BRONZE_MID, 'forged_metal');
    g.box(A - 2, fy, DW - 2, B + 2, fy + 2, DW + 2, P_BRONZE_MID, 'forged_metal');
    g.box(A - 2, fy, C - 2, A + 2, fy + 2, DW + 2, P_BRONZE_MID, 'forged_metal');
    g.box(B - 2, fy, C - 2, B + 2, fy + 2, DW + 2, P_BRONZE_MID, 'forged_metal');
  }

  // Front (+Z) Grand Bronze Treasury Portal + archRing voussoirs
  g.clearBox(sc(49), FLOOR_Y + 1, sc(73), sc(70), sc(33), DW + 3);
  g.box(sc(44), FLOOR_Y + 1, sc(78), sc(48), sc(36), sc(82), P_BRONZE_DEEP, 'forged_metal');
  g.box(sc(71), FLOOR_Y + 1, sc(78), sc(75), sc(36), sc(82), P_BRONZE_DEEP, 'forged_metal');
  g.box(sc(43), sc(34), sc(78), sc(76), sc(38), sc(83), P_BRONZE_MID, 'forged_metal');
  g.box(sc(43), sc(38), sc(79), sc(47), sc(40), sc(83), P_BRONZE_GOLD, 'forged_metal');
  g.box(sc(72), sc(38), sc(79), sc(76), sc(40), sc(83), P_BRONZE_GOLD, 'forged_metal');
  archRing(frontW, {
    center: CX,
    spring: sc(31),
    radius: 17,
    thickness: 4,
    depth: 5,
    stone: P_BRONZE_MID,
    joint: P_BRONZE_DEEP,
    key: P_BRONZE_GOLD,
  });
  g.clearBox(sc(49), FLOOR_Y + 1, sc(73), sc(70), sc(33), DW + 3);
  g.box(sc(45), sc(17), sc(81), sc(47), sc(25), sc(82) + 1, P_SEAL_RUNE, 'emissive_rune');
  g.box(sc(72), sc(17), sc(81), sc(74), sc(25), sc(82) + 1, P_SEAL_RUNE, 'emissive_rune');
  g.box(sc(52), sc(37), sc(78), sc(67), sc(50), sc(80), P_VERDIGRIS_DK, 'roof_tile');

  // Eight Bronze-Mullioned Through-Wall Windows with archRing hoods across all 4 facades
  const winY0 = sc(34);
  const winY1 = sc(45);
  for (const wxRaw of [27, 80]) {
    const wx = sc(wxRaw);
    const wx1 = wx + sc(11);
    g.clearBox(wx, winY0, sc(73), wx1, winY1, DW + 3);
    g.box(wx - 2, winY0 - 2, sc(77), wx1 + 2, winY0 - 1, DW + 2, P_BRONZE_DEEP, 'forged_metal');
    g.box(wx - 2, winY1 + 1, sc(77), wx1 + 2, winY1 + 2, DW + 2, P_BRONZE_DEEP, 'forged_metal');
    g.box(Math.round((wx + wx1) * 0.5), winY0, sc(78), Math.round((wx + wx1) * 0.5) + 1, winY1, DW, P_BRONZE_MID, 'forged_metal');
    archRing(frontW, { center: Math.round((wx + wx1) * 0.5), spring: winY1 - 4, radius: 9, thickness: 2, depth: 3, stone: P_BRONZE_MID, joint: P_BRONZE_DEEP, key: P_BRONZE_GOLD });
  }
  for (const wxRaw of [29, 78]) {
    const wx = sc(wxRaw);
    const wx1 = wx + sc(11);
    g.clearBox(wx, winY0, C - 3, wx1, winY1, sc(24));
    g.box(wx - 2, winY0 - 2, C - 2, wx1 + 2, winY0 - 1, sc(20), P_BRONZE_DEEP, 'forged_metal');
    g.box(wx - 2, winY1 + 1, C - 2, wx1 + 2, winY1 + 2, sc(20), P_BRONZE_DEEP, 'forged_metal');
    g.box(Math.round((wx + wx1) * 0.5), winY0, C, Math.round((wx + wx1) * 0.5) + 1, winY1, sc(19), P_BRONZE_MID, 'forged_metal');
    archRing(rearW, { center: Math.round((wx + wx1) * 0.5), spring: winY1 - 4, radius: 9, thickness: 2, depth: 3, stone: P_BRONZE_MID, joint: P_BRONZE_DEEP, key: P_BRONZE_GOLD });
  }
  for (const wzRaw of [30, 52]) {
    const wz = sc(wzRaw);
    const wz1 = wz + sc(11);
    const midZ = Math.round((wz + wz1) * 0.5);
    g.clearBox(A - 3, winY0, wz, sc(24), winY1, wz1);
    g.box(A - 2, winY0 - 2, wz - 2, sc(20), winY0 - 1, wz1 + 2, P_BRONZE_DEEP, 'forged_metal');
    g.box(A - 2, winY1 + 1, wz - 2, sc(20), winY1 + 2, wz1 + 2, P_BRONZE_DEEP, 'forged_metal');
    g.box(A, winY0, midZ, sc(19), winY1, midZ + 1, P_BRONZE_MID, 'forged_metal');
    archRing(leftW, { center: midZ, spring: winY1 - 4, radius: 9, thickness: 2, depth: 3, stone: P_BRONZE_MID, joint: P_BRONZE_DEEP, key: P_BRONZE_GOLD });

    g.clearBox(sc(95), winY0, wz, B + 3, winY1, wz1);
    g.box(sc(99), winY0 - 2, wz - 2, B + 2, winY0 - 1, wz1 + 2, P_BRONZE_DEEP, 'forged_metal');
    g.box(sc(99), winY1 + 1, wz - 2, B + 2, winY1 + 2, wz1 + 2, P_BRONZE_DEEP, 'forged_metal');
    g.box(sc(100), winY0, midZ, B, winY1, midZ + 1, P_BRONZE_MID, 'forged_metal');
    archRing(rightW, { center: midZ, spring: winY1 - 4, radius: 9, thickness: 2, depth: 3, stone: P_BRONZE_MID, joint: P_BRONZE_DEEP, key: P_BRONZE_GOLD });
  }

  // 4. Interior Sanctum Treasury Hall Furnishings
  g.box(sc(53), FLOOR_Y + 1, sc(40), sc(66), sc(11), sc(52), P_STONE_DK, 'stone_masonry');
  g.box(sc(55), sc(12), sc(42), sc(64), sc(17), sc(50), P_BRONZE_DEEP, 'forged_metal');
  g.box(sc(58), sc(18), sc(44), sc(61), sc(24), sc(47), P_SEAL_RUNE, 'emissive_rune');

  g.box(sc(26), sc(12), sc(40), sc(32), sc(13) + 1, sc(56), P_LIMESTONE, 'stone_masonry');
  g.box(sc(27), FLOOR_Y + 1, sc(42), sc(31), sc(11), sc(44), P_STONE_DK, 'stone_masonry');
  g.box(sc(27), FLOOR_Y + 1, sc(52), sc(31), sc(11), sc(54), P_STONE_DK, 'stone_masonry');

  for (const czRaw of [34, 52]) {
    const cz = sc(czRaw);
    g.box(sc(85), FLOOR_Y + 1, cz, sc(93), sc(15), cz + sc(8), P_TIMBER_DK, 'wood_planks');
    g.box(sc(85), sc(13), cz, sc(93), sc(15), cz + sc(8), P_BRONZE_GOLD, 'forged_metal');
  }

  // 5. Overhanging Cornice, Clerestory Drum, Verdigris-Bronze Ribbed Dome & Golden Cupola
  g.box(sc(14), sc(56), sc(14), sc(105), sc(59), sc(83), P_LIMESTONE, 'stone_masonry');
  g.box(sc(14), sc(59), sc(14), sc(105), sc(59) + 1, sc(83), P_BRONZE_MID, 'forged_metal');
  g.clearBox(sc(29), sc(56), sc(29), sc(90), sc(59) + 1, sc(68));

  // Clerestory lantern drum
  g.box(sc(24), sc(60), sc(24), sc(95), sc(67), sc(73), P_STONE_DK, 'stone_masonry');
  g.clearBox(sc(29), sc(60), sc(29), sc(90), sc(67), sc(68));
  for (const dxRaw of [38, 59, 80]) {
    const dx = sc(dxRaw);
    g.box(dx, sc(60), sc(23), dx + 3, sc(67), sc(25), P_BRONZE_GOLD, 'forged_metal');
    g.box(dx, sc(60), sc(72), dx + 3, sc(67), sc(74), P_BRONZE_GOLD, 'forged_metal');
  }

  // Six-tiered verdigris-copper ribbed treasury dome
  for (let tier = 0; tier < 6; tier += 1) {
    const ry0 = sc(68 + tier * 3);
    const ry1 = sc(68 + (tier + 1) * 3) - 1;
    const xPad = sc(tier * 4);
    const zPad = sc(tier * 3);
    const x0 = sc(22) + xPad;
    const x1 = sc(97) - xPad;
    const z0 = sc(22) + zPad;
    const z1 = sc(75) - zPad;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_VERDIGRIS_DK : P_VERDIGRIS_LT, 'roof_tile');
      g.box(CX - 3, ry0, z0 - 2, CX + 3, ry1 + 1, z1 + 2, P_BRONZE_GOLD, 'forged_metal');
      g.box(x0 - 2, ry0, sc(47), x1 + 2, ry1 + 1, sc(50), P_BRONZE_GOLD, 'forged_metal');
      if (tier < 4 && x0 + 8 < x1 - 8 && z0 + 8 < z1 - 8) {
        g.clearBox(x0 + 8, ry0, z0 + 8, x1 - 8, ry1, z1 - 8);
      }
    }
  }

  // Gilded Sanctuary Cupola Lantern & Everlasting Beacon Finial
  g.box(sc(51), sc(85), sc(42), sc(68), sc(87), sc(55), P_BRONZE_DEEP, 'forged_metal');
  g.box(sc(54), sc(88), sc(45), sc(65), sc(91), sc(52), P_GOLD_GLOW, 'emissive_glow');
  g.box(sc(53), sc(92), sc(44), sc(66), sc(93), sc(53), P_BRONZE_GOLD, 'forged_metal');
  g.box(sc(58), sc(94), sc(47), sc(61), Math.min(DIM_Y - 1, sc(95)), sc(50), P_SEAL_RUNE, 'emissive_rune');
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "sanctum_ablution_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 313,
    spillRimY: 1.375,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "sanctum_ablution_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 2.406,
          y: 1.375,
          z: 3.4375,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.25,
      }),
      Object.freeze({
        id: "sanctum_ablution_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 2.406,
          y: 1.525,
          z: 3.275,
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
    id: "sanctum_ablution_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 2.406,
      y: 1.625,
      z: 3.4375,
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
  sculptSanctumBronzeVaulthouse(g);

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
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,9.625,10.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.5,"hz":4.05,"floorY":0,"ceiling":8.1813}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
