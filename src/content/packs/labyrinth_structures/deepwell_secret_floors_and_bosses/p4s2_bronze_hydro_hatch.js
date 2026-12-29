/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p4s2_bronze_hydro_hatch.js
 * Phase 4 P4S2 Standalone Architectural Module:
 * `c9_dws_str_bronze_hydro_hatch` - 青铜水压暗闸 (Bronze Hydraulic Counterbalance Hatch).
 *
 * Architectural craft:
 *  1. Ground-flush dark blue-slate & ashlar hydraulic plinth (`y = 0`, `groundOffsetY = 0`)
 *     with front `+Z` approach stairs, an elevated side copper hydraulic pressure reservoir
 *     tank, and a recessed front-right dry-cavity drainage basin fed by a bronze relief
 *     discharge pipe (ZERO baked water_surface voxels; pool & relief pour declared via
 *     static top-level `waterLayout` v2).
 *  2. Four-facade precursor verdigris-bronze & riveted-slate hydraulic hatch gatehouse
 *     (`+Z` watertight hatch portal crowned by a glowing cyan hydraulic rune pressure gauge
 *     and amber warning beacons via `emissive_rune` / `emissive_glow` >= 2x2x2), 4 brass-framed
 *     sight-glass windows (`glassPanes = 4`), copper overhead manifold pipes, and a stepped
 *     bronze-ribbed pump vault roof (`detached_cells = 0`).
 *  3. Four oilcloth hydraulic warning banners (`clothParts = 4`) and 4 pivot-centered
 *     local-space `kineticParts` (`bronze_watertight_hatch`, `pressure_handwheel_valve`,
 *     `hydraulic_counterweight_arm`, and `hatch_warning_lantern`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_bronze_hydro_hatch';

const OLD_VS = 0.1;
const VS = 0.0625;
const SCALE = OLD_VS / VS;

function createScaledGrid(fg, s, dimX, dimY, dimZ) {
  const s0 = (v) => Math.round(v * s);
  const s1 = (v, p0) => Math.max(p0, Math.round((v + 1) * s) - 1);
  return {
    dimX,
    dimY,
    dimZ,
    w: dimX,
    h: dimY,
    d: dimZ,
    width: dimX,
    height: dimY,
    depth: dimZ,
    voxelSizeMeters: fg.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, colorOrPaint, materialKey) {
      const fx0 = s0(x0), fy0 = s0(y0), fz0 = s0(z0);
      const fx1 = s1(x1, fx0), fy1 = s1(y1, fy0), fz1 = s1(z1, fz0);
      if (materialKey !== undefined) {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
      } else {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint);
      }
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const fx0 = s0(x0), fy0 = s0(y0), fz0 = s0(z0);
      const fx1 = s1(x1, fx0), fy1 = s1(y1, fy0), fz1 = s1(z1, fz0);
      fg.clearBox(fx0, fy0, fz0, fx1, fy1, fz1);
    },
    set(x, y, z, colorOrPaint, materialKey) {
      const fx0 = s0(x), fy0 = s0(y), fz0 = s0(z);
      const fx1 = s1(x, fx0), fy1 = s1(y, fy0), fz1 = s1(z, fz0);
      if (materialKey !== undefined) {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint, materialKey);
      } else {
        fg.box(fx0, fy0, fz0, fx1, fy1, fz1, colorOrPaint);
      }
    },
    get(x, y, z) {
      return fg.get(s0(x), s0(y), s0(z));
    },
  };
}

const DIM_X = 112;
const DIM_Y = 78;
const DIM_Z = 102;

// Exact occupied bounds: x = 4..107 (10.4m), z = 4..97 (9.4m)
const OCC_X0 = 4;
const OCC_X1 = 107;
const OCC_Z0 = 4;
const OCC_Z1 = 97;

