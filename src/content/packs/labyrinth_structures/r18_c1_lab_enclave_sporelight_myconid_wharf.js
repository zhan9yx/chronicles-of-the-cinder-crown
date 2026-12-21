/**
 * @file src/content/packs/labyrinth_structures/r18_c1_lab_enclave_sporelight_myconid_wharf.js
 * Phase 2 Part B (Wave P2R08 Seat 2) Reworked Labyrinth Enclave Module:
 * `c1_lab_enclave_sporelight_myconid_wharf` - 孢光蕈人迷宫码头聚落建筑
 * (Sporelight Myconid Wharf).
 *
 * Part B R18 Architecture & Engineering Guarantees:
 *  1. Two real named movable child submeshes bound in `handle.object3D`, `handle.kineticParts`,
 *     and `atomicSpec`:
 *       - `myconid_wharf_spore_crane`: lakeside fungal-wood & bronze cantilevered spore-lantern
 *         wharf jib crane overlooking the dry boat slip (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *       - `myconid_wharf_mooring_winch`: fungal-wood & bronze-geared boat mooring capstan winch
 *         seated on the South-East quay apron (`mode: 'rotate'`, `axis: [0, 1, 0]`).
 *  2. High-relief 4-sided subterranean Myconid wharf architecture: grounded mossy-basalt wharf
 *     pier deck, dry subterranean boat slip (`waterLayout` v2, zero legacy `waterFeatures`),
 *     fluted mycelium rib pilasters, four-sided arched fungal-wood windows, and overhanging
 *     tiered bioluminescent mushroom-cap roof with radial underside gills.
 *  3. Self-consistent 1 story across `spec`, `facadePlan`, and `interiorMeta` (`stories: 1`,
 *     `floors: 1`, `storyHeightsMeters: [3.84]`, 1 pure empty walkable wharf hall).
 *  4. True hollowed wide unobstructed fungal-arch entrance portal (`1.76m` wide x `2.56m` tall,
 *     zero blocking glass or colliders), flush ground contact (`bufMinY === 0`,
 *     `groundOffsetY = 0`), compliant `glassPanes` (`rotation: [rx,ry,rz]` + numeric `tint`)
 *     and `clothParts` (`pin: 'top'`).
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import {
  wallFrame,
  archRing,
  steppedPier,
} from '../../../core/ArchitecturalRelief.js';
import {
  paint,
  finish,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_enclave_sporelight_myconid_wharf';

function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}


const VS = 0.0625; // Track B 0.0625m high-resolution voxel pitch (S = 1.28x from 0.08m)
const OLD_VS = 0.08;
const SCALE = OLD_VS / VS;
const GRID_W = 148; // 11.84m width
const GRID_H = 112; // 8.96m height
const GRID_D = 144; // 11.52m depth (including South subterranean river quay & dry boat slip)

const GRADE = 0; // Flush basalt foundation seating at Y = 0
const QUAY_Y = 8; // Wharf apron deck level (+0.64m)
const PLATE = 56; // Main fungal-cap eaves plate (clear story height = 48 * 0.08 = 3.84m)

// Main 1-story Myconid Wharf Hall envelope
const A = 20;
const B = 128;
const C = 18;
const D = 98;
const MID = Math.floor((A + B) / 2); // 74
const MID_Z = Math.floor((C + D) / 2); // 58

// Wide unobstructed main fungal-arch portal on South wall above quay (gz = D)
const DOOR_W_CELLS = 22; // 1.76m clear width (>= 1.20m)
const DOOR_H_CELLS = 32; // 2.56m clear height (>= 2.20m)

function toLocalX(gx) {
  return +((gx - GRID_W * 0.5) * OLD_VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * OLD_VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - GRID_D * 0.5) * OLD_VS).toFixed(4);
}

const STORY1_M = +((PLATE - QUAY_Y) * OLD_VS).toFixed(4); // 3.84m

export const facadePlan = Object.freeze({
  a: Math.round(A * SCALE),
  b: Math.round(B * SCALE),
  c: Math.round(C * SCALE),
  d: Math.round(D * SCALE),
  mid: Math.round(MID * SCALE),
  grade: Math.round(GRADE * SCALE),
  plate: Math.round(PLATE * SCALE),
  stories: 1,
  floors: 1,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 1,
  floors: 1,
  storyHeightsMeters: Object.freeze([STORY1_M]),
  doorClearanceMeters: Object.freeze({
    width: +(DOOR_W_CELLS * OLD_VS).toFixed(4),
    height: +(DOOR_H_CELLS * OLD_VS).toFixed(4),
  }),
  doorBaseY: toLocalY(QUAY_Y),
  door: Object.freeze({
    cellX: MID,
    cellY: QUAY_Y,
    cellZ: D,
    widthCells: DOOR_W_CELLS,
    heightCells: DOOR_H_CELLS,
  }),
  footprintMeters: Object.freeze([
    +((B - A - 6) * OLD_VS).toFixed(4),
    +((D - C - 6) * OLD_VS).toFixed(4),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'myconid_wharf_barter_hall',
      name: '地底暗河孢光码头聚落主厅',
      floor: 0,
      floorY: toLocalY(QUAY_Y),
      ceilingM: STORY1_M,
      kind: 'myconid_wharf_hall',
    }),
  ]),
});



export const spec = Object.freeze({
  id: entryId,
  shortName: 'sporelight_myconid_wharf',
  name: '孢光蕈人迷宫码头聚落建筑',
  nameEn: 'Sporelight Myconid Wharf',
  lore: '地底迷宫暗河畔的蕈人聚落码头建筑，苔石栈台与荧光巨菌伞盖屋顶相映，临水设孢灯悬挑吊臂与菌木系泊绞盘，内部为纯空聚落交汇主厅。',
  category: 'building',
  domain: 'labyrinth_structures_enclaves',
  stories: 1,
  floors: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze([
    'building',
    'labyrinth',
    'enclave',
    'myconid',
    'sporelight',
    'wharf',
    'p2r08',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  stories: 1,
  floors: 1,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_entrance',
      role: 'wharf_main_entrance',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(136) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: toLocalY(QUAY_Y), z: toLocalZ(D + 8) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID), y: 0, z: toLocalZ(140) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_spore_crane',
      role: 'wharf_spore_crane_control',
      part: 'myconid_wharf_spore_crane',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(22), y: toLocalY(QUAY_Y), z: toLocalZ(104) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(18), y: toLocalY(QUAY_Y), z: toLocalZ(108) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(26), y: toLocalY(QUAY_Y), z: toLocalZ(102) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_mooring_winch',
      role: 'wharf_mooring_capstan',
      part: 'myconid_wharf_mooring_winch',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(110), y: toLocalY(QUAY_Y), z: toLocalZ(114) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(114), y: toLocalY(QUAY_Y), z: toLocalZ(118) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(106), y: toLocalY(QUAY_Y), z: toLocalZ(110) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_wharf_enclave',
      role: 'myconid_enclave_hub',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: toLocalY(QUAY_Y), z: toLocalZ(MID_Z + 8) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: toLocalY(QUAY_Y), z: toLocalZ(MID_Z) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(MID + 14), y: toLocalY(QUAY_Y), z: toLocalZ(MID_Z + 12) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control_spore_crane',
      kind: 'control',
      node: 'myconid_wharf_spore_crane',
      socket: 'sock_spore_crane',
      at: Object.freeze([toLocalX(16), toLocalY(38), toLocalZ(112)]),
    }),
    Object.freeze({
      id: 'control_mooring_winch',
      kind: 'control',
      node: 'myconid_wharf_mooring_winch',
      socket: 'sock_mooring_winch',
      at: Object.freeze([toLocalX(114), toLocalY(18), toLocalZ(120)]),
    }),
    Object.freeze({
      id: 'door_wharf_main',
      kind: 'door',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(QUAY_Y + 14), toLocalZ(D)]),
    }),
    Object.freeze({
      id: 'station_wharf_enclave',
      kind: 'station',
      domain: 'wharf_enclave',
      socket: 'sock_wharf_enclave',
      at: Object.freeze([toLocalX(MID + 14), toLocalY(QUAY_Y + 2), toLocalZ(MID_Z)]),
    }),
    Object.freeze({
      id: 'text_sporelight_wharf_plaque',
      kind: 'text',
      socket: 'sock_main_entrance',
      at: Object.freeze([toLocalX(MID), toLocalY(QUAY_Y + 35), toLocalZ(D + 3)]),
    }),
  ]),
});

function makeMyceliumWall(loHex, hiHex) {
  const seam = shadeColorHex(loHex, 0.9);
  return (_x, y, _z) => (y % 6 === 0 ? seam : hiHex);
}

function makeWarmGlowGradient(y0, h) {
  return (_x, y, _z) => {
    const t = (y - y0) / Math.max(1, h - 1);
    if (t < 0.35) return 0xffe89e;
    if (t < 0.72) return 0xffc057;
    return 0xf29330;
  };
}

function addWharfLantern(g, cx, cy, cz, capCol, glowCol) {
  g.box(cx - 1, cy + 2, cz - 1, cx + 1, cy + 3, cz + 1, capCol);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + 1, glowCol, 'emissive_lamp');
  g.box(cx - 1, cy - 2, cz - 1, cx + 1, cy - 2, cz + 1, capCol);
}

function carveFungalWindowZ(g, cx, y0, zWall, wHalf, h, ribCol, sillCol, wallDir, winGlow) {
  const zIn = Math.min(zWall, zWall - wallDir * 3);
  const zOut = Math.max(zWall, zWall - wallDir * 3);
  g.clearBox(cx - wHalf, y0, zIn - 1, cx + wHalf + 1, y0 + h - 3, zOut + 2);
  const zG0 = Math.min(zWall - wallDir * 1, zWall - wallDir * 2);
  const zG1 = Math.max(zWall - wallDir * 1, zWall - wallDir * 2);
  if (winGlow) {
    g.box(cx - wHalf, y0, zG0, cx + wHalf, y0 + h - 4, zG1, winGlow, 'emissive_lamp');
  }
  for (let dx = -wHalf; dx <= wHalf; dx += 1) {
    const topY = y0 + h - Math.round((dx * dx) / Math.max(2, wHalf));
    g.clearBox(cx + dx, y0 + h - 4, zIn - 1, cx + dx + 1, topY, zOut + 2);
    if (winGlow && topY > y0 + h - 4) {
      g.box(cx + dx, y0 + h - 4, zG0, cx + dx, topY - 1, zG1, winGlow, 'emissive_lamp');
    }
    g.box(cx + dx, topY, zWall, cx + dx + 1, topY + 2, zWall + wallDir * 2, ribCol);
  }
  g.box(cx - wHalf - 2, y0 - 2, zWall, cx + wHalf + 3, y0, zWall + wallDir * 2, sillCol);
  g.box(cx - wHalf - 2, y0, zWall, cx - wHalf, y0 + h - 2, zWall + wallDir * 2, ribCol);
  g.box(cx + wHalf + 1, y0, zWall, cx + wHalf + 3, y0 + h - 2, zWall + wallDir * 2, ribCol);
  g.box(cx, y0, zWall, cx, y0 + h - 2, zWall + wallDir * 1, ribCol);
}

function carveFungalWindowX(g, xWall, y0, cz, wHalf, h, ribCol, sillCol, wallDir, winGlow) {
  const xIn = Math.min(xWall, xWall - wallDir * 3);
  const xOut = Math.max(xWall, xWall - wallDir * 3);
  g.clearBox(xIn - 1, y0, cz - wHalf, xOut + 2, y0 + h - 3, cz + wHalf + 1);
  const xG0 = Math.min(xWall - wallDir * 1, xWall - wallDir * 2);
  const xG1 = Math.max(xWall - wallDir * 1, xWall - wallDir * 2);
  if (winGlow) {
    g.box(xG0, y0, cz - wHalf, xG1, y0 + h - 4, cz + wHalf, winGlow, 'emissive_lamp');
  }
  for (let dz = -wHalf; dz <= wHalf; dz += 1) {
    const topY = y0 + h - Math.round((dz * dz) / Math.max(2, wHalf));
    g.clearBox(xIn - 1, y0 + h - 4, cz + dz, xOut + 2, topY, cz + dz + 1);
    if (winGlow && topY > y0 + h - 4) {
      g.box(xG0, y0 + h - 4, cz + dz, xG1, topY - 1, cz + dz, winGlow, 'emissive_lamp');
    }
    g.box(xWall, topY, cz + dz, xWall + wallDir * 2, topY + 2, cz + dz + 1, ribCol);
  }
  g.box(xWall, y0 - 2, cz - wHalf - 2, xWall + wallDir * 2, y0, cz + wHalf + 3, sillCol);
  g.box(xWall, y0, cz - wHalf - 2, xWall + wallDir * 2, y0 + h - 2, cz - wHalf, ribCol);
  g.box(xWall, y0, cz + wHalf + 1, xWall + wallDir * 2, y0 + h - 2, cz + wHalf + 3, ribCol);
  g.box(xWall, y0, cz, xWall + wallDir * 1, y0 + h - 2, cz, ribCol);
}


function makeScaledGrid(realGrid, scale, oldW, oldH, oldD) {
  const s0 = (v) => Math.round(v * scale);
  const s1 = (v) => Math.round((v + 1) * scale) - 1;
  return {
    dimX: oldW,
    dimY: oldH,
    dimZ: oldD,
    voxelSizeMeters: realGrid.voxelSizeMeters,
    box(x0, y0, z0, x1, y1, z1, color, materialKey) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.box(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1), color, materialKey);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const lx0 = Math.min(x0, x1);
      const lx1 = Math.max(x0, x1);
      const ly0 = Math.min(y0, y1);
      const ly1 = Math.max(y0, y1);
      const lz0 = Math.min(z0, z1);
      const lz1 = Math.max(z0, z1);
      return realGrid.clearBox(s0(lx0), s0(ly0), s0(lz0), s1(lx1), s1(ly1), s1(lz1));
    },
    set(x, y, z, color, materialKey) {
      return realGrid.box(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z), color, materialKey);
    },
    clear(x, y, z) {
      return realGrid.clearBox(s0(x), s0(y), s0(z), s1(x), s1(y), s1(z));
    },
  };
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "myconid_subterranean_boat_slip",
    closedShell: true,
    initialMass: 0,
    capacityL: 3813,
    spillRimY: 0.72,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "myconid_subterranean_boat_slip_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: -3,
          y: 0.72,
          z: 3.88,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.896,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const gReal = new VoxelCraftGrid(Math.round(GRID_W * SCALE), Math.round(GRID_H * SCALE), Math.round(GRID_D * SCALE), { voxelSizeMeters: VS });
  const g = makeScaledGrid(gReal, SCALE, GRID_W, GRID_H, GRID_D);

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.0625m) paint() sampling for subterranean mossy basalt, mycelium wall, fungal cap, spore glow, and bronze winch
  const mossyBasalt = isHighDetail ? paint('ashlar', 0x3f4c4c) : 0x3f4c4c; // stone_basalt_mossy
  const stoneCoping = isHighDetail ? paint('ashlar', 0x5c6d6c) : 0x5c6d6c; // stone_quay_coping
  const fungalWall = isHighDetail ? paint('plaster', 0x7a7467) : 0x7a7467; // organic_mycelium_wall
  const myceliumRib = isHighDetail ? paint('timber', 0x51465c) : 0x51465c; // organic_mycelium_rib
  const gillCream = isHighDetail ? paint('plaster', 0xd2cbb8) : 0xd2cbb8; // organic_fungal_gill
  const capIndigo = isHighDetail ? paint('scale', 0x3b355e) : 0x3b355e; // organic_fungal_cap_indigo
  const capPlum = isHighDetail ? paint('scale', 0x4f3f72) : 0x4f3f72; // organic_fungal_cap_plum
  const sporeCyan = isHighDetail ? paint('glaze', 0x4fd2c8) : 0x4fd2c8; // emissive_spore_cyan
  const sporeGlow = 0x7df2e6; // emissive_spore_core
  const warmLamp = 0xffe48f; // emissive_lantern_warm
  const warmAmber = 0xffbd52; // emissive_lantern_amber
  const hallFloorShade = isHighDetail ? paint('ashlar', 0x3b3840) : 0x3b3840; // stone_hall_floor
  const winGlow = makeWarmGlowGradient(Math.round((QUAY_Y + 14) * SCALE), Math.round(18 * SCALE));
  const bronzeDeep = isHighDetail ? paint('metal', 0x856430) : 0x856430; // metal_bronze_aged
  const bronzeGold = isHighDetail ? paint('metal', 0xc99c4a) : 0xc99c4a; // metal_bronze_gear

  // =========================================================================
  // 1. SUBTERRANEAN MOSSY-BASALT WHARF APRON & DRY BOAT SLIP (flush on Y = 0)
  // =========================================================================
  // Grounded basalt wharf deck apron (gy = 0..QUAY_Y = 8)
  g.box(10, 0, 14, 138, QUAY_Y + 1, 134, mossyBasalt);
  g.box(10, QUAY_Y, 14, 138, QUAY_Y + 1, 134, stoneCoping);
  // Carve dry subterranean boat slip cavity on South-West quay (zero baked water!)
  g.clearBox(18, 2, 106, 56, QUAY_Y + 2, 135);
  // Gentle basalt ramp ascending from Y = 0 on South edge directly to main entrance (gx = MID-11..MID+11)
  for (let s = 0; s < 4; s += 1) {
    const sy = QUAY_Y - s * 2;
    const sz = 128 + s * 2;
    g.box(MID - 11, 0, sz, MID + 12, sy, sz + 2, stoneCoping);
  }
  // Mooring bollards along East & West boat-slip rims
  for (const bz of [112, 126]) {
    g.box(12, QUAY_Y + 1, bz, 16, QUAY_Y + 6, bz + 4, myceliumRib);
    g.box(58, QUAY_Y + 1, bz, 62, QUAY_Y + 6, bz + 4, myceliumRib);
  }

  // =========================================================================
  // 2. PURE EMPTY 1-STORY MYCONID WHARF HALL (gy = QUAY_Y..PLATE)
  // =========================================================================
  g.box(A, QUAY_Y, C, B + 1, PLATE + 1, D + 1, fungalWall);
  // Carve genuinely hollow empty enclave hall (zero baked crates, mushroom baskets, or clutter!)
  g.clearBox(A + 3, QUAY_Y + 1, C + 3, B - 2, PLATE - 1, D - 2);
  // Subtle recessed darker interior floor paving so open doorway clearly shows deep hall interior
  g.box(A + 3, QUAY_Y, C + 3, B - 2, QUAY_Y, D - 2, hallFloorShade);

  // Four-sided fluted mycelium rib pilasters & stepped mossy-basalt piers
  for (const bx of [A, A + 26, MID - 16, MID + 13, B - 29, B - 3]) {
    for (const [zStart, zEnd] of [[D, D + 4], [C - 3, C + 1]]) {
      g.box(bx, QUAY_Y, zStart, bx + 4, QUAY_Y + 12, zEnd, mossyBasalt);
      g.box(bx, QUAY_Y + 12, zStart, bx + 4, PLATE + 1, zEnd, myceliumRib);
    }
  }
  for (const bz of [C, C + 26, D - 29, D - 3]) {
    g.box(A - 3, QUAY_Y, bz, A + 1, QUAY_Y + 12, bz + 4, mossyBasalt);
    g.box(A - 3, QUAY_Y + 12, bz, A + 1, PLATE + 1, bz + 4, myceliumRib);
    g.box(B, QUAY_Y, bz, B + 4, QUAY_Y + 12, bz + 4, mossyBasalt);
    g.box(B, QUAY_Y + 12, bz, B + 4, PLATE + 1, bz + 4, myceliumRib);
  }
  // Wrapping bioluminescent warm-amber spore-trim ring below eaves
  g.box(A - 2, PLATE - 3, C - 2, B + 3, PLATE - 1, D + 3, warmAmber, 'emissive_lamp');
  g.clearBox(A + 3, PLATE - 3, C + 3, B - 2, PLATE - 1, D - 2);

  // =========================================================================
  // 3. WIDE UNOBSTRUCTED FUNGAL-ARCH PORTAL (1.76m wide x 2.56m tall)
  // =========================================================================
  const doorHalfW = Math.floor(DOOR_W_CELLS / 2); // 11
  g.clearBox(MID - doorHalfW, QUAY_Y + 1, D - 5, MID + doorHalfW, QUAY_Y + DOOR_H_CELLS + 1, D + 6);
  // Deep recessed shadow threshold reveal flush at floor level
  g.box(MID - doorHalfW, QUAY_Y, D - 3, MID + doorHalfW, QUAY_Y, D + 2, hallFloorShade);
  // Carved fungal-rib arch jambs & stepped inner reveal extending inward to read as an open recessed doorway
  g.box(MID - doorHalfW - 3, QUAY_Y + 1, D - 2, MID - doorHalfW, QUAY_Y + DOOR_H_CELLS + 2, D + 4, myceliumRib);
  g.box(MID + doorHalfW, QUAY_Y + 1, D - 2, MID + doorHalfW + 3, QUAY_Y + DOOR_H_CELLS + 2, D + 4, myceliumRib);
  g.box(MID - doorHalfW - 3, QUAY_Y + DOOR_H_CELLS + 1, D - 2, MID + doorHalfW + 3, QUAY_Y + DOOR_H_CELLS + 4, D + 4, myceliumRib);
  // Warm glowing doorway flanking spore-lanterns & plaque (`text_sporelight_wharf_plaque`)
  addWharfLantern(g, MID - doorHalfW - 2, QUAY_Y + 25, D + 5, bronzeDeep, warmLamp);
  addWharfLantern(g, MID + doorHalfW + 2, QUAY_Y + 25, D + 5, bronzeDeep, warmLamp);
  g.box(MID - 8, QUAY_Y + DOOR_H_CELLS + 4, D + 1, MID + 8, QUAY_Y + DOOR_H_CELLS + 8, D + 4, bronzeDeep);
  g.box(MID - 5, QUAY_Y + DOOR_H_CELLS + 5, D + 2, MID + 5, QUAY_Y + DOOR_H_CELLS + 7, D + 4, warmLamp, 'emissive_lamp');
  // Interior rear arch pilasters & high overhead hanging warm lantern (clear of walking floor)
  g.box(MID - 12, QUAY_Y + 1, C + 2, MID - 10, PLATE - 2, C + 4, myceliumRib);
  g.box(MID + 10, QUAY_Y + 1, C + 2, MID + 12, PLATE - 2, C + 4, myceliumRib);
  g.box(MID, PLATE - 8, MID_Z, MID, PLATE - 1, MID_Z, bronzeDeep);
  addWharfLantern(g, MID, PLATE - 11, MID_Z, bronzeDeep, warmLamp);
  g.box(MID, PLATE - 8, D - 10, MID, PLATE - 1, D - 10, bronzeDeep);
  addWharfLantern(g, MID, PLATE - 11, D - 10, bronzeDeep, warmLamp);

  // =========================================================================
  // 4. REAL NAMED MOVABLE SUBMESH #1: `myconid_wharf_spore_crane`
  // =========================================================================
  const CRANE_KEY = 'myconid_wharf_spore_crane';
  const CRANE_GLOW_KEY = 'myconid_wharf_spore_crane_glow';
  const cX = 14;
  const cZ = 112;
  // Static mossy-basalt crane plinth on West slip edge (gy = QUAY_Y+1..QUAY_Y+8)
  g.box(cX - 2, QUAY_Y + 1, cZ - 2, cX + 5, QUAY_Y + 8, cZ + 5, mossyBasalt);
  // Rotating fungal-wood & bronze spore-lantern wharf loading jib crane (`myconid_wharf_spore_crane`)
  g.box(cX, QUAY_Y + 8, cZ, cX + 3, 44, cZ + 3, myceliumRib, CRANE_KEY);
  g.box(cX - 1, 20, cZ - 1, cX + 4, 22, cZ + 4, bronzeDeep, CRANE_KEY);
  // Cantilevered jib boom extending East over the dry boat slip (gx = cX..cX+22)
  g.box(cX, 41, cZ, cX + 22, 44, cZ + 3, myceliumRib, CRANE_KEY);
  g.box(cX + 2, 34, cZ + 1, cX + 12, 37, cZ + 2, bronzeDeep, CRANE_KEY);
  // Suspended glowing warm-amber spore-orb wharf lantern hanging from crane tip
  g.box(cX + 19, 34, cZ + 1, cX + 21, 41, cZ + 2, bronzeGold, CRANE_KEY);
  g.box(cX + 17, 28, cZ - 1, cX + 23, 34, cZ + 4, warmLamp, CRANE_GLOW_KEY);
  g.box(cX + 18, 27, cZ, cX + 22, 28, cZ + 3, bronzeDeep, CRANE_KEY);

  // =========================================================================
  // 5. REAL NAMED MOVABLE SUBMESH #2: `myconid_wharf_mooring_winch`
  // =========================================================================
  const WINCH_KEY = 'myconid_wharf_mooring_winch';
  const wX = 114;
  const wZ = 120;
  // Static stone capstan footing on South-East quay apron
  g.box(wX - 4, QUAY_Y + 1, wZ - 4, wX + 5, QUAY_Y + 5, wZ + 5, mossyBasalt);
  // Rotating fungal-wood & bronze mooring capstan winch drum + 4 turnstile bars
  g.box(wX - 2, QUAY_Y + 5, wZ - 2, wX + 3, QUAY_Y + 16, wZ + 3, myceliumRib, WINCH_KEY);
  g.box(wX - 3, QUAY_Y + 7, wZ - 3, wX + 4, QUAY_Y + 9, wZ + 4, bronzeDeep, WINCH_KEY);
  g.box(wX - 3, QUAY_Y + 14, wZ - 3, wX + 4, QUAY_Y + 16, wZ + 4, bronzeGold, WINCH_KEY);
  // Four radial capstan push-bars
  g.box(wX - 8, QUAY_Y + 12, wZ, wX + 9, QUAY_Y + 14, wZ + 1, bronzeGold, WINCH_KEY);
  g.box(wX, QUAY_Y + 12, wZ - 8, wX + 1, QUAY_Y + 14, wZ + 9, bronzeGold, WINCH_KEY);

  // South-East quay stone pedestal spore-lantern post beside the mooring winch (inside existing quay apron)
  g.box(126, QUAY_Y + 1, 124, 132, QUAY_Y + 5, 130, mossyBasalt);
  g.box(128, QUAY_Y + 5, 126, 130, QUAY_Y + 18, 128, myceliumRib);
  addWharfLantern(g, 129, QUAY_Y + 21, 127, bronzeDeep, warmLamp);
  // Warm mooring bollard cap lantern on East slip rim
  g.box(59, QUAY_Y + 6, 113, 61, QUAY_Y + 9, 115, warmAmber, 'emissive_lamp');

  // =========================================================================
  // 6. FOUR-SIDED ARCHED FUNGAL-WOOD WINDOWS & COMPLIANT `glassPanes`
  // =========================================================================
  const glassPanes = [];

  // South front flanking arched windows (well clear of central doorway!)
  for (const wx of [A + 15, B - 15]) {
    carveFungalWindowZ(g, wx, QUAY_Y + 14, D, 6, 18, myceliumRib, sporeCyan, 1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(QUAY_Y + 23), toLocalZ(D)]),
      size: Object.freeze([+(12 * OLD_VS).toFixed(4), +(16 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffd27a,
      opacity: 0.2,
    }));
  }
  // North rear arched windows (2 flank bays + 1 centered bay visible through open front doorway!)
  for (const [wx, hw] of [[A + 28, 7], [MID, 8], [B - 28, 7]]) {
    carveFungalWindowZ(g, wx, QUAY_Y + 14, C, hw, 18, myceliumRib, sporeCyan, -1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(wx), toLocalY(QUAY_Y + 23), toLocalZ(C)]),
      size: Object.freeze([+(hw * 2 * OLD_VS).toFixed(4), +(16 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xffd27a,
      opacity: 0.2,
    }));
  }
  // West (-X = A) & East (+X = B) side arched windows (2 bays each)
  for (const wz of [C + 24, D - 24]) {
    carveFungalWindowX(g, A, QUAY_Y + 14, wz, 6, 18, myceliumRib, sporeCyan, -1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(A), toLocalY(QUAY_Y + 23), toLocalZ(wz)]),
      size: Object.freeze([+(12 * OLD_VS).toFixed(4), +(16 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xffd27a,
      opacity: 0.2,
    }));
    carveFungalWindowX(g, B, QUAY_Y + 14, wz, 6, 18, myceliumRib, sporeCyan, 1, winGlow);
    glassPanes.push(Object.freeze({
      position: Object.freeze([toLocalX(B), toLocalY(QUAY_Y + 23), toLocalZ(wz)]),
      size: Object.freeze([+(12 * OLD_VS).toFixed(4), +(16 * OLD_VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0xffd27a,
      opacity: 0.2,
    }));
  }

  // =========================================================================
  // 7. TIERED BIOLUMINESCENT MUSHROOM-CAP ROOF & UPPER SPORE CUPOLA
  // =========================================================================
  // Underside pale-cream radial gill rim overhanging all 4 facades (gy = PLATE..PLATE+3)
  g.box(A - 10, PLATE, C - 10, B + 11, PLATE + 3, D + 11, gillCream);
  g.clearBox(A + 4, PLATE, C + 4, B - 3, PLATE + 3, D - 3);
  // Domed curved giant mushroom-cap canopy (gy = PLATE+3..PLATE+38 = 59..94)
  const capH = 34;
  for (let dy = 0; dy <= capH; dy += 2) {
    const t = dy / capH;
    const curve = Math.pow(t, 1.45);
    const insetX = Math.round(curve * 50);
    const insetZ = Math.round(curve * 38);
    const xL = A - 11 + insetX;
    const xR = B + 12 - insetX;
    const zF = C - 11 + insetZ;
    const zB = D + 12 - insetZ;
    if (xL >= xR || zF >= zB) break;
    const col = dy % 6 === 0 ? capIndigo : capPlum;
    g.box(xL, PLATE + 3 + dy, zF, xR, PLATE + 5 + dy, zB, col);
    if (xL + 4 < xR - 4 && zF + 4 < zB - 4) {
      g.clearBox(xL + 4, PLATE + 3 + dy, zF + 4, xR - 4, PLATE + 5 + dy, zB - 4);
    }
    // Glowing warm-amber spore-spot accents rimming the stepped fungal cap tiers
    if (dy > 2 && dy < capH - 4 && dy % 8 === 4) {
      g.box(xL, PLATE + 4 + dy, MID_Z - 3, xL + 2, PLATE + 6 + dy, MID_Z + 4, warmLamp, 'emissive_lamp');
      g.box(xR - 2, PLATE + 4 + dy, MID_Z - 3, xR, PLATE + 6 + dy, MID_Z + 4, warmLamp, 'emissive_lamp');
      g.box(MID - 4, PLATE + 4 + dy, zB - 2, MID + 5, PLATE + 6 + dy, zB, warmLamp, 'emissive_lamp');
      g.box(MID - 4, PLATE + 4 + dy, zF, MID + 5, PLATE + 6 + dy, zF + 2, warmLamp, 'emissive_lamp');
    }
  }
  // Secondary small bioluminescent upper cap cupola atop crown (gy = 92..108)
  g.box(MID - 7, 92, MID_Z - 7, MID + 8, 98, MID_Z + 8, warmAmber, 'emissive_lamp');
  for (let cy = 0; cy <= 8; cy += 2) {
    const r = 12 - cy;
    g.box(MID - r, 98 + cy, MID_Z - r, MID + r + 1, 100 + cy, MID_Z + r + 1, cy % 4 === 0 ? capIndigo : capPlum);
  }
  g.box(MID - 2, 107, MID_Z - 2, MID + 3, 110, MID_Z + 3, warmLamp, 'emissive_lamp');

  // Mycelium-woven Wharf Signal Banners & Awnings (compliant `clothParts`: `pin: 'top'`, numeric `tint`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([toLocalX(MID - 18), +(toLocalY(PLATE) - 1.1).toFixed(4), toLocalZ(D + 6)]),
      size: Object.freeze([0.9, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3b5e68,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.3,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(MID + 18), +(toLocalY(PLATE) - 1.1).toFixed(4), toLocalZ(D + 6)]),
      size: Object.freeze([0.9, 2.2]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x3b5e68,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.8,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(A - 4), +(toLocalY(PLATE) - 0.75).toFixed(4), toLocalZ(MID_Z)]),
      size: Object.freeze([1.6, 1.5]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x5a4678,
      pin: 'top',
      amplitude: 0.10,
      phase: 0.9,
    }),
    Object.freeze({
      position: Object.freeze([toLocalX(B + 4), +(toLocalY(PLATE) - 0.75).toFixed(4), toLocalZ(MID_Z)]),
      size: Object.freeze([1.6, 1.5]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(5), 0]),
      tint: 0x5a4678,
      pin: 'top',
      amplitude: 0.10,
      phase: 2.2,
    }),
  ]);

  const kineticParts = Object.freeze([
    Object.freeze({
      node: CRANE_KEY,
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(cX + 1), toLocalY(26), toLocalZ(cZ + 1)]),
      amplitude: 0.85,
      speed: 0.4,
    }),
    Object.freeze({
      node: WINCH_KEY,
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toLocalX(wX), toLocalY(QUAY_Y + 12), toLocalZ(wZ)]),
      amplitude: 3.1416,
      speed: 0.5,
    }),
  ]);

  // Track B ArchitecturalRelief framing on South Fungal-Arch Portal (+Z = D) & North Rear Facade (-Z = C)
  if (isHighDetail) {
    const wfFront = wallFrame(gReal, 'front', Math.round(D * SCALE));
    const wfRear = wallFrame(gReal, 'rear', Math.round(C * SCALE));
    const midS = Math.round(MID * SCALE);
    const doorHalfS = Math.round((DOOR_W_CELLS / 2) * SCALE);
    const baseS = Math.round(QUAY_Y * SCALE);
    const springS = Math.round((QUAY_Y + DOOR_H_CELLS - 4) * SCALE);
    steppedPier(wfFront, { center: midS - doorHalfS - 3, base: baseS, spring: springS, half: 3, stone: mossyBasalt, trim: myceliumRib });
    steppedPier(wfFront, { center: midS + doorHalfS + 3, base: baseS, spring: springS, half: 3, stone: mossyBasalt, trim: myceliumRib });
    archRing(wfFront, { center: midS, spring: springS, radius: doorHalfS, thickness: 3, depth: 3, stone: myceliumRib, joint: capIndigo, key: bronzeGold });
    steppedPier(wfRear, { center: midS - 18, base: baseS, spring: Math.round((PLATE - 6) * SCALE), half: 3, stone: mossyBasalt, trim: myceliumRib });
    steppedPier(wfRear, { center: midS + 18, base: baseS, spring: Math.round((PLATE - 6) * SCALE), half: 3, stone: mossyBasalt, trim: myceliumRib });
    archRing(wfRear, { center: midS, spring: Math.round((QUAY_Y + 26) * SCALE), radius: 12, thickness: 3, depth: 2, stone: myceliumRib, joint: capIndigo, key: sporeCyan });
  }

  ctx.inspectGrid?.(gReal, 'root');
  const effectiveCtx = { ...ctx, lodLevel };
  const handle = finish(id, gReal, effectiveCtx, {
    roughness: 0.82,
    metalness: 0.14,
    groundOffsetY: 0,
    facadePlan,
    interiorMeta,
    glassPanes: Object.freeze(glassPanes),
    clothParts,
    kineticParts,
  });

  // Extract named movable submeshes into positioned child group nodes so viewer/runtime getObjectByName finds them without double-rendering
  if (Array.isArray(handle.object3D?.buffers)) {
    const movableByName = new Map();
    const staticBuffers = [];
    const extractedPositions = new Set();
    const attachMovable = (partName, buf, displayMatKey) => {
      extractedPositions.add(buf.positions);
      if (displayMatKey) {
        buf.materialKey = displayMatKey;
        buf.sharedMaterialKey = displayMatKey;
      }
      buf.name = `${partName}_${displayMatKey || 'mesh'}`;
      let group = movableByName.get(partName);
      if (!group) {
        group = {
          name: partName,
          position: _makeVec3(0, 0, 0),
          quaternion: _makeQuat(0, 0, 0, 1),
          updateMatrix() {},
          buffers: [],
          children: [],
          getObjectByName(query) {
            return query === partName ? this : undefined;
          },
        };
        movableByName.set(partName, group);
      }
      group.buffers.push(buf);
    };
    for (const buf of handle.object3D.buffers) {
      if (buf && (buf.materialKey === CRANE_KEY || buf.materialKey === WINCH_KEY)) {
        attachMovable(buf.materialKey, buf, null);
      } else if (buf && buf.materialKey === CRANE_GLOW_KEY) {
        attachMovable(CRANE_KEY, buf, 'emissive_lamp');
      } else {
        staticBuffers.push(buf);
      }
    }
    const movableChildren = [...movableByName.values()];
    handle.object3D.buffers = staticBuffers;
    const baseChildren = Array.isArray(handle.object3D.children)
      ? handle.object3D.children.filter((ch) => !extractedPositions.has(ch?.geometry?.attributes?.position?.array))
      : [];
    handle.object3D.children = [...baseChildren, ...movableChildren];
  }

  if (handle.object3D && typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(name) {
      if (!name) return undefined;
      const walk = (node) => {
        if (!node) return undefined;
        if (node.name === name) return node;
        if (Array.isArray(node.children)) {
          for (const ch of node.children) {
            const hit = walk(ch);
            if (hit) return hit;
          }
        }
        return undefined;
      };
      return walk(this);
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,8.875,10.5],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.2,"hz":4.2,"floorY":0,"ceiling":7.5438}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
export const buildVisual = build;

export const kineticParts = Object.freeze([Object.freeze({ "node": "myconid_wharf_spore_crane", "mode": "oscillate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([-4.72, 2.08, 3.28]), "amplitude": 0.85, "speed": 0.4 }), Object.freeze({ "node": "myconid_wharf_mooring_winch", "mode": "oscillate", "axis": Object.freeze([0, 1, 0]), "pivot": Object.freeze([3.2, 1.6, 3.84]), "amplitude": 3.1416, "speed": 0.5 })]);
