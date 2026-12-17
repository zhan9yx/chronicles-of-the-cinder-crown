/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_sanctum_bronze_vaulthouse.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c9_dws_enc_sanctum_bronze_vaulthouse` - 秘境青铜宝门 (Hidden-Stratum Bronze Treasury Gatehouse).
 *
 * Architectural craft:
 *  1. Ground-flush stepped basalt & cut-limestone sanctuary plinth (`y = 0`, `groundOffsetY = 0`)
 *     with broad `+Z` ceremonial stairs, twin front altar brazier pedestals (`emissive_glow` +
 *     `emissive_rune` >= 2x2x2), and a front-right dry-cavity ritual ablution fountain basin
 *     fed by a bronze spout (ZERO baked water_surface voxels; pool & spout pour declared via
 *     static top-level `waterLayout` v2).
 *  2. Four-facade verdigris-bronze & monolithic stone treasury gatehouse (`+Z` vaulted bronze
 *     portal flanked by glowing seal-rune lock pillars), 8 bronze-mullioned treasury windows
 *     (`glassPanes = 8`), stepped verdigris-copper ribbed dome, and gilded sanctuary cupola
 *     lantern (`detached_cells = 0`).
 *  3. Interior treasury hall with central glowing provenance relic dais, armored treasure
 *     chests, inspection lectern & bench; 6 sanctum banners (`clothParts = 6`); and 4
 *     pivot-centered local-space `kineticParts` (`bronze_vault_giant_door`, rotating
 *     `vault_cipher_lock_wheel`, and twin hanging gilded everlasting sanctum lamps).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_sanctum_bronze_vaulthouse';

const VS = 0.1;
const DIM_X = 120;
const DIM_Y = 98;
const DIM_Z = 108;

// Exact occupied bounds: x = 4..115 (11.2m), z = 4..103 (10.0m)
const OCC_X0 = 4;
const OCC_X1 = 115;
const OCC_Z0 = 4;
const OCC_Z1 = 103;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 60.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 54.0
const CX = 60;
const CZ = 54;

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
const P_BASALT_DEEP = paint('ashlar', 0x2b2e33);
const P_STONE_DK = paint('ashlar', 0x454a52);
const P_STONE_MID = paint('ashlar', 0x666d75);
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
  a: 18,
  b: 101,
  c: 18,
  d: 79,
  mid: CX,
  grade: 7,
  plate: 58,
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
    z: toLocalZ(79),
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

// ---- Water Layout v2 (strict schema: front-right dry-cavity ritual ablution basin + bronze spout) ----
export const waterLayout = Object.freeze({
  version: 2,
  pools: Object.freeze([
    Object.freeze({
      id: 'sanctum_ablution_basin',
      outlineXZ: Object.freeze([
        Object.freeze([toLocalX(79), toLocalZ(85)]),
        Object.freeze([toLocalX(89), toLocalZ(85)]),
        Object.freeze([toLocalX(89), toLocalZ(91)]),
        Object.freeze([toLocalX(79), toLocalZ(91)]),
      ]),
      bottomY: toLocalY(9),
      levelY: toLocalY(12),
      rimY: toLocalY(14),
      waveM: 0.014,
    }),
  ]),
  flows: Object.freeze([
    Object.freeze({
      id: 'ritual_bronze_spout',
      kind: 'pour',
      source: Object.freeze([toLocalX(84), toLocalY(17), toLocalZ(84.5)]),
      receiver: 'sanctum_ablution_basin',
      landingXZ: Object.freeze([toLocalX(84), toLocalZ(87.5)]),
      widthM: 0.16,
    }),
  ]),
});

// ---- Glass Panes (8 bronze-mullioned treasury clerestory & flank windows, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(40), toLocalZ(76.5)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(86), toLocalY(40), toLocalZ(76.5)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 0, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(35), toLocalY(40), toLocalZ(20.5)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(84), toLocalY(40), toLocalZ(20.5)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(20.5), toLocalY(40), toLocalZ(36)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(20.5), toLocalY(40), toLocalZ(58)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(98.5), toLocalY(40), toLocalZ(36)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(98.5), toLocalY(40), toLocalZ(58)]), size: Object.freeze([1.2, 1.2]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffe49e, opacity: 0.46 }),
]);

// ---- Cloth Parts (6 Morningstar & Sunken Crown sanctum banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(41), toLocalY(50), toLocalZ(80.5)]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x2d6e68, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(78), toLocalY(50), toLocalZ(80.5)]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 0, 0]), tint: 0x2d6e68, pin: 'top', amplitude: 0.08, phase: 1.4 }),
  Object.freeze({ position: Object.freeze([toLocalX(41), toLocalY(50), toLocalZ(16.5)]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xc99c3e, pin: 'top', amplitude: 0.08, phase: 2.7 }),
  Object.freeze({ position: Object.freeze([toLocalX(78), toLocalY(50), toLocalZ(16.5)]), size: Object.freeze([0.8, 2.3]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xc99c3e, pin: 'top', amplitude: 0.08, phase: 4.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(16.5), toLocalY(50), toLocalZ(48)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x2d6e68, pin: 'top', amplitude: 0.08, phase: 5.1 }),
  Object.freeze({ position: Object.freeze([toLocalX(102.5), toLocalY(50), toLocalZ(48)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x2d6e68, pin: 'top', amplitude: 0.08, phase: 0.8 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'bronze_vault_giant_door',
    node: 'bronze_vault_giant_door',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(49), toLocalY(20.5), toLocalZ(76)]),
    position: Object.freeze([toLocalX(49), toLocalY(20.5), toLocalZ(76)]),
    rangeRad: 1.45,
    speed: 0.85,
  }),
  Object.freeze({
    id: 'vault_cipher_lock_wheel',
    node: 'vault_cipher_lock_wheel',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(60), toLocalY(43), toLocalZ(80.5)]),
    position: Object.freeze([toLocalX(60), toLocalY(43), toLocalZ(80.5)]),
    rangeRad: 6.28,
    speed: 0.72,
  }),
  Object.freeze({
    id: 'sanctum_gold_lantern_left',
    node: 'sanctum_gold_lantern_left',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(45), toLocalY(38), toLocalZ(82)]),
    position: Object.freeze([toLocalX(45), toLocalY(38), toLocalZ(82)]),
    rangeRad: 0.12,
    speed: 1.32,
  }),
  Object.freeze({
    id: 'sanctum_gold_lantern_right',
    node: 'sanctum_gold_lantern_right',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(74), toLocalY(38), toLocalZ(82)]),
    position: Object.freeze([toLocalX(74), toLocalY(38), toLocalZ(82)]),
    rangeRad: 0.12,
    speed: 1.45,
  }),
]);

// ---- Furnishing Meta & Interaction Sockets (paired 1-to-1 with atomicSpec v1) ----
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
    makeSocket('sock_vault_giant_door', toLocalX(60), toLocalY(7), toLocalZ(90), toLocalX(60), toLocalY(7), toLocalZ(81), toLocalX(60), toLocalY(7), toLocalZ(67), 'bronze_vault_giant_door'),
    makeSocket('sock_cipher_wheel', toLocalX(60), toLocalY(7), toLocalZ(87), toLocalX(60), toLocalY(7), toLocalZ(82), toLocalX(60), toLocalY(7), toLocalZ(92), 'vault_cipher_lock_wheel'),
    makeSocket('sock_relic_lectern', toLocalX(60), toLocalY(7), toLocalZ(58), toLocalX(60), toLocalY(7), toLocalZ(52), toLocalX(60), toLocalY(7), toLocalZ(62)),
    makeSocket('sock_warden_bench', toLocalX(38), toLocalY(7), toLocalZ(48), toLocalX(32), toLocalY(7), toLocalZ(48), toLocalX(40), toLocalY(7), toLocalZ(48)),
    makeSocket('sock_ablution_basin', toLocalX(72), toLocalY(7), toLocalZ(88), toLocalX(76), toLocalY(7), toLocalZ(88), toLocalX(69), toLocalY(7), toLocalZ(92)),
    makeSocket('sock_altar_brazier', toLocalX(26), toLocalY(7), toLocalZ(92), toLocalX(22), toLocalY(7), toLocalZ(92), toLocalX(29), toLocalY(7), toLocalZ(96)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_bronze_vault_door',
      kind: 'door',
      socket: 'sock_vault_giant_door',
      node: 'bronze_vault_giant_door',
      at: Object.freeze([toLocalX(60), toLocalY(20), toLocalZ(76)]),
    }),
    Object.freeze({
      id: 'port_cipher_lock_dial',
      kind: 'control',
      socket: 'sock_cipher_wheel',
      node: 'vault_cipher_lock_wheel',
      at: Object.freeze([toLocalX(60), toLocalY(43), toLocalZ(80.5)]),
    }),
    Object.freeze({
      id: 'port_relic_display_dais',
      kind: 'counter',
      socket: 'sock_relic_lectern',
      at: Object.freeze([toLocalX(60), toLocalY(18), toLocalZ(46)]),
    }),
    Object.freeze({
      id: 'port_warden_stone_bench',
      kind: 'seat',
      socket: 'sock_warden_bench',
      at: Object.freeze([toLocalX(28), toLocalY(12), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'port_ritual_ablution_font',
      kind: 'water',
      socket: 'sock_ablution_basin',
      at: Object.freeze([toLocalX(84), toLocalY(12), toLocalZ(88)]),
    }),
    Object.freeze({
      id: 'port_sanctum_altar_flame',
      kind: 'light',
      socket: 'sock_altar_brazier',
      at: Object.freeze([toLocalX(18), toLocalY(25), toLocalZ(92)]),
    }),
  ]),
});

// ---- Per-triangle outward winding normalization ----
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

function buildBronzeVaultDoorBuffers(lodStep) {
  // Massive riveted verdigris-bronze treasury door (22x25x4 -> 2.2m x 2.5m x 0.4m)
  // Left hinge sits strictly at local x = 0, centered vertically around y = 0.
  const sg = new VoxelCraftGrid(22, 25, 4, { voxelSizeMeters: VS });
  sg.box(0, 0, 0, 21, 24, 3, P_BRONZE_DEEP, 'forged_metal');
  sg.box(2, 2, 0, 19, 22, 3, P_VERDIGRIS_DK, 'roof_tile');
  // Raised gilded bronze relief bands & locking bars
  sg.box(0, 11, 0, 21, 13, 3, P_BRONZE_GOLD, 'forged_metal');
  sg.box(9, 2, 0, 12, 22, 3, P_BRONZE_MID, 'forged_metal');
  // Glowing cyan twin-seal glyph core at center of vault door (emissive_rune 4x4x4)
  sg.box(9, 10, 0, 12, 14, 3, P_SEAL_RUNE, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 1.1, -1.25, 0);
}

function buildCipherLockWheelBuffers(lodStep) {
  // Ornate circular spoked bronze combination lock wheel centered strictly at local (0, 0, 0)
  const sg = new VoxelCraftGrid(14, 14, 3, { voxelSizeMeters: VS });
  for (let x = 0; x < 14; x += 1) {
    for (let y = 0; y < 14; y += 1) {
      const dx = x - 6.5;
      const dy = y - 6.5;
      const dist = Math.hypot(dx, dy);
      if (dist >= 4.4 && dist <= 6.4) {
        sg.box(x, y, 0, x, y, 2, P_BRONZE_GOLD, 'forged_metal');
      }
    }
  }
  sg.box(2, 6, 1, 11, 7, 1, P_BRONZE_MID, 'forged_metal');
  sg.box(6, 2, 1, 7, 11, 1, P_BRONZE_MID, 'forged_metal');
  sg.box(5, 5, 0, 8, 8, 2, P_SEAL_RUNE, 'emissive_rune');
  return meshLocalGrid(sg, lodStep, 0, -0.7, 0);
}

function buildGoldSanctumLanternBuffers(lodStep) {
  // Hanging gilded everlasting sanctum lamp centered on X/Z = 0, hanging below pivot
  const sg = new VoxelCraftGrid(6, 9, 6, { voxelSizeMeters: VS });
  sg.box(2, 6, 2, 3, 8, 3, P_BRONZE_DEEP, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE_GOLD, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_GOLD_GLOW, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRONZE_GOLD, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_BRONZE_DEEP, 'forged_metal');
  return meshLocalGrid(sg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDoor = [toLocalX(49), toLocalY(20.5), toLocalZ(76)];
  const pWheel = [toLocalX(60), toLocalY(43), toLocalZ(80.5)];
  const pLampL = [toLocalX(45), toLocalY(38), toLocalZ(82)];
  const pLampR = [toLocalX(74), toLocalY(38), toLocalZ(82)];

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
  const FLOOR_Y = 7;
  const PLATE_Y = 58;

  // 1. Ground-flush Stepped Basalt & Limestone Sanctum Plinth (y = 0..7)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_BASALT_DEEP, 'stone_masonry');
  g.box(10, 2, 10, 109, 4, 97, P_STONE_DK, 'stone_masonry');
  g.box(14, 5, 14, 105, FLOOR_Y, 94, P_STONE_MID, 'stone_masonry');
  // Inlaid sanctum limestone & bronze carpet path inside hall
  g.box(26, FLOOR_Y, 26, 93, FLOOR_Y, 76, P_LIMESTONE, 'stone_masonry');
  g.box(55, FLOOR_Y, 44, 64, FLOOR_Y, 94, P_BRONZE_DEEP, 'forged_metal');

  // Broad front (+Z) ceremonial approach stairs (x = 46..73, z = 95..102)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s;
    g.box(46, 2, 95 + s * 2, 73, Math.max(2, sy), 96 + s * 2, (s % 2 === 0) ? P_LIMESTONE : P_STONE_MID, 'stone_masonry');
  }

  // Twin Front Ceremonial Altar Brazier Pedestals (emissive_glow + emissive_rune >= 2x2x2)
  for (const bx of [15, 96]) {
    g.box(bx, 8, 86, bx + 8, 22, 94, P_STONE_DK, 'stone_masonry');
    g.box(bx + 1, 23, 87, bx + 7, 24, 93, P_BRONZE_MID, 'forged_metal');
    g.box(bx + 2, 24, 88, bx + 6, 26, 92, P_FIRE_ALTAR, 'emissive_glow');
    g.box(bx + 3, 14, 93, bx + 5, 18, 94, P_SEAL_RUNE, 'emissive_rune');
  }

  // 2. Front-Right Dry-Cavity Ritual Ablution Fountain Basin (x = 76..92, z = 82..94, ZERO baked water!)
  g.box(76, 8, 82, 92, 14, 94, P_LIMESTONE, 'stone_masonry');
  g.box(77, 14, 83, 91, 14, 93, P_VERDIGRIS_LT, 'roof_tile');
  g.clearBox(79, 9, 85, 89, 14, 91);
  // Carved limestone fountain backplate + bronze spout grounded on basin rear rim (100% 6-connected)
  g.box(81, 14, 82, 87, 19, 83, P_LIMESTONE, 'stone_masonry');
  g.box(82, 16, 83, 86, 18, 85, P_BRONZE_GOLD, 'forged_metal');

  // 3. Four-Facade Verdigris-Bronze & Monolithic Stone Treasury Gatehouse (x = 18..101, z = 18..79, y = 8..58)
  g.box(18, 8, 18, 101, PLATE_Y, 79, P_STONE_MID, 'stone_masonry');
  g.clearBox(24, 8, 24, 95, PLATE_Y - 2, 73);

  // Heavy stepped corner armored fortress buttresses with bronze frieze caps
  for (const px of [15, 95]) {
    for (const pz of [15, 73]) {
      g.box(px, 8, pz, px + 9, 32, pz + 9, P_STONE_DK, 'stone_masonry');
      g.box(px + 1, 33, pz + 1, px + 8, PLATE_Y, pz + 8, P_STONE_MID, 'stone_masonry');
      g.box(px, 31, pz, px + 9, 33, pz + 9, P_BRONZE_DEEP, 'forged_metal');
      g.box(px, 54, pz, px + 9, 56, pz + 9, P_BRONZE_MID, 'forged_metal');
    }
  }
  // Horizontal verdigris-bronze relief frieze courses wrapping all 4 facades
  for (const fy of [26, 54]) {
    g.box(17, fy, 17, 102, fy + 1, 19, P_BRONZE_MID, 'forged_metal');
    g.box(17, fy, 78, 102, fy + 1, 80, P_BRONZE_MID, 'forged_metal');
    g.box(17, fy, 17, 19, fy + 1, 80, P_BRONZE_MID, 'forged_metal');
    g.box(100, fy, 17, 102, fy + 1, 80, P_BRONZE_MID, 'forged_metal');
  }

  // Front (+Z) Grand Bronze Treasury Portal (x = 49..70, y = 8..33, z = 73..80)
  g.clearBox(49, 8, 73, 70, 33, 80);
  // Heavy riveted bronze portal surround, cantilevered lantern brackets & glowing seal-rune lock pillars
  g.box(44, 8, 78, 48, 36, 82, P_BRONZE_DEEP, 'forged_metal');
  g.box(71, 8, 78, 75, 36, 82, P_BRONZE_DEEP, 'forged_metal');
  g.box(43, 34, 78, 76, 38, 83, P_BRONZE_MID, 'forged_metal');
  g.box(43, 38, 79, 47, 40, 83, P_BRONZE_GOLD, 'forged_metal');
  g.box(72, 38, 79, 76, 40, 83, P_BRONZE_GOLD, 'forged_metal');
  // Glowing cyan twin-seal rune lock inlays flanking the giant bronze door (emissive_rune >= 2x2x2)
  g.box(45, 17, 81, 47, 25, 82, P_SEAL_RUNE, 'emissive_rune');
  g.box(72, 17, 81, 74, 25, 82, P_SEAL_RUNE, 'emissive_rune');
  // Upper portal cipher wheel backing plate (z = 79..80)
  g.box(52, 37, 78, 67, 50, 80, P_VERDIGRIS_DK, 'roof_tile');

  // Eight Bronze-Mullioned Through-Wall Windows across all 4 facades
  for (const wx of [27, 80]) {
    g.clearBox(wx, 34, 73, wx + 11, 45, 80);
    g.box(wx - 1, 33, 77, wx + 12, 33, 80, P_BRONZE_DEEP, 'forged_metal');
    g.box(wx - 1, 46, 77, wx + 12, 46, 80, P_BRONZE_DEEP, 'forged_metal');
    g.box(wx + 5, 34, 78, wx + 6, 45, 79, P_BRONZE_MID, 'forged_metal');
  }
  for (const wx of [29, 78]) {
    g.clearBox(wx, 34, 17, wx + 11, 45, 24);
    g.box(wx - 1, 33, 17, wx + 12, 33, 20, P_BRONZE_DEEP, 'forged_metal');
    g.box(wx - 1, 46, 17, wx + 12, 46, 20, P_BRONZE_DEEP, 'forged_metal');
    g.box(wx + 5, 34, 18, wx + 6, 45, 19, P_BRONZE_MID, 'forged_metal');
  }
  for (const wz of [30, 52]) {
    g.clearBox(17, 34, wz, 24, 45, wz + 11);
    g.box(17, 33, wz - 1, 20, 33, wz + 12, P_BRONZE_DEEP, 'forged_metal');
    g.box(17, 46, wz - 1, 20, 46, wz + 12, P_BRONZE_DEEP, 'forged_metal');
    g.box(18, 34, wz + 5, 19, 45, wz + 6, P_BRONZE_MID, 'forged_metal');

    g.clearBox(95, 34, wz, 102, 45, wz + 11);
    g.box(99, 33, wz - 1, 102, 33, wz + 12, P_BRONZE_DEEP, 'forged_metal');
    g.box(99, 46, wz - 1, 102, 46, wz + 12, P_BRONZE_DEEP, 'forged_metal');
    g.box(100, 34, wz + 5, 101, 45, wz + 6, P_BRONZE_MID, 'forged_metal');
  }

  // 4. Interior Sanctum Treasury Hall Furnishings (y = 8..27)
  // Central stepped provenance relic dais + glowing relic crystal (x = 53..66, z = 40..52)
  g.box(53, 8, 40, 66, 11, 52, P_STONE_DK, 'stone_masonry');
  g.box(55, 12, 42, 64, 17, 50, P_BRONZE_DEEP, 'forged_metal');
  g.box(58, 18, 44, 61, 24, 47, P_SEAL_RUNE, 'emissive_rune');
  // Warden's stone bench on west side (x = 26..32, z = 40..56)
  g.box(26, 12, 40, 32, 13, 56, P_LIMESTONE, 'stone_masonry');
  g.box(27, 8, 42, 31, 11, 44, P_STONE_DK, 'stone_masonry');
  g.box(27, 8, 52, 31, 11, 54, P_STONE_DK, 'stone_masonry');
  // Armored bronze treasury chests along east & rear alcoves
  for (const cz of [34, 52]) {
    g.box(85, 8, cz, 93, 15, cz + 8, P_TIMBER_DK, 'wood_planks');
    g.box(85, 13, cz, 93, 15, cz + 8, P_BRONZE_GOLD, 'forged_metal');
  }

  // 5. Overhanging Cornice, Clerestory Drum, Verdigris-Bronze Ribbed Dome & Golden Cupola (y = 56..94, 100% 6-connected)
  // Heavy overhanging stone & bronze cornice (inner opening strictly 29..90 x 29..68 so clerestory drum rests 100% flush!)
  g.box(14, 56, 14, 105, 59, 83, P_LIMESTONE, 'stone_masonry');
  g.box(14, 59, 14, 105, 59, 83, P_BRONZE_MID, 'forged_metal');
  g.clearBox(29, 56, 29, 90, 59, 68);

  // Clerestory lantern drum (x = 24..95, z = 24..73, y = 60..67)
  g.box(24, 60, 24, 95, 67, 73, P_STONE_DK, 'stone_masonry');
  g.clearBox(29, 60, 29, 90, 67, 68);
  // Bronze rib pilasters on drum
  for (const dx of [38, 59, 80]) {
    g.box(dx, 60, 23, dx + 2, 67, 25, P_BRONZE_GOLD, 'forged_metal');
    g.box(dx, 60, 72, dx + 2, 67, 74, P_BRONZE_GOLD, 'forged_metal');
  }

  // Six-tiered verdigris-copper ribbed treasury dome (y = 68..85)
  for (let tier = 0; tier < 6; tier += 1) {
    const ry0 = 68 + tier * 3;
    const ry1 = ry0 + 2;
    const xPad = tier * 4;
    const zPad = tier * 3;
    const x0 = 22 + xPad;
    const x1 = 97 - xPad;
    const z0 = 22 + zPad;
    const z1 = 75 - zPad;
    if (x0 <= x1 && z0 <= z1) {
      g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_VERDIGRIS_DK : P_VERDIGRIS_LT, 'roof_tile');
      // Four radial gilded-bronze dome ribs
      g.box(58, ry0, z0 - 1, 61, ry1 + 1, z1 + 1, P_BRONZE_GOLD, 'forged_metal');
      g.box(x0 - 1, ry0, 47, x1 + 1, ry1 + 1, 50, P_BRONZE_GOLD, 'forged_metal');
      if (tier < 4 && x0 + 5 < x1 - 5 && z0 + 5 < z1 - 5) {
        g.clearBox(x0 + 5, ry0, z0 + 5, x1 - 5, ry1, z1 - 5);
      }
    }
  }

  // Gilded Sanctuary Cupola Lantern & Everlasting Beacon Finial (y = 85..94, 100% 6-connected)
  g.box(51, 85, 42, 68, 87, 55, P_BRONZE_DEEP, 'forged_metal');
  g.box(54, 88, 45, 65, 91, 52, P_GOLD_GLOW, 'emissive_glow');
  g.box(53, 92, 44, 66, 93, 53, P_BRONZE_GOLD, 'forged_metal');
  g.box(58, 94, 47, 61, 94, 50, P_SEAL_RUNE, 'emissive_rune');
}

// ---- Main build / buildVisual entrypoints ----
export function build(id = entryId, ctx = {}) {
  const effectiveId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = typeof id === 'object' && id !== null ? id : (ctx || {});
  const lodLevel = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? (effectiveCtx.detail === 'lod1' ? 1 : 0);
  const isLod1 = lodLevel >= 1;

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS });
  sculptSanctumBronzeVaulthouse(g);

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
