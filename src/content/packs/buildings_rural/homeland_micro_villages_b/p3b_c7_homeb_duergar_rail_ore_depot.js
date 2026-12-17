/**
 * Phase 3 (S2_PHASE3) Wave P3B28 Seat 2 - Duergar Iron-Rail Ore Depot
 * (c7_homeb_duergar_rail_ore_depot / 灰矮人矿轨货站)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Ground Floor (0.16m): Heavy obsidian-basalt foundation and dressed-stone walls,
 *    through-going East-West forged-iron narrow-gauge rail tracks on dark timber
 *    sleepers piercing clearBox-excavated chamfered basalt rail portals (zero glass),
 *    wide South freight archway with overhanging riveted cast-iron gantry crane and
 *    rotating bronze hoist winch wheel (named child mesh duergar_gantry_winch_wheel
 *    driven by kineticParts spin), loaded ore minecarts brimming with silver and copper
 *    ore, ore weighing dispatch desk, ore-sorting chute, and NE cast-iron heating stove
 *    with continuous hollow vertical chimney flue.
 *  - Second Floor (3.20m): Full-span riveted iron-and-basalt dispatch and ore-hopper
 *    catwalk deck with upper ore-sorting hopper bin, signal-lever console, deep-recessed
 *    amber-lit iron-grated windows (glassPanes), heavy mining banners (clothParts), and
 *    stepped dark-slate monitor clerestory roof.
 *  - Continuous 1:2 switchback iron-and-timber staircase in NW stairwell connects 1F
 *    rail loading bay (0.16m) to 2F dispatch/hopper catwalk (3.20m) with >= 2.0m clear
 *    headroom throughout.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_homeb_duergar_rail_ore_depot';

const VS = 0.08;
const W = 160;
const H = 136;
const D = 128;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 20;
const PLAN_B = 136;
const PLAN_C = 20;
const PLAN_D = 100;
const MID_X = 78;
const MID_Z = 60;
const WALL_T = 4;

const GRADE = 0;
const FLOOR1_TOP = 2;
const FLOOR2_SLAB_Y0 = 38;
const FLOOR2_SLAB_Y1 = 39;
const FLOOR2_TOP = 40;
const PLATE = 76;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_WINCH = 'duergar_gantry_winch_wheel';

const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_TOP);
const F2_M = toY(FLOOR2_TOP);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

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
  name: '灰矮人矿轨货站',
  nameEn: 'Duergar Iron-Rail Ore Depot',
  districtId: 'homeland_micro_villages_b_duergar',
  paletteKey: 'duergar_basalt_iron_rust_copper',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(27 * VS).toFixed(4),
  doorH: +(29 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'depot_south_freight_archway',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(27 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_rail_tunnel_portal',
      side: 'left',
      x: toX(PLAN_A),
      y: F1_M,
      z: toZ(86),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(27 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_rail_tunnel_portal',
      side: 'right',
      x: toX(PLAN_B),
      y: F1_M,
      z: toZ(86),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(27 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'rail_loading_bay_and_dispatch',
      name: '一层矿轨装卸台与磅秤室',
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
      id: 'upper_hopper_catwalk_deck',
      name: '二层调度与储矿栈桥平台',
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
      id: 'rail_bay_to_catwalk_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(30), y: F1_M, z: toZ(74) }),
      end: Object.freeze({ x: toX(43), y: F2_M, z: toZ(74) }),
      widthM: +(13 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'ore_weighing_dispatch_desk', role: 'desk', floor: 0, x: toX(101), y: F1_M, z: toZ(49) }),
    Object.freeze({ id: 'ore_sorting_discharge_chute', role: 'hopper', floor: 0, x: toX(73), y: F1_M, z: toZ(38) }),
    Object.freeze({ id: 'dispatch_heating_stove', role: 'hearth', floor: 0, x: toX(124), y: F1_M, z: toZ(32) }),
    Object.freeze({ id: 'upper_signal_lever_console', role: 'console', floor: 1, x: toX(105), y: F2_M, z: toZ(51) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_WINCH,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(42), toZ(PLAN_D + 12)]),
    speed: 0.9,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'depot_south_freight_arch_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(114) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(92) }) }),
    }),
    Object.freeze({
      id: 'gantry_hoist_winch_control_socket',
      part: MAT_WINCH,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(116) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: toY(42), z: toZ(PLAN_D + 12) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(118) }) }),
    }),
    Object.freeze({
      id: 'ore_weighing_dispatch_desk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(101), y: F1_M, z: toZ(62) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(101), y: F1_M, z: toZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(101), y: F1_M, z: toZ(64) }) }),
    }),
    Object.freeze({
      id: 'ore_sorting_hopper_station_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(73), y: F2_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(73), y: toY(48), z: toZ(46) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(73), y: F2_M, z: toZ(56) }) }),
    }),
    Object.freeze({
      id: 'rail_signal_beacon_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F1_M, z: toZ(110) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: toY(24), z: toZ(PLAN_D + 3) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(60), y: F1_M, z: toZ(112) }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'depot_south_freight_arch',
      kind: 'door',
      socket: 'depot_south_freight_arch_socket',
      at: Object.freeze([toX(MID_X), F1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'gantry_hoist_winch_control',
      kind: 'control',
      socket: 'gantry_hoist_winch_control_socket',
      node: MAT_WINCH,
      at: Object.freeze([toX(MID_X), toY(42), toZ(PLAN_D + 12)]),
    }),
    Object.freeze({
      id: 'ore_weighing_dispatch_desk',
      kind: 'counter',
      socket: 'ore_weighing_dispatch_desk_socket',
      at: Object.freeze([toX(101), F1_M, toZ(54)]),
    }),
    Object.freeze({
      id: 'ore_sorting_hopper_station',
      kind: 'station',
      domain: 'smelting',
      socket: 'ore_sorting_hopper_station_socket',
      at: Object.freeze([toX(73), toY(48), toZ(46)]),
    }),
    Object.freeze({
      id: 'rail_signal_beacon_light',
      kind: 'light',
      socket: 'rail_signal_beacon_light_socket',
      at: Object.freeze([toX(60), toY(24), toZ(PLAN_D + 3)]),
    }),
  ]),
});

const PAL = Object.freeze({
  basaltDeep: 0x242629,
  basaltMid: 0x323438,
  basaltWall: 0x454850,
  basaltLight: 0x595c63,
  quoinStone: 0x676b75,
  floorTileA: 0x545760,
  floorTileB: 0x3e4148,
  ironDark: 0x22252b,
  ironMid: 0x343842,
  ironRivet: 0x6d7582,
  bronzeTrim: 0x855836,
  rustAccent: 0x7d4427,
  timberDark: 0x4d3826,
  timberMid: 0x73563d,
  slateRoofA: 0x363942,
  slateRoofB: 0x474b57,
  oreSilver: 0x9eb3c7,
  oreCopper: 0xd96b27,
  cokeBlack: 0x1a1b1f,
  forgeAmber: 0xff8c2e,
  windowWarm: 0xe8883a,
  bannerRust: 0x7d3a22,
  bannerAsh: 0x8f8a82,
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

function basaltTone(x, y, z) {
  const bx = Math.floor(x / 8);
  const by = Math.floor(y / 4);
  const bz = Math.floor(z / 8);
  const m = (bx + by + bz) % 3;
  const base = m === 0 ? PAL.basaltMid : (m === 1 ? PAL.basaltWall : PAL.basaltLight);
  return blockTone(base, x, y, z, 0.05, 8, 4, 8);
}

function floorTone(x, y, z) {
  const tile = (Math.floor(x / 6) + Math.floor(z / 6)) & 1;
  return tile === 0 ? PAL.floorTileA : PAL.floorTileB;
}

function slateTone(x, y, z) {
  const tile = (Math.floor(x / 6) + Math.floor(z / 4)) & 1;
  return tile === 0 ? PAL.slateRoofA : PAL.slateRoofB;
}

function buildRailBayAndGantry(g, isLod1) {
  const wallFn = isLod1 ? PAL.basaltWall : basaltTone;
  const floorFn = isLod1 ? PAL.floorTileA : floorTone;

  // Heavy obsidian-basalt plinth (y = 0..1) + connected East-West railbed apron + South freight apron
  fillBox(g, PLAN_A - 3, 0, PLAN_C - 3, PLAN_B + 3, 1, PLAN_D + 3, PAL.basaltDeep);
  fillBox(g, 8, 0, 74, W - 9, 1, 98, PAL.basaltMid);
  fillBox(g, 56, 0, PLAN_D + 1, 100, 1, PLAN_D + 16, PAL.floorTileB);

  // Main 1F dressed basalt fortress-depot walls (y = 2..37)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, wallFn);

  // Corner basalt buttresses & iron rivet corner straps
  const corners = [
    [PLAN_A - 2, PLAN_A + 2, PLAN_C - 2, PLAN_C + 2],
    [PLAN_B - 2, PLAN_B + 2, PLAN_C - 2, PLAN_C + 2],
    [PLAN_A - 2, PLAN_A + 2, PLAN_D - 2, PLAN_D + 2],
    [PLAN_B - 2, PLAN_B + 2, PLAN_D - 2, PLAN_D + 2],
  ];
  for (const [bx0, bx1, bz0, bz1] of corners) {
    fillBox(g, bx0, 0, bz0, bx1, PLATE - 1, bz1, PAL.basaltMid);
    fillBox(g, bx0, 12, bz0, bx1, 14, bz1, PAL.ironMid, MAT_METAL);
    fillBox(g, bx0, 36, bz0, bx1, 38, bz1, PAL.bronzeTrim, MAT_METAL);
  }

  // Hollow out 1F interior (y = 2..37) and lay dressed basalt freight deck (y = 1)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);
  fillBox(g, PLAN_A + WALL_T, 1, PLAN_C + WALL_T, PLAN_B - WALL_T, 1, PLAN_D - WALL_T, floorFn);

  // Wide arched South Gantry Freight Entrance: clearBox true excavation (zero glass!)
  fillBox(g, 62, FLOOR1_TOP, PLAN_D - WALL_T, 94, 33, PLAN_D + 1, PAL.quoinStone);
  g.clearBox(65, FLOOR1_TOP, PLAN_D - WALL_T - 2, 91, 27, PLAN_D + 3);
  for (let y = 28; y <= 31; y++) {
    const inset = (y - 27) * 2;
    g.clearBox(65 + inset, y, PLAN_D - WALL_T - 2, 91 - inset, y, PLAN_D + 3);
  }
  fillBox(g, 65, 1, PLAN_D - WALL_T, 91, 1, PLAN_D, PAL.floorTileA);

  // West & East Through-Going Rail Tunnel Portals (z = 77..95, y = 2..29, clearBox, zero glass!)
  for (const [px0, px1] of [[PLAN_A, PLAN_A + WALL_T], [PLAN_B - WALL_T, PLAN_B]]) {
    fillBox(g, px0, FLOOR1_TOP, 75, px1, 31, 97, PAL.quoinStone);
    g.clearBox(px0 - 2, FLOOR1_TOP, 77, px1 + 2, 26, 95);
    for (let y = 27; y <= 29; y++) {
      const inset = (y - 26) * 2;
      g.clearBox(px0 - 2, y, 77 + inset, px1 + 2, y, 95 - inset);
    }
    fillBox(g, px0, 1, 77, px1, 1, 95, PAL.floorTileB);
  }

  // Through-going narrow-gauge forged-iron rails & dark timber sleepers (x = 10..149, z = 81..91)
  for (let sx = 12; sx <= 148; sx += 5) {
    fillBox(g, sx, 2, 80, sx + 1, 2, 92, PAL.timberDark);
  }
  fillBox(g, 10, 2, 82, 149, 3, 83, PAL.ironRivet, MAT_METAL);
  fillBox(g, 10, 2, 89, 149, 3, 90, PAL.ironRivet, MAT_METAL);

  // Loaded Duergar iron ore minecart on East loading bay rail (x = 102..118, z = 81..91)
  fillBox(g, 103, 4, 82, 117, 5, 90, PAL.ironDark, MAT_METAL);
  fillBox(g, 102, 6, 81, 118, 13, 91, PAL.ironMid, MAT_METAL);
  fillBox(g, 102, 12, 81, 118, 13, 91, PAL.rustAccent, MAT_METAL);
  // Brimming silver-vein & copper ore heap inside minecart
  fillBox(g, 104, 13, 83, 116, 15, 89, (x, y, z) =>
    ((x + z) % 3 === 0 ? PAL.oreCopper : ((x + y) & 1 ? PAL.oreSilver : PAL.cokeBlack)));

  // Riveted Cast-Iron South Gantry Crane overhanging freight apron (z = PLAN_D..PLAN_D + 15)
  for (const gx of [60, 96]) {
    fillBox(g, gx - 1, 2, PLAN_D + 12, gx + 1, 46, PLAN_D + 14, PAL.ironDark, MAT_METAL);
    fillBox(g, gx - 2, 2, PLAN_D + 11, gx + 2, 6, PLAN_D + 15, PAL.basaltMid);
    // Horizontal gantry truss arms tying outer crane legs back to South depot wall
    fillBox(g, gx - 1, 44, PLAN_D, gx + 1, 46, PLAN_D + 14, PAL.ironMid, MAT_METAL);
    fillBox(g, gx, 38, PLAN_D, gx, 40, PLAN_D + 12, PAL.bronzeTrim, MAT_METAL);
  }
  // Overhead crane hoist bridge spanning x = 59..97 at z = PLAN_D + 11..13, y = 44..47
  fillBox(g, 59, 44, PLAN_D + 11, 97, 47, PLAN_D + 13, PAL.ironMid, MAT_METAL);
  fillBox(g, 59, 46, PLAN_D + 11, 97, 47, PLAN_D + 13, PAL.rustAccent, MAT_METAL);

  // Rotating Rusted-Bronze Gantry Hoist Winch Wheel (MAT_WINCH -> dedicated child mesh!)
  // Directly connected to overhead hoist carriage at y = 43..44 -> zero detached_cells
  fillBox(g, MID_X - 2, 43, PLAN_D + 11, MID_X + 2, 44, PLAN_D + 13, PAL.ironDark, MAT_METAL);
  for (let dy = -3; dy <= 3; dy++) {
    for (let dz = -3; dz <= 3; dz++) {
      const dist = Math.hypot(dy, dz);
      if (dist <= 3.2) {
        setVox(g, MID_X, 42 + dy, PLAN_D + 12 + dz, dist > 2.2 ? PAL.rustAccent : PAL.bronzeTrim, MAT_WINCH);
      }
    }
  }
  fillBox(g, MID_X - 1, 42, PLAN_D + 12, MID_X + 1, 42, PLAN_D + 12, PAL.ironRivet, MAT_WINCH);

  // Night cast-iron wall lanterns flanking South freight arch & rail portal signal beacons
  for (const lx of [60, 96]) {
    fillBox(g, lx, 25, PLAN_D + 1, lx, 26, PLAN_D + 4, PAL.ironDark, MAT_METAL);
    fillBox(g, lx - 1, 21, PLAN_D + 2, lx + 1, 24, PLAN_D + 4, PAL.forgeAmber, MAT_LAMP);
    fillBox(g, lx - 1, 20, PLAN_D + 2, lx + 1, 20, PLAN_D + 4, PAL.ironDark, MAT_METAL);
  }
  // West & East rail portal signal lamps mounted flush on portal piers
  for (const sx of [PLAN_A - 1, PLAN_B + 1]) {
    fillBox(g, sx, 22, 74, sx, 23, 76, PAL.ironDark, MAT_METAL);
    fillBox(g, sx, 24, 74, sx, 26, 76, PAL.forgeAmber, MAT_LAMP);
    fillBox(g, sx, 27, 74, sx, 27, 76, PAL.ironDark, MAT_METAL);
  }

  // Recessed 1F industrial iron-grated windows (South-East, South-West, North)
  const addWinZ = (x0, x1, zFace) => {
    const zMin = zFace === PLAN_D ? PLAN_D - WALL_T + 1 : PLAN_C;
    const zMax = zFace === PLAN_D ? PLAN_D : PLAN_C + WALL_T - 1;
    g.clearBox(x0, 14, zMin, x1, 25, zMax);
    const outZ = zFace === PLAN_D ? PLAN_D + 1 : PLAN_C - 1;
    fillBox(g, x0 - 1, 13, outZ, x1 + 1, 13, outZ, PAL.quoinStone);
    fillBox(g, x0 - 1, 26, outZ, x1 + 1, 27, outZ, PAL.ironMid, MAT_METAL);
  };
  addWinZ(34, 48, PLAN_D);
  addWinZ(106, 120, PLAN_D);
  addWinZ(74, 90, PLAN_C);
}

function buildStoveAndFlue(g, isLod1) {
  // NE Dispatch Cast-Iron Heating Stove & Continuous Unobstructed Vertical Chimney Flue
  fillBox(g, 118, FLOOR1_TOP, 26, 130, 18, 38, PAL.ironDark, MAT_METAL);
  fillBox(g, 120, 19, 26, 128, 120, 34, isLod1 ? PAL.basaltMid : basaltTone);
  fillBox(g, 119, 121, 25, 129, 122, 35, PAL.ironMid, MAT_METAL);
  // Carve firebox mouth (-X) and continuous hollow vertical flue
  g.clearBox(118, 4, 29, 125, 12, 35);
  g.clearBox(122, 6, 28, 126, 122, 32);
  // Glowing forge-amber coals inside stove
  fillBox(g, 120, 3, 29, 125, 4, 34, PAL.forgeAmber, MAT_LAMP);
}

function buildDepotInterior1F(g, isLod1) {
  if (isLod1) return;

  // Ore weighing & dispatch desk (x = 92..110, z = 44..54)
  fillBox(g, 92, FLOOR1_TOP, 44, 94, 10, 54, PAL.ironDark, MAT_METAL);
  fillBox(g, 108, FLOOR1_TOP, 44, 110, 10, 54, PAL.ironDark, MAT_METAL);
  fillBox(g, 91, 11, 43, 111, 12, 55, PAL.timberMid);
  fillBox(g, 95, 13, 46, 100, 15, 51, PAL.bronzeTrim, MAT_METAL);
  fillBox(g, 104, 13, 47, 107, 15, 50, PAL.forgeAmber, MAT_LAMP);

  // Ore-sorting discharge chute legs & trough (x = 66..80, z = 32..44)
  fillBox(g, 66, FLOOR1_TOP, 32, 68, 37, 34, PAL.ironMid, MAT_METAL);
  fillBox(g, 78, FLOOR1_TOP, 32, 80, 37, 34, PAL.ironMid, MAT_METAL);
  fillBox(g, 66, FLOOR1_TOP, 42, 68, 37, 44, PAL.ironMid, MAT_METAL);
  fillBox(g, 78, FLOOR1_TOP, 42, 80, 37, 44, PAL.ironMid, MAT_METAL);
  fillBox(g, 67, 22, 33, 79, 37, 43, PAL.rustAccent, MAT_METAL);
  fillBox(g, 69, FLOOR1_TOP, 35, 77, 5, 41, PAL.oreSilver);

  // Interior warm wall sconce touching inner East wall (x = 132)
  fillBox(g, 131, 23, 56, 132, 24, 58, PAL.ironDark, MAT_METAL);
  fillBox(g, 130, 25, 56, 132, 27, 58, PAL.forgeAmber, MAT_LAMP);
  fillBox(g, 130, 28, 56, 132, 28, 58, PAL.ironDark, MAT_METAL);
}

function buildSwitchbackStair(g, isLod1) {
  const stepCol = isLod1 ? PAL.floorTileA : PAL.timberMid;
  const postCol = PAL.ironMid;

  const x0 = 24;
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

  // Mid-landing platform supported by riveted iron posts down to FLOOR1_TOP
  fillBox(g, x0, midY - 2, landZ0, x1, midY, landZ1, stepCol);
  for (const px of [x0, x1 - 1]) {
    for (const pz of [landZ0, landZ1 - 1]) {
      fillBox(g, px, FLOOR1_TOP, pz, px + 1, midY - 3, pz + 1, postCol, MAT_METAL);
    }
  }

  // Flight 1 (West outer lane climbing -Z)
  const runStartZ = landZ1 + stepsPerFlight * 2;
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = FLOOR1_TOP + s;
    const sz1 = runStartZ - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, f1X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f1X1, sy, sz1, stepCol);
  }
  fillBox(g, f1X0, FLOOR1_TOP, landZ1 + 14, f1X0 + 1, FLOOR1_TOP + 10, landZ1 + 15, postCol, MAT_METAL);
  fillBox(g, f1X1 - 1, FLOOR1_TOP, landZ1 + 14, f1X1, FLOOR1_TOP + 10, landZ1 + 15, postCol, MAT_METAL);

  // Flight 2 (Inner lane climbing +Z flush onto 2F catwalk slab at z = 75)
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, f2X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f2X1, sy, sz1, stepCol);
  }
  fillBox(g, f2X0, FLOOR1_TOP, landZ1 + 20, f2X0 + 1, midY + 8, landZ1 + 21, postCol, MAT_METAL);
  fillBox(g, f2X1 - 1, FLOOR1_TOP, landZ1 + 20, f2X1, midY + 8, landZ1 + 21, postCol, MAT_METAL);
}

function buildUpperCatwalkAndRoof(g, isLod1) {
  const wallFn = isLod1 ? PAL.basaltWall : basaltTone;
  const floorFn = isLod1 ? PAL.floorTileA : floorTone;
  const roofFn = isLod1 ? () => PAL.slateRoofA : slateTone;

  // 2F Dispatch & Ore-Hopper Catwalk Slab (y = 38..39)
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, floorFn);
  // Clear NW stairwell opening (x = 24..49, z = 25..74)
  g.clearBox(24, FLOOR2_SLAB_Y0, 25, 49, FLOOR2_SLAB_Y1, 74);

  // 2F Basalt & Riveted-Iron Clerestory Walls (y = 40..75)
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, wallFn);
  // Horizontal iron girder belt & copper-bronze trim band
  fillBox(g, PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_C, PAL.ironMid, MAT_METAL);
  fillBox(g, PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_D, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_D + 1, PAL.ironMid, MAT_METAL);
  fillBox(g, PLAN_A - 1, FLOOR2_SLAB_Y0, PLAN_C, PLAN_A, FLOOR2_SLAB_Y1, PLAN_D, PAL.ironMid, MAT_METAL);
  fillBox(g, PLAN_B, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B + 1, FLOOR2_SLAB_Y1, PLAN_D, PAL.ironMid, MAT_METAL);

  // Hollow out 2F upper catwalk interior (y = 40..75)
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);

  // 2F Industrial iron-grated amber windows (y = 52..64)
  const addWin2Z = (x0, x1, zFace) => {
    const zMin = zFace === PLAN_D ? PLAN_D - WALL_T + 1 : PLAN_C;
    const zMax = zFace === PLAN_D ? PLAN_D : PLAN_C + WALL_T - 1;
    g.clearBox(x0, 52, zMin, x1, 64, zMax);
  };
  const addWin2X = (z0, z1, xFace) => {
    const xMin = xFace === PLAN_B ? PLAN_B - WALL_T + 1 : PLAN_A;
    const xMax = xFace === PLAN_B ? PLAN_B : PLAN_A + WALL_T - 1;
    g.clearBox(xMin, 52, z0, xMax, 64, z1);
  };
  addWin2Z(54, 68, PLAN_D);
  addWin2Z(88, 102, PLAN_D);
  addWin2Z(62, 78, PLAN_C);
  addWin2Z(92, 106, PLAN_C);
  addWin2X(52, 68, PLAN_A);
  addWin2X(52, 68, PLAN_B);

  if (!isLod1) {
    // Stairwell protective riveted iron balustrade on 2F (keeping South exit x = 37..49, z = 75 open)
    fillBox(g, 50, FLOOR2_TOP, 25, 50, 50, 74, PAL.ironMid, MAT_METAL);
    fillBox(g, 24, FLOOR2_TOP, 75, 36, 50, 75, PAL.ironMid, MAT_METAL);
    g.clearBox(50, 42, 27, 50, 48, 72);
    for (let bz = 30; bz <= 70; bz += 6) {
      fillBox(g, 50, 42, bz, 50, 48, bz, PAL.bronzeTrim, MAT_METAL);
    }

    // Upper Ore-Sorting Hopper Bin (x = 64..82, z = 30..46, y = 40..56) brimming with raw ore
    fillBox(g, 64, FLOOR2_TOP, 30, 82, 54, 46, PAL.ironMid, MAT_METAL);
    fillBox(g, 63, 53, 29, 83, 55, 47, PAL.rustAccent, MAT_METAL);
    g.clearBox(67, 45, 33, 79, 55, 43);
    fillBox(g, 67, 45, 33, 79, 51, 43, (x, y, z) =>
      ((x + z) % 3 === 0 ? PAL.oreCopper : ((x + y) & 1 ? PAL.oreSilver : PAL.cokeBlack)));

    // 2F Dispatch Signal-Lever Console (x = 96..114, z = 46..56)
    fillBox(g, 96, FLOOR2_TOP, 46, 114, 48, 56, PAL.ironDark, MAT_METAL);
    fillBox(g, 96, 49, 46, 114, 50, 56, PAL.bronzeTrim, MAT_METAL);
    for (const lx of [100, 105, 110]) {
      fillBox(g, lx, 51, 50, lx, 56, 51, PAL.ironRivet, MAT_METAL);
      fillBox(g, lx, 56, 50, lx, 57, 51, PAL.rustAccent, MAT_METAL);
    }

    // Warm 2F catwalk iron wall sconce touching inner South wall (z = PLAN_D - WALL_T)
    fillBox(g, 77, 62, PLAN_D - WALL_T - 2, 79, 63, PLAN_D - WALL_T, PAL.ironDark, MAT_METAL);
    fillBox(g, 77, 64, PLAN_D - WALL_T - 2, 79, 66, PLAN_D - WALL_T, PAL.forgeAmber, MAT_LAMP);
    fillBox(g, 77, 67, PLAN_D - WALL_T - 2, 79, 67, PLAN_D - WALL_T, PAL.ironDark, MAT_METAL);
  }

  // Stepped Dark-Slate & Riveted-Iron Industrial Roof (y = 76..106, thick = 3 -> zero detached_cells!)
  const roofHalfZ = 44;
  const roofH = 28;
  for (let dz = 0; dz <= roofHalfZ; dz++) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) * roofH) / roofHalfZ);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    for (const rz of [zN, zS]) {
      fillBox(g, PLAN_A - 2, ry, rz, PLAN_B + 2, ry + 2, rz, (x, y, z) => roofFn(x, y, z));
    }
    if (dz <= PLAN_D - MID_Z) {
      fillBox(g, PLAN_A, PLATE, zN, PLAN_A + 2, ry - 1, zN, wallFn);
      fillBox(g, PLAN_A, PLATE, zS, PLAN_A + 2, ry - 1, zS, wallFn);
      fillBox(g, PLAN_B - 2, PLATE, zN, PLAN_B, ry - 1, zN, wallFn);
      fillBox(g, PLAN_B - 2, PLATE, zS, PLAN_B, ry - 1, zS, wallFn);
    }
  }

  // Raised Industrial Monitor Clerestory (x = 46..110, z = 52..68, y = 102..118)
  fillBox(g, 46, 102, 52, 110, 113, 68, PAL.ironMid, MAT_METAL);
  g.clearBox(49, 105, 52, 107, 111, 68);
  for (let mx = 52; mx <= 104; mx += 8) {
    fillBox(g, mx, 104, 52, mx + 1, 112, 53, PAL.ironDark, MAT_METAL);
    fillBox(g, mx, 104, 67, mx + 1, 112, 68, PAL.ironDark, MAT_METAL);
  }
  for (let dmz = 0; dmz <= 9; dmz++) {
    const my = 113 + Math.round(((9 - dmz) * 5) / 9);
    fillBox(g, 44, my, MID_Z - dmz, 112, my + 1, MID_Z - dmz, PAL.slateRoofA);
    fillBox(g, 44, my, MID_Z + dmz, 112, my + 1, MID_Z + dmz, PAL.slateRoofA);
  }
}

function buildGlassPanes() {
  const panes = [];
  const addPane = (x, y, z, w, h, ry = 0, tint = 0xffb35c) => {
    panes.push(
      Object.freeze({
        position: Object.freeze([x, y, z]),
        size: Object.freeze([w, h]),
        rotation: Object.freeze([0, ry, 0]),
        tint,
      }),
    );
  };
  // 1F warm amber industrial windows
  addPane(toX(41), toY(19.5), toZ(PLAN_D - 1), +(14 * VS).toFixed(4), +(12 * VS).toFixed(4), 0);
  addPane(toX(113), toY(19.5), toZ(PLAN_D - 1), +(14 * VS).toFixed(4), +(12 * VS).toFixed(4), 0);
  addPane(toX(82), toY(19.5), toZ(PLAN_C + 1), +(16 * VS).toFixed(4), +(12 * VS).toFixed(4), 0);

  // 2F amber-lit iron-grated catwalk windows
  const f2Y = toY(58);
  const f2H = +(12 * VS).toFixed(4);
  addPane(toX(61), f2Y, toZ(PLAN_D - 1), +(14 * VS).toFixed(4), f2H, 0);
  addPane(toX(95), f2Y, toZ(PLAN_D - 1), +(14 * VS).toFixed(4), f2H, 0);
  addPane(toX(70), f2Y, toZ(PLAN_C + 1), +(16 * VS).toFixed(4), f2H, 0);
  addPane(toX(99), f2Y, toZ(PLAN_C + 1), +(14 * VS).toFixed(4), f2H, 0);
  addPane(toX(PLAN_A + 1), f2Y, toZ(60), +(16 * VS).toFixed(4), f2H, Math.PI * 0.5);
  addPane(toX(PLAN_B - 1), f2Y, toZ(60), +(16 * VS).toFixed(4), f2H, Math.PI * 0.5);

  // Raised roof monitor clerestory amber panes
  addPane(toX(MID_X), toY(108), toZ(67), +(54 * VS).toFixed(4), +(6 * VS).toFixed(4), 0, 0xffc878);
  addPane(toX(MID_X), toY(108), toZ(53), +(54 * VS).toFixed(4), +(6 * VS).toFixed(4), 0, 0xffc878);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    // Heavy Duergar mining guild banners flanking South upper facade
    Object.freeze({
      name: 'duergar_mining_banner_south_west',
      position: Object.freeze([toX(36), toY(58), toZ(PLAN_D + 1.2)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerRust,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 0.3,
    }),
    Object.freeze({
      name: 'duergar_mining_banner_south_east',
      position: Object.freeze([toX(120), toY(58), toZ(PLAN_D + 1.2)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerRust,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 1.4,
    }),
    // Freight dust-curtain strips above West & East rail portals
    Object.freeze({
      name: 'west_rail_portal_dust_valance',
      position: Object.freeze([toX(PLAN_A - 0.8), toY(27.5), toZ(86)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(4 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerAsh,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.7,
      phase: 0.7,
    }),
    Object.freeze({
      name: 'east_rail_portal_dust_valance',
      position: Object.freeze([toX(PLAN_B + 0.8), toY(27.5), toZ(86)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(4 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerAsh,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.7,
      phase: 2.0,
    }),
  ]);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });

  buildRailBayAndGantry(g, isLod1);
  buildDepotInterior1F(g, isLod1);
  buildUpperCatwalkAndRoof(g, isLod1);
  buildStoveAndFlue(g, isLod1);
  buildSwitchbackStair(g, isLod1);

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
  handle.paletteAccentHex = shadeColorHex(PAL.bronzeTrim, 1.0);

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