const CENTER_X = (OCC_X0 + OCC_X1 + 1) / 2; // 56.0
const CENTER_Z = (OCC_Z0 + OCC_Z1 + 1) / 2; // 51.0
const CX = 56;
const CZ = 51;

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
const P_SLATE_DEEP = paint('ashlar', 0x212f38);
const P_SLATE_MID = paint('ashlar', 0x3b5363);
const P_ASHLAR_LT = paint('ashlar', 0x567385);
const P_BRONZE_DK = paint('metal', 0x70542c);
const P_BRONZE = paint('metal', 0xa68046);
const P_BRASS_BR = paint('metal', 0xdeb15b);
const P_COPPER_DK = paint('metal', 0x7d4525);
const P_COPPER = paint('metal', 0xbd6e40);
const P_VERDIGRIS = paint('tile', 0x387d6c);
const P_VERDIGRIS_LT = paint('tile', 0x4d9986);
const P_IRON_DK = paint('metal', 0x2b323b);
const P_IRON_MID = paint('metal', 0x4b5461);
const P_GAUGE_CREAM = paint('plaster', 0xe8dec3);
const P_WARN_AMBER = paint('metal', 0xff9b30);
const P_HYDRO_RUNE = paint('metal', 0x54ecff);

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 909,
  name: '青铜水压暗闸',
  nameEn: 'Bronze Hydraulic Counterbalance Hatch',
  lore: '利用高差铜罐驱动活塞的先驱遗迹重型青铜水密暗闸，旋转侧旁压力手轮排空蓄水罐至干槽排水池，即可卸去门栓压力推开密室。',
  category: 'building',
  baseClass: 'LabyrinthInhabitedStructureBase',
  buildingRole: 'deepwell_hydraulic_hatch',
  stories: 1,
  voxelSizeMeters: VS,
  doorClearWidthM: 2.0,
  minY: 0,
  groundOffsetY: 0,
  tags: Object.freeze(['labyrinth_structures', 'c9_secret_shortcut', 'hydraulic_hatch', 'bronze_lock']),
});

export const facadePlan = Object.freeze({
  a: 18,
  b: 75,
  c: 20,
  d: 76,
  mid: 47,
  grade: 6,
  plate: 52,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.4]),
  plan: facadePlan,
  door: Object.freeze({
    face: 'front',
    x: toLocalX(47),
    y: 0.6,
    z: toLocalZ(76),
    widthMeters: 2.0,
    heightMeters: 2.4,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'bronze_hydraulic_chamber',
      name: '青铜水压暗闸室',
      story: 1,
      floorY: 0.6,
      ceilingY: 5.0,
      bounds: Object.freeze({ minX: -3.2, maxX: 1.4, minZ: -2.6, maxZ: 2.0 }),
    }),
  ]),
});

// ---- Water Layout v2 (strict schema: front-right dry-cavity hydraulic drainage basin + relief spout) ----


// ---- Glass Panes (4 brass-framed hydraulic sight-glass viewports, 2-element positive size) ----
export const glassPanes = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(27), toLocalY(26), toLocalZ(73.5)]), size: Object.freeze([1.0, 1.0]), rotation: Object.freeze([0, 0, 0]), tint: 0x7ef0ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(47), toLocalY(28), toLocalZ(22.5)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0x7ef0ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(20.5), toLocalY(28), toLocalZ(48)]), size: Object.freeze([1.4, 1.0]), rotation: Object.freeze([0, -1.5708, 0]), tint: 0x7ef0ff, opacity: 0.48 }),
  Object.freeze({ position: Object.freeze([toLocalX(100.5), toLocalY(34), toLocalZ(47)]), size: Object.freeze([0.8, 1.6]), rotation: Object.freeze([0, 1.5708, 0]), tint: 0x7ef0ff, opacity: 0.48 }),
]);

