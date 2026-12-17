/**
 * Phase 3 (S2_PHASE3) Wave P3B26 Seat 1 - Frontier Guild Tannery Drying Shed
 * (c6_guild_tannery_drying_shed / 制革晾皮棚)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Ground Floor (0.16m): Cut-stone foundation and ashlar workshop walls with wide
 *    clearBox-excavated arched South entry and East side-yard doorway (zero glass),
 *    open-air heavy-timber East lean-to drying shed sheltering twin dry recessed stone
 *    tanning vats exported via 3D waterLayout v2 (zero baked water voxels), front-yard
 *    hide-stretching frames with hanging leather drapes (clothParts), fleshing scraping
 *    workbench, bark-tannin barrel rack, glowing charcoal drying brazier with hollow
 *    continuous chimney flue, and warm workshop lanterns.
 *  - Second Floor (3.20m): Half-timbered ventilated leather drying loft with warm
 *    plaster infill, dark oak framing, louvered ventilation windows (glassPanes),
 *    leather-grading table, cured hide racks, and pitched timber-shingle gable roof
 *    crowned by a ventilated ridge monitor.
 *  - Continuous 1:2 switchback timber staircase in NW stairwell links 1F (0.16m) and
 *    2F loft (3.20m) with >= 2.0m clear headroom throughout.
 *  - Dedicated named child mesh tannery_guild_hide_sign driven by kineticParts hinge.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_tannery_drying_shed';

const VS = 0.08;
const W = 160;
const H = 148;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 16;
const PLAN_B = 124;
const PLAN_C = 20;
const PLAN_D = 104;
const MID_X = 70;
const MID_Z = 62;
const WALL_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 2;
const FLOOR2_SLAB_Y0 = 38;
const FLOOR2_SLAB_Y1 = 39;
const FLOOR2_TOP = 40;
const PLATE = 76;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_SIGN = 'tannery_guild_hide_sign';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_TOP);
const F2_M = toY(FLOOR2_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

// 3D waterLayout v2: Twin dry-carved recessed stone tanning vats under East timber shed
export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  bakedWaterVoxels: false,
  basins: Object.freeze([
    Object.freeze({
      id: 'east_lime_soaking_vat',
      shape: 'rect',
      minX: toX(131),
      maxX: toX(143),
      minZ: toZ(31),
      maxZ: toZ(53),
      floorY: toY(3),
      rimY: toY(11),
      surfaceY: toY(9.5),
      inlet: Object.freeze({ x: toX(137), y: toY(9.5), z: toZ(31) }),
      outlet: Object.freeze({ x: toX(137), y: toY(9.5), z: toZ(53) }),
    }),
    Object.freeze({
      id: 'east_bark_tannin_vat',
      shape: 'rect',
      minX: toX(131),
      maxX: toX(143),
      minZ: toZ(67),
      maxZ: toZ(89),
      floorY: toY(3),
      rimY: toY(11),
      surfaceY: toY(9.5),
      inlet: Object.freeze({ x: toX(137), y: toY(9.5), z: toZ(67) }),
      outlet: Object.freeze({ x: toX(137), y: toY(9.5), z: toZ(89) }),
    }),
  ]),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '制革晾皮棚',
  nameEn: 'Frontier Guild Tannery Drying Shed',
  districtId: 'kingdom_morningstar_frontier_guild',
  paletteKey: 'guild_tannery_stone_timber_leather',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(23 * VS).toFixed(4),
  doorH: +(29 * VS).toFixed(4),
  waterLayout: WATER_LAYOUT_V2,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'tannery_south_archway',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(23 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'tannery_east_vat_yard_door',
      side: 'right',
      x: toX(PLAN_B),
      y: F1_M,
      z: toZ(MID_Z),
      clearWidthM: +(15 * VS).toFixed(4),
      clearHeightM: +(26 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_fleshing_tanning_workshop',
      name: '一层刮皮与鞣革工坊',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(FLOOR2_SLAB_Y0),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F1_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(FLOOR2_SLAB_Y0), z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_leather_drying_loft',
      name: '二层风干晾皮与皮革储藏阁楼',
      floor: 1,
      floorY: F2_M,
      ceilingY: PLATE_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: F2_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: PLATE_M, z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'workshop_to_drying_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(28), y: F1_M, z: toZ(74) }),
      end: Object.freeze({ x: toX(41), y: F2_M, z: toZ(74) }),
      widthM: +(13 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'fleshing_scraping_bench', role: 'workbench', floor: 0, x: toX(85), y: F1_M, z: toZ(57) }),
    Object.freeze({ id: 'tannin_barrel_rack', role: 'rack', floor: 0, x: toX(99), y: F1_M, z: toZ(28) }),
    Object.freeze({ id: 'charcoal_drying_brazier', role: 'hearth', floor: 0, x: toX(108), y: F1_M, z: toZ(88) }),
    Object.freeze({ id: 'loft_leather_grading_table', role: 'table', floor: 1, x: toX(68), y: F2_M, z: toZ(67) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(90), toY(31), toZ(PLAN_D + 5)]),
    amplitude: 0.16,
    speed: 1.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'tannery_south_arch_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(92) }) }),
    }),
    Object.freeze({
      id: 'tannery_signboard_hinge_socket',
      part: MAT_SIGN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(90), y: F1_M, z: toZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(90), y: toY(27), z: toZ(PLAN_D + 5) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(90), y: F1_M, z: toZ(116) }) }),
    }),
    Object.freeze({
      id: 'fleshing_scraping_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(85), y: F1_M, z: toZ(70) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(85), y: F1_M, z: toZ(62) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(85), y: F1_M, z: toZ(72) }) }),
    }),
    Object.freeze({
      id: 'lime_tanning_vat_water_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(126), y: F1_M, z: toZ(42) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(131), y: toY(9.5), z: toZ(42) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(125), y: F1_M, z: toZ(42) }) }),
    }),
    Object.freeze({
      id: 'workshop_charcoal_brazier_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(98), y: F1_M, z: toZ(88) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(104), y: toY(7), z: toZ(88) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(96), y: F1_M, z: toZ(88) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tannery_south_arch_door',
      kind: 'door',
      socket: 'tannery_south_arch_door_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'tannery_signboard_hinge',
      kind: 'control',
      socket: 'tannery_signboard_hinge_socket',
      node: MAT_SIGN,
      at: Object.freeze([toX(90), toY(27), toZ(PLAN_D + 5)]),
    }),
    Object.freeze({
      id: 'fleshing_scraping_bench',
      kind: 'station',
      domain: 'leatherworking',
      socket: 'fleshing_scraping_bench_socket',
      at: Object.freeze([toX(85), F1_M, toZ(62)]),
    }),
    Object.freeze({
      id: 'lime_tanning_vat_water',
      kind: 'water',
      socket: 'lime_tanning_vat_water_socket',
      at: Object.freeze([toX(131), toY(9.5), toZ(42)]),
    }),
    Object.freeze({
      id: 'workshop_charcoal_brazier',
      kind: 'light',
      socket: 'workshop_charcoal_brazier_socket',
      at: Object.freeze([toX(104), toY(7), toZ(88)]),
    }),
  ]),
});

const PAL = Object.freeze({
  plinth: 0x6b655e,
  stoneLight: 0xb8ad9c,
  stoneDark: 0x8f8577,
  trim: 0xd9cebc,
  plasterLight: 0xd6c8b2,
  plasterWarm: 0xc4b39b,
  vatWall: 0x9c9489,
  vatFloor: 0x756e66,
  floorStone: 0xa69d90,
  floorAlt: 0x8c8478,
  timberDark: 0x573a24,
  timberMid: 0x7a5436,
  timberLight: 0x855c3c,
  shingleMain: 0x5c3b28,
  shingleAlt: 0x452b1c,
  leatherDark: 0x6e3a23,
  leatherTan: 0xb57c45,
  leatherRaw: 0xc9a373,
  copper: 0x4a756b,
  iron: 0x2c2f34,
  steel: 0x9aa3ad,
  lampWarm: 0xffd67d,
  emberGlow: 0xff7b30,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function blockTone(base, x, y, z, amp = 0.05, sx = 8, sy = 4, sz = 8) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const q = Math.round(hash3(bx, by, bz) * 4) / 4;
  return shadeColorHex(base, 1 + (q * 2 - 1) * amp);
}

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) return;
  g.set(x, y, z, color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function stoneTone(x, y, z) {
  const bx = Math.floor(x / 8);
  const by = Math.floor(y / 4);
  const bz = Math.floor(z / 8);
  const base = ((bx + by + bz) & 1) === 0 ? PAL.stoneLight : PAL.stoneDark;
  return blockTone(base, x, y, z, 0.05, 8, 4, 8);
}

function plasterTone(x, y, z) {
  const base = hash3(Math.floor(x / 8), Math.floor(y / 6), Math.floor(z / 8)) > 0.5
    ? PAL.plasterLight
    : PAL.plasterWarm;
  return blockTone(base, x, y, z, 0.04, 8, 6, 8);
}

function floorTone(x, y, z) {
  const tile = (Math.floor(x / 6) + Math.floor(z / 6)) & 1;
  return tile === 0 ? PAL.floorStone : PAL.floorAlt;
}

function woodPlankTone(x, y, z) {
  const plank = Math.floor(x / 6) & 1;
  return plank === 0 ? PAL.timberMid : PAL.timberLight;
}

function timberTone(x, y, z, dark = true) {
  return blockTone(dark ? PAL.timberDark : PAL.timberMid, x, y, z, 0.05, 6, 6, 6);
}

function buildFoundationAndEastTanningYard(g, isLod1) {
  const stoneFn = isLod1 ? PAL.stoneLight : stoneTone;
  const floorFn = isLod1 ? PAL.floorStone : floorTone;
  const timberDarkFn = isLod1 ? PAL.timberDark : (x, y, z) => timberTone(x, y, z, true);

  // Main workshop cut-stone foundation plinth (y = 0..1)
  fillBox(g, PLAN_A - 2, 0, PLAN_C - 2, PLAN_B + 2, 1, PLAN_D + 2, PAL.plinth);
  // Connected South courtyard stone apron supporting entrance steps and hide-stretching frames
  fillBox(g, 16, 0, PLAN_D + 1, 124, 0, PLAN_D + 13, PAL.floorAlt);
  fillBox(g, 54, 1, PLAN_D + 1, 86, 1, PLAN_D + 5, PAL.floorStone);

  // East side-yard open-air stone tanning vat platform (x = 125..150, z = 24..100, y = 0..1)
  fillBox(g, PLAN_B + 1, 0, 24, 150, 1, 100, PAL.plinth);
  fillBox(g, PLAN_B + 1, 1, 25, 149, 1, 99, floorFn);

  // Twin recessed dry stone tanning vats (ZERO static water voxels -> 3D waterLayout v2!)
  for (const [vz0, vz1] of [[28, 56], [64, 92]]) {
    fillBox(g, 128, 2, vz0, 146, 11, vz1, PAL.vatWall);
    fillBox(g, 127, 10, vz0 - 1, 147, 11, vz1 + 1, PAL.trim);
    g.clearBox(131, 3, vz0 + 3, 143, 12, vz1 - 3);
    fillBox(g, 131, 2, vz0 + 3, 143, 2, vz1 - 3, PAL.vatFloor);
  }

  // Open-air heavy-timber East drying shed posts & sloped shingle lean-to roof
  for (const pz of [26, 62, 98]) {
    fillBox(g, 147, 2, pz - 1, 149, 36, pz + 1, timberDarkFn);
    fillBox(g, 146, 2, pz - 2, 150, 5, pz + 2, PAL.plinth);
    // Transverse tie beam linking outer post to East main wall
    fillBox(g, PLAN_B, 34, pz - 1, 149, 36, pz + 1, timberDarkFn);
  }
  // Longitudinal outer eave beam
  fillBox(g, 147, 34, 25, 149, 36, 99, timberDarkFn);
  // Sloped timber-shingle lean-to canopy spanning x = 124..152 (thick = 3 -> zero detached cells)
  for (let dx = 0; dx <= 28; dx++) {
    const rx = PLAN_B + dx;
    const ry = 44 - Math.floor((dx * 9) / 28);
    fillBox(g, rx, ry, 23, rx, ry + 2, 101, (x, y, z) =>
      (isLod1 || ((Math.floor(x / 4) + Math.floor(z / 6)) & 1) === 0 ? PAL.shingleMain : PAL.shingleAlt));
  }

  // Front-West exterior hide-stretching timber racks seated on connected South apron (z = 109..115)
  for (const rx0 of [20, 36]) {
    fillBox(g, rx0, 1, 111, rx0 + 1, 24, 112, timberDarkFn);
    fillBox(g, rx0 + 11, 1, 111, rx0 + 12, 24, 112, timberDarkFn);
    fillBox(g, rx0 - 1, 22, 111, rx0 + 13, 23, 112, timberDarkFn);
    fillBox(g, rx0, 12, 111, rx0 + 12, 13, 112, PAL.timberLight);
  }

  // Main 1F ashlar stone workshop walls (y = 2..37)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, stoneFn);
  // Hollow out 1F interior
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);
  fillBox(g, PLAN_A + WALL_T, 1, PLAN_C + WALL_T, PLAN_B - WALL_T, 1, PLAN_D - WALL_T, floorFn);

  // Wide arched South main workshop doorway: clearBox true excavation (zero glass!)
  fillBox(g, 56, FLOOR1_TOP, PLAN_D - WALL_T, 84, 33, PLAN_D + 1, PAL.trim);
  g.clearBox(59, FLOOR1_TOP, PLAN_D - WALL_T - 2, 81, 27, PLAN_D + 3);
  for (let y = 28; y <= 31; y++) {
    const inset = (y - 27) * 2;
    g.clearBox(59 + inset, y, PLAN_D - WALL_T - 2, 81 - inset, y, PLAN_D + 3);
  }
  fillBox(g, 59, 1, PLAN_D - WALL_T, 81, 1, PLAN_D, PAL.floorStone);

  // East side-yard access doorway linking 1F workshop to twin tanning vats (zero glass!)
  fillBox(g, PLAN_B - WALL_T, FLOOR1_TOP, 53, PLAN_B, 29, 71, PAL.trim);
  g.clearBox(PLAN_B - WALL_T - 2, FLOOR1_TOP, 55, PLAN_B + 3, 27, 69);
  fillBox(g, PLAN_B - WALL_T, 1, 55, PLAN_B, 1, 69, PAL.floorStone);

  // Warm forged-iron workshop lanterns flanking South doorway
  for (const lx of [53, 87]) {
    fillBox(g, lx, 24, PLAN_D + 1, lx, 25, PLAN_D + 4, PAL.iron, MAT_METAL);
    fillBox(g, lx - 1, 20, PLAN_D + 2, lx + 1, 23, PLAN_D + 4, PAL.lampWarm, MAT_LAMP);
    fillBox(g, lx - 1, 19, PLAN_D + 2, lx + 1, 19, PLAN_D + 4, PAL.iron, MAT_METAL);
  }

  // Swinging Tannery Guild Leather-Hide Signboard (MAT_SIGN -> dedicated child mesh!)
  // Mounted via iron bracket touching South wall at z = PLAN_D -> zero detached_cells
  fillBox(g, 90, 31, PLAN_D, 90, 32, PLAN_D + 7, PAL.iron, MAT_METAL);
  fillBox(g, 90, 29, PLAN_D + 3, 90, 30, PLAN_D + 3, PAL.iron, MAT_SIGN);
  fillBox(g, 90, 29, PLAN_D + 6, 90, 30, PLAN_D + 6, PAL.iron, MAT_SIGN);
  fillBox(g, 89, 23, PLAN_D + 2, 91, 28, PLAN_D + 7, PAL.leatherTan, MAT_SIGN);
  fillBox(g, 89, 24, PLAN_D + 3, 91, 27, PLAN_D + 6, PAL.leatherDark, MAT_SIGN);

  // Recessed 1F workshop louvered ventilation windows (South-East, West, North)
  const addWinZ = (x0, x1, zFace) => {
    const zMin = zFace === PLAN_D ? PLAN_D - WALL_T + 1 : PLAN_C;
    const zMax = zFace === PLAN_D ? PLAN_D : PLAN_C + WALL_T - 1;
    g.clearBox(x0, 14, zMin, x1, 25, zMax);
    const outZ = zFace === PLAN_D ? PLAN_D + 1 : PLAN_C - 1;
    fillBox(g, x0 - 1, 13, outZ, x1 + 1, 13, outZ, PAL.trim);
    fillBox(g, x0 - 1, 26, outZ, x1 + 1, 27, outZ, timberDarkFn);
  };
  const addWinX = (z0, z1, xFace) => {
    const xMin = xFace === PLAN_B ? PLAN_B - WALL_T + 1 : PLAN_A;
    const xMax = xFace === PLAN_B ? PLAN_B : PLAN_A + WALL_T - 1;
    g.clearBox(xMin, 14, z0, xMax, 25, z1);
    const outX = xFace === PLAN_B ? PLAN_B + 1 : PLAN_A - 1;
    fillBox(g, outX, 13, z0 - 1, outX, 13, z1 + 1, PAL.trim);
    fillBox(g, outX, 26, z0 - 1, outX, 27, z1 + 1, timberDarkFn);
  };
  addWinZ(98, 112, PLAN_D);
  addWinZ(68, 84, PLAN_C);
  addWinX(52, 68, PLAN_A);
}

function buildCharcoalBrazierAndFlue(g, isLod1) {
  const stoneFn = isLod1 ? PAL.stoneDark : stoneTone;
  // SE corner charcoal drying hearth & continuous hollow masonry chimney flue (x = 108..120, z = 82..94)
  fillBox(g, 108, FLOOR1_TOP, 82, 120, 18, 94, stoneFn);
  // Chimney shaft rising cleanly through 2F corner and roof up to y = 122
  fillBox(g, 112, 19, 84, 120, 122, 92, stoneFn);
  fillBox(g, 111, 123, 83, 121, 124, 93, PAL.trim);
  // Carve firebox mouth (-X) and continuous hollow vertical flue
  g.clearBox(108, 4, 85, 115, 13, 91);
  g.clearBox(114, 6, 86, 118, 124, 90);
  // Glowing charcoal embers at firebox floor
  fillBox(g, 110, 3, 86, 115, 4, 90, PAL.emberGlow, MAT_LAMP);
}

function buildWorkshopInterior(g, isLod1) {
  if (isLod1) return;
  const timberDarkFn = (x, y, z) => timberTone(x, y, z, true);
  const timberMidFn = (x, y, z) => timberTone(x, y, z, false);

  // Sloped wooden fleshing beam & scraping workbench (x = 76..96, z = 54..62)
  fillBox(g, 76, FLOOR1_TOP, 54, 78, 10, 62, timberDarkFn);
  fillBox(g, 94, FLOOR1_TOP, 54, 96, 10, 62, timberDarkFn);
  fillBox(g, 75, 11, 53, 97, 12, 63, timberMidFn);
  // Draped hide on fleshing table & steel scraping knife
  fillBox(g, 78, 13, 55, 88, 13, 61, PAL.leatherRaw);
  fillBox(g, 90, 13, 56, 94, 13, 59, PAL.steel, MAT_METAL);

  // Bark-tannin & lime soaking barrel rack along North wall (x = 84..114, z = 25..32)
  fillBox(g, 84, FLOOR1_TOP, 25, 114, 4, 32, timberDarkFn);
  for (const bx of [88, 99, 110]) {
    fillBox(g, bx - 3, 5, 26, bx + 3, 14, 31, timberMidFn);
    fillBox(g, bx - 3, 7, 26, bx + 3, 7, 31, PAL.iron, MAT_METAL);
    fillBox(g, bx - 3, 12, 26, bx + 3, 12, 31, PAL.iron, MAT_METAL);
  }

  // Interior warm wall lantern touching inner East wall (x = 120, z = 44..46)
  fillBox(g, 119, 23, 44, 120, 24, 46, PAL.iron, MAT_METAL);
  fillBox(g, 118, 25, 44, 120, 27, 46, PAL.lampWarm, MAT_LAMP);
  fillBox(g, 118, 28, 44, 120, 28, 46, PAL.iron, MAT_METAL);
}

function buildSwitchbackStair(g, isLod1) {
  const timberDarkFn = isLod1 ? PAL.timberDark : (x, y, z) => timberTone(x, y, z, true);
  const timberMidFn = isLod1 ? PAL.timberMid : (x, y, z) => timberTone(x, y, z, false);

  const x0 = 22;
  const z0 = 25;
  const flightW = 13;
  const landingDepth = 12;
  const stepsPerFlight = 19;
  const x1 = x0 + flightW * 2 - 1;
  const f1X0 = x0;
  const f1X1 = x0 + flightW - 1;
  const f2X0 = x0 + flightW;
  const f2X1 = x1;
  const landZ0 = z0;
  const landZ1 = z0 + landingDepth - 1;
  const midY = FLOOR1_TOP + stepsPerFlight - 1;

  // Mid-landing platform supported by corner oak posts down to FLOOR1_TOP
  fillBox(g, x0, midY - 2, landZ0, x1, midY, landZ1, timberMidFn);
  for (const px of [x0, x1 - 1]) {
    for (const pz of [landZ0, landZ1 - 1]) {
      fillBox(g, px, FLOOR1_TOP, pz, px + 1, midY - 3, pz + 1, timberDarkFn);
    }
  }

  // Flight 1 (West outer lane, climbing -Z)
  const runStartZ = landZ1 + stepsPerFlight * 2;
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = FLOOR1_TOP + s;
    const sz1 = runStartZ - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, f1X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f1X1, sy, sz1, timberMidFn);
  }
  fillBox(g, f1X0, FLOOR1_TOP, landZ1 + 14, f1X0 + 1, FLOOR1_TOP + 10, landZ1 + 15, timberDarkFn);
  fillBox(g, f1X1 - 1, FLOOR1_TOP, landZ1 + 14, f1X1, FLOOR1_TOP + 10, landZ1 + 15, timberDarkFn);

  // Flight 2 (Inner lane, climbing +Z flush onto 2F slab at z = 75)
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, f2X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f2X1, sy, sz1, timberMidFn);
  }
  fillBox(g, f2X0, FLOOR1_TOP, landZ1 + 20, f2X0 + 1, midY + 8, landZ1 + 21, timberDarkFn);
  fillBox(g, f2X1 - 1, FLOOR1_TOP, landZ1 + 20, f2X1, midY + 8, landZ1 + 21, timberDarkFn);
}

function buildDryingLoftAndRoof(g, isLod1) {
  const plasterFn = isLod1 ? PAL.plasterLight : plasterTone;
  const plankFn = isLod1 ? PAL.timberMid : woodPlankTone;
  const timberDarkFn = isLod1 ? PAL.timberDark : (x, y, z) => timberTone(x, y, z, true);
  const timberMidFn = isLod1 ? PAL.timberMid : (x, y, z) => timberTone(x, y, z, false);

  // Floor 2 timber slab (y = 38..39)
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, plankFn);
  // Clear NW stairwell opening (x = 22..47, z = 25..74)
  g.clearBox(22, FLOOR2_SLAB_Y0, 25, 47, FLOOR2_SLAB_Y1, 74);

  // 2F half-timbered drying loft walls (y = 40..75)
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, plasterFn);

  // Dark oak vertical posts and horizontal girts on exterior faces
  const postsX = [PLAN_A, PLAN_A + 26, MID_X - 1, PLAN_B - 26, PLAN_B - 2];
  for (const px of postsX) {
    fillBox(g, px, FLOOR2_TOP, PLAN_C, px + 2, PLATE - 1, PLAN_C + 1, timberDarkFn);
    fillBox(g, px, FLOOR2_TOP, PLAN_D - 1, px + 2, PLATE - 1, PLAN_D, timberDarkFn);
  }
  const postsZ = [PLAN_C, PLAN_C + 26, MID_Z - 1, PLAN_D - 26, PLAN_D - 2];
  for (const pz of postsZ) {
    fillBox(g, PLAN_A, FLOOR2_TOP, pz, PLAN_A + 1, PLATE - 1, pz + 2, timberDarkFn);
    fillBox(g, PLAN_B - 1, FLOOR2_TOP, pz, PLAN_B, PLATE - 1, pz + 2, timberDarkFn);
  }
  for (const ry of [FLOOR2_TOP, 52, 65, PLATE - 2]) {
    fillBox(g, PLAN_A, ry, PLAN_C, PLAN_B, ry + 1, PLAN_C + 1, timberDarkFn);
    fillBox(g, PLAN_A, ry, PLAN_D - 1, PLAN_B, ry + 1, PLAN_D, timberDarkFn);
    fillBox(g, PLAN_A, ry, PLAN_C, PLAN_A + 1, ry + 1, PLAN_D, timberDarkFn);
    fillBox(g, PLAN_B - 1, ry, PLAN_C, PLAN_B, ry + 1, PLAN_D, timberDarkFn);
  }

  // Hollow out 2F drying loft interior (y = 40..75), keeping SE chimney shaft intact (x = 112..120, z = 84..92)
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);

  // Louvered 2F drying loft ventilation windows (y = 53..64)
  const addLoftWinZ = (x0, x1, zFace) => {
    const zMin = zFace === PLAN_D ? PLAN_D - WALL_T + 1 : PLAN_C;
    const zMax = zFace === PLAN_D ? PLAN_D : PLAN_C + WALL_T - 1;
    g.clearBox(x0, 53, zMin, x1, 64, zMax);
  };
  const addLoftWinX = (z0, z1, xFace) => {
    const xMin = xFace === PLAN_B ? PLAN_B - WALL_T + 1 : PLAN_A;
    const xMax = xFace === PLAN_B ? PLAN_B : PLAN_A + WALL_T - 1;
    g.clearBox(xMin, 53, z0, xMax, 64, z1);
  };
  addLoftWinZ(48, 62, PLAN_D);
  addLoftWinZ(78, 92, PLAN_D);
  addLoftWinZ(56, 72, PLAN_C);
  addLoftWinZ(84, 98, PLAN_C);
  addLoftWinX(52, 68, PLAN_A);
  addLoftWinX(48, 64, PLAN_B);

  // 2F Loft interior details (LOD0)
  if (!isLod1) {
    // Stairwell protective balustrade (keeping South exit x = 35..47, z = 75 open)
    fillBox(g, 48, FLOOR2_TOP, 25, 48, 50, 74, timberDarkFn);
    fillBox(g, 22, FLOOR2_TOP, 75, 34, 50, 75, timberDarkFn);
    g.clearBox(48, 42, 27, 48, 48, 72);
    for (let bz = 30; bz <= 70; bz += 6) {
      fillBox(g, 48, 42, bz, 48, 48, bz, timberMidFn);
    }

    // Leather-grading workbench (x = 62..74, z = 62..72)
    fillBox(g, 62, FLOOR2_TOP, 62, 63, 48, 63, timberDarkFn);
    fillBox(g, 73, FLOOR2_TOP, 62, 74, 48, 63, timberDarkFn);
    fillBox(g, 62, FLOOR2_TOP, 71, 63, 48, 72, timberDarkFn);
    fillBox(g, 73, FLOOR2_TOP, 71, 74, 48, 72, timberDarkFn);
    fillBox(g, 61, 49, 61, 75, 50, 73, timberMidFn);
    fillBox(g, 64, 51, 63, 72, 52, 70, PAL.leatherTan);

    // Interior timber hide-hanging drying frames along North-East loft (x = 68..104, z = 30..40)
    for (const hx of [68, 86, 104]) {
      fillBox(g, hx, FLOOR2_TOP, 30, hx + 1, 64, 31, timberDarkFn);
      fillBox(g, hx, FLOOR2_TOP, 39, hx + 1, 64, 40, timberDarkFn);
      fillBox(g, hx, 62, 30, hx + 1, 63, 40, timberDarkFn);
    }
    fillBox(g, 68, 62, 35, 105, 63, 36, timberMidFn);
    // Draped cured leather hides hanging from upper rail
    for (const lx of [73, 80, 91, 98]) {
      fillBox(g, lx, 50, 35, lx + 4, 61, 36, lx % 2 === 0 ? PAL.leatherDark : PAL.leatherTan);
    }

    // Stacked rolled leather hides in SE loft (x = 84..102, z = 84..94)
    fillBox(g, 84, FLOOR2_TOP, 84, 102, 46, 94, PAL.leatherDark);
    fillBox(g, 86, 47, 86, 100, 50, 92, PAL.leatherTan);

    // Warm interior loft lantern touching inner South wall (z = 100)
    fillBox(g, 69, 62, 98, 71, 63, 100, PAL.iron, MAT_METAL);
    fillBox(g, 69, 64, 98, 71, 66, 100, PAL.lampWarm, MAT_LAMP);
    fillBox(g, 69, 67, 98, 71, 67, 100, PAL.iron, MAT_METAL);
  }

  // Pitched Timber-Shingle Gable Roof (ridge along X at z = MID_Z, y = 76..118, thick = 3!)
  const roofHalfZ = 46;
  const roofH = 40;
  for (let dz = 0; dz <= roofHalfZ; dz++) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) * roofH) / roofHalfZ);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    for (const rz of [zN, zS]) {
      fillBox(g, PLAN_A - 3, ry, rz, PLAN_B + 3, ry + 2, rz, (x, y, z) =>
        (isLod1 || ((Math.floor(x / 6) + Math.floor(z / 4)) & 1) === 0 ? PAL.shingleMain : PAL.shingleAlt));
    }
    // Fill West and East timber-plaster gable end triangles
    if (dz <= PLAN_D - MID_Z) {
      fillBox(g, PLAN_A, PLATE, zN, PLAN_A + 2, ry - 1, zN, plasterFn);
      fillBox(g, PLAN_A, PLATE, zS, PLAN_A + 2, ry - 1, zS, plasterFn);
      fillBox(g, PLAN_B - 2, PLATE, zN, PLAN_B, ry - 1, zN, plasterFn);
      fillBox(g, PLAN_B - 2, PLATE, zS, PLAN_B, ry - 1, zS, plasterFn);
    }
  }
  // Ridge timber beam
  fillBox(g, PLAN_A - 3, PLATE + roofH + 2, MID_Z - 1, PLAN_B + 3, PLATE + roofH + 3, MID_Z + 1, timberDarkFn);

  // Ventilated Ridge Monitor Cupola (x = 46..94, z = 56..68, y = 114..128)
  fillBox(g, 46, 114, 56, 94, 124, 68, timberDarkFn);
  g.clearBox(49, 116, 58, 91, 122, 66);
  for (let mx = 52; mx <= 88; mx += 6) {
    fillBox(g, mx, 115, 56, mx + 1, 123, 57, PAL.timberLight);
    fillBox(g, mx, 115, 67, mx + 1, 123, 68, PAL.timberLight);
  }
  for (let dmz = 0; dmz <= 7; dmz++) {
    const my = 124 + Math.round(((7 - dmz) * 5) / 7);
    fillBox(g, 44, my, MID_Z - dmz, 96, my + 1, MID_Z - dmz, PAL.shingleMain);
    fillBox(g, 44, my, MID_Z + dmz, 96, my + 1, MID_Z + dmz, PAL.shingleMain);
  }
}

function buildGlassPanes() {
  const panes = [];
  const addPane = (x, y, z, w, h, ry = 0, tint = 0xffe4a8) => {
    panes.push(
      Object.freeze({
        position: Object.freeze([x, y, z]),
        size: Object.freeze([w, h]),
        rotation: Object.freeze([0, ry, 0]),
        tint,
      }),
    );
  };
  // 1F workshop warm windows
  addPane(toX(105), toY(19.5), toZ(PLAN_D - 1), +(14 * VS).toFixed(4), +(12 * VS).toFixed(4), 0);
  addPane(toX(76), toY(19.5), toZ(PLAN_C + 1), +(16 * VS).toFixed(4), +(12 * VS).toFixed(4), 0);
  addPane(toX(PLAN_A + 1), toY(19.5), toZ(60), +(16 * VS).toFixed(4), +(12 * VS).toFixed(4), Math.PI * 0.5);

  // 2F drying loft louvered ventilation windows
  const f2Y = toY(58.5);
  const f2H = +(12 * VS).toFixed(4);
  addPane(toX(55), f2Y, toZ(PLAN_D - 1), +(14 * VS).toFixed(4), f2H, 0, 0xc8dce2);
  addPane(toX(85), f2Y, toZ(PLAN_D - 1), +(14 * VS).toFixed(4), f2H, 0, 0xc8dce2);
  addPane(toX(64), f2Y, toZ(PLAN_C + 1), +(16 * VS).toFixed(4), f2H, 0, 0xc8dce2);
  addPane(toX(91), f2Y, toZ(PLAN_C + 1), +(14 * VS).toFixed(4), f2H, 0, 0xc8dce2);
  addPane(toX(PLAN_A + 1), f2Y, toZ(60), +(16 * VS).toFixed(4), f2H, Math.PI * 0.5, 0xc8dce2);
  addPane(toX(PLAN_B - 1), f2Y, toZ(56), +(16 * VS).toFixed(4), f2H, Math.PI * 0.5, 0xc8dce2);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    // Hanging tanned leather hides on front-West exterior drying racks
    Object.freeze({
      name: 'drying_hide_west_rack_left',
      position: Object.freeze([toX(24), toY(15), toZ(112.2)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.leatherTan,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'drying_hide_west_rack_right',
      position: Object.freeze([toX(29), toY(15), toZ(112.2)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.leatherDark,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 1.1,
    }),
    Object.freeze({
      name: 'drying_hide_mid_rack_left',
      position: Object.freeze([toX(40), toY(15), toZ(112.2)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.leatherRaw,
      pin: 'top',
      amplitude: 0.065,
      frequency: 1.5,
      phase: 0.7,
    }),
    Object.freeze({
      name: 'drying_hide_mid_rack_right',
      position: Object.freeze([toX(45), toY(15), toZ(112.2)]),
      size: Object.freeze([+(6 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.leatherTan,
      pin: 'top',
      amplitude: 0.065,
      frequency: 1.5,
      phase: 1.9,
    }),
    // Hanging leather hide drape under East tanning shed eave
    Object.freeze({
      name: 'shed_eave_cured_hide_drape',
      position: Object.freeze([toX(148.5), toY(26), toZ(62)]),
      size: Object.freeze([+(9 * VS).toFixed(4), +(14 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.leatherDark,
      pin: 'top',
      amplitude: 0.07,
      frequency: 1.35,
      phase: 2.4,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildFoundationAndEastTanningYard(g, isLod1);
  buildWorkshopInterior(g, isLod1);
  buildDryingLoftAndRoof(g, isLod1);
  buildCharcoalBrazierAndFlue(g, isLod1);
  buildSwitchbackStair(g, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(),
    clothParts: buildClothParts(),
    kineticParts,
    waterLayout: WATER_LAYOUT_V2,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.waterLayout = WATER_LAYOUT_V2;
  handle.paletteAccentHex = shadeColorHex(PAL.leatherTan, 1.0);

  return handle;
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  WATER_LAYOUT_V2,
  build,
};
