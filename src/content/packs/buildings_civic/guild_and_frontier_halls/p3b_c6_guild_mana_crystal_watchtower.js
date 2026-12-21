/**
 * Session 5 Unified Variant B In-Place 6.25cm Refinement Module:
 * Frontier Guild Mana Crystal Watchtower (`c6_guild_mana_crystal_watchtower` / 魔晶瞭望塔)
 *
 * Upgraded to 0.0625m (1/16m) micro-voxel precision (S = 1.28) with:
 *  - Full `paint()` surface craft across pale ashlar limestone (with plinth dampness and
 *    under-corbel shadow), dark-slate plinth, floor tiles, slate-tile spire roof, oak/walnut
 *    furnishings, and forged brass arcane conduits.
 *  - `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) 6.25cm arched South
 *    watchtower portal with flanking stepped pilasters, arched lancet window hoods on 1F/2F,
 *    and open-arch stone colonnade spandrel arches on the 3F mana crystal beacon pavilion.
 *  - Preserved 3 walkable floors linked by continuous 1:2 switchback staircases (`Floor 0 -> 1`
 *    and `Floor 1 -> 2`), unobstructed South archway (zero glass), rotating gilded-brass
 *    `mana_crystal_focus_ring` kinetic submesh, 8 `glassPanes`, 4 `clothParts`, 5
 *    `interactionSockets`, and all 9 named exports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_mana_crystal_watchtower';

const VS = 0.0625;
const W = 164;
const H = 254;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const CX = 82;
const CZ = 82;

const PLAN_A = 31;
const PLAN_B = 133;
const PLAN_C = 31;
const PLAN_D = 133;
const WALL_T = 5;

const JET_A = 26;
const JET_B = 138;
const JET_C = 26;
const JET_D = 138;
const WALL2_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 3;
const FLOOR2_SLAB_Y0 = 49;
const FLOOR2_SLAB_Y1 = 50;
const FLOOR2_TOP = 51;
const FLOOR3_SLAB_Y0 = 97;
const FLOOR3_SLAB_Y1 = 98;
const FLOOR3_TOP = 99;
const PLATE = 169;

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
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(24 * VS).toFixed(4),
  doorH: +(37 * VS).toFixed(4),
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
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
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
      start: Object.freeze({ x: toX(45), y: F1_M, z: toZ(99) }),
      end: Object.freeze({ x: toX(62), y: F2_M, z: toZ(99) }),
      widthM: +(17 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'observation_to_beacon_stair',
      fromFloor: 1,
      toFloor: 2,
      start: Object.freeze({ x: toX(122), y: F2_M, z: toZ(98) }),
      end: Object.freeze({ x: toX(105), y: F3_M, z: toZ(98) }),
      widthM: +(17 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'ward_calibration_desk', role: 'desk', floor: 0, x: toX(108), y: F1_M, z: toZ(78) }),
    Object.freeze({ id: 'mana_capacitor_rack', role: 'rack', floor: 0, x: toX(96), y: F1_M, z: toZ(40) }),
    Object.freeze({ id: 'astrolabe_chart_table', role: 'table', floor: 1, x: toX(84), y: F2_M, z: toZ(67) }),
    Object.freeze({ id: 'arcane_lens_workbench', role: 'workbench', floor: 1, x: toX(83), y: F2_M, z: toZ(128) }),
    Object.freeze({ id: 'mana_beacon_console', role: 'console', floor: 2, x: toX(CX), y: F3_M, z: toZ(97) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_RING,
    mode: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toX(CX), toY(141), toZ(CZ)]),
    speed: 0.72,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'watchtower_south_arch_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(146) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F1_M, z: toZ(118) }) }),
    }),
    Object.freeze({
      id: 'mana_focus_ring_control_socket',
      part: MAT_RING,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(108) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(95) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(110) }) }),
    }),
    Object.freeze({
      id: 'ward_calibration_desk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(108), y: F1_M, z: toZ(95) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(108), y: F1_M, z: toZ(84) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(108), y: F1_M, z: toZ(97) }) }),
    }),
    Object.freeze({
      id: 'arcane_lens_workbench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(83), y: F2_M, z: toZ(118) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(83), y: F2_M, z: toZ(125) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(83), y: F2_M, z: toZ(115) }) }),
    }),
    Object.freeze({
      id: 'mana_beacon_crystal_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(120) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: toY(120), z: toZ(133) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(CX), y: F3_M, z: toZ(118) }) }),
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
      at: Object.freeze([toX(CX), F3_M, toZ(95)]),
    }),
    Object.freeze({
      id: 'ward_calibration_desk',
      kind: 'counter',
      socket: 'ward_calibration_desk_socket',
      at: Object.freeze([toX(108), F1_M, toZ(84)]),
    }),
    Object.freeze({
      id: 'arcane_lens_workbench',
      kind: 'station',
      domain: 'alchemy',
      socket: 'arcane_lens_workbench_socket',
      at: Object.freeze([toX(83), F2_M, toZ(125)]),
    }),
    Object.freeze({
      id: 'mana_beacon_crystal_light',
      kind: 'light',
      socket: 'mana_beacon_crystal_light_socket',
      at: Object.freeze([toX(CX), toY(120), toZ(133)]),
    }),
  ]),
});

const PAL = Object.freeze({
  plinthDark: 0x3f4352,
  plinthMid: 0x525666,
  plinthTrim: 0x676a7a,
  mossTint: 0x4b5c4d,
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

// Surface craft paint functions (6.25cm micro-voxel precision)
const P_PLINTH_DK = paint('ashlar', PAL.plinthDark, { courseH: 5, blockW: 11, variance: 0.08 });
const P_PLINTH_MD = paint('ashlar', PAL.plinthMid, { courseH: 5, blockW: 10, variance: 0.08 });
const P_PLINTH_TR = paint('ashlar', PAL.plinthTrim, { courseH: 4, blockW: 10, variance: 0.07 });
const P_ASHLAR_LT = paint('ashlar', PAL.ashlarLight, { courseH: 5, blockW: 11, variance: 0.08 });
const P_ASHLAR_MD = paint('ashlar', PAL.ashlarMid, { courseH: 5, blockW: 10, variance: 0.08 });
const P_QUOIN_DK = paint('ashlar', PAL.quoinDark, { courseH: 4, blockW: 8, variance: 0.07 });
const P_QUOIN_LT = paint('ashlar', PAL.quoinLight, { courseH: 4, blockW: 8, variance: 0.07 });
const P_CORNICE = paint('ashlar', PAL.cornice, { courseH: 4, blockW: 9, variance: 0.06 });
const P_SLATE_DK = paint('tile', PAL.slateDark, { variance: 0.09 });
const P_SLATE_MD = paint('tile', PAL.slateMid, { variance: 0.09 });
const P_FLOOR_A = paint('ashlar', PAL.floorA, { courseH: 4, blockW: 8, variance: 0.07 });
const P_FLOOR_B = paint('ashlar', PAL.floorB, { courseH: 4, blockW: 8, variance: 0.07 });
const P_TIMBER_DK = paint('timber', PAL.timberDark, { variance: 0.08 });
const P_OAK = paint('timber', PAL.oakPlank, { variance: 0.08 });
const P_IRON = paint('metal', PAL.iron, { variance: 0.07 });
const P_BRASS = paint('metal', PAL.brass, { variance: 0.08 });
const P_BRASS_BR = paint('metal', PAL.brassBright, { variance: 0.08 });
const P_CRYSTAL_DP = paint('glaze', PAL.crystalDeep, { variance: 0.08 });

function ashlarWallPaint(x, y, z) {
  const base = (((x >> 4) + (y >> 3) + (z >> 4)) & 1) === 0
    ? P_ASHLAR_LT(x, y, z)
    : P_ASHLAR_MD(x, y, z);
  // Subtle damp stone & moss tint near ground plinth
  if (y <= FLOOR1_TOP + 8) {
    const t = Math.max(0, 1 - (y - FLOOR1_TOP) / 8);
    if (y <= FLOOR1_TOP + 4 && (((x * 13 + z * 7 + y * 5) & 15) < 2)) {
      return shadeColorHex(PAL.mossTint, 0.92 + ((x + z) & 3) * 0.04);
    }
    return shadeColorHex(base, 1 - 0.12 * t);
  }
  // Subtle shadow under 2F jetty overhang
  if (y >= FLOOR2_SLAB_Y0 - 5 && y < FLOOR2_SLAB_Y0) {
    return shadeColorHex(base, 0.9);
  }
  return base;
}

function plinthWallPaint(x, y, z) {
  return (((x >> 4) + (y >> 3) + (z >> 4)) & 1) === 0
    ? P_PLINTH_DK(x, y, z)
    : P_PLINTH_MD(x, y, z);
}

function floorTilePaint(x, y, z) {
  const tile = (Math.floor(x / 8) + Math.floor(z / 8)) & 1;
  return tile === 0 ? P_FLOOR_A(x, y, z) : P_FLOOR_B(x, y, z);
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

function buildGroundWardChamber(g, isLod1) {
  const ashlarFn = isLod1 ? P_ASHLAR_LT : ashlarWallPaint;
  const plinthFn = isLod1 ? P_PLINTH_DK : plinthWallPaint;
  const floorFn = isLod1 ? P_FLOOR_A : floorTilePaint;

  // Grounded dark-slate stepped plinth (y = 0..2) + connected South entrance apron
  fillBox(g, PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 2, PLAN_D + 4, plinthFn);
  fillBox(g, 56, 0, PLAN_D + 1, 108, 1, PLAN_D + 17, P_PLINTH_TR);
  fillBox(g, 66, 2, PLAN_D + 1, 98, 2, PLAN_D + 8, P_FLOOR_A);

  // Corner buttresses fitted with vertical brass arcane conduit rails (y = 0..48)
  const buttressCorners = [
    [PLAN_A - 5, PLAN_A + 3, PLAN_C - 5, PLAN_C + 3, PLAN_A - 5, PLAN_C - 5],
    [PLAN_B - 3, PLAN_B + 5, PLAN_C - 5, PLAN_C + 3, PLAN_B + 5, PLAN_C - 5],
    [PLAN_A - 5, PLAN_A + 3, PLAN_D - 3, PLAN_D + 5, PLAN_A - 5, PLAN_D + 5],
    [PLAN_B - 3, PLAN_B + 5, PLAN_D - 3, PLAN_D + 5, PLAN_B + 5, PLAN_D + 5],
  ];
  for (const [bx0, bx1, bz0, bz1, rx, rz] of buttressCorners) {
    fillBox(g, bx0, 0, bz0, bx1, 26, bz1, plinthFn);
    fillBox(g, bx0 + 1, 27, bz0 + 1, bx1 - 1, FLOOR2_SLAB_Y0 - 1, bz1 - 1, P_QUOIN_DK);
    // Vertical brass conduit rail embedded on outer corner
    const railX0 = rx < CX ? rx + 1 : rx - 2;
    const railZ0 = rz < CZ ? rz + 1 : rz - 2;
    fillBox(g, railX0, 5, railZ0, railX0 + 1, FLOOR2_SLAB_Y0 - 1, railZ0 + 1, P_BRASS, MAT_METAL);
    // Cyan mana relay node on each corner conduit
    fillBox(g, railX0, 23, railZ0, railX0 + 1, 27, railZ0 + 1, PAL.runeCyan, MAT_LAMP);
  }

  // Main ground-floor ashlar walls (y = 3..48)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, ashlarFn);

  // Corner slate-grey quoins & corbelled stone cornice brackets under 2F overhang
  if (!isLod1) {
    for (let y = FLOOR1_TOP; y <= FLOOR2_SLAB_Y0 - 1; y++) {
      const band = Math.floor(y / 6) & 1;
      const qCol = band === 0 ? P_QUOIN_DK : P_QUOIN_LT;
      const longX = band === 0 ? 6 : 4;
      const longZ = band === 0 ? 4 : 6;
      fillBox(g, PLAN_A, y, PLAN_C, PLAN_A + longX, y, PLAN_C + longZ, qCol);
      fillBox(g, PLAN_B - longX, y, PLAN_C, PLAN_B, y, PLAN_C + longZ, qCol);
      fillBox(g, PLAN_A, y, PLAN_D - longZ, PLAN_A + longX, y, PLAN_D, qCol);
      fillBox(g, PLAN_B - longX, y, PLAN_D - longZ, PLAN_B, y, PLAN_D, qCol);
    }
    for (let gx = JET_A + 3; gx <= JET_B - 3; gx += 12) {
      fillBox(g, gx, 45, JET_C, gx + 2, 48, PLAN_C - 1, P_CORNICE);
      fillBox(g, gx, 45, PLAN_D + 1, gx + 2, 48, JET_D, P_CORNICE);
    }
    for (let gz = JET_C + 3; gz <= JET_D - 3; gz += 12) {
      fillBox(g, JET_A, 45, gz, PLAN_A - 1, 48, gz + 2, P_CORNICE);
      fillBox(g, PLAN_B + 1, 45, gz, JET_B, 48, gz + 2, P_CORNICE);
    }
  }

  // Hollow out ground-floor interior (y = 3..48)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);

  // Interior stone-tiled floor (y = 2)
  fillBox(g, PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, 2, PLAN_D - WALL_T, floorFn);

  // South arched watchtower entrance: ArchitecturalRelief stepped piers + archRing + clearBox true excavation (zero glass!)
  const frontGroundStamp = wallFrame(g, 'front', PLAN_D);
  steppedPier(frontGroundStamp, { center: CX - 15, base: FLOOR1_TOP, spring: 34, half: 2, stone: P_CORNICE, trim: P_QUOIN_DK });
  steppedPier(frontGroundStamp, { center: CX + 15, base: FLOOR1_TOP, spring: 34, half: 2, stone: P_CORNICE, trim: P_QUOIN_DK });
  archRing(frontGroundStamp, {
    center: CX,
    spring: 30,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: P_CORNICE,
    joint: P_QUOIN_DK,
    key: P_BRASS,
  });
  g.clearBox(CX - 12, FLOOR1_TOP, PLAN_D - WALL_T - 2, CX + 12, 35, PLAN_D + 4);
  for (let y = 36; y <= 40; y++) {
    const inset = (y - 35) * 2;
    g.clearBox(CX - 12 + inset, y, PLAN_D - WALL_T - 2, CX + 12 - inset, y, PLAN_D + 4);
  }
  fillBox(g, CX - 12, 2, PLAN_D - WALL_T, CX + 12, 2, PLAN_D, P_FLOOR_A);
  // Brass keystone crest above South archway
  fillBox(g, CX - 2, 41, PLAN_D + 1, CX + 2, 45, PLAN_D + 3, P_BRASS, MAT_METAL);
  fillBox(g, CX - 1, 42, PLAN_D + 3, CX + 1, 44, PLAN_D + 3, PAL.runeCyan, MAT_LAMP);

  // Flanking stone-and-brass rune braziers seated on connected South stone apron (z = 144..148)
  for (const bx of [60, 104]) {
    fillBox(g, bx - 2, 2, PLAN_D + 11, bx + 2, 18, PLAN_D + 15, plinthFn);
    fillBox(g, bx - 3, 19, PLAN_D + 10, bx + 3, 22, PLAN_D + 16, P_BRASS, MAT_METAL);
    fillBox(g, bx - 1, 23, PLAN_D + 12, bx + 1, 27, PLAN_D + 14, PAL.runeCyan, MAT_LAMP);
  }

  // Recessed 1F arched lancet watch windows (West, North, East) with ArchitecturalRelief arch hoods
  g.clearBox(PLAN_A, 18, 72, PLAN_A + WALL_T - 1, 33, 82);
  fillBox(g, PLAN_A - 1, 16, 70, PLAN_A + WALL_T - 1, 17, 84, P_CORNICE);
  fillBox(g, PLAN_A - 1, 34, 70, PLAN_A + WALL_T - 1, 35, 84, P_QUOIN_DK);
  archRing(wallFrame(g, 'left', PLAN_A), { center: 77, spring: 30, radius: 6, thickness: 2, depth: 2, stone: P_CORNICE, joint: P_QUOIN_DK, key: P_BRASS });

  g.clearBox(87, 18, PLAN_C, 97, 33, PLAN_C + WALL_T - 1);
  fillBox(g, 85, 16, PLAN_C - 1, 99, 17, PLAN_C + WALL_T - 1, P_CORNICE);
  fillBox(g, 85, 34, PLAN_C - 1, 99, 35, PLAN_C + WALL_T - 1, P_QUOIN_DK);
  archRing(wallFrame(g, 'rear', PLAN_C), { center: 92, spring: 30, radius: 6, thickness: 2, depth: 2, stone: P_CORNICE, joint: P_QUOIN_DK, key: P_BRASS });

  g.clearBox(PLAN_B - WALL_T + 1, 18, 59, PLAN_B, 33, 69);
  fillBox(g, PLAN_B - WALL_T + 1, 16, 57, PLAN_B + 1, 17, 71, P_CORNICE);
  fillBox(g, PLAN_B - WALL_T + 1, 34, 57, PLAN_B + 1, 35, 71, P_QUOIN_DK);
  archRing(wallFrame(g, 'right', PLAN_B), { center: 64, spring: 30, radius: 6, thickness: 2, depth: 2, stone: P_CORNICE, joint: P_QUOIN_DK, key: P_BRASS });

  if (isLod1) return;

  // Ground-floor interior furnishings (grounded on y = 3 or inner walls)
  // Ward-calibration duty desk (x = 97..118, z = 74..84)
  fillBox(g, 97, FLOOR1_TOP, 74, 100, 13, 84, P_TIMBER_DK);
  fillBox(g, 115, FLOOR1_TOP, 74, 118, 13, 84, P_TIMBER_DK);
  fillBox(g, 97, FLOOR1_TOP, 74, 118, 13, 76, P_OAK);
  fillBox(g, 96, 14, 73, 119, 15, 86, P_OAK);
  fillBox(g, 101, 16, 77, 108, 16, 82, P_CORNICE);
  fillBox(g, 111, 16, 77, 114, 20, 80, PAL.crystalMid, MAT_LAMP);
  fillBox(g, 105, FLOOR1_TOP, 65, 110, 9, 70, P_TIMBER_DK);

  // Mana crystal capacitor rack along North wall (x = 82..110, z = 37..42)
  fillBox(g, 82, FLOOR1_TOP, 37, 110, 7, 42, plinthFn);
  fillBox(g, 82, 8, 37, 110, 9, 42, P_BRASS, MAT_METAL);
  for (const cxPos of [87, 96, 105]) {
    fillBox(g, cxPos - 1, 10, 38, cxPos + 1, 23, 41, P_CRYSTAL_DP);
    fillBox(g, cxPos, 11, 39, cxPos, 24, 40, PAL.crystalBright, MAT_LAMP);
  }

  // Interior warm wall sconce touching inner East wall (x = 128)
  fillBox(g, 126, 29, 95, 128, 31, 97, P_BRASS, MAT_METAL);
  fillBox(g, 125, 32, 95, 127, 35, 97, PAL.lanternWarm, MAT_LAMP);
  fillBox(g, 125, 36, 95, 127, 36, 97, P_IRON, MAT_METAL);
}

function buildSwitchbackStair(g, cfg, isLod1) {
  const {
    x0,
    z0,
    baseY,
    flight1OnWest,
    flightW = 17,
    landingDepth = 15,
    stepsPerFlight = 24,
  } = cfg;
  const stepCol = isLod1 ? P_FLOOR_A : floorTilePaint;
  const postCol = isLod1 ? P_QUOIN_DK : plinthWallPaint;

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
  for (const px of [x0, x1 - 2]) {
    for (const pz of [landZ0, landZ1 - 2]) {
      fillBox(g, px, baseY, pz, px + 2, midY - 3, pz + 2, postCol);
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
  fillBox(g, f1X0, baseY, landZ1 + 18, f1X0 + 2, baseY + 13, landZ1 + 20, postCol);
  fillBox(g, f1X1 - 2, baseY, landZ1 + 18, f1X1, baseY + 13, landZ1 + 20, postCol);

  // Flight 2: climbing toward +Z from landZ1 + 1 to runStartZ
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    const supportY = Math.max(baseY, sy - 2);
    fillBox(g, f2X0, supportY, sz0, f2X1, sy, sz1, stepCol);
  }
  fillBox(g, f2X0, baseY, landZ1 + 25, f2X0 + 2, midY + 10, landZ1 + 27, postCol);
  fillBox(g, f2X1 - 2, baseY, landZ1 + 25, f2X1, midY + 10, landZ1 + 27, postCol);
}

function buildMiddleObservationRoom(g, isLod1) {
  const ashlarFn = isLod1 ? P_ASHLAR_LT : ashlarWallPaint;
  const floorFn = isLod1 ? P_FLOOR_A : floorTilePaint;

  // Floor 1 stone slab (y = 49..50) with cornice rim
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_D, floorFn);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_C + 2, P_CORNICE);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_D - 2, JET_B, FLOOR2_SLAB_Y1, JET_D, P_CORNICE);
  fillBox(g, JET_A, FLOOR2_SLAB_Y0, JET_C, JET_A + 2, FLOOR2_SLAB_Y1, JET_D, P_CORNICE);
  fillBox(g, JET_B - 2, FLOOR2_SLAB_Y0, JET_C, JET_B, FLOOR2_SLAB_Y1, JET_D, P_CORNICE);

  // Clear Staircase 1 stairwell opening in Floor 1 slab (x = 37..70, z = 37..99)
  g.clearBox(37, FLOOR2_SLAB_Y0, 37, 70, FLOOR2_SLAB_Y1, 99);

  // 2F pale ashlar masonry walls (y = 51..96)
  fillBox(g, JET_A, FLOOR2_TOP, JET_C, JET_B, FLOOR3_SLAB_Y0 - 1, JET_D, ashlarFn);

  // Vertical corner pilasters with brass arcane conduit rails & cyan mana relays
  const cornerRails = [
    [JET_A, JET_C],
    [JET_B - 3, JET_C],
    [JET_A, JET_D - 3],
    [JET_B - 3, JET_D - 3],
  ];
  for (const [cx0, cz0] of cornerRails) {
    fillBox(g, cx0, FLOOR2_TOP, cz0, cx0 + 3, FLOOR3_SLAB_Y0 - 1, cz0 + 3, P_QUOIN_DK);
    const rx = cx0 === JET_A ? JET_A : JET_B - 1;
    const rz = cz0 === JET_C ? JET_C : JET_D - 1;
    fillBox(g, rx, FLOOR2_TOP, rz, rx + 1, FLOOR3_SLAB_Y0 - 1, rz + 1, P_BRASS, MAT_METAL);
    fillBox(g, rx, 72, rz, rx + 1, 76, rz + 1, PAL.runeCyan, MAT_LAMP);
  }

  // Hollow out 2F observation room interior (y = 51..96)
  g.clearBox(JET_A + WALL2_T, FLOOR2_TOP, JET_C + WALL2_T, JET_B - WALL2_T, FLOOR3_SLAB_Y0 - 1, JET_D - WALL2_T);

  // Recessed arched star-chart lancet windows on all 4 facades (y = 65..84) with ArchitecturalRelief arch hoods
  const addLancetZ = (x0, x1, zFace) => {
    const zMin = zFace === JET_D ? JET_D - WALL2_T + 1 : JET_C;
    const zMax = zFace === JET_D ? JET_D : JET_C + WALL2_T - 1;
    g.clearBox(x0, 65, zMin, x1, 81, zMax);
    g.clearBox(x0 + 2, 82, zMin, x1 - 2, 84, zMax);
    const outZ = zFace === JET_D ? JET_D + 1 : JET_C - 1;
    fillBox(g, x0 - 2, 63, outZ, x1 + 2, 64, outZ, P_CORNICE);
    fillBox(g, x0 - 2, 85, outZ, x1 + 2, 86, outZ, P_BRASS, MAT_METAL);
    const face = zFace === JET_D ? 'front' : 'rear';
    archRing(wallFrame(g, face, zFace), {
      center: Math.floor((x0 + x1) * 0.5),
      spring: 79,
      radius: Math.max(6, Math.floor((x1 - x0) * 0.5)),
      thickness: 2,
      depth: 2,
      stone: P_CORNICE,
      joint: P_QUOIN_DK,
      key: P_BRASS,
    });
  };
  const addLancetX = (z0, z1, xFace) => {
    const xMin = xFace === JET_B ? JET_B - WALL2_T + 1 : JET_A;
    const xMax = xFace === JET_B ? JET_B : JET_A + WALL2_T - 1;
    g.clearBox(xMin, 65, z0, xMax, 81, z1);
    g.clearBox(xMin, 82, z0 + 2, xMax, 84, z1 - 2);
    const outX = xFace === JET_B ? JET_B + 1 : JET_A - 1;
    fillBox(g, outX, 63, z0 - 2, outX, 64, z1 + 2, P_CORNICE);
    fillBox(g, outX, 85, z0 - 2, outX, 86, z1 + 2, P_BRASS, MAT_METAL);
    const face = xFace === JET_B ? 'right' : 'left';
    archRing(wallFrame(g, face, xFace), {
      center: Math.floor((z0 + z1) * 0.5),
      spring: 79,
      radius: Math.max(6, Math.floor((z1 - z0) * 0.5)),
      thickness: 2,
      depth: 2,
      stone: P_CORNICE,
      joint: P_QUOIN_DK,
      key: P_BRASS,
    });
  };
  addLancetZ(56, 69, JET_D);
  addLancetZ(95, 108, JET_D);
  addLancetZ(74, 90, JET_C);
  addLancetX(72, 87, JET_A);
  addLancetX(59, 74, JET_B);

  if (isLod1) return;

  // Stairwell 1 stone-and-brass balustrade on 2F (keeping South exit x = 54..70, z = 100 open)
  fillBox(g, 71, FLOOR2_TOP, 37, 71, 64, 99, P_QUOIN_LT);
  fillBox(g, 37, FLOOR2_TOP, 100, 53, 64, 100, P_QUOIN_LT);
  fillBox(g, 71, 64, 37, 71, 64, 99, P_BRASS, MAT_METAL);
  g.clearBox(71, 54, 40, 71, 61, 96);
  for (let bz = 44; bz <= 94; bz += 8) {
    fillBox(g, 71, 54, bz, 71, 61, bz, P_CORNICE);
  }

  // Central astrolabe & star-chart observation table (x = 77..91, z = 56..74)
  fillBox(g, 77, FLOOR2_TOP, 56, 79, 61, 58, P_TIMBER_DK);
  fillBox(g, 89, FLOOR2_TOP, 56, 91, 61, 58, P_TIMBER_DK);
  fillBox(g, 77, FLOOR2_TOP, 72, 79, 61, 74, P_TIMBER_DK);
  fillBox(g, 89, FLOOR2_TOP, 72, 91, 61, 74, P_TIMBER_DK);
  fillBox(g, 76, 62, 55, 92, 64, 76, P_OAK);
  fillBox(g, 79, 65, 59, 88, 65, 72, PAL.bannerBlue);
  fillBox(g, 82, 66, 63, 86, 69, 68, P_BRASS_BR, MAT_METAL);

  // Arcane crystal-lens workbench along South wall (x = 74..92, z = 125..133)
  fillBox(g, 74, FLOOR2_TOP, 125, 92, 61, 133, P_TIMBER_DK);
  fillBox(g, 73, 62, 124, 93, 64, 133, P_OAK);
  fillBox(g, 77, 65, 128, 81, 68, 131, P_BRASS, MAT_METAL);
  fillBox(g, 86, 65, 128, 88, 69, 131, PAL.crystalMid, MAT_LAMP);

  // Arcane scroll bookcase in SW corner (x = 31..46, z = 125..133)
  fillBox(g, 31, FLOOR2_TOP, 125, 46, 77, 133, P_TIMBER_DK);
  for (const sy of [58, 65, 73]) {
    fillBox(g, 32, sy, 125, 36, sy + 3, 129, PAL.bookCrimson);
    fillBox(g, 37, sy, 125, 41, sy + 3, 129, PAL.bookIndigo);
    fillBox(g, 42, sy, 125, 45, sy + 3, 129, PAL.bookGold);
  }

  // Warm interior patrol sconce touching inner South wall (z = 134)
  fillBox(g, 81, 79, 132, 83, 81, 134, P_BRASS, MAT_METAL);
  fillBox(g, 81, 82, 132, 83, 85, 134, PAL.lanternWarm, MAT_LAMP);
  fillBox(g, 81, 86, 132, 83, 86, 134, P_IRON, MAT_METAL);
}

function buildTopManaBeaconPavilion(g, isLod1) {
  const ashlarFn = isLod1 ? P_ASHLAR_LT : ashlarWallPaint;
  const floorFn = isLod1 ? P_FLOOR_A : floorTilePaint;
  const plinthFn = isLod1 ? P_PLINTH_DK : plinthWallPaint;

  // Floor 2 (Beacon Pavilion) heavy stone deck (y = 97..98)
  fillBox(g, JET_A, FLOOR3_SLAB_Y0, JET_C, JET_B, FLOOR3_SLAB_Y1, JET_D, floorFn);
  g.clearBox(97, FLOOR3_SLAB_Y0, 36, 130, FLOOR3_SLAB_Y1, 98);

  // Perimeter carved stone balustrade & crenellated viewing parapet (y = 99..115)
  fillBox(g, JET_A, FLOOR3_TOP, JET_C, JET_B, 114, JET_C + 3, ashlarFn);
  fillBox(g, JET_A, FLOOR3_TOP, JET_D - 3, JET_B, 114, JET_D, ashlarFn);
  fillBox(g, JET_A, FLOOR3_TOP, JET_C, JET_A + 3, 114, JET_D, ashlarFn);
  fillBox(g, JET_B - 3, FLOOR3_TOP, JET_C, JET_B, 114, JET_D, ashlarFn);
  // Brass coping rail atop parapet
  fillBox(g, JET_A, 115, JET_C, JET_B, 115, JET_C + 3, P_BRASS, MAT_METAL);
  fillBox(g, JET_A, 115, JET_D - 3, JET_B, 115, JET_D, P_BRASS, MAT_METAL);
  fillBox(g, JET_A, 115, JET_C, JET_A + 3, 115, JET_D, P_BRASS, MAT_METAL);
  fillBox(g, JET_B - 3, 115, JET_C, JET_B, 115, JET_D, P_BRASS, MAT_METAL);

  // Corner & intermediate stone colonnade piers with brass conduit ribs (y = 99..168)
  const pavPosts = [JET_A, JET_A + 36, JET_B - 39, JET_B - 3];
  for (const pp of pavPosts) {
    fillBox(g, pp, FLOOR3_TOP, JET_C, pp + 3, PLATE - 1, JET_C + 3, ashlarFn);
    fillBox(g, pp, FLOOR3_TOP, JET_D - 3, pp + 3, PLATE - 1, JET_D, ashlarFn);
    fillBox(g, JET_A, FLOOR3_TOP, pp, JET_A + 3, PLATE - 1, pp + 3, ashlarFn);
    fillBox(g, JET_B - 3, FLOOR3_TOP, pp, JET_B, PLATE - 1, pp + 3, ashlarFn);
  }
  // ArchitecturalRelief stepped pilasters & open-arch spandrel arches across all 4 pavilion faces
  for (const [face, plane] of [
    ['front', JET_D],
    ['rear', JET_C],
    ['left', JET_A],
    ['right', JET_B],
  ]) {
    const st = wallFrame(g, face, plane);
    steppedPier(st, { center: JET_A + 38, base: FLOOR3_TOP, spring: 148, half: 2, stone: P_ASHLAR_LT, trim: P_BRASS });
    steppedPier(st, { center: JET_B - 38, base: FLOOR3_TOP, spring: 148, half: 2, stone: P_ASHLAR_LT, trim: P_BRASS });
    archRing(st, { center: CX, spring: 146, radius: 16, thickness: 3, depth: 3, stone: P_CORNICE, joint: P_QUOIN_DK, key: P_BRASS });
  }

  // Upper stone cornice & brass architrave ring (y = 164..168)
  fillBox(g, JET_A, PLATE - 5, JET_C, JET_B, PLATE - 1, JET_C + 3, P_CORNICE);
  fillBox(g, JET_A, PLATE - 5, JET_D - 3, JET_B, PLATE - 1, JET_D, P_CORNICE);
  fillBox(g, JET_A, PLATE - 5, JET_C, JET_A + 3, PLATE - 1, JET_D, P_CORNICE);
  fillBox(g, JET_B - 3, PLATE - 5, JET_C, JET_B, PLATE - 1, JET_D, P_CORNICE);

  // Stairwell 2 safety balustrade on top deck (keeping South exit x = 97..113, z = 99 open)
  if (!isLod1) {
    fillBox(g, 96, FLOOR3_TOP, 36, 96, 113, 98, P_QUOIN_LT);
    fillBox(g, 114, FLOOR3_TOP, 99, 130, 113, 99, P_QUOIN_LT);
    fillBox(g, 96, 113, 36, 96, 113, 98, P_BRASS, MAT_METAL);
    g.clearBox(96, 102, 38, 96, 110, 96);
    for (let bz = 44; bz <= 94; bz += 8) {
      fillBox(g, 96, 102, bz, 96, 110, bz, P_CORNICE);
    }
  }

  // Four corner cyan mana beacons mounted directly flush against inner faces of corner piers
  const beaconCorners = [
    [JET_A + 4, JET_C + 3],
    [JET_B - 7, JET_C + 3],
    [JET_A + 4, JET_D - 6],
    [JET_B - 7, JET_D - 6],
  ];
  for (const [lx, lz] of beaconCorners) {
    fillBox(g, lx, 123, lz, lx + 3, 124, lz + 3, P_BRASS, MAT_METAL);
    fillBox(g, lx, 125, lz, lx + 3, 129, lz + 3, PAL.runeCyan, MAT_LAMP);
    fillBox(g, lx, 130, lz, lx + 3, 131, lz + 3, P_BRASS, MAT_METAL);
  }
  // South parapet signal crystal lantern
  fillBox(g, CX - 1, 116, JET_D - 3, CX + 1, 119, JET_D, P_BRASS, MAT_METAL);
  fillBox(g, CX - 1, 120, JET_D - 3, CX + 1, 124, JET_D, PAL.runeCyan, MAT_LAMP);
  fillBox(g, CX - 1, 125, JET_D - 3, CX + 1, 126, JET_D, P_BRASS, MAT_METAL);

  // Central octagonal stone-and-brass Mana Crystal Pedestal (y = 99..118)
  fillBox(g, CX - 6, FLOOR3_TOP, CZ - 6, CX + 6, 107, CZ + 6, plinthFn);
  fillBox(g, CX - 5, 108, CZ - 5, CX + 5, 115, CZ + 5, P_QUOIN_LT);
  fillBox(g, CX - 6, 116, CZ - 6, CX + 6, 118, CZ + 6, P_BRASS, MAT_METAL);

  // Sculpted Glowing Great Mana Crystal (cyan-blue core & violet-amethyst facets, y = 119..164)
  for (let y = 119; y <= 164; y++) {
    const dy = y - 141;
    const rad = Math.max(1.5, 6.2 - Math.abs(dy) * 0.2);
    const rCeil = Math.ceil(rad);
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        // Octagonal diamond crystal cross-section
        if (Math.abs(dx) + Math.abs(dz) <= rad * 1.35 && Math.max(Math.abs(dx), Math.abs(dz)) <= rad) {
          const isCore = Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
          const isVioletEdge = (dx * dz < 0) && Math.abs(dy) > 6;
          const col = isCore
            ? PAL.crystalCore
            : (isVioletEdge ? PAL.crystalViolet : (Math.abs(dy) <= 5 ? PAL.crystalBright : PAL.crystalMid));
          setVox(g, CX + dx, y, CZ + dz, col, MAT_LAMP);
        }
      }
    }
  }

  // Rotating Gilded-Brass Arcane Focusing Ring (MAT_RING -> dedicated child mesh!)
  // Connected via 4 horizontal brass gimbal spokes at y = 141 to the crystal collar -> zero detached_cells
  for (let dz = -14; dz <= 14; dz++) {
    for (let dx = -14; dx <= 14; dx++) {
      const dist = Math.hypot(dx, dz);
      if (dist >= 11.0 && dist <= 13.8) {
        for (let y = 140; y <= 142; y++) {
          const col = y === 141 ? P_BRASS_BR(CX + dx, y, CZ + dz) : P_BRASS(CX + dx, y, CZ + dz);
          setVox(g, CX + dx, y, CZ + dz, col, MAT_RING);
        }
      }
    }
  }
  // Four cardinal brass gimbal spokes linking the focusing ring to the central crystal (r = 4..12)
  fillBox(g, CX - 12, 141, CZ, CX - 4, 141, CZ, P_BRASS, MAT_RING);
  fillBox(g, CX + 4, 141, CZ, CX + 12, 141, CZ, P_BRASS, MAT_RING);
  fillBox(g, CX, 141, CZ - 12, CX, 141, CZ - 4, P_BRASS, MAT_RING);
  fillBox(g, CX, 141, CZ + 4, CX, 141, CZ + 12, P_BRASS, MAT_RING);
  // Four cardinal crystal-focus prisms mounted on the ring outer rim
  for (const [px, pz] of [[CX - 14, CZ], [CX + 14, CZ], [CX, CZ - 14], [CX, CZ + 14]]) {
    fillBox(g, px, 138, pz, px, 144, pz, P_BRASS_BR, MAT_RING);
  }

  // Steep Pyramidal Slate-Tile & Brass-Ribbed Pavilion Spire Roof (y = 169..225)
  for (let dy = 0; dy <= 56; dy++) {
    const y = PLATE + dy;
    const half = Math.max(3, Math.round(62 - (dy * 58) / 56));
    const x0 = CX - half;
    const x1 = CX + half;
    const z0 = CZ - half;
    const z1 = CZ + half;
    const thick = 4;
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const onEdge = x < x0 + thick || x > x1 - thick || z < z0 + thick || z > z1 - thick;
        if (!onEdge && dy > 3) continue;
        const isRidge = Math.abs(Math.abs(x - CX) - Math.abs(z - CZ)) <= 1;
        const col = isRidge
          ? P_BRASS(x, y, z)
          : ((((Math.floor(x / 8) + Math.floor(y / 5) + Math.floor(z / 8)) & 1) === 0 ? P_SLATE_DK : P_SLATE_MD)(x, y, z));
        setVox(g, x, y, z, col, isRidge ? MAT_METAL : null);
      }
    }
  }

  // Brass & glowing cyan crystal spire finial (y = 226..246 -> 247 * 0.0625 = 15.4375m)
  fillBox(g, CX - 3, 226, CZ - 3, CX + 3, 230, CZ + 3, P_BRASS, MAT_METAL);
  fillBox(g, CX - 1, 231, CZ - 1, CX + 1, 239, CZ + 1, PAL.crystalBright, MAT_LAMP);
  fillBox(g, CX, 240, CZ, CX, 246, CZ, P_BRASS_BR, MAT_METAL);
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
  addPane(toX(PLAN_A + 2), toY(25.5), toZ(77), +(11 * VS).toFixed(4), +(16 * VS).toFixed(4), Math.PI * 0.5);
  addPane(toX(92), toY(25.5), toZ(PLAN_C + 2), +(11 * VS).toFixed(4), +(16 * VS).toFixed(4), 0);
  addPane(toX(PLAN_B - 2), toY(25.5), toZ(64), +(11 * VS).toFixed(4), +(16 * VS).toFixed(4), Math.PI * 0.5);

  // 2F warm star-chart lancet windows (2x South, 1x North, 1x West, 1x East)
  const f2Y = toY(74.5);
  const f2H = +(19 * VS).toFixed(4);
  for (const wx of [62.5, 101.5]) {
    addPane(toX(wx), f2Y, toZ(JET_D - 1), +(13 * VS).toFixed(4), f2H, 0);
  }
  addPane(toX(CX), f2Y, toZ(JET_C + 1), +(16 * VS).toFixed(4), f2H, 0);
  addPane(toX(JET_A + 1), f2Y, toZ(79.5), +(15 * VS).toFixed(4), f2H, Math.PI * 0.5);
  addPane(toX(JET_B - 1), f2Y, toZ(66.5), +(15 * VS).toFixed(4), f2H, Math.PI * 0.5);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    Object.freeze({
      name: 'astral_guild_banner_south_west',
      position: Object.freeze([toX(42), toY(77), toZ(JET_D + 1.5)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.45,
      phase: 0.3,
    }),
    Object.freeze({
      name: 'astral_guild_banner_south_east',
      position: Object.freeze([toX(122), toY(77), toZ(JET_D + 1.5)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.08,
      frequency: 1.45,
      phase: 1.5,
    }),
    Object.freeze({
      name: 'astral_guild_banner_west',
      position: Object.freeze([toX(JET_A - 1.5), toY(77), toZ(46)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerSilver,
      pin: 'top',
      amplitude: 0.07,
      frequency: 1.55,
      phase: 0.9,
    }),
    Object.freeze({
      name: 'astral_guild_banner_east',
      position: Object.freeze([toX(JET_B + 1.5), toY(77), toZ(108)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerSilver,
      pin: 'top',
      amplitude: 0.07,
      frequency: 1.55,
      phase: 2.1,
    }),
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  let resolvedId = id;
  let resolvedCtx = ctx;
  if (typeof id === 'object' && id !== null) {
    resolvedCtx = id;
    resolvedId = entryId;
  }
  const effectiveCtx = { ...resolvedCtx, lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildGroundWardChamber(g, isLod1);
  buildMiddleObservationRoom(g, isLod1);
  buildTopManaBeaconPavilion(g, isLod1);

  // Continuous 1:2 switchback staircases linking all 3 walkable levels
  buildSwitchbackStair(
    g,
    {
      x0: 37,
      z0: 37,
      baseY: FLOOR1_TOP,
      flight1OnWest: true,
      flightW: 17,
      landingDepth: 15,
      stepsPerFlight: 24,
    },
    isLod1,
  );

  buildSwitchbackStair(
    g,
    {
      x0: 97,
      z0: 36,
      baseY: FLOOR2_TOP,
      flight1OnWest: false,
      flightW: 17,
      landingDepth: 15,
      stepsPerFlight: 24,
    },
    isLod1,
  );

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(resolvedId, g, effectiveCtx, {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[7.875,15.375,8.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.4086,0,-1.7194],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.4086,0,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_primary_f1_f2","kind":"stair","at":[-1.4086,4.1,0],"yaw":0,"sizeM":[0.99,4.3,3.27],"options":["stair_plan_primary_f1_f2_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[0,0,-1.7194],"yaw":0,"sizeM":[3.27,4.3,0.99],"options":["stair_plan_alt_f0_f1_flight"]},{"id":"stair_plan_alt_f1_f2","kind":"stair","at":[0,4.1,-1.7194],"yaw":0,"sizeM":[3.27,4.3,0.99],"options":["stair_plan_alt_f1_f2_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"stair_plan_primary_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.1,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":-1.4086,"z":0,"hx":1.5052,"hz":3.0525,"floorY":0,"ceiling":3.92},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":1.5251,"z":-1.4142,"hx":1.3886,"hz":1.6384,"floorY":0,"ceiling":3.92},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.5251,"z":1.6584,"hx":1.3886,"hz":1.3942,"floorY":0,"ceiling":3.92},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":-1.4086,"z":0,"hx":1.5052,"hz":3.0525,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":1.5251,"z":0,"hx":1.3886,"hz":3.0525,"floorY":4.1,"ceiling":3.92},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":-1.4086,"z":0,"hx":1.5052,"hz":3.0525,"floorY":8.2,"ceiling":3.92},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":1.5251,"z":0,"hx":1.3886,"hz":3.0525,"floorY":8.2,"ceiling":3.92}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-0.5055,0,-1.4142],[0.6919,0,-1.4142]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[1.5251,0,-0.4312],[1.5251,0,0.8219]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[-0.5055,4.1,0],[0.6919,4.1,0]]},{"id":"door_plan_primary_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[-0.5055,8.2,0],[0.6919,8.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_primary_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[-1.4086,0,0]},{"id":"target_f0_guard_room","kind":"room","at":[1.5251,0,-1.4142]},{"id":"target_f0_armory_store","kind":"room","at":[1.5251,0,1.6584]},{"id":"target_f1_watch_deck","kind":"room","at":[-1.4086,4.1,0]},{"id":"target_f1_captain_office","kind":"room","at":[1.5251,4.1,0]},{"id":"target_f2_signal_chamber","kind":"room","at":[-1.4086,8.2,0]},{"id":"target_f2_lookout_loft","kind":"room","at":[1.5251,8.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.1,0]]},{"id":"stair_plan_alt_f1_f2_flight","kind":"stair","widthM":0.95,"points":[[-1.14,0,0],[1.14,4.1,0]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_gate_hall","floorId":0,"kind":"hall","x":0,"z":-1.7194,"hx":2.9138,"hz":1.3331,"floorY":0,"ceiling":3.92},{"roomId":"f0_guard_room","floorId":0,"kind":"guard","x":-1.5834,"z":1.3531,"hx":1.3304,"hz":1.6994,"floorY":0,"ceiling":3.92},{"roomId":"f0_armory_store","floorId":0,"kind":"storage","x":1.3503,"z":1.3531,"hx":1.5635,"hz":1.6994,"floorY":0,"ceiling":3.92},{"roomId":"f1_watch_deck","floorId":1,"kind":"hall","x":0,"z":-1.7194,"hx":2.9138,"hz":1.3331,"floorY":4.1,"ceiling":3.92},{"roomId":"f1_captain_office","floorId":1,"kind":"office","x":0,"z":1.3531,"hx":2.9138,"hz":1.6994,"floorY":4.1,"ceiling":3.92},{"roomId":"f2_signal_chamber","floorId":2,"kind":"observatory","x":0,"z":-1.7194,"hx":2.9138,"hz":1.3331,"floorY":8.2,"ceiling":3.92},{"roomId":"f2_lookout_loft","floorId":2,"kind":"guard","x":0,"z":1.3531,"hx":2.9138,"hz":1.6994,"floorY":8.2,"ceiling":3.92}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_gate_hall","to":"f0_guard_room","points":[[-1.5834,0,-0.9195],[-1.5834,0,0.3335]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_guard_room","to":"f0_armory_store","points":[[-0.7852,0,1.3531],[0.4122,0,1.3531]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_watch_deck","to":"f1_captain_office","points":[[0,4.1,-0.9195],[0,4.1,0.3335]]},{"id":"door_plan_alt_f2_0_1","kind":"doorway","from":"f2_signal_chamber","to":"f2_lookout_loft","points":[[0,8.2,-0.9195],[0,8.2,0.3335]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_gate_hall","to":"f1_watch_deck"},{"id":"stair_plan_alt_f1_f2","kind":"stair","from":"f1_watch_deck","to":"f2_signal_chamber"}],"targets":[{"id":"target_f0_gate_hall","kind":"room","at":[0,0,-1.7194]},{"id":"target_f0_guard_room","kind":"room","at":[-1.5834,0,1.3531]},{"id":"target_f0_armory_store","kind":"room","at":[1.3503,0,1.3531]},{"id":"target_f1_watch_deck","kind":"room","at":[0,4.1,-1.7194]},{"id":"target_f1_captain_office","kind":"room","at":[0,4.1,1.3531]},{"id":"target_f2_signal_chamber","kind":"room","at":[0,8.2,-1.7194]},{"id":"target_f2_lookout_loft","kind":"room","at":[0,8.2,1.3531]}],"parts":[{"id":"finish_trim","roomId":"f0_gate_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
