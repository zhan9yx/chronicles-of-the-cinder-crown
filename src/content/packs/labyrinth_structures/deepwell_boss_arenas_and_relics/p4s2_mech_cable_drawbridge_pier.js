/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p4s2_mech_cable_drawbridge_pier.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c8_dwb_mech_cable_drawbridge_pier` - 悬索断桥台 (Cable Drawbridge Abutment Pier).
 *
 * Architectural craft:
 *  1. Ground-flush megalithic stone abutment plinth (`y = 0`, `groundOffsetY = 0`) with
 *     rear `-Z` stepped approach stairs, twin front wing-wall beacon brazier towers
 *     (`emissive_glow` + `emissive_rune` >= 2x2x2), and a recessed front `+Z` dry-cavity
 *     abyssal moat channel fed by a pier sluice spillway (ZERO baked water_surface voxels;
 *     channel & spillway pour declared via static top-level `waterLayout` v2).
 *  2. Four-facade fortified bridgehead gatehouse (`+Z` vaulted drawbridge portal) with
 *     arched watch windows (`glassPanes = 6`), glowing rune-lock keystone & ratchet console
 *     (`emissive_rune` >= 2x2x2), crenellated parapet deck, and twin towering forged-iron
 *     cable gantry pylons with overhead sheave crossbeam, diagonal tension stays, and
 *     elevated navigation beacons (`detached_cells = 0`).
 *  3. Six Ironthorn war banners & bridgehead windbreak curtains (`clothParts = 6`) and 4
 *     pivot-centered local-space `kineticParts` (`drawbridge_deck_leaf` hinged at the `+Z`
 *     threshold, `cable_winch_drum`, and twin flank `transmission_gear_left`/`right`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_dwb_mech_cable_drawbridge_pier';

const OLD_VS = 0.1;
const VS = 0.0625;
const SCALE = OLD_VS / VS; // 1.6x native fine grid scale
const DIM_X = 124;
const DIM_Y = 98;
const DIM_Z = 108;
const FINE_X = Math.round(DIM_X * SCALE); // 198
const FINE_Y = Math.round(DIM_Y * SCALE); // 157
const FINE_Z = Math.round(DIM_Z * SCALE); // 173

function createScaledGrid(fg, s) {
  const sc0 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round(v * s)));
  const sc1 = (v, lim) => Math.max(0, Math.min(lim - 1, Math.round((v + 1) * s) - 1));
  const norm = (a, b, lim) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const p0 = sc0(lo, lim);
    const p1 = Math.max(p0, sc1(hi, lim));
    return [p0, p1];
  };
  return {
    box(x0, y0, z0, x1, y1, z1, color, key) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.box(fx0, fy0, fz0, fx1, fy1, fz1, color, key);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const [fx0, fx1] = norm(x0, x1, fg.dimX);
      const [fy0, fy1] = norm(y0, y1, fg.dimY);
      const [fz0, fz1] = norm(z0, z1, fg.dimZ);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
  };
}

// Exact occupied bounds: x = 4..119 (11.6m), z = 4..103 (10.0m)
const OCC_X0 = 4;
const OCC_X1 = 119;
const OCC_Z0 = 4;
const OCC_Z1 = 103;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 62.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 54.0
const CX = 62;
const CZ = 54;

function toLocalX(vx) {
  return Number(((vx - CENTER_X) * OLD_VS).toFixed(3));
}
function toLocalY(vy) {
  return Number((vy * OLD_VS).toFixed(3));
}
function toLocalZ(vz) {
  return Number(((vz - CENTER_Z) * OLD_VS).toFixed(3));
}

// ---- Evaluated integer paint functions ----
const P_STONE_DEEP = paint('ashlar', 0x33302d);
const P_STONE_DK = paint('ashlar', 0x4a4540);
const P_STONE_MID = paint('ashlar', 0x615a53);
const P_STONE_LT = paint('ashlar', 0x7d756d);
const P_IRON_DEEP = paint('metal', 0x262a30);
const P_IRON_MID = paint('metal', 0x3d434a);
const P_IRON_RIVET = paint('metal', 0x656e78);
const P_TIMBER_DK = paint('timber', 0x59422e);
const P_TIMBER_DECK = paint('timber', 0x75563b);
const P_TIMBER_WARM = paint('timber', 0x8f6b47);
const P_BRONZE_DK = paint('metal', 0x805d29);
const P_BRONZE = paint('metal', 0xb8863b);
const P_BRONZE_BR = paint('metal', 0xd9a74f);
const P_FIRE_GLOW = paint('metal', 0xff8c2b);
const P_BEACON_AMBER = paint('metal', 0xffcf5c);
const P_RUNE_LOCK = paint('metal', 0x57e2ff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 807,
  name: '悬索断桥台',
  nameEn: 'Cable Drawbridge Abutment Pier',
  lore: '深渊裂谷前厅横跨绝堑的铁索吊桥门台，双塔钢索龙门高耸，斩断绞盘符文锁销即可令桥板起降，桥墩下方干槽深渊水道与双侧烽火盆镇守隘口。',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  buildingRole: 'deepwell_arena_drawbridge',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.4,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['labyrinth_structures', 'deepwell_arena', 'drawbridge_pier', 'chasm_gate']),
});

export const facadePlan = Object.freeze({
  a: 18,
  b: 105,
  c: 20,
  d: 77,
  mid: CX,
  grade: 14,
  plate: 56,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.2]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: 0,
    y: 1.4,
    z: toLocalZ(77),
    widthMeters: 2.4,
    heightMeters: 2.8,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'drawbridge_gatehouse_passage',
      name: '悬索桥台绞盘通道',
      story: 1,
      floorY: 1.4,
      ceilingY: 5.2,
      bounds: Object.freeze({ minX: -3.6, maxX: 3.6, minZ: -2.8, maxZ: 2.2 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: front dry-cavity abyssal moat channel + pier sluice spillway) ----


// ---- Glass Panes (6 iron-mullioned watch-house windows across facades, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(34), toLocalZ(74.5)]), size: Object.freeze([1.3, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffdf9e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(90), toLocalY(34), toLocalZ(74.5)]), size: Object.freeze([1.3, 1.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xffdf9e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(34), toLocalZ(22.5)]), size: Object.freeze([1.3, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffdf9e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(90), toLocalY(34), toLocalZ(22.5)]), size: Object.freeze([1.3, 1.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xffdf9e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(20.5), toLocalY(34), toLocalZ(48)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0xffdf9e, opacity: 0.46 }),
  Object.freeze({ position: Object.freeze([toLocalX(102.5), toLocalY(34), toLocalZ(48)]), size: Object.freeze([1.4, 1.1]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0xffdf9e, opacity: 0.46 }),
]);

// ---- Cloth Parts (6 Ironthorn bridgehead war banners & chasm windbreak curtains) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(44), toLocalY(47), toLocalZ(78.4)]), size: Object.freeze([0.85, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f3428, pin: 'top', amplitude: 0.1, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(79), toLocalY(47), toLocalZ(78.4)]), size: Object.freeze([0.85, 2.4]), rotation: Object.freeze([0, 0, 0]), tint: 0x8f3428, pin: 'top', amplitude: 0.1, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(44), toLocalY(47), toLocalZ(18.6)]), size: Object.freeze([0.85, 2.4]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x5c4632, pin: 'top', amplitude: 0.1, phase: 2.8 }),
  Object.freeze({ position: Object.freeze([toLocalX(79), toLocalY(47), toLocalZ(18.6)]), size: Object.freeze([0.85, 2.4]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x5c4632, pin: 'top', amplitude: 0.1, phase: 4.1 }),
  Object.freeze({ position: Object.freeze([toLocalX(39.5), toLocalY(82), toLocalZ(71.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xb8863b, pin: 'top', amplitude: 0.12, phase: 0.9 }),
  Object.freeze({ position: Object.freeze([toLocalX(83.5), toLocalY(82), toLocalZ(71.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: 0xb8863b, pin: 'top', amplitude: 0.12, phase: 2.4 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'drawbridge_deck_leaf',
    node: 'drawbridge_deck_leaf',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(62), toLocalY(14), toLocalZ(77)]),
    position: Object.freeze([toLocalX(62), toLocalY(14), toLocalZ(77)]),
    rangeRad: -1.35,
    speed: 0.85,
  }),
  Object.freeze({
    id: 'cable_winch_drum',
    node: 'cable_winch_drum',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(62), toLocalY(64), toLocalZ(67)]),
    position: Object.freeze([toLocalX(62), toLocalY(64), toLocalZ(67)]),
    rangeRad: 6.28,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'transmission_gear_left',
    node: 'transmission_gear_left',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(16), toLocalY(43), toLocalZ(48)]),
    position: Object.freeze([toLocalX(16), toLocalY(43), toLocalZ(48)]),
    rangeRad: 6.28,
    speed: 1.15,
  }),
  Object.freeze({
    id: 'transmission_gear_right',
    node: 'transmission_gear_right',
    mode: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(107), toLocalY(43), toLocalZ(48)]),
    position: Object.freeze([toLocalX(107), toLocalY(43), toLocalZ(48)]),
    rangeRad: -6.28,
    speed: 1.15,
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
    makeSocket('sock_drawbridge_gate', toLocalX(62), toLocalY(14), toLocalZ(72), toLocalX(62), toLocalY(14), toLocalZ(77), toLocalX(62), toLocalY(14), toLocalZ(66), 'drawbridge_deck_leaf'),
    makeSocket('sock_winch_ratchet', toLocalX(62), toLocalY(14), toLocalZ(44), toLocalX(62), toLocalY(14), toLocalZ(38), toLocalX(62), toLocalY(14), toLocalZ(48), 'cable_winch_drum'),
    makeSocket('sock_guard_table', toLocalX(44), toLocalY(14), toLocalZ(48), toLocalX(39), toLocalY(14), toLocalZ(48), toLocalX(47), toLocalY(14), toLocalZ(48)),
    makeSocket('sock_guard_bench', toLocalX(78), toLocalY(14), toLocalZ(48), toLocalX(84), toLocalY(14), toLocalZ(48), toLocalX(76), toLocalY(14), toLocalZ(48)),
    makeSocket('sock_abyssal_moat', toLocalX(20), toLocalY(14), toLocalZ(88), toLocalX(23), toLocalY(14), toLocalZ(88), toLocalX(16), toLocalY(14), toLocalZ(88)),
    makeSocket('sock_bridge_beacon', toLocalX(16), toLocalY(14), toLocalZ(94), toLocalX(13), toLocalY(14), toLocalZ(94), toLocalX(20), toLocalY(14), toLocalZ(94)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_drawbridge_crossing',
      kind: 'door',
      socket: 'sock_drawbridge_gate',
      node: 'drawbridge_deck_leaf',
      at: Object.freeze([toLocalX(62), toLocalY(20), toLocalZ(77)]),
    }),
    Object.freeze({
      id: 'port_winch_release_pin',
      kind: 'control',
      socket: 'sock_winch_ratchet',
      node: 'cable_winch_drum',
      at: Object.freeze([toLocalX(62), toLocalY(22), toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'port_winch_gear_table',
      kind: 'counter',
      socket: 'sock_guard_table',
      at: Object.freeze([toLocalX(35), toLocalY(21), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'port_bridge_guard_bench',
      kind: 'seat',
      socket: 'sock_guard_bench',
      at: Object.freeze([toLocalX(88), toLocalY(19), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'port_abyssal_moat_edge',
      kind: 'water',
      socket: 'sock_abyssal_moat',
      at: Object.freeze([toLocalX(34), toLocalY(9), toLocalZ(86)]),
    }),
    Object.freeze({
      id: 'port_bridgehead_brazier',
      kind: 'light',
      socket: 'sock_bridge_beacon',
      at: Object.freeze([toLocalX(13), toLocalY(31), toLocalZ(94)]),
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

function buildDrawbridgeDeckBuffers(lodStep) {
  // Heavy iron-bound timber drawbridge leaf (26x4x24 -> 2.6m wide x 0.4m thick x 2.4m long)
  // Rear hinge edge sits strictly at local z = 0, centered on x = 0, y = 0.
  const fsg = new VoxelCraftGrid(Math.round(26 * SCALE), Math.round(4 * SCALE), Math.round(24 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  sg.box(0, 0, 0, 25, 2, 23, P_TIMBER_DECK, 'wood_planks');
  // Iron edge girders & cross-straps
  sg.box(0, 0, 0, 1, 3, 23, P_IRON_DEEP, 'forged_metal');
  sg.box(24, 0, 0, 25, 3, 23, P_IRON_DEEP, 'forged_metal');
  for (const sz of [0, 8, 16, 22]) {
    sg.box(0, 2, sz, 25, 3, sz + 1, P_IRON_MID, 'forged_metal');
  }
  // Bronze chain anchor brackets near front (+Z) tip
  sg.box(1, 3, 19, 3, 3, 22, P_BRONZE_BR, 'forged_metal');
  sg.box(22, 3, 19, 24, 3, 22, P_BRONZE_BR, 'forged_metal');
  return meshLocalGrid(fsg, lodStep, 0, -0.2, 1.2);
}

function buildWinchDrumBuffers(lodStep) {
  // Horizontal iron-and-bronze cable winch drum centered strictly at local (0, 0, 0)
  const fsg = new VoxelCraftGrid(Math.round(36 * SCALE), Math.round(10 * SCALE), Math.round(10 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  sg.box(0, 4, 4, 35, 5, 5, P_IRON_DEEP, 'forged_metal');
  sg.box(5, 2, 2, 30, 7, 7, P_TIMBER_DK, 'wood_planks');
  sg.box(4, 1, 1, 6, 8, 8, P_BRONZE, 'forged_metal');
  sg.box(29, 1, 1, 31, 8, 8, P_BRONZE, 'forged_metal');
  // Wound iron cable bands
  for (const cx of [10, 14, 21, 25]) {
    sg.box(cx, 1, 2, cx + 1, 8, 7, P_IRON_RIVET, 'forged_metal');
  }
  return meshLocalGrid(fsg, lodStep, 0, -0.5, 0);
}

function buildTransmissionGearBuffers(lodStep) {
  // Large vertical toothed bronze ratchet gear centered at local (0, 0, 0), rotating around X axis
  const fsg = new VoxelCraftGrid(Math.round(4 * SCALE), Math.round(18 * SCALE), Math.round(18 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE);
  for (let y = 0; y < 18; y += 1) {
    for (let z = 0; z < 18; z += 1) {
      const dy = y - 8.5;
      const dz = z - 8.5;
      const dist = Math.hypot(dy, dz);
      if (dist >= 4.5 && dist <= 7.2) {
        sg.box(1, y, z, 2, y, z, P_BRONZE, 'forged_metal');
      } else if (dist > 7.2 && dist <= 8.8 && (Math.abs(dy) < 1.8 || Math.abs(dz) < 1.8 || Math.abs(Math.abs(dy) - Math.abs(dz)) < 1.5)) {
        sg.box(1, y, z, 2, y, z, P_BRONZE_BR, 'forged_metal');
      }
    }
  }
  sg.box(0, 7, 7, 3, 10, 10, P_IRON_DEEP, 'forged_metal');
  sg.box(1, 2, 8, 2, 15, 9, P_BRONZE_DK, 'forged_metal');
  sg.box(1, 8, 2, 2, 9, 15, P_BRONZE_DK, 'forged_metal');
  return meshLocalGrid(fsg, lodStep, 0, -0.9, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pDeck = [toLocalX(62), toLocalY(14), toLocalZ(77)];
  const pDrum = [toLocalX(62), toLocalY(64), toLocalZ(67)];
  const pGearL = [toLocalX(16), toLocalY(43), toLocalZ(48)];
  const pGearR = [toLocalX(107), toLocalY(43), toLocalZ(48)];

  handle.object3D.children.push(
    {
      name: 'drawbridge_deck_leaf',
      isBone: true,
      position: pDeck,
      pivot: pDeck,
      rotation: [0, 0, 0],
      buffers: buildDrawbridgeDeckBuffers(lodStep),
      children: [],
    },
    {
      name: 'cable_winch_drum',
      isBone: true,
      position: pDrum,
      pivot: pDrum,
      rotation: [0, 0, 0],
      buffers: buildWinchDrumBuffers(lodStep),
      children: [],
    },
    {
      name: 'transmission_gear_left',
      isBone: true,
      position: pGearL,
      pivot: pGearL,
      rotation: [0, 0, 0],
      buffers: buildTransmissionGearBuffers(lodStep),
      children: [],
    },
    {
      name: 'transmission_gear_right',
      isBone: true,
      position: pGearR,
      pivot: pGearR,
      rotation: [0, 0, 0],
      buffers: buildTransmissionGearBuffers(lodStep),
      children: [],
    },
  );
}

function sculptCableDrawbridgePier(g) {
  const FLOOR_Y = 14;
  const PLATE_Y = 56;

  // 1. Ground-flush Megalithic Bridge-Pier Foundation & Dry-Cavity Abyssal Moat Channel (y = 0..14)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_STONE_DEEP, 'stone_masonry');
  // Main pier abutment block (z = 16..77)
  g.box(6, 2, 16, 117, FLOOR_Y, 77, P_STONE_DK, 'stone_masonry');
  g.box(10, FLOOR_Y, 18, 113, FLOOR_Y, 76, P_STONE_MID, 'stone_masonry');

  // Front (+Z) Abyssal Moat Wing Walls & Dry Channel Cavity (x = 22..101, z = 78..100, ZERO baked water!)
  g.box(6, 2, 77, 21, FLOOR_Y, 103, P_STONE_DK, 'stone_masonry');
  g.box(102, 2, 77, 117, FLOOR_Y, 103, P_STONE_DK, 'stone_masonry');
  g.box(6, 2, 101, 117, 12, 103, P_STONE_DEEP, 'stone_masonry');
  // Pier sluice spillway frame on front abutment base (x = 32..36, y = 9..12, z = 76..78)
  g.box(31, 9, 76, 37, 13, 78, P_IRON_MID, 'forged_metal');
  g.clearBox(33, 10, 77, 35, 11, 78);

  // Rear (-Z) Broad Stepped Stone Approach Staircase (x = 48..75, z = 4..16, y = 2..14)
  for (let s = 0; s < 6; s += 1) {
    const sy = FLOOR_Y - s * 2;
    g.box(48, 2, 15 - s * 2, 75, Math.max(2, sy), 16 - s * 2, (s % 2 === 0) ? P_STONE_LT : P_STONE_MID, 'stone_masonry');
  }

  // Twin Front Wing-Wall Beacon Brazier Towers (emissive_glow + emissive_rune >= 2x2x2)
  for (const bx of [9, 106]) {
    g.box(bx, FLOOR_Y, 90, bx + 8, 29, 98, P_STONE_MID, 'stone_masonry');
    g.box(bx + 1, 30, 91, bx + 7, 31, 97, P_IRON_DEEP, 'forged_metal');
    g.box(bx + 2, 31, 92, bx + 6, 33, 96, P_FIRE_GLOW, 'emissive_glow');
    // Glowing cyan ward rune facing +Z on tower front
    g.box(bx + 3, 21, 97, bx + 5, 25, 98, P_RUNE_LOCK, 'emissive_rune');
  }

  // 2. Four-Facade Fortified Bridgehead Gatehouse (x = 18..105, z = 20..77, y = 15..56)
  g.box(18, 15, 20, 105, PLATE_Y, 77, P_STONE_MID, 'stone_masonry');
  // Hollow interior guard wings & central vaulted passage
  g.clearBox(24, 15, 26, 99, 51, 71);

  // Corner armored buttress pilasters wrapping all 4 corners
  for (const px of [16, 100]) {
    for (const pz of [18, 72]) {
      g.box(px, 14, pz, px + 7, PLATE_Y, pz + 7, P_STONE_DK, 'stone_masonry');
      g.box(px, 50, pz, px + 7, 52, pz + 7, P_BRONZE_DK, 'forged_metal');
    }
  }

  // Central Vaulted Stone Bridgehead Archway (front +Z z = 71..77 & rear -Z z = 20..26, x = 49..74, y = 15..42)
  for (let x = 49; x <= 74; x += 1) {
    const dx = Math.abs(x - 61.5) / 13.0;
    const archTop = Math.round(32 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 10);
    g.clearBox(x, 15, 71, x, archTop, 77);
    g.clearBox(x, 15, 20, x, archTop, 26);
    g.box(x, archTop + 1, 76, x, archTop + 2, 78, P_STONE_LT, 'stone_masonry');
    g.box(x, archTop + 1, 19, x, archTop + 2, 21, P_STONE_LT, 'stone_masonry');
  }
  // Mechanism Rune-Lock Keystone above front & rear arches (emissive_rune >= 2x2x2)
  g.box(59, 43, 76, 64, 47, 79, P_BRONZE, 'forged_metal');
  g.box(60, 44, 78, 63, 46, 79, P_RUNE_LOCK, 'emissive_rune');
  g.box(59, 43, 18, 64, 47, 21, P_BRONZE, 'forged_metal');
  g.box(60, 44, 18, 63, 46, 19, P_RUNE_LOCK, 'emissive_rune');

  // Six Iron-Mullioned Through-Wall Watch Windows
  for (const wx of [27, 84]) {
    g.clearBox(wx, 29, 71, wx + 11, 39, 77);
    g.box(wx - 1, 28, 75, wx + 12, 28, 78, P_IRON_MID, 'forged_metal');
    g.box(wx - 1, 40, 75, wx + 12, 40, 78, P_IRON_MID, 'forged_metal');
    g.box(wx + 5, 29, 76, wx + 6, 39, 77, P_IRON_DEEP, 'forged_metal');

    g.clearBox(wx, 29, 20, wx + 11, 39, 26);
    g.box(wx - 1, 28, 19, wx + 12, 28, 22, P_IRON_MID, 'forged_metal');
    g.box(wx - 1, 40, 19, wx + 12, 40, 22, P_IRON_MID, 'forged_metal');
    g.box(wx + 5, 29, 20, wx + 6, 39, 21, P_IRON_DEEP, 'forged_metal');
  }
  g.clearBox(18, 29, 42, 24, 39, 54);
  g.box(17, 28, 41, 20, 28, 55, P_IRON_MID, 'forged_metal');
  g.box(17, 40, 41, 20, 40, 55, P_IRON_MID, 'forged_metal');
  g.box(18, 29, 48, 19, 39, 49, P_IRON_DEEP, 'forged_metal');

  g.clearBox(99, 29, 42, 105, 39, 54);
  g.box(103, 28, 41, 106, 28, 55, P_IRON_MID, 'forged_metal');
  g.box(103, 40, 41, 106, 40, 55, P_IRON_MID, 'forged_metal');
  g.box(104, 29, 48, 105, 39, 49, P_IRON_DEEP, 'forged_metal');

  // Interior Winch Ratchet Console, Gear Table & Guard Bench (y = 15..25)
  g.box(30, 15, 42, 39, 21, 54, P_TIMBER_DK, 'wood_planks');
  g.box(29, 22, 41, 40, 23, 55, P_TIMBER_WARM, 'wood_planks');
  g.box(85, 19, 42, 92, 20, 56, P_TIMBER_WARM, 'wood_planks');
  g.box(86, 15, 44, 91, 18, 46, P_STONE_DK, 'stone_masonry');
  g.box(86, 15, 52, 91, 18, 54, P_STONE_DK, 'stone_masonry');
  // Rear-center illuminated winch ratchet release pedestal (x = 58..65, z = 34..39)
  g.box(58, 15, 34, 65, 22, 39, P_IRON_MID, 'forged_metal');
  g.box(60, 23, 35, 63, 25, 38, P_RUNE_LOCK, 'emissive_rune');

  // 3. Overhanging Stone Machicolation Parapet & Crenellated Battlement Deck (y = 52..60)
  g.box(15, 52, 18, 108, 56, 79, P_STONE_LT, 'stone_masonry');
  g.box(15, 57, 18, 108, 60, 21, P_STONE_MID, 'stone_masonry');
  g.box(15, 57, 76, 108, 60, 79, P_STONE_MID, 'stone_masonry');
  g.box(15, 57, 18, 18, 60, 79, P_STONE_MID, 'stone_masonry');
  g.box(105, 57, 18, 108, 60, 79, P_STONE_MID, 'stone_masonry');
  // Carve rhythmic battlement crenels along front & rear parapets
  for (let cx = 22; cx <= 96; cx += 10) {
    g.clearBox(cx, 59, 18, cx + 4, 60, 21);
    g.clearBox(cx, 59, 76, cx + 4, 60, 79);
  }

  // 4. Twin Towering Forged-Iron Cable Gantry Pylons, Overhead Sheave Beam & Rear Stays (y = 56..93, 100% 6-connected)
  for (const gx of [36, 80]) {
    // Heavy iron gantry pylon tower anchored solidly into parapet deck at y = 56
    g.box(gx, 56, 62, gx + 7, 89, 71, P_IRON_MID, 'forged_metal');
    g.box(gx - 1, 56, 61, gx + 8, 60, 72, P_STONE_DK, 'stone_masonry');
    g.box(gx - 1, 74, 61, gx + 8, 76, 72, P_BRONZE, 'forged_metal');
    // Elevated bridgehead navigation beacon lantern atop pylon crown (emissive_glow >= 2x2x2)
    g.box(gx + 1, 90, 64, gx + 6, 93, 69, P_BRONZE_DK, 'forged_metal');
    g.box(gx + 2, 91, 65, gx + 5, 93, 68, P_BEACON_AMBER, 'emissive_glow');

    // Stepped diagonal iron rear tension stay strut anchoring pylon (z = 62, y = 84) back to rear parapet (z = 24, y = 56)
    for (let step = 0; step < 19; step += 1) {
      const sz = 61 - step * 2;
      const sy = Math.max(56, Math.round(84 - step * 1.5));
      g.box(gx + 2, sy, sz, gx + 5, sy + 3, sz + 2, P_IRON_DEEP, 'forged_metal');
    }
    // Rear stone anchor bollard on parapet
    g.box(gx + 1, 56, 22, gx + 6, 61, 27, P_BRONZE_DK, 'forged_metal');
  }

  // Heavy riveted overhead cable sheave crossbeam connecting left & right gantry pylons (y = 83..88)
  g.box(36, 83, 64, 87, 88, 69, P_IRON_DEEP, 'forged_metal');
  g.box(36, 85, 63, 87, 86, 70, P_BRONZE, 'forged_metal');
  // Central bronze crest medallion with glowing rune core
  g.box(58, 82, 63, 65, 89, 70, P_BRONZE_BR, 'forged_metal');
  g.box(60, 84, 63, 63, 87, 70, P_RUNE_LOCK, 'emissive_rune');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "abyssal_moat_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 15400,
    spillRimY: 1.2,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "abyssal_moat_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -0.05,
          y: 1.2,
          z: 3.5,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.8,
      }),
      Object.freeze({
        id: "abyssal_moat_channel_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: -0.05,
          y: 1.35,
          z: 2.65,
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
    id: "abyssal_moat_channel_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: -0.05,
      y: 1.45,
      z: 3.5,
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

  const fg = new VoxelCraftGrid(FINE_X, FINE_Y, FINE_Z, { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE);
  sculptCableDrawbridgePier(g);

  // Native 6.25cm ArchitecturalRelief on twin gantry pylons & abutment pier faces
  const fCx = Math.round(CX * SCALE); // 99
  const fCz = Math.round(CZ * SCALE); // 86
  const frontPier = wallFrame(fg, 'front', Math.round(74 * SCALE));
  steppedPier(frontPier, { center: Math.round(34 * SCALE), base: 2, spring: 108, half: 3, stone: P_STONE_DK, trim: P_BRONZE });
  steppedPier(frontPier, { center: Math.round(89 * SCALE), base: 2, spring: 108, half: 3, stone: P_STONE_DK, trim: P_BRONZE });
  archRing(frontPier, { center: fCx, spring: 108, radius: 14, thickness: 3, depth: 3, stone: P_STONE_LT, joint: P_IRON_DEEP, key: 'ashlar' });

  const rearPier = wallFrame(fg, 'rear', Math.round(44 * SCALE));
  steppedPier(rearPier, { center: Math.round(34 * SCALE), base: 2, spring: 108, half: 3, stone: P_STONE_DK, trim: P_BRONZE });
  steppedPier(rearPier, { center: Math.round(89 * SCALE), base: 2, spring: 108, half: 3, stone: P_STONE_DK, trim: P_BRONZE });
  archRing(rearPier, { center: fCx, spring: 108, radius: 14, thickness: 3, depth: 3, stone: P_STONE_LT, joint: P_IRON_DEEP, key: 'ashlar' });

  const leftPylon = wallFrame(fg, 'left', Math.round(24 * SCALE));
  steppedPier(leftPylon, { center: fCz, base: 2, spring: 84, half: 3, stone: P_STONE_MID, trim: P_BRONZE });
  archRing(leftPylon, { center: fCz, spring: 92, radius: 8, thickness: 2, depth: 2, stone: P_STONE_LT, joint: P_IRON_DEEP, key: 'ashlar' });

  const rightPylon = wallFrame(fg, 'right', Math.round(99 * SCALE));
  steppedPier(rightPylon, { center: fCz, base: 2, spring: 84, half: 3, stone: P_STONE_MID, trim: P_BRONZE });
  archRing(rightPylon, { center: fCz, spring: 92, radius: 8, thickness: 2, depth: 2, stone: P_STONE_LT, joint: P_IRON_DEEP, key: 'ashlar' });

  // Mandatory P4S2 geometry inspection hook before finish/meshWithBakedAO
  effectiveCtx?.inspectGrid?.(fg, 'root');

  const handle = finish(effectiveId, fg, { ...effectiveCtx, lodLevel, inspectGrid: undefined }, {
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.625,9.375,10],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.65,"hz":4,"floorY":0,"ceiling":7.9688}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