// ---- Cloth Parts (4 hydraulic hazard & precursor guild banners) ----
export const clothParts = Object.freeze([
  Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(43), toLocalZ(77.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x387d6c, pin: 'top', amplitude: 0.08, phase: 0.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(61), toLocalY(43), toLocalZ(77.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 0, 0]), tint: 0x387d6c, pin: 'top', amplitude: 0.08, phase: 1.5 }),
  Object.freeze({ position: Object.freeze([toLocalX(33), toLocalY(43), toLocalZ(18.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xbd6e40, pin: 'top', amplitude: 0.08, phase: 3.0 }),
  Object.freeze({ position: Object.freeze([toLocalX(61), toLocalY(43), toLocalZ(18.5)]), size: Object.freeze([0.75, 2.1]), rotation: Object.freeze([0, 3.1416, 0]), tint: 0xbd6e40, pin: 'top', amplitude: 0.08, phase: 4.5 }),
]);

// ---- Kinetic Parts (4 pivot-centered local-space child bones, ZERO double-offset) ----
export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'bronze_watertight_hatch',
    node: 'bronze_watertight_hatch',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(37), toLocalY(19), toLocalZ(73)]),
    position: Object.freeze([toLocalX(37), toLocalY(19), toLocalZ(73)]),
    rangeRad: 1.5,
    speed: 0.9,
  }),
  Object.freeze({
    id: 'pressure_handwheel_valve',
    node: 'pressure_handwheel_valve',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(88), toLocalY(34), toLocalZ(67.5)]),
    position: Object.freeze([toLocalX(88), toLocalY(34), toLocalZ(67.5)]),
    rangeRad: 6.28,
    speed: 1.05,
  }),
  Object.freeze({
    id: 'hydraulic_counterweight_arm',
    node: 'hydraulic_counterweight_arm',
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toLocalX(47), toLocalY(66), toLocalZ(48)]),
    position: Object.freeze([toLocalX(47), toLocalY(66), toLocalZ(48)]),
    rangeRad: 0.24,
    speed: 1.15,
  }),
  Object.freeze({
    id: 'hatch_warning_lantern',
    node: 'hatch_warning_lantern',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toLocalX(47), toLocalY(36), toLocalZ(80)]),
    position: Object.freeze([toLocalX(47), toLocalY(36), toLocalZ(80)]),
    rangeRad: 0.14,
    speed: 1.4,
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
    makeSocket('sock_hydro_hatch', toLocalX(47), toLocalY(6), toLocalZ(86), toLocalX(47), toLocalY(6), toLocalZ(78), toLocalX(47), toLocalY(6), toLocalZ(64), 'bronze_watertight_hatch'),
    makeSocket('sock_pressure_valve', toLocalX(70), toLocalY(6), toLocalZ(78), toLocalX(74), toLocalY(6), toLocalZ(70), toLocalX(68), toLocalY(6), toLocalZ(82), 'pressure_handwheel_valve'),
    makeSocket('sock_gauge_console', toLocalX(47), toLocalY(6), toLocalZ(48), toLocalX(47), toLocalY(6), toLocalZ(42), toLocalX(47), toLocalY(6), toLocalZ(52)),
    makeSocket('sock_engineer_bench', toLocalX(34), toLocalY(6), toLocalZ(48), toLocalX(28), toLocalY(6), toLocalZ(48), toLocalX(36), toLocalY(6), toLocalZ(48)),
    makeSocket('sock_drainage_basin', toLocalX(70), toLocalY(6), toLocalZ(84), toLocalX(74), toLocalY(6), toLocalZ(84), toLocalX(66), toLocalY(6), toLocalZ(88)),
    makeSocket('sock_warning_beacon', toLocalX(30), toLocalY(6), toLocalZ(84), toLocalX(34), toLocalY(6), toLocalZ(79), toLocalX(28), toLocalY(6), toLocalZ(88)),
  ]),
});

