/**
 * Phase 3 (S2_PHASE3) Wave P3B25 Seat 2 - Frontier Guild Mana Crystal Watchtower
 * (c6_guild_mana_crystal_watchtower / 魔晶瞭望塔)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Ground Floor (0.16m): Ashlar limestone watchtower base on dark-slate plinth,
 *    corner stone buttresses fitted with vertical brass arcane conduit rails and cyan
 *    mana relay nodes, clearBox-excavated South arched entrance (zero glass), flanking
 *    stone-and-brass rune braziers on connected stone apron, ward calibration desk,
 *    mana crystal battery rack, and recessed arched watch windows (glassPanes).
 *  - Middle Floor (3.20m): Corbel-supported arcane observation chamber with pale
 *    ashlar masonry, brass conduit trim, arched star-chart lancet windows (glassPanes),
 *    indigo-and-silver guild banners (clothParts), central astrolabe star-chart table,
 *    arcane crystal-lens workbench, scroll bookcase, and warm wall lantern.
 *  - Top Floor (6.24m): Cantilevered open-arch mana crystal beacon pavilion with stone
 *    balustrade, four-sided pointed-arch stone colonnade, corner cyan signal beacons,
 *    central octagonal conduit pedestal supporting a sculpted glowing cyan-and-violet
 *    Great Mana Crystal encircled by a rotating gilded-brass Arcane Focusing Ring
 *    (named child mesh mana_crystal_focus_ring driven by kineticParts spin), crowned
 *    by a steep slate-and-brass pavilion roof and crystal finial.
 *  - Continuous 1:2 switchback staircases connect Floor 0 -> Floor 1 (West stairwell)
 *    and Floor 1 -> Floor 2 (East stairwell) with >= 2.0m clear headroom throughout.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_mana_crystal_watchtower';

const VS = 0.08;
const W = 128;
const H = 198;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const CX = 64;
const CZ = 64;

const PLAN_A = 24;
const PLAN_B = 104;
const PLAN_C = 24;
const PLAN_D = 104;
const WALL_T = 4;

const JET_A = 20;
const JET_B = 108;
const JET_C = 20;
const JET_D = 108;
const WALL2_T = 3;

const GRADE = 0;
const FLOOR1_TOP = 2;
const FLOOR2_SLAB_Y0 = 38;
const FLOOR2_SLAB_Y1 = 39;
const FLOOR2_TOP = 40;
const FLOOR3_SLAB_Y0 = 76;
const FLOOR3_SLAB_Y1 = 77;
const FLOOR3_TOP = 78;
const PLATE = 132;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_RING = 'mana_crystal_focus_ring';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_TOP);
const F2_M = toY(FLOOR2_TOP);
const F3_M = toY(FLOOR3_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((FLOOR3_TOP - FLOOR2_TOP) * VS).toFixed(4);
const STORY3_H = +((PLATE - FLOOR3_TOP) * VS).toFixed(4);

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '魔晶瞭望塔',
  nameEn: 'Mana Crystal Watchtower',
  districtId: 'kingdom_morningstar_frontier_guild',
  paletteKey: 'guild_ashlar_brass_mana_crystal',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(19 * VS).toFixed(4),
  doorH: +(29 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'watchtower_south_archway',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_ward_duty_chamber',
      name: '底层魔导值守室',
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
      id: 'mid_arcane_observation_room',
      name: '中层魔导观测室',
      floor: 1,
      floorY: F2_M,
      ceilingY: toY(FLOOR3_SLAB_Y0),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(JET_A + WALL2_T), y: F2_M, z: toZ(JET_C + WALL2_T) }),
        max: Object.freeze({ x: toX(JET_B - WALL2_T), y: toY(FLOOR3_SLAB_Y0), z: toZ(JET_D - WALL2_T) }),
      }),
    }),
    Object.freeze({
      id: 'top_mana_beacon_pavilion',
      name: '顶层魔晶瞭望台',
      floor: 2,
      floorY: F3_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(JET_A + WALL2_T), y: F3_M, z: toZ(JET_C + WALL2_T) }),
        max: Object.freeze({ x: toX(JET_B - WALL2_T), y: PLATE_M, z: toZ(JET_D - WALL2_T) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'ground_to_observation_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(35), y: F1_M, z: toZ(78) }),
      end: Object.freeze({ x: toX(48), y: F2_M, z: toZ(78) }),
      widthM: +(13 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'observation_to_beacon_stair',
      fromFloor: 1,
      toFloor: 2,
      start: Object.freeze({ x: toX(95), y: F2_M, z: toZ(77) }),
      end: Object.freeze({ x: toX(82), y: F3_M, z: toZ(77) }),
      widthM: +(13 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'ward_calibration_desk', role: 'desk', floor: 0, x: toX(84), y: F1_M, z: toZ(61) }),
    Object.freeze({ id: 'mana_capacitor_rack', role: 'rack', floor: 0, x: toX(75), y: F1_M, z: toZ(31) }),
    Object.freeze({ id: 'astrolabe_chart_table', role: 'table', floor: 1, x: toX(66), y: F2_M, z: toZ(52) }),
    Object.freeze({ id: 'arcane_lens_workbench', role: 'workbench', floor: 1, x: toX(65), y: F2_M, z: toZ(100) }),
    Object.freeze({ id: 'mana_beacon_console', role: 'console', floor: 2, x: toX(CX), y: F3_M, z: toZ(76) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_RING,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(CX), toY(110), toZ(CZ)]),
    speed: 0.72,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'watchtower_south_arch_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(92) }) }),
    }),
    Object.freeze({
      id: 'mana_focus_ring_control_socket',
      part: MAT_RING,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(84) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(74) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(86) }) }),
    }),
    Object.freeze({
      id: 'ward_calibration_desk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: F1_M, z: toZ(74) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: F1_M, z: toZ(66) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(84), y: F1_M, z: toZ(76) }) }),
    }),
    Object.freeze({
      id: 'arcane_lens_workbench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(65), y: F2_M, z: toZ(92) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(65), y: F2_M, z: toZ(98) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(65), y: F2_M, z: toZ(90) }) }),
    }),
    Object.freeze({
      id: 'mana_beacon_crystal_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(94) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: toY(94), z: toZ(104) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(92) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'watchtower_south_arch_door',
      kind: 'door',
      socket: 'watchtower_south_arch_door_socket',
      at: Object.freeze([toX(CX), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'mana_focus_ring_control',
      kind: 'control',
      socket: 'mana_focus_ring_control_socket',
      node: MAT_RING,
      at: Object.freeze([toX(CX), F3_M, toZ(74)]),
    }),
    Object.freeze({
      id: 'ward_calibration_desk',
      kind: 'counter',
      socket: 'ward_calibration_desk_socket',
      at: Object.freeze([toX(84), F1_M, toZ(66)]),
    }),
    Object.freeze({
      id: 'arcane_lens_workbench',
      kind: 'station',
      domain: 'alchemy',
      socket: 'arcane_lens_workbench_socket',
      at: Object.freeze([toX(65), F2_M, toZ(98)]),
    }),
    Object.freeze({
      id: 'mana_beacon_crystal_light',
      kind: 'light',
      socket: 'mana_beacon_crystal_light_socket',
      at: Object.freeze([toX(CX), toY(94), toZ(104)]),
    }),
  ]),
});

const PAL = Object.freeze({
  plinthDark: 0x3f4352,
  plinthMid: 0x525666,
  plinthTrim: 0x676a7a,
  ashlarLight: 0xdedfe8,
  ashlarMid: 0xc2c4d1,
  ashlarDeep: 0x9ea2b5,
  quoinDark: 0x6b7085,
  quoinLight: 0x83889c,
  cornice: 0xe6e7f0,
  slateDark: 0x3f4761,
  slateMid: 0x505a7a,
  floorA: 0xb5b4c2,
  floorB: 0x8b8a9c,
  timberDark: 0x4a4559,
  oakPlank: 0x7c5d42,
  oakLight: 0xa17c58,
  iron: 0x2d3040,
  bronze: 0x9e8446,
  brass: 0xd9b85f,
  brassBright: 0xedd27e,
  bannerBlue: 0x394875,
  bannerSilver: 0xe6e7f0,
  bookCrimson: 0x8c2f39,
  bookIndigo: 0x36477d,
  bookGold: 0xc99c3e,
  crystalDeep: 0x2692c4,
  crystalMid: 0x5ce1ff,
  crystalBright: 0x8ef0ff,
  crystalCore: 0xdcfaff,
  crystalViolet: 0x8b63e6,
  lanternWarm: 0xffd578,
  runeCyan: 0x6ee7ff,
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

function ashlarTone(x, y, z) {
  const bx = Math.floor(x / 8);
  const by = Math.floor(y / 4);
  const bz = Math.floor(z / 8);
  const base = ((bx + by + bz) & 1) === 0 ? PAL.ashlarLight : PAL.ashlarMid;
  return blockTone(base, x, y, z, 0.05, 8, 4, 8);
}

function plinthTone(x, y, z) {
  const bx = Math.floor(x / 8);
  const by = Math.floor(y / 4);
  const bz = Math.floor(z / 8);
  const base = ((bx + by + bz) & 1) === 0 ? PAL.plinthDark : PAL.plinthMid;
  return blockTone(base, x, y, z, 0.05, 8, 4, 8);
}

function floorTileTone(x, y, z) {
  const tile = (Math.floor(x / 6) + Math.floor(z / 6)) & 1;
  return tile === 0 ? PAL.floorA : PAL.floorB;
}

function timberTone(x, y, z, dark = true) {
  return blockTone(dark ? PAL.timberDark : PAL.oakPlank, x, y, z, 0.05, 6, 6, 6);
}

function buildGroundWardChamber(g, isLod1) {
  const ashlarFn = isLod1 ? PAL.ashlarLight : ashlarTone;
  const plinthFn = isLod1 ? PAL.plinthDark : plinthTone;
  const floorFn = isLod1 ? PAL.floorA : floorTileTone;

  // Grounded dark-slate stepped plinth (y = 0..1) + connected South entrance apron
  fillBox(g, PLAN_A - 3, 0, PLAN_C - 3, PLAN_B + 3, 1, PLAN_D + 3, plinthFn);
  fillBox(g, 44, 0, PLAN_D + 1, 84, 0, PLAN_D + 13, PAL.plinthTrim);
  fillBox(g, 52, 1, PLAN_D + 1, 76, 1, PLAN_D + 6, PAL.floorA);

  // Corner buttresses fitted with vertical brass arcane conduit rails (y = 0..37)
  const buttressCorners = [
    [PLAN_A - 4, PLAN_A + 2, PLAN_C - 4, PLAN_C + 2, PLAN_A - 4, PLAN_C - 4],
    [PLAN_B - 2, PLAN_B + 4, PLAN_C - 4, PLAN_C + 2, PLAN_B + 4, PLAN_C - 4],
    [PLAN_A - 4, PLAN_A + 2, PLAN_D - 2, PLAN_D + 4, PLAN_A - 4, PLAN_D + 4],
    [PLAN_B - 2, PLAN_B + 4, PLAN_D - 2, PLAN_D + 4, PLAN_B + 4, PLAN_D + 4],
  ];
  for (const [bx0, bx1, bz0, bz1, rx, rz] of buttressCorners) {
    fillBox(g, bx0, 0, bz0, bx1, 20, bz1, plinthFn);
    fillBox(g, bx0 + 1, 21, bz0 + 1, bx1 - 1, FLOOR2_SLAB_Y0 - 1, bz1 - 1, PAL.quoinDark);
    // Vertical brass conduit rail embedded on outer corner
    const railX0 = rx < CX ? rx + 1 : rx - 2;
    const railZ0 = rz < CZ ? rz + 1 : rz - 2;
    fillBox(g, railX0, 4, railZ0, railX0 + 1, FLOOR2_SLAB_Y0 - 1, railZ0 + 1, PAL.brass, MAT_METAL);
    // Cyan mana relay node on each corner conduit
    fillBox(g, railX0, 18, railZ0, railX0 + 1, 21, railZ0 + 1, PAL.runeCyan, MAT_LAMP);
  }

  // Main ground-floor ashlar walls (y = 2..37)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, ashlarFn);

  // Corner slate-grey quoins & corbelled stone cornice brackets under 2F overhang
  if (!isLod1) {
    for (let y = FLOOR1_TOP; y <= FLOOR2_SLAB_Y0 - 1; y++) {
      const band = Math.floor(y / 5) & 1;
      const qCol = band === 0 ? PAL.quoinDark : PAL.quoinLight;
      const longX = band === 0 ? 5 : 3;
      const longZ = band === 0 ? 3 : 5;
      fillBox(g, PLAN_A, y, PLAN_C, PLAN_A + longX, y, PLAN_C + longZ, qCol);
      fillBox(g, PLAN_B - longX, y, PLAN_C, PLAN_B, y, PLAN_C + longZ, qCol);
      fillBox(g, PLAN_A, y, PLAN_D - longZ, PLAN_A + longX, y, PLAN_D, qCol);
      fillBox(g, PLAN_B - longX, y, PLAN_D - longZ, PLAN_B, y, PLAN_D, qCol);
    }
    for (let gx = JET_A + 2; gx <= JET_B - 2; gx += 10) {
      fillBox(g, gx, 35, JET_C, gx + 2, 37, PLAN_C - 1, PAL.cornice);
      fillBox(g, gx, 35, PLAN_D + 1, gx + 2, 37, JET_D, PAL.cornice);
    }
    for (let gz = JET_C + 2; gz <= JET_D - 2; gz += 10) {
      fillBox(g, JET_A, 35, gz, PLAN_A - 1, 37, gz + 2, PAL.cornice);
      fillBox(g, PLAN_B + 1, 35, gz, JET_B, 37, gz + 2, PAL.cornice);
    }
  }

  // Hollow out ground-floor interior (y = 2..37)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);

  // Interior stone-tiled floor (y = 1)
  fillBox(g, PLAN_A + WALL_T, 1, PLAN_C + WALL_T, PLAN_B - WALL_T, 1, PLAN_D - WALL_T, floorFn);

  // South arched watchtower entrance: clearBox true excavation (zero glass!)
  fillBox(g, 52, FLOOR1_TOP, PLAN_D - WALL_T, 76, 33, PLAN_D + 1, PAL.cornice);
  g.clearBox(55, FLOOR1_TOP, PLAN_D - WALL_T - 2, 73, 27, PLAN_D + 3);
  for (let y = 28; y <= 31; y++) {
    const inset = (y - 27) * 2;
    g.clearBox(55 + inset, y, PLAN_D - WALL_T - 2, 73 - inset, y, PLAN_D + 3);
  }
  fillBox(g, 55, 1, PLAN_D - WALL_T, 73, 1, PLAN_D, PAL.floorA);
  // Brass keystone crest above South archway
  fillBox(g, CX - 2, 32, PLAN_D + 1, CX + 2, 35, PLAN_D + 2, PAL.brass, MAT_METAL);
  fillBox(g, CX - 1, 33, PLAN_D + 2, CX + 1, 34, PLAN_D + 2, PAL.runeCyan, MAT_LAMP);

  // Flanking stone-and-brass rune braziers seated on connected South stone apron (z = 113..115)
  for (const bx of [47, 81]) {
    fillBox(g, bx - 1, 1, PLAN_D + 9, bx + 1, 14, PLAN_D + 11, plinthFn);
    fillBox(g, bx - 2, 15, PLAN_D + 8, bx + 2, 17, PLAN_D + 12, PAL.brass, MAT_METAL);
    fillBox(g, bx - 1, 18, PLAN_D + 9, bx + 1, 21, PLAN_D + 11, PAL.runeCyan, MAT_LAMP);
  }

  // Recessed 1F arched lancet watch windows (West, North, East)
  g.clearBox(PLAN_A, 14, 56, PLAN_A + WALL_T - 1, 26, 64);
  fillBox(g, PLAN_A - 1, 13, 55, PLAN_A + WALL_T - 1, 13, 65, PAL.cornice);
  fillBox(g, PLAN_A - 1, 27, 55, PLAN_A + WALL_T - 1, 28, 65, PAL.quoinDark);

  g.clearBox(68, 14, PLAN_C, 76, 26, PLAN_C + WALL_T - 1);
  fillBox(g, 67, 13, PLAN_C - 1, 77, 13, PLAN_C + WALL_T - 1, PAL.cornice);
  fillBox(g, 67, 27, PLAN_C - 1, 77, 28, PLAN_C + WALL_T - 1, PAL.quoinDark);

  g.clearBox(PLAN_B - WALL_T + 1, 14, 46, PLAN_B, 26, 54);
  fillBox(g, PLAN_B - WALL_T + 1, 13, 45, PLAN_B + 1, 13, 55, PAL.cornice);
  fillBox(g, PLAN_B - WALL_T + 1, 27, 45, PLAN_B + 1, 28, 55, PAL.quoinDark);

  if (isLod1) return;

  // Ground-floor interior furnishings (grounded on y = 2 or inner walls)
  const oakDark = (x, y, z) => timberTone(x, y, z, true);
  const oakMid = (x, y, z) => timberTone(x, y, z, false);

  // Ward-calibration duty desk (x = 76..92, z = 58..66)
  fillBox(g, 76, FLOOR1_TOP, 58, 78, 10, 66, oakDark);
  fillBox(g, 90, FLOOR1_TOP, 58, 92, 10, 66, oakDark);
  fillBox(g, 76, FLOOR1_TOP, 58, 92, 10, 59, oakMid);
  fillBox(g, 75, 11, 57, 93, 12, 67, oakMid);
  fillBox(g, 79, 13, 60, 84, 13, 64, PAL.cornice);
  fillBox(g, 87, 13, 60, 89, 16, 62, PAL.crystalMid, MAT_LAMP);
  fillBox(g, 82, FLOOR1_TOP, 51, 86, 7, 55, oakDark);

  // Mana crystal capacitor rack along North wall (x = 64..86, z = 29..33)
  fillBox(g, 64, FLOOR1_TOP, 29, 86, 5, 33, plinthFn);
  fillBox(g, 64, 6, 29, 86, 7, 33, PAL.brass, MAT_METAL);
  for (const cxPos of [68, 75, 82]) {
    fillBox(g, cxPos - 1, 8, 30, cxPos + 1, 18, 32, PAL.crystalDeep);
    fillBox(g, cxPos, 9, 31, cxPos, 19, 31, PAL.crystalBright, MAT_LAMP);
  }

  // Interior warm wall sconce touching inner East wall (x = 100)
  fillBox(g, 99, 23, 74, 100, 24, 76, PAL.brass, MAT_METAL);
  fillBox(g, 98, 25, 74, 100, 27, 76, PAL.lanternWarm, MAT_LAMP);
  fillBox(g, 98, 28, 74, 100, 28, 76, PAL.iron, MAT_METAL);
}

function buildSwitchbackStair(g, cfg, isLod1) {
  const {
    x0,
    z0,
    baseY,
    flight1OnWest,
    flightW = 13,
    landingDepth = 12,
    stepsPerFlight = 19,
  } = cfg;
  const stepCol = isLod1 ? PAL.floorA : floorTileTone;
  const postCol = isLod1 ? PAL.quoinDark : plinthTone;

  const x1 = x0 + flightW * 2 - 1;
  const f1X0 = flight1OnWest ? x0 : x0 + flightW;
  const f1X1 = f1X0 + flightW - 1;
  const f2X0 = flight1OnWest ? x0 + flightW : x0;
  const f2X1 = f2X0 + flightW - 1;

  const landZ0 = z0;
  const landZ1 = z0 + landingDepth - 1;
  const midY = baseY + stepsPerFlight - 1;

  // Mid-landing platform supported by sturdy stone corner piers down to baseY
  fillBox(g, x0, midY - 2, landZ0, x1, midY, landZ1, stepCol);
  for (const px of [x0, x1 - 1]) {
    for (const pz of [landZ0, landZ1 - 1]) {
      fillBox(g, px, baseY, pz, px + 1, midY - 3, pz + 1, postCol);
    }
  }

  // Flight 1: climbing toward -Z from runStartZ to landZ1 + 1
  const runStartZ = landZ1 + stepsPerFlight * 2;
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = baseY + s;
    const sz1 = runStartZ - s * 2;
    const sz0 = sz1 - 1;
    const supportY = Math.max(baseY, sy - 2);
    fillBox(g, f1X0, supportY, sz0, f1X1, sy, sz1, stepCol);
  }
  fillBox(g, f1X0, baseY, landZ1 + 14, f1X0 + 1, baseY + 10, landZ1 + 15, postCol);
  fillBox(g, f1X1 - 1, baseY, landZ1 + 14, f1X1, baseY + 10, landZ1 + 15, postCol);

  // Flight 2: climbing toward +Z from landZ1 + 1 to runStartZ
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    const supportY = Math.max(baseY, sy - 2);
    fillBox(g, f2X0, supportY, sz0, f2X1, sy, sz1, stepCol);
  }
  fillBox(g, f2X0, baseY, landZ1 + 20, f2X0 + 1, midY + 8, landZ1 + 21, postCol);
  fillBox(g, f2X1 - 1, baseY, landZ1 + 20, f2X1, midY + 8, landZ1 + 21, postCol);
}

function buildMiddleObservationRoom(g, isLod1) {
  const ashlarFn = isLod1 ? PAL.ashlarLight : ashlarTone;
  const floorFn = isLod1 ? PAL.floorA : floorTileTone;
  const oakDark = isLod1 ? PAL.timberDark : (x, y, z) => timberTone(x, y, z, true);
  const oakMid = isLod1 ? PAL.oakPlank : (x, y, z) => timberTone(x, y, z, false);

  // Floor 1 stone slab (y = 38..39) with cornice rim
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_D, floorFn);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_C + 2, PAL.cornice);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_D - 2, JET_B, FLOOR2_SLAB_Y1, JET_D, PAL.cornice);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_A + 2, FLOOR2_SLAB_Y1, JET_D, PAL.cornice);
  fillBox(g, JET_B - 2, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_D, PAL.cornice);

  // Clear Staircase 1 stairwell opening in Floor 1 slab (x = 29..54, z = 29..78)
  g.clearBox(29, FLOOR2_SLAB_Y0, 29, 54, FLOOR2_SLAB_Y1, 78);

  // 2F pale ashlar masonry walls (y = 40..75)
  fillBox(g, JET_A, FLOOR2_TOP, JET_C, JET_B, FLOOR3_SLAB_Y0 - 1, JET_D, ashlarFn);

  // Vertical corner pilasters with brass arcane conduit rails & cyan mana relays
  const cornerRails = [
    [JET_A, JET_C],
    [JET_B - 2, JET_C],
    [JET_A, JET_D - 2],
    [JET_B - 2, JET_D - 2],
  ];
  for (const [cx0, cz0] of cornerRails) {
    fillBox(g, cx0, FLOOR2_TOP, cz0, cx0 + 2, FLOOR3_SLAB_Y0 - 1, cz0 + 2, PAL.quoinDark);
    const rx = cx0 === JET_A ? JET_A : JET_B - 1;
    const rz = cz0 === JET_C ? JET_C : JET_D - 1;
    fillBox(g, rx, FLOOR2_TOP, rz, rx + 1, FLOOR3_SLAB_Y0 - 1, rz + 1, PAL.brass, MAT_METAL);
    fillBox(g, rx, 56, rz, rx + 1, 59, rz + 1, PAL.runeCyan, MAT_LAMP);
  }

  // Hollow out 2F observation room interior (y = 40..75)
  g.clearBox(JET_A + WALL2_T, FLOOR2_TOP, JET_C + WALL2_T, JET_B - WALL2_T, FLOOR3_SLAB_Y0 - 1, JET_D - WALL2_T);

  // Recessed arched star-chart lancet windows on all 4 facades (y = 51..66)
  const addLancetZ = (x0, x1, zFace) => {
    const zMin = zFace === JET_D ? JET_D - WALL2_T + 1 : JET_C;
    const zMax = zFace === JET_D ? JET_D : JET_C + WALL2_T - 1;
    g.clearBox(x0, 51, zMin, x1, 63, zMax);
    g.clearBox(x0 + 2, 64, zMin, x1 - 2, 66, zMax);
    const outZ = zFace === JET_D ? JET_D + 1 : JET_C - 1;
    fillBox(g, x0 - 1, 50, outZ, x1 + 1, 50, outZ, PAL.cornice);
    fillBox(g, x0 - 1, 67, outZ, x1 + 1, 68, outZ, PAL.brass, MAT_METAL);
  };
  const addLancetX = (z0, z1, xFace) => {
    const xMin = xFace === JET_B ? JET_B - WALL2_T + 1 : JET_A;
    const xMax = xFace === JET_B ? JET_B : JET_A + WALL2_T - 1;
    g.clearBox(xMin, 51, z0, xMax, 63, z1);
    g.clearBox(xMin, 64, z0 + 2, xMax, 66, z1 - 2);
    const outX = xFace === JET_B ? JET_B + 1 : JET_A - 1;
    fillBox(g, outX, 50, z0 - 1, outX, 50, z1 + 1, PAL.cornice);
    fillBox(g, outX, 67, z0 - 1, outX, 68, z1 + 1, PAL.brass, MAT_METAL);
  };
  addLancetZ(44, 54, JET_D);
  addLancetZ(74, 84, JET_D);
  addLancetZ(58, 70, JET_C);
  addLancetX(56, 68, JET_A);
  addLancetX(46, 58, JET_B);

  if (isLod1) return;

  // Stairwell 1 stone-and-brass balustrade on 2F (keeping South exit x = 42..54, z = 79 open)
  fillBox(g, 55, FLOOR2_TOP, 29, 55, 50, 78, PAL.quoinLight);
  fillBox(g, 29, FLOOR2_TOP, 79, 41, 50, 79, PAL.quoinLight);
  fillBox(g, 55, 50, 29, 55, 50, 78, PAL.brass, MAT_METAL);
  g.clearBox(55, 42, 31, 55, 48, 76);
  for (let bz = 34; bz <= 74; bz += 6) {
    fillBox(g, 55, 42, bz, 55, 48, bz, PAL.cornice);
  }

  // Central astrolabe & star-chart observation table (x = 60..71, z = 44..58)
  fillBox(g, 60, FLOOR2_TOP, 44, 61, 48, 45, oakDark);
  fillBox(g, 70, FLOOR2_TOP, 44, 71, 48, 45, oakDark);
  fillBox(g, 60, FLOOR2_TOP, 57, 61, 48, 58, oakDark);
  fillBox(g, 70, FLOOR2_TOP, 57, 71, 48, 58, oakDark);
  fillBox(g, 59, 49, 43, 72, 50, 59, oakMid);
  fillBox(g, 62, 51, 46, 69, 51, 56, PAL.bannerBlue);
  fillBox(g, 64, 52, 49, 67, 54, 53, PAL.brassBright, MAT_METAL);

  // Arcane crystal-lens workbench along South wall (x = 58..72, z = 98..104)
  fillBox(g, 58, FLOOR2_TOP, 98, 72, 48, 104, oakDark);
  fillBox(g, 57, 49, 97, 73, 50, 104, oakMid);
  fillBox(g, 60, 51, 100, 63, 53, 102, PAL.brass, MAT_METAL);
  fillBox(g, 67, 51, 100, 69, 54, 102, PAL.crystalMid, MAT_LAMP);

  // Arcane scroll bookcase in SW corner (x = 24..36, z = 98..104)
  fillBox(g, 24, FLOOR2_TOP, 98, 36, 60, 104, oakDark);
  for (const sy of [45, 51, 57]) {
    fillBox(g, 25, sy, 98, 28, sy + 2, 101, PAL.bookCrimson);
    fillBox(g, 29, sy, 98, 32, sy + 2, 101, PAL.bookIndigo);
    fillBox(g, 33, sy, 98, 35, sy + 2, 101, PAL.bookGold);
  }

  // Warm interior patrol sconce touching inner South wall (z = 105)
  fillBox(g, 63, 62, 103, 65, 63, 105, PAL.brass, MAT_METAL);
  fillBox(g, 63, 64, 103, 65, 66, 105, PAL.lanternWarm, MAT_LAMP);
  fillBox(g, 63, 67, 103, 65, 67, 105, PAL.iron, MAT_METAL);
}

function buildTopManaBeaconPavilion(g, isLod1) {
  const ashlarFn = isLod1 ? PAL.ashlarLight : ashlarTone;
  const floorFn = isLod1 ? PAL.floorA : floorTileTone;
  const plinthFn = isLod1 ? PAL.plinthDark : plinthTone;

  // Floor 2 (Beacon Pavilion) heavy stone deck (y = 76..77)
  fillBox(g, JET_A, FLOOR3_SLAB_Y0, JET_C, JET_B, FLOOR3_SLAB_Y1, JET_D, floorFn);
  g.clearBox(76, FLOOR3_SLAB_Y0, 28, 101, FLOOR3_SLAB_Y1, 77);

  // Perimeter carved stone balustrade & crenellated viewing parapet (y = 78..90)
  fillBox(g, JET_A, FLOOR3_TOP, JET_C, JET_B, 89, JET_C + 2, ashlarFn);
  fillBox(g, JET_A, FLOOR3_TOP, JET_D - 2, JET_B, 89, JET_D, ashlarFn);
  fillBox(g, JET_A, FLOOR3_TOP, JET_C, JET_A + 2, 89, JET_D, ashlarFn);
  fillBox(g, JET_B - 2, FLOOR3_TOP, JET_C, JET_B, 89, JET_D, ashlarFn);
  // Brass coping rail atop parapet
  fillBox(g, JET_A, 90, JET_C, JET_B, 90, JET_C + 2, PAL.brass, MAT_METAL);
  fillBox(g, JET_A, 90, JET_D - 2, JET_B, 90, JET_D, PAL.brass, MAT_METAL);
  fillBox(g, JET_A, 90, JET_C, JET_A + 2, 90, JET_D, PAL.brass, MAT_METAL);
  fillBox(g, JET_B - 2, 90, JET_C, JET_B, 90, JET_D, PAL.brass, MAT_METAL);

  // Corner & intermediate stone colonnade piers with brass conduit ribs (y = 78..131)
  const pavPosts = [JET_A, JET_A + 28, JET_B - 30, JET_B - 2];
  for (const pp of pavPosts) {
    fillBox(g, pp, FLOOR3_TOP, JET_C, pp + 2, PLATE - 1, JET_C + 2, ashlarFn);
    fillBox(g, pp, FLOOR3_TOP, JET_D - 2, pp + 2, PLATE - 1, JET_D, ashlarFn);
    fillBox(g, JET_A, FLOOR3_TOP, pp, JET_A + 2, PLATE - 1, pp + 2, ashlarFn);
    fillBox(g, JET_B - 2, FLOOR3_TOP, pp, JET_B, PLATE - 1, pp + 2, ashlarFn);
  }
  // Upper stone cornice & brass architrave ring (y = 128..131)
  fillBox(g, JET_A, PLATE - 4, JET_C, JET_B, PLATE - 1, JET_C + 2, PAL.cornice);
  fillBox(g, JET_A, PLATE - 4, JET_D - 2, JET_B, PLATE - 1, JET_D, PAL.cornice);
  fillBox(g, JET_A, PLATE - 4, JET_C, JET_A + 2, PLATE - 1, JET_D, PAL.cornice);
  fillBox(g, JET_B - 2, PLATE - 4, JET_C, JET_B, PLATE - 1, JET_D, PAL.cornice);

  // Stairwell 2 safety balustrade on top deck (keeping South exit x = 76..88, z = 78 open)
  if (!isLod1) {
    fillBox(g, 75, FLOOR3_TOP, 28, 75, 88, 77, PAL.quoinLight);
    fillBox(g, 89, FLOOR3_TOP, 78, 101, 88, 78, PAL.quoinLight);
    fillBox(g, 75, 88, 28, 75, 88, 77, PAL.brass, MAT_METAL);
    g.clearBox(75, 80, 30, 75, 86, 75);
    for (let bz = 34; bz <= 74; bz += 6) {
      fillBox(g, 75, 80, bz, 75, 86, bz, PAL.cornice);
    }
  }

  // Four corner cyan mana beacons mounted directly flush against inner faces of corner piers
  const beaconCorners = [
    [JET_A + 3, JET_C + 2],
    [JET_B - 5, JET_C + 2],
    [JET_A + 3, JET_D - 4],
    [JET_B - 5, JET_D - 4],
  ];
  for (const [lx, lz] of beaconCorners) {
    fillBox(g, lx, 96, lz, lx + 2, 97, lz + 2, PAL.brass, MAT_METAL);
    fillBox(g, lx, 98, lz, lx + 2, 101, lz + 2, PAL.runeCyan, MAT_LAMP);
    fillBox(g, lx, 102, lz, lx + 2, 102, lz + 2, PAL.brass, MAT_METAL);
  }
  // South parapet signal crystal lantern
  fillBox(g, CX - 1, 91, JET_D - 2, CX + 1, 93, JET_D, PAL.brass, MAT_METAL);
  fillBox(g, CX - 1, 94, JET_D - 2, CX + 1, 97, JET_D, PAL.runeCyan, MAT_LAMP);
  fillBox(g, CX - 1, 98, JET_D - 2, CX + 1, 98, JET_D, PAL.brass, MAT_METAL);

  // Central octagonal stone-and-brass Mana Crystal Pedestal (y = 78..92)
  fillBox(g, CX - 5, FLOOR3_TOP, CZ - 5, CX + 5, 84, CZ + 5, plinthFn);
  fillBox(g, CX - 4, 85, CZ - 4, CX + 4, 90, CZ + 4, PAL.quoinLight);
  fillBox(g, CX - 5, 91, CZ - 5, CX + 5, 92, CZ + 5, PAL.brass, MAT_METAL);

  // Sculpted Glowing Great Mana Crystal (cyan-blue core & violet-amethyst facets, y = 93..128)
  for (let y = 93; y <= 128; y++) {
    const dy = y - 110;
    const rad = Math.max(1.2, 4.8 - Math.abs(dy) * 0.2);
    const rCeil = Math.ceil(rad);
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        // Octagonal diamond crystal cross-section
        if (Math.abs(dx) + Math.abs(dz) <= rad * 1.35 && Math.max(Math.abs(dx), Math.abs(dz)) <= rad) {
          const isCore = Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
          const isVioletEdge = (dx * dz < 0) && Math.abs(dy) > 5;
          const col = isCore
            ? PAL.crystalCore
            : (isVioletEdge ? PAL.crystalViolet : (Math.abs(dy) <= 4 ? PAL.crystalBright : PAL.crystalMid));
          setVox(g, CX + dx, y, CZ + dz, col, MAT_LAMP);
        }
      }
    }
  }

  // Rotating Gilded-Brass Arcane Focusing Ring (MAT_RING -> dedicated child mesh!)
  // Connected via 4 horizontal brass gimbal spokes at y = 110 to the crystal collar -> zero detached_cells
  for (let dz = -11; dz <= 11; dz++) {
    for (let dx = -11; dx <= 11; dx++) {
      const dist = Math.hypot(dx, dz);
      if (dist >= 8.5 && dist <= 10.8) {
        for (let y = 109; y <= 111; y++) {
          const col = y === 110 ? PAL.brassBright : PAL.brass;
          setVox(g, CX + dx, y, CZ + dz, col, MAT_RING);
        }
      }
    }
  }
  // Four cardinal brass gimbal spokes linking the focusing ring to the central crystal (r = 3..9)
  fillBox(g, CX - 9, 110, CZ, CX - 3, 110, CZ, PAL.brass, MAT_RING);
  fillBox(g, CX + 3, 110, CZ, CX + 9, 110, CZ, PAL.brass, MAT_RING);
  fillBox(g, CX, 110, CZ - 9, CX, 110, CZ - 3, PAL.brass, MAT_RING);
  fillBox(g, CX, 110, CZ + 3, CX, 110, CZ + 9, PAL.brass, MAT_RING);
  // Four cardinal crystal-focus prisms mounted on the ring outer rim
  for (const [px, pz] of [[CX - 11, CZ], [CX + 11, CZ], [CX, CZ - 11], [CX, CZ + 11]]) {
    fillBox(g, px, 108, pz, px, 112, pz, PAL.brassBright, MAT_RING);
  }

  // Steep Pyramidal Slate-Tile & Brass-Ribbed Pavilion Spire Roof (y = 132..176)
  for (let dy = 0; dy <= 44; dy++) {
    const y = PLATE + dy;
    const half = Math.max(2, Math.round(48 - (dy * 45) / 44));
    const x0 = CX - half;
    const x1 = CX + half;
    const z0 = CZ - half;
    const z1 = CZ + half;
    const thick = 3;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onEdge = x < x0 + thick || x > x1 - thick || z < z0 + thick || z > z1 - thick;
        if (!onEdge && dy > 2) continue;
        const isRidge = Math.abs(Math.abs(x - CX) - Math.abs(z - CZ)) <= 1;
        const col = isRidge
          ? PAL.brass
          : (isLod1
            ? PAL.slateDark
            : (((Math.floor(x / 6) + Math.floor(y / 4) + Math.floor(z / 6)) & 1) === 0 ? PAL.slateDark : PAL.slateMid));
        setVox(g, x, y, z, col, isRidge ? MAT_METAL : null);
      }
    }
  }

  // Brass & glowing cyan crystal spire finial (y = 177..192)
  fillBox(g, CX - 2, 177, CZ - 2, CX + 2, 180, CZ + 2, PAL.brass, MAT_METAL);
  fillBox(g, CX - 1, 181, CZ - 1, CX + 1, 187, CZ + 1, PAL.crystalBright, MAT_LAMP);
  fillBox(g, CX, 188, CZ, CX, 192, CZ, PAL.brassBright, MAT_METAL);
}

function buildGlassPanes() {
  const panes = [];
  const addPane = (x, y, z, w, h, ry = 0) => {
    panes.push(
      Object.freeze({
        position: Object.freeze([x, y, z]),
        size: Object.freeze([w, h]),
        rotation: Object.freeze([0, ry, 0]),
        tint: 0xffe4a8,
      }),
    );
  };
  // 1F warm lancet windows (West, North, East)
  addPane(toX(PLAN_A + 2), toY(20), toZ(60), +(9 * VS).toFixed(4), +(13 * VS).toFixed(4), Math.PI * 0.5);
  addPane(toX(72), toY(20), toZ(PLAN_C + 2), +(9 * VS).toFixed(4), +(13 * VS).toFixed(4), 0);
  addPane(toX(PLAN_B - 2), toY(20), toZ(50), +(9 * VS).toFixed(4), +(13 * VS).toFixed(4), Math.PI * 0.5);

  // 2F warm star-chart lancet windows (2x South, 1x North, 1x West, 1x East)
  const f2Y = toY(58.5);
  const f2H = +(15 * VS).toFixed(4);
  for (const wx of [49, 79]) {
    addPane(toX(wx), f2Y, toZ(JET_D - 1), +(10 * VS).toFixed(4), f2H, 0);
  }
  addPane(toX(64), f2Y, toZ(JET_C + 1), +(12 * VS).toFixed(4), f2H, 0);
  addPane(toX(JET_A + 1), f2Y, toZ(62), +(12 * VS).toFixed(4), f2H, Math.PI * 0.5);
  addPane(toX(JET_B - 1), f2Y, toZ(52), +(12 * VS).toFixed(4), f2H, Math.PI * 0.5);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'astral_guild_banner_south_west',
      position: Object.freeze([toX(33), toY(60), toZ(JET_D + 1.2)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.45,
      phase: 0.3,
    }),
    Object.freeze({
      name: 'astral_guild_banner_south_east',
      position: Object.freeze([toX(95), toY(60), toZ(JET_D + 1.2)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.45,
      phase: 1.5,
    }),
    Object.freeze({
      name: 'astral_guild_banner_west',
      position: Object.freeze([toX(JET_A - 1.2), toY(60), toZ(36)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerSilver,
      pin: 'top',
      amplitude: 0.07,
      frequency: 1.55,
      phase: 0.9,
    }),
    Object.freeze({
      name: 'astral_guild_banner_east',
      position: Object.freeze([toX(JET_B + 1.2), toY(60), toZ(84)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerSilver,
      pin: 'top',
      amplitude: 0.07,
      frequency: 1.55,
      phase: 2.1,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundWardChamber(g, isLod1);
  buildMiddleObservationRoom(g, isLod1);
  buildTopManaBeaconPavilion(g, isLod1);

  // Continuous 1:2 switchback staircases linking all 3 walkable levels
  buildSwitchbackStair(
    g,
    {
      x0: 29,
      z0: 29,
      baseY: FLOOR1_TOP,
      flight1OnWest: true,
      flightW: 13,
      landingDepth: 12,
      stepsPerFlight: 19,
    },
    isLod1,
  );

  buildSwitchbackStair(
    g,
    {
      x0: 76,
      z0: 28,
      baseY: FLOOR2_TOP,
      flight1OnWest: false,
      flightW: 13,
      landingDepth: 12,
      stepsPerFlight: 19,
    },
    isLod1,
  );

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: buildGlassPanes(),
    clothParts: buildClothParts(),
    kineticParts,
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
  handle.paletteAccentHex = shadeColorHex(PAL.crystalMid, 1.0);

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
  build,
};