// ---- Atomic Spec v1 ----
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_bronze_hydro_hatch',
      kind: 'door',
      socket: 'sock_hydro_hatch',
      node: 'bronze_watertight_hatch',
      at: Object.freeze([toLocalX(47), toLocalY(19), toLocalZ(73)]),
    }),
    Object.freeze({
      id: 'port_pressure_relief_wheel',
      kind: 'control',
      socket: 'sock_pressure_valve',
      node: 'pressure_handwheel_valve',
      at: Object.freeze([toLocalX(88), toLocalY(34), toLocalZ(67.5)]),
    }),
    Object.freeze({
      id: 'port_hydraulic_console',
      kind: 'counter',
      socket: 'sock_gauge_console',
      at: Object.freeze([toLocalX(47), toLocalY(16), toLocalZ(38)]),
    }),
    Object.freeze({
      id: 'port_engineer_bench',
      kind: 'seat',
      socket: 'sock_engineer_bench',
      at: Object.freeze([toLocalX(26), toLocalY(11), toLocalZ(48)]),
    }),
    Object.freeze({
      id: 'port_drainage_pool',
      kind: 'water',
      socket: 'sock_drainage_basin',
      at: Object.freeze([toLocalX(88), toLocalY(8), toLocalZ(79)]),
    }),
    Object.freeze({
      id: 'port_hatch_warning_light',
      kind: 'light',
      socket: 'sock_warning_beacon',
      at: Object.freeze([toLocalX(47), toLocalY(32), toLocalZ(80)]),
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

function buildWatertightHatchBuffers(lodStep) {
  // Heavy riveted bronze watertight hatch door (20x24x4 -> 2.0m x 2.4m x 0.4m)
  // Left hinge sits strictly at local x = 0, centered vertically around y = 0.
  const fsg = new VoxelCraftGrid(Math.round(20 * SCALE), Math.round(24 * SCALE), Math.round(4 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE, 20, 24, 4);
  sg.box(0, 0, 0, 19, 23, 3, P_BRONZE_DK, 'forged_metal');
  sg.box(2, 2, 0, 17, 21, 3, P_VERDIGRIS, 'tile');
  // Raised brass pressure boss ring & cross-bolts
  sg.box(0, 10, 0, 19, 13, 3, P_BRONZE, 'forged_metal');
  sg.box(8, 2, 0, 11, 21, 3, P_BRONZE, 'forged_metal');
  sg.box(7, 9, 0, 12, 14, 3, P_BRASS_BR, 'forged_metal');
  sg.box(9, 11, 0, 10, 12, 3, P_HYDRO_RUNE, 'emissive_rune');
  return meshLocalGrid(fsg, lodStep, 1.0, -1.2, 0);
}

function buildPressureHandwheelBuffers(lodStep) {
  // Spoked brass pressure-relief handwheel centered strictly at local (0, 0, 0)
  const fsg = new VoxelCraftGrid(Math.round(12 * SCALE), Math.round(12 * SCALE), Math.round(3 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE, 12, 12, 3);
  for (let x = 0; x < 12; x += 1) {
    for (let y = 0; y < 12; y += 1) {
      const dx = x - 5.5;
      const dy = y - 5.5;
      const dist = Math.hypot(dx, dy);
      if (dist >= 3.6 && dist <= 5.4) {
        sg.box(x, y, 0, x, y, 2, P_BRASS_BR, 'forged_metal');
      }
    }
  }
  sg.box(2, 5, 1, 9, 6, 1, P_BRONZE_DK, 'forged_metal');
  sg.box(5, 2, 1, 6, 9, 1, P_BRONZE_DK, 'forged_metal');
  sg.box(4, 4, 0, 7, 7, 2, P_COPPER, 'forged_metal');
  return meshLocalGrid(fsg, lodStep, 0, -0.6, 0);
}

function buildCounterweightArmBuffers(lodStep) {
  // Heavy iron & bronze hydraulic counterweight rocker beam centered at local (0, 0, 0)
  const fsg = new VoxelCraftGrid(Math.round(8 * SCALE), Math.round(8 * SCALE), Math.round(26 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE, 8, 8, 26);
  sg.box(2, 2, 0, 5, 5, 25, P_IRON_MID, 'forged_metal');
  sg.box(1, 1, 10, 6, 6, 15, P_BRONZE, 'forged_metal');
  // Heavy bronze counterweight drum at rear (-Z) & piston head at front (+Z)
  sg.box(0, 0, 0, 7, 7, 5, P_BRONZE_DK, 'forged_metal');
  sg.box(1, 1, 21, 6, 6, 25, P_BRASS_BR, 'forged_metal');
  return meshLocalGrid(fsg, lodStep, 0, -0.4, 0);
}

function buildWarningLanternBuffers(lodStep) {
  // Hanging amber bronze hatch warning lantern centered on X/Z = 0, hanging below pivot
  const fsg = new VoxelCraftGrid(Math.round(6 * SCALE), Math.round(9 * SCALE), Math.round(6 * SCALE), { voxelSizeMeters: VS });
  const sg = createScaledGrid(fsg, SCALE, 6, 9, 6);
  sg.box(2, 6, 2, 3, 8, 3, P_IRON_DK, 'forged_metal');
  sg.box(1, 5, 1, 4, 5, 4, P_BRONZE, 'forged_metal');
  sg.box(2, 2, 2, 3, 4, 3, P_WARN_AMBER, 'emissive_glow');
  sg.box(1, 1, 1, 4, 1, 4, P_BRASS_BR, 'forged_metal');
  sg.box(2, 0, 2, 3, 0, 3, P_IRON_DK, 'forged_metal');
  return meshLocalGrid(fsg, lodStep, 0, -0.85, 0);
}

function attachKineticChildren(handle, isLod1) {
  if (!handle?.object3D) return;
  const lodStep = isLod1 ? 2 : 1;
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];

  const pHatch = [toLocalX(37), toLocalY(19), toLocalZ(73)];
  const pWheel = [toLocalX(88), toLocalY(34), toLocalZ(67.5)];
  const pArm = [toLocalX(47), toLocalY(66), toLocalZ(48)];
  const pLamp = [toLocalX(47), toLocalY(36), toLocalZ(80)];

  handle.object3D.children.push(
    {
      name: 'bronze_watertight_hatch',
      isBone: true,
      position: pHatch,
      pivot: pHatch,
      rotation: [0, 0, 0],
      buffers: buildWatertightHatchBuffers(lodStep),
      children: [],
    },
    {
      name: 'pressure_handwheel_valve',
      isBone: true,
      position: pWheel,
      pivot: pWheel,
      rotation: [0, 0, 0],
      buffers: buildPressureHandwheelBuffers(lodStep),
      children: [],
    },
    {
      name: 'hydraulic_counterweight_arm',
      isBone: true,
      position: pArm,
      pivot: pArm,
      rotation: [0, 0, 0],
      buffers: buildCounterweightArmBuffers(lodStep),
      children: [],
    },
    {
      name: 'hatch_warning_lantern',
      isBone: true,
      position: pLamp,
      pivot: pLamp,
      rotation: [0, 0, 0],
      buffers: buildWarningLanternBuffers(lodStep),
      children: [],
    },
  );
}

function sculptBronzeHydroHatch(g) {
  const FLOOR_Y = 6;
  const PLATE_Y = 52;

  // 1. Ground-flush Dark Blue-Slate & Ashlar Hydraulic Plinth (y = 0..6)
  g.box(OCC_X0, 0, OCC_Z0, OCC_X1, 1, OCC_Z1, P_SLATE_DEEP, 'ashlar');
  g.box(10, 2, 10, 102, 4, 91, P_SLATE_MID, 'ashlar');
  g.box(14, 5, 14, 73, FLOOR_Y, 88, P_ASHLAR_LT, 'ashlar');

  // Front (+Z) stepped slate approach stairs (x = 35..58, z = 89..96)
  for (let s = 0; s < 4; s += 1) {
    const sy = FLOOR_Y - s;
    g.box(35, 2, 89 + s * 2, 58, Math.max(2, sy), 90 + s * 2, (s % 2 === 0) ? P_ASHLAR_LT : P_SLATE_MID, 'ashlar');
  }

  // 2. Front-Right Dry-Cavity Hydraulic Drainage Basin (x = 74..102, z = 68..91, y = 2..11, ZERO baked water!)
  g.box(74, 2, 68, 102, 11, 91, P_SLATE_MID, 'ashlar');
  g.box(75, 11, 69, 101, 11, 90, P_BRONZE_DK, 'forged_metal');
  g.clearBox(77, 3, 71, 99, 11, 88);

  // 3. Elevated Side Copper Hydraulic Pressure Reservoir Tank (x = 75..101, z = 28..66, y = 5..54)
  // Heavy riveted stone & iron support cradle
  g.box(76, 5, 29, 100, 17, 65, P_SLATE_DEEP, 'ashlar');
  g.box(76, 17, 29, 100, 18, 65, P_IRON_DK, 'forged_metal');
  // Tall copper pressure cylinder body with bronze hoop bands
  g.box(77, 19, 30, 99, 50, 64, P_COPPER, 'forged_metal');
  for (const hy of [24, 34, 44]) {
    g.box(76, hy, 29, 100, hy + 1, 65, P_BRONZE, 'forged_metal');
  }
  // Domed verdigris pressure cap & pressure-relief vent stack (y = 51..58)
  g.box(79, 51, 32, 97, 54, 62, P_VERDIGRIS, 'tile');
  g.box(84, 55, 42, 92, 58, 52, P_BRASS_BR, 'forged_metal');
  // East sight-glass water-level slot carved into copper tank
  g.clearBox(97, 26, 44, 100, 42, 50);
  // Bronze relief discharge pipe emerging from front of tank (z = 64) over drainage basin (z = 69)
  g.box(86, 18, 64, 90, 21, 70, P_BRONZE, 'forged_metal');
  // Overhead thick copper hydraulic feed pipes bridging tank (x = 77) solidly into gatehouse (x = 72)
  g.box(70, 42, 38, 79, 46, 42, P_COPPER_DK, 'forged_metal');
  g.box(70, 42, 52, 79, 46, 56, P_COPPER_DK, 'forged_metal');
  g.box(70, 26, 45, 79, 30, 49, P_BRONZE, 'forged_metal');

  // 4. Four-Facade Precursor Bronze & Slate Hydraulic Hatch Gatehouse (x = 18..75, z = 20..76, y = 7..52)
  g.box(18, 7, 20, 75, PLATE_Y, 76, P_SLATE_MID, 'ashlar');
  g.clearBox(23, 7, 25, 70, PLATE_Y - 2, 70);

  // Armored corner buttresses & horizontal bronze pressure bands
  for (const px of [15, 69]) {
    for (const pz of [17, 70]) {
      g.box(px, 7, pz, px + 7, PLATE_Y, pz + 7, P_SLATE_DEEP, 'ashlar');
      g.box(px, 24, pz, px + 7, 26, pz + 7, P_BRONZE_DK, 'forged_metal');
      g.box(px, 48, pz, px + 7, 50, pz + 7, P_BRONZE, 'forged_metal');
    }
  }

  // Front (+Z) Watertight Hatch Portal (x = 37..56, y = 7..30, z = 70..76)
  g.clearBox(37, 7, 70, 56, 30, 76);
  // Heavy bronze portal surround, overhead lantern brow & glowing warning lamps (emissive_glow >= 2x2x2)
  g.box(33, 7, 74, 36, 35, 78, P_BRONZE_DK, 'forged_metal');
  g.box(57, 7, 74, 60, 35, 78, P_BRONZE_DK, 'forged_metal');
  g.box(32, 31, 74, 61, 35, 79, P_BRONZE, 'forged_metal');
  // Projecting lantern hanger bracket at front center (z = 78..81, y = 36..38)
  g.box(44, 36, 76, 49, 38, 81, P_IRON_DK, 'forged_metal');
  // Twin amber hatch warning beacons flanking portal jambs (emissive_glow 2x3x2)
  g.box(34, 21, 77, 35, 24, 78, P_WARN_AMBER, 'emissive_glow');
  g.box(58, 21, 77, 59, 24, 78, P_WARN_AMBER, 'emissive_glow');

  // Illuminated Cyan Hydraulic Pressure Rune-Gauge Dial above Portal (x = 41..52, y = 39..48, z = 76..78)
  g.box(41, 39, 75, 52, 48, 77, P_BRONZE, 'forged_metal');
  g.box(43, 41, 76, 50, 46, 77, P_GAUGE_CREAM, 'plaster');
  g.box(45, 42, 77, 48, 45, 78, P_HYDRO_RUNE, 'emissive_rune');

  // Three Brass-Framed Through-Wall Sight-Glass Windows on Gatehouse
  g.clearBox(23, 22, 70, 31, 30, 76);
  g.box(22, 21, 73, 32, 21, 76, P_BRONZE_DK, 'forged_metal');
  g.box(22, 31, 73, 32, 31, 76, P_BRONZE_DK, 'forged_metal');

  g.clearBox(40, 23, 20, 54, 32, 25);
  g.box(39, 22, 19, 55, 22, 22, P_BRONZE_DK, 'forged_metal');
  g.box(39, 33, 19, 55, 33, 22, P_BRONZE_DK, 'forged_metal');
  g.box(47, 23, 20, 47, 32, 21, P_BRONZE, 'forged_metal');

  g.clearBox(18, 23, 41, 23, 32, 55);
  g.box(17, 22, 40, 20, 22, 56, P_BRONZE_DK, 'forged_metal');
  g.box(17, 33, 40, 20, 33, 56, P_BRONZE_DK, 'forged_metal');
  g.box(18, 23, 48, 19, 32, 48, P_BRONZE, 'forged_metal');

  // 5. Interior Hydraulic Chamber Furnishings (y = 7..20)
  // Central pressure-gauge control console
  g.box(41, 7, 34, 52, 14, 41, P_IRON_DK, 'forged_metal');
  g.box(43, 15, 35, 50, 18, 40, P_BRONZE, 'forged_metal');
  g.box(45, 16, 39, 48, 18, 40, P_HYDRO_RUNE, 'emissive_rune');
  // West engineer bench
  g.box(24, 11, 40, 30, 12, 56, P_BRONZE_DK, 'forged_metal');
  g.box(25, 7, 42, 29, 10, 44, P_SLATE_DEEP, 'ashlar');
  g.box(25, 7, 52, 29, 10, 54, P_SLATE_DEEP, 'ashlar');

  // 6. Stepped Verdigris-Bronze Vaulted Pump Roof & Rocker-Arm Pylons (y = 52..72, 100% 6-connected)
  g.box(15, 52, 17, 78, 54, 79, P_BRONZE_DK, 'forged_metal');
  g.clearBox(25, 52, 27, 68, 54, 68);
  for (let tier = 0; tier < 4; tier += 1) {
    const ry0 = 55 + tier * 2;
    const ry1 = ry0 + 1;
    const pad = tier * 3;
    const x0 = 18 + pad;
    const x1 = 75 - pad;
    const z0 = 20 + pad;
    const z1 = 76 - pad;
    g.box(x0, ry0, z0, x1, ry1, z1, (tier % 2 === 0) ? P_VERDIGRIS : P_VERDIGRIS_LT, 'tile');
    g.box(45, ry0, z0 - 1, 48, ry1 + 1, z1 + 1, P_BRASS_BR, 'forged_metal');
  }
  // Twin iron fulcrum stanchions supporting the overhead hydraulic counterweight rocker arm (y = 62..70)
  g.box(39, 62, 45, 42, 70, 51, P_IRON_DK, 'forged_metal');
  g.box(51, 62, 45, 54, 70, 51, P_IRON_DK, 'forged_metal');
  g.box(39, 69, 46, 54, 71, 50, P_BRONZE, 'forged_metal');
}

// ---- Main build / buildVisual entrypoints ----

// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "hydraulic_drainage_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 3366,
    spillRimY: 1.1,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "hydraulic_drainage_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.2,
          y: 1.1,
          z: 2.85,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.68,
      }),
      Object.freeze({
        id: "hydraulic_drainage_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.2,
          y: 1.25,
          z: 2.15,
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
    id: "hydraulic_drainage_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.2,
      y: 1.35,
      z: 2.85,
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

  const fg = new VoxelCraftGrid(Math.round(DIM_X * SCALE), Math.round(DIM_Y * SCALE), Math.round(DIM_Z * SCALE), { voxelSizeMeters: VS });
  const g = createScaledGrid(fg, SCALE, DIM_X, DIM_Y, DIM_Z);
  sculptBronzeHydroHatch(g);

  // Native 6.25cm ArchitecturalRelief micro-carving pass directly on fg
  const sf = (v) => Math.round(v * SCALE);
  const P_BRONZE_TRIM = paint('metal', 0x9e713f);
  const P_SLATE_TRIM = paint('ashlar', 0x5c6674);
  const P_VERDIGRIS_TRIM = paint('tile', 0x4b7d70);
  const _wrapStamp = (st, defKey) => (u0, v0, d0, u1, v1, d1, col, key) => st(u0, v0, d0, u1, v1, d1, col, key ?? defKey);
  const fFront = _wrapStamp(wallFrame(fg, 'front', sf(76)), 'forged_metal');
  const fRear = _wrapStamp(wallFrame(fg, 'rear', sf(20)), 'ashlar');
  const fLeft = _wrapStamp(wallFrame(fg, 'left', sf(18)), 'ashlar');
  const fRight = _wrapStamp(wallFrame(fg, 'right', sf(75)), 'ashlar');
  for (const fx of [sf(34), sf(59)]) {
    steppedPier(fFront, { center: fx, base: sf(7), spring: sf(50), half: 3, stone: P_BRONZE_DK, cap: P_BRASS_BR });
  }
  for (const fx of [sf(32), sf(62)]) {
    steppedPier(fRear, { center: fx, base: sf(7), spring: sf(50), half: 3, stone: P_SLATE_DEEP, cap: P_SLATE_TRIM });
  }
  for (const fz of [sf(34), sf(62)]) {
    steppedPier(fLeft, { center: fz, base: sf(7), spring: sf(50), half: 3, stone: P_SLATE_DEEP, cap: P_SLATE_TRIM });
    steppedPier(fRight, { center: fz, base: sf(7), spring: sf(50), half: 3, stone: P_SLATE_DEEP, cap: P_BRONZE_TRIM });
  }
  archRing(fFront, { center: sf(47), spring: sf(31), radius: 16, thickness: 3, depth: 3, stone: P_BRONZE_TRIM, joint: P_IRON_DK, key: P_BRASS_BR });
  archRing(fRear, { center: sf(47), spring: sf(32), radius: 11, thickness: 3, depth: 3, stone: P_SLATE_TRIM, joint: P_IRON_DK, key: P_BRONZE });
  archRing(fLeft, { center: sf(48), spring: sf(32), radius: 11, thickness: 3, depth: 3, stone: P_SLATE_TRIM, joint: P_IRON_DK, key: P_BRONZE });
  // Fine 6.25cm eave dentils, rivets & verdigris roof coping ribs
  for (let fx = sf(18); fx <= sf(75); fx += 4) {
    fg.box(fx, sf(51), sf(77), fx + 1, sf(53), sf(78), P_BRONZE_TRIM, 'forged_metal');
    fg.box(fx, sf(51), sf(18), fx + 1, sf(53), sf(19), P_BRONZE_TRIM, 'forged_metal');
  }
  for (let fz = sf(20); fz <= sf(76); fz += 4) {
    fg.box(sf(16), sf(51), fz, sf(17), sf(53), fz + 1, P_VERDIGRIS_TRIM, 'tile');
    fg.box(sf(76), sf(51), fz, sf(77), sf(53), fz + 1, P_VERDIGRIS_TRIM, 'tile');
  }
  // Re-clear watertight hatch doorway & sight-glass windows cleanly
  g.clearBox(37, 7, 70, 56, 30, 76);
  g.clearBox(40, 23, 20, 54, 32, 25);
  g.clearBox(18, 23, 41, 23, 32, 55);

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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,7.25,9.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.2,"hz":3.8,"floorY":0,"ceiling":6.1625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
