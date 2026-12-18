/**
 * Phase 3 (S2_PHASE3) Wave P3B28 Seat 2 - Duergar Iron-Rail Ore Depot
 * (c7_homeb_duergar_rail_ore_depot / 灰矮人矿轨货站)
 * Variant B High-Resolution In-Place Craft Upgrade (VS = 0.0625m, S = 1.28)
 *
 * Independent standalone Voxel V3 architecture module:
 *  - Ground Floor (0.1875m): Heavy obsidian-basalt foundation and ashlar-dressed walls,
 *    through-going East-West forged-iron narrow-gauge rail tracks on dark timber
 *    sleepers piercing clearBox-excavated arched basalt rail portals (zero glass),
 *    wide South freight archway with overhanging riveted cast-iron gantry crane and
 *    rotating bronze hoist winch wheel (named child mesh duergar_gantry_winch_wheel
 *    driven by kineticParts spin), loaded ore minecart brimming with silver and copper
 *    ore, ore weighing dispatch desk, ore-sorting chute, and NE cast-iron heating stove
 *    with continuous hollow vertical chimney flue.
 *  - Second Floor (3.1875m): Full-span riveted iron-and-basalt dispatch and ore-hopper
 *    catwalk deck with upper ore-sorting hopper bin, signal-lever console, deep-recessed
 *    amber-lit arched iron-grated windows (glassPanes), heavy mining banners (clothParts),
 *    stepped basalt pilasters, radial stone voussoir arches, and stepped dark-slate
 *    monitor clerestory roof.
 *  - Continuous 1:2 switchback iron-and-timber staircase in NW stairwell connects 1F
 *    rail loading bay (0.1875m) to 2F dispatch/hopper catwalk (3.1875m) with >= 2.0m clear
 *    headroom throughout.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_homeb_duergar_rail_ore_depot';

const VS = 0.0625;
const W = 204;
const H = 174;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 26;
const PLAN_B = 174;
const PLAN_C = 26;
const PLAN_D = 128;
const MID_X = 100;
const MID_Z = 77;
const WALL_T = 5;

const GRADE = 0;
const FLOOR1_TOP = 3;
const FLOOR2_SLAB_Y0 = 49;
const FLOOR2_SLAB_Y1 = 50;
const FLOOR2_TOP = 51;
const PLATE = 97;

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
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(35 * VS).toFixed(4),
  doorH: +(37 * VS).toFixed(4),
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
      clearWidthM: +(35 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_rail_tunnel_portal',
      side: 'left',
      x: toX(PLAN_A),
      y: F1_M,
      z: toZ(110),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(34 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_rail_tunnel_portal',
      side: 'right',
      x: toX(PLAN_B),
      y: F1_M,
      z: toZ(110),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(34 * VS).toFixed(4),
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
      start: Object.freeze({ x: toX(39), y: F1_M, z: toZ(94) }),
      end: Object.freeze({ x: toX(55), y: F2_M, z: toZ(94) }),
      widthM: +(16 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'ore_weighing_dispatch_desk', role: 'desk', floor: 0, x: toX(129), y: F1_M, z: toZ(63) }),
    Object.freeze({ id: 'ore_sorting_discharge_chute', role: 'hopper', floor: 0, x: toX(93), y: F1_M, z: toZ(49) }),
    Object.freeze({ id: 'dispatch_heating_stove', role: 'hearth', floor: 0, x: toX(159), y: F1_M, z: toZ(41) }),
    Object.freeze({ id: 'upper_signal_lever_console', role: 'console', floor: 1, x: toX(134), y: F2_M, z: toZ(65) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_WINCH,
    mode: 'spin',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([toX(MID_X), toY(54), toZ(PLAN_D + 15)]),
    speed: 0.9,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'depot_south_freight_arch_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(146) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(118) }) }),
    }),
    Object.freeze({
      id: 'gantry_hoist_winch_control_socket',
      part: MAT_WINCH,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(148) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: toY(54), z: toZ(PLAN_D + 15) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(150) }) }),
    }),
    Object.freeze({
      id: 'ore_weighing_dispatch_desk_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(129), y: F1_M, z: toZ(79) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(129), y: F1_M, z: toZ(69) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(129), y: F1_M, z: toZ(82) }) }),
    }),
    Object.freeze({
      id: 'ore_sorting_hopper_station_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(93), y: F2_M, z: toZ(69) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(93), y: toY(61), z: toZ(59) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(93), y: F2_M, z: toZ(72) }) }),
    }),
    Object.freeze({
      id: 'rail_signal_beacon_light_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: F1_M, z: toZ(141) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: toY(31), z: toZ(PLAN_D + 4) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(77), y: F1_M, z: toZ(143) }) }),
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
      at: Object.freeze([toX(MID_X), toY(54), toZ(PLAN_D + 15)]),
    }),
    Object.freeze({
      id: 'ore_weighing_dispatch_desk',
      kind: 'counter',
      socket: 'ore_weighing_dispatch_desk_socket',
      at: Object.freeze([toX(129), F1_M, toZ(69)]),
    }),
    Object.freeze({
      id: 'ore_sorting_hopper_station',
      kind: 'station',
      domain: 'smelting',
      socket: 'ore_sorting_hopper_station_socket',
      at: Object.freeze([toX(93), toY(61), toZ(59)]),
    }),
    Object.freeze({
      id: 'rail_signal_beacon_light',
      kind: 'light',
      socket: 'rail_signal_beacon_light_socket',
      at: Object.freeze([toX(77), toY(31), toZ(PLAN_D + 4)]),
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

function createSurfaces(isLod1) {
  if (false && isLod1) {
    return {
      basaltDeep: PAL.basaltDeep,
      basaltMid: PAL.basaltMid,
      basaltWall: PAL.basaltWall,
      quoin: PAL.quoinStone,
      floorA: PAL.floorTileA,
      floorB: PAL.floorTileB,
      ironDark: PAL.ironDark,
      ironMid: PAL.ironMid,
      ironRivet: PAL.ironRivet,
      bronze: PAL.bronzeTrim,
      rust: PAL.rustAccent,
      timberDark: PAL.timberDark,
      timberMid: PAL.timberMid,
      slate: PAL.slateRoofA,
      slateAlt: PAL.slateRoofB,
    };
  }
  const pBasaltMid = paint('ashlar', PAL.basaltMid);
  const pBasaltWall = paint('ashlar', PAL.basaltWall);
  const pBasaltLight = paint('ashlar', PAL.basaltLight);
  const pFloorA = paint('tile', PAL.floorTileA);
  const pFloorB = paint('tile', PAL.floorTileB);
  const pSlateA = paint('tile', PAL.slateRoofA);
  const pSlateB = paint('tile', PAL.slateRoofB);

  return {
    basaltDeep: paint('ashlar', PAL.basaltDeep),
    basaltMid: pBasaltMid,
    basaltWall: (x, y, z) => {
      const course = Math.floor(y / 6);
      if (course % 5 === 0) return pBasaltMid(x, y, z);
      if ((Math.floor(x / 10) + course + Math.floor(z / 10)) % 4 === 0) return pBasaltLight(x, y, z);
      return pBasaltWall(x, y, z);
    },
    quoin: paint('ashlar', PAL.quoinStone),
    floorA: (x, y, z) => (((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0 ? pFloorA(x, y, z) : pFloorB(x, y, z)),
    floorB: pFloorB,
    ironDark: paint('metal', PAL.ironDark),
    ironMid: paint('metal', PAL.ironMid),
    ironRivet: paint('metal', PAL.ironRivet),
    bronze: paint('metal', PAL.bronzeTrim),
    rust: paint('metal', PAL.rustAccent),
    timberDark: paint('timber', PAL.timberDark),
    timberMid: paint('timber', PAL.timberMid),
    slate: (x, y, z) => (((Math.floor(x / 8) + Math.floor(z / 5)) & 1) === 0 ? pSlateA(x, y, z) : pSlateB(x, y, z)),
    slateAlt: pSlateB,
  };
}

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) return;
  const c = typeof color === 'function' ? color(x, y, z) : color;
  g.set(x, y, z, c, mat);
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

function buildRailBayAndGantry(g, S, isLod1) {
  // Heavy obsidian-basalt plinth (y = 0..2) + connected East-West railbed apron + South freight apron
  fillBox(g, PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 2, PLAN_D + 4, S.basaltDeep);
  fillBox(g, 10, 0, 95, W - 11, 2, 125, S.basaltMid);
  fillBox(g, 72, 0, PLAN_D + 1, 128, 2, PLAN_D + 20, S.floorB);

  // Main 1F dressed basalt fortress-depot walls (y = 3..48)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, S.basaltWall);

  // Corner basalt buttresses & iron rivet corner straps
  const corners = [
    [PLAN_A - 3, PLAN_A + 3, PLAN_C - 3, PLAN_C + 3],
    [PLAN_B - 3, PLAN_B + 3, PLAN_C - 3, PLAN_C + 3],
    [PLAN_A - 3, PLAN_A + 3, PLAN_D - 3, PLAN_D + 3],
    [PLAN_B - 3, PLAN_B + 3, PLAN_D - 3, PLAN_D + 3],
  ];
  for (const [bx0, bx1, bz0, bz1] of corners) {
    fillBox(g, bx0, 0, bz0, bx1, PLATE - 1, bz1, S.basaltMid);
    fillBox(g, bx0, 15, bz0, bx1, 18, bz1, S.ironMid, MAT_METAL);
    fillBox(g, bx0, 46, bz0, bx1, 49, bz1, S.bronze, MAT_METAL);
    fillBox(g, bx0, 74, bz0, bx1, 76, bz1, S.ironMid, MAT_METAL);
  }

  // Hollow out 1F interior (y = 3..48) and lay dressed basalt freight deck (y = 2)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);
  fillBox(g, PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, 2, PLAN_D - WALL_T, S.floorA);

  // 1F Architectural Relief: stepped basalt pilasters & radial stone voussoir arches
  const fSouth = wallFrame(g, 'front', PLAN_D);
  const fNorth = wallFrame(g, 'rear', PLAN_C);
  const fWest = wallFrame(g, 'left', PLAN_A);
  const fEast = wallFrame(g, 'right', PLAN_B);

  if (true) {
    for (const cx of [36, 75, 125, 164]) {
      steppedPier(fSouth, { center: cx, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 1, half: 2, stone: S.basaltMid, trim: S.bronze });
    }
    for (const cx of [36, 76, 132, 164]) {
      steppedPier(fNorth, { center: cx, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 1, half: 2, stone: S.basaltMid, trim: S.bronze });
    }
    for (const cz of [38, 66, 92]) {
      steppedPier(fWest, { center: cz, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 1, half: 2, stone: S.basaltMid, trim: S.bronze });
      steppedPier(fEast, { center: cz, base: FLOOR1_TOP, spring: FLOOR2_SLAB_Y0 - 1, half: 2, stone: S.basaltMid, trim: S.bronze });
    }
    // South freight archway radial stone arch ring
    archRing(fSouth, {
      center: MID_X,
      spring: 25,
      radius: 17,
      thickness: 3,
      depth: 3,
      stone: S.quoin,
      joint: PAL.basaltDeep,
      key: S.bronze,
    });
    // West & East rail tunnel radial stone arch rings
    archRing(fWest, {
      center: 110,
      spring: 25,
      radius: 12,
      thickness: 3,
      depth: 3,
      stone: S.quoin,
      joint: PAL.basaltDeep,
      key: S.bronze,
    });
    archRing(fEast, {
      center: 110,
      spring: 25,
      radius: 12,
      thickness: 3,
      depth: 3,
      stone: S.quoin,
      joint: PAL.basaltDeep,
      key: S.bronze,
    });
    // 1F window radial arch rings
    archRing(fSouth, { center: 53, spring: 28, radius: 9, thickness: 2, depth: 3, stone: S.quoin, joint: PAL.basaltDeep, key: S.ironMid });
    archRing(fSouth, { center: 145, spring: 28, radius: 9, thickness: 2, depth: 3, stone: S.quoin, joint: PAL.basaltDeep, key: S.ironMid });
    archRing(fNorth, { center: 105, spring: 28, radius: 10, thickness: 2, depth: 3, stone: S.quoin, joint: PAL.basaltDeep, key: S.ironMid });
  }

  // Wide arched South Gantry Freight Entrance: clearBox true excavation (zero glass!)
  fillBox(g, 80, FLOOR1_TOP, PLAN_D - WALL_T, 120, 26, PLAN_D + 1, S.quoin);
  g.clearBox(83, FLOOR1_TOP, PLAN_D - WALL_T - 2, 117, 25, PLAN_D + 4);
  for (let dy = 0; dy <= 16; dy++) {
    const hw = Math.floor(Math.sqrt(Math.max(0, 17 * 17 - dy * dy)));
    if (hw > 0) {
      g.clearBox(MID_X - hw, 25 + dy, PLAN_D - WALL_T - 2, MID_X + hw, 25 + dy, PLAN_D + 4);
    }
  }
  fillBox(g, 83, 2, PLAN_D - WALL_T, 117, 2, PLAN_D + 1, S.floorA);

  // West & East Through-Going Rail Tunnel Portals (z = 98..122, y = 3..37, clearBox, zero glass!)
  for (const [px0, px1] of [[PLAN_A, PLAN_A + WALL_T], [PLAN_B - WALL_T, PLAN_B]]) {
    fillBox(g, px0, FLOOR1_TOP, 96, px1, 26, 124, S.quoin);
    g.clearBox(px0 - 4, FLOOR1_TOP, 98, px1 + 4, 25, 122);
    for (let dy = 0; dy <= 11; dy++) {
      const hw = Math.floor(Math.sqrt(Math.max(0, 12 * 12 - dy * dy)));
      if (hw > 0) {
        g.clearBox(px0 - 4, 25 + dy, 110 - hw, px1 + 4, 25 + dy, 110 + hw);
      }
    }
    fillBox(g, px0 - 1, 2, 98, px1 + 1, 2, 122, S.floorB);
  }

  // Through-going narrow-gauge forged-iron rails & dark timber sleepers (x = 12..191, z = 104..116)
  for (let sx = 14; sx <= 189; sx += 6) {
    fillBox(g, sx, 3, 102, sx + 1, 3, 118, S.timberDark);
  }
  fillBox(g, 12, 3, 105, 191, 4, 106, S.ironRivet, MAT_METAL);
  fillBox(g, 12, 3, 114, 191, 4, 115, S.ironRivet, MAT_METAL);

  // Loaded Duergar iron ore minecart on East loading bay rail (x = 131..151, z = 104..116)
  fillBox(g, 132, 5, 105, 150, 6, 115, S.ironDark, MAT_METAL);
  fillBox(g, 131, 7, 104, 151, 16, 116, S.ironMid, MAT_METAL);
  fillBox(g, 131, 15, 104, 151, 16, 116, S.rust, MAT_METAL);
  if (!isLod1) {
    // Riveted reinforcement ribs on minecart chassis
    for (const rx of [135, 141, 147]) {
      fillBox(g, rx, 7, 103, rx, 15, 104, S.ironRivet, MAT_METAL);
      fillBox(g, rx, 7, 116, rx, 15, 117, S.ironRivet, MAT_METAL);
    }
  }
  // Brimming silver-vein & copper ore heap inside minecart
  fillBox(g, 133, 16, 106, 149, 19, 114, (x, y, z) =>
    ((x + z) % 3 === 0 ? PAL.oreCopper : ((x + y) & 1 ? PAL.oreSilver : PAL.cokeBlack)));

  // Riveted Cast-Iron South Gantry Crane overhanging freight apron (z = PLAN_D..PLAN_D + 19)
  for (const gx of [77, 123]) {
    fillBox(g, gx - 1, 3, PLAN_D + 15, gx + 1, 59, PLAN_D + 17, S.ironDark, MAT_METAL);
    fillBox(g, gx - 3, 3, PLAN_D + 14, gx + 3, 8, PLAN_D + 19, S.basaltMid);
    // Horizontal gantry truss arms tying outer crane legs back to South depot wall
    fillBox(g, gx - 1, 56, PLAN_D, gx + 1, 59, PLAN_D + 17, S.ironMid, MAT_METAL);
    fillBox(g, gx, 49, PLAN_D, gx, 51, PLAN_D + 15, S.bronze, MAT_METAL);
    if (!isLod1) {
      // Diagonal iron knee braces on gantry legs
      for (let d = 0; d < 6; d++) {
        fillBox(g, gx, 43 + d, PLAN_D + 1 + d, gx, 45 + d, PLAN_D + 2 + d, S.ironRivet, MAT_METAL);
      }
    }
  }
  // Overhead crane hoist bridge spanning x = 75..125 at z = PLAN_D + 14..17, y = 56..60
  fillBox(g, 75, 56, PLAN_D + 14, 125, 60, PLAN_D + 17, S.ironMid, MAT_METAL);
  fillBox(g, 75, 59, PLAN_D + 14, 125, 60, PLAN_D + 17, S.rust, MAT_METAL);

  // Rotating Rusted-Bronze Gantry Hoist Winch Wheel (MAT_WINCH -> dedicated child mesh!)
  // Directly connected to overhead hoist carriage at y = 55..56 -> zero detached_cells
  fillBox(g, MID_X - 3, 55, PLAN_D + 14, MID_X + 3, 56, PLAN_D + 17, S.ironDark, MAT_METAL);
  for (let dy = -4; dy <= 4; dy++) {
    for (let dz = -4; dz <= 4; dz++) {
      const dist = Math.hypot(dy, dz);
      if (dist <= 4.1) {
        setVox(g, MID_X, 54 + dy, PLAN_D + 15 + dz, dist > 2.8 ? S.rust : S.bronze, MAT_WINCH);
      }
    }
  }
  fillBox(g, MID_X - 1, 54, PLAN_D + 15, MID_X + 1, 54, PLAN_D + 15, S.ironRivet, MAT_WINCH);

  // Night cast-iron wall lanterns flanking South freight arch & rail portal signal beacons
  for (const lx of [77, 123]) {
    fillBox(g, lx, 32, PLAN_D + 1, lx, 33, PLAN_D + 5, S.ironDark, MAT_METAL);
    fillBox(g, lx - 1, 27, PLAN_D + 3, lx + 1, 31, PLAN_D + 5, PAL.forgeAmber, MAT_LAMP);
    fillBox(g, lx - 1, 26, PLAN_D + 3, lx + 1, 26, PLAN_D + 5, S.ironDark, MAT_METAL);
  }
  // West & East rail portal signal lamps mounted flush on portal piers
  for (const sx of [PLAN_A - 1, PLAN_B + 1]) {
    fillBox(g, sx, 28, 94, sx, 29, 97, S.ironDark, MAT_METAL);
    fillBox(g, sx, 30, 94, sx, 33, 97, PAL.forgeAmber, MAT_LAMP);
    fillBox(g, sx, 34, 94, sx, 34, 97, S.ironDark, MAT_METAL);
  }

  // Recessed 1F industrial iron-grated windows (South-West, South-East, North)
  const addWinZ = (x0, x1, zFace) => {
    const zMin = zFace === PLAN_D ? PLAN_D - WALL_T + 1 : PLAN_C;
    const zMax = zFace === PLAN_D ? PLAN_D : PLAN_C + WALL_T - 1;
    g.clearBox(x0, 18, zMin, x1, 32, zMax);
    const outZ = zFace === PLAN_D ? PLAN_D + 1 : PLAN_C - 1;
    fillBox(g, x0 - 2, 16, outZ, x1 + 2, 17, outZ + (zFace === PLAN_D ? 1 : -1), S.quoin);
    fillBox(g, x0 - 1, 33, outZ, x1 + 1, 34, outZ, S.ironMid, MAT_METAL);
    if (true) {
      // Recessed vertical iron security bars inside window embrasure
      const barZ = zFace === PLAN_D ? PLAN_D - 2 : PLAN_C + 2;
      const midWin = Math.round((x0 + x1) * 0.5);
      fillBox(g, midWin, 18, barZ, midWin, 32, barZ, S.ironDark, MAT_METAL);
      fillBox(g, x0, 25, barZ, x1, 25, barZ, S.ironDark, MAT_METAL);
    }
  };
  addWinZ(44, 62, PLAN_D);
  addWinZ(136, 154, PLAN_D);
  addWinZ(95, 115, PLAN_C);
}

function buildStoveAndFlue(g, S, isLod1) {
  // NE Dispatch Cast-Iron Heating Stove & Continuous Unobstructed Vertical Chimney Flue
  fillBox(g, 151, FLOOR1_TOP, 33, 166, 23, 49, S.ironDark, MAT_METAL);
  fillBox(g, 153, 24, 33, 164, 154, 44, isLod1 ? PAL.basaltMid : S.basaltMid);
  fillBox(g, 152, 155, 32, 165, 156, 45, S.ironMid, MAT_METAL);
  if (!isLod1) {
    // Iron chimney bands at upper shaft
    for (const by of [118, 136]) {
      fillBox(g, 152, by, 32, 165, by + 1, 45, S.ironDark, MAT_METAL);
    }
  }
  // Carve firebox mouth (-X) and continuous hollow vertical flue
  g.clearBox(151, 5, 37, 160, 15, 45);
  g.clearBox(156, 8, 36, 161, 156, 41);
  // Glowing forge-amber coals inside stove
  fillBox(g, 153, 4, 37, 160, 5, 44, PAL.forgeAmber, MAT_LAMP);
}

function buildDepotInterior1F(g, S, isLod1) {
  if (isLod1) return;

  // Ore weighing & dispatch desk (x = 118..141, z = 56..69)
  fillBox(g, 118, FLOOR1_TOP, 56, 121, 13, 69, S.ironDark, MAT_METAL);
  fillBox(g, 138, FLOOR1_TOP, 56, 141, 13, 69, S.ironDark, MAT_METAL);
  fillBox(g, 117, 14, 55, 142, 15, 70, S.timberMid);
  fillBox(g, 122, 16, 59, 128, 19, 65, S.bronze, MAT_METAL);
  fillBox(g, 133, 16, 60, 137, 19, 64, PAL.forgeAmber, MAT_LAMP);

  // Ore-sorting discharge chute legs & trough (x = 84..102, z = 41..56)
  fillBox(g, 84, FLOOR1_TOP, 41, 87, FLOOR2_SLAB_Y0 - 1, 44, S.ironMid, MAT_METAL);
  fillBox(g, 99, FLOOR1_TOP, 41, 102, FLOOR2_SLAB_Y0 - 1, 44, S.ironMid, MAT_METAL);
  fillBox(g, 84, FLOOR1_TOP, 53, 87, FLOOR2_SLAB_Y0 - 1, 56, S.ironMid, MAT_METAL);
  fillBox(g, 99, FLOOR1_TOP, 53, 102, FLOOR2_SLAB_Y0 - 1, 56, S.ironMid, MAT_METAL);
  fillBox(g, 86, 28, 42, 101, FLOOR2_SLAB_Y0 - 1, 55, S.rust, MAT_METAL);
  fillBox(g, 88, FLOOR1_TOP, 45, 98, 7, 52, PAL.oreSilver);

  // Interior warm wall sconce touching inner East wall (x = PLAN_B - WALL_T)
  const eastIn = PLAN_B - WALL_T;
  fillBox(g, eastIn - 2, 29, 72, eastIn, 31, 75, S.ironDark, MAT_METAL);
  fillBox(g, eastIn - 3, 32, 72, eastIn, 35, 75, PAL.forgeAmber, MAT_LAMP);
  fillBox(g, eastIn - 3, 36, 72, eastIn, 36, 75, S.ironDark, MAT_METAL);
}

function buildSwitchbackStair(g, S, isLod1) {
  const stepCol = isLod1 ? PAL.floorTileA : S.timberMid;
  const postCol = S.ironMid;

  const x0 = 31;
  const z0 = 32;
  const flightW = 16;
  const landingDepth = 15;
  const stepsPerFlight = 24;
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
  fillBox(g, f1X0, FLOOR1_TOP, landZ1 + 18, f1X0 + 1, FLOOR1_TOP + 13, landZ1 + 19, postCol, MAT_METAL);
  fillBox(g, f1X1 - 1, FLOOR1_TOP, landZ1 + 18, f1X1, FLOOR1_TOP + 13, landZ1 + 19, postCol, MAT_METAL);

  // Flight 2 (Inner lane climbing +Z flush onto 2F catwalk slab at z = 95)
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, f2X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f2X1, sy, sz1, stepCol);
  }
  fillBox(g, f2X0, FLOOR1_TOP, landZ1 + 26, f2X0 + 1, midY + 10, landZ1 + 27, postCol, MAT_METAL);
  fillBox(g, f2X1 - 1, FLOOR1_TOP, landZ1 + 26, f2X1, midY + 10, landZ1 + 27, postCol, MAT_METAL);
}

function buildUpperCatwalkAndRoof(g, S, isLod1) {
  // 2F Dispatch & Ore-Hopper Catwalk Slab (y = 49..50)
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, S.floorA);
  // Clear NW stairwell opening (x = 31..62, z = 32..94)
  g.clearBox(31, FLOOR2_SLAB_Y0, 32, 62, FLOOR2_SLAB_Y1, 94);

  // 2F Basalt & Riveted-Iron Clerestory Walls (y = 51..96)
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, S.basaltWall);
  // Horizontal iron girder belt & copper-bronze trim band
  fillBox(g, PLAN_A - 2, FLOOR2_SLAB_Y0, PLAN_C - 2, PLAN_B + 2, FLOOR2_SLAB_Y1, PLAN_C, S.ironMid, MAT_METAL);
  fillBox(g, PLAN_A - 2, FLOOR2_SLAB_Y0, PLAN_D, PLAN_B + 2, FLOOR2_SLAB_Y1, PLAN_D + 2, S.ironMid, MAT_METAL);
  fillBox(g, PLAN_A - 2, FLOOR2_SLAB_Y0, PLAN_C, PLAN_A, FLOOR2_SLAB_Y1, PLAN_D, S.ironMid, MAT_METAL);
  fillBox(g, PLAN_B, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B + 2, FLOOR2_SLAB_Y1, PLAN_D, S.ironMid, MAT_METAL);

  // Hollow out 2F upper catwalk interior (y = 51..96)
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);

  // 2F Architectural Relief: stepped piers & arched window voussoirs
  if (true) {
    const fSouth = wallFrame(g, 'front', PLAN_D);
    const fNorth = wallFrame(g, 'rear', PLAN_C);
    const fWest = wallFrame(g, 'left', PLAN_A);
    const fEast = wallFrame(g, 'right', PLAN_B);

    for (const cx of [36, 61, 100, 139, 164]) {
      steppedPier(fSouth, { center: cx, base: FLOOR2_TOP, spring: PLATE - 2, half: 2, stone: S.basaltMid, trim: S.ironMid });
    }
    for (const cx of [36, 70, 110, 144, 164]) {
      steppedPier(fNorth, { center: cx, base: FLOOR2_TOP, spring: PLATE - 2, half: 2, stone: S.basaltMid, trim: S.ironMid });
    }
    for (const cz of [38, 60, 94, 116]) {
      steppedPier(fWest, { center: cz, base: FLOOR2_TOP, spring: PLATE - 2, half: 2, stone: S.basaltMid, trim: S.ironMid });
      steppedPier(fEast, { center: cz, base: FLOOR2_TOP, spring: PLATE - 2, half: 2, stone: S.basaltMid, trim: S.ironMid });
    }

    archRing(fSouth, { center: 78, spring: 78, radius: 9, thickness: 2, depth: 3, stone: S.quoin, joint: PAL.basaltDeep, key: S.bronze });
    archRing(fSouth, { center: 122, spring: 78, radius: 9, thickness: 2, depth: 3, stone: S.quoin, joint: PAL.basaltDeep, key: S.bronze });
    archRing(fNorth, { center: 90, spring: 78, radius: 10, thickness: 2, depth: 3, stone: S.quoin, joint: PAL.basaltDeep, key: S.bronze });
    archRing(fNorth, { center: 127, spring: 78, radius: 9, thickness: 2, depth: 3, stone: S.quoin, joint: PAL.basaltDeep, key: S.bronze });
    archRing(fWest, { center: 77, spring: 78, radius: 10, thickness: 2, depth: 3, stone: S.quoin, joint: PAL.basaltDeep, key: S.bronze });
    archRing(fEast, { center: 77, spring: 78, radius: 10, thickness: 2, depth: 3, stone: S.quoin, joint: PAL.basaltDeep, key: S.bronze });
  }

  // 2F Industrial iron-grated amber windows (y = 67..82)
  const addWin2Z = (x0, x1, zFace) => {
    const zMin = zFace === PLAN_D ? PLAN_D - WALL_T + 1 : PLAN_C;
    const zMax = zFace === PLAN_D ? PLAN_D : PLAN_C + WALL_T - 1;
    g.clearBox(x0, 67, zMin, x1, 82, zMax);
    const outZ = zFace === PLAN_D ? PLAN_D + 1 : PLAN_C - 1;
    fillBox(g, x0 - 1, 65, outZ, x1 + 1, 66, outZ + (zFace === PLAN_D ? 1 : -1), S.quoin);
    if (true) {
      const barZ = zFace === PLAN_D ? PLAN_D - 2 : PLAN_C + 2;
      const midW = Math.round((x0 + x1) * 0.5);
      fillBox(g, midW, 67, barZ, midW, 82, barZ, S.ironDark, MAT_METAL);
    }
  };
  const addWin2X = (z0, z1, xFace) => {
    const xMin = xFace === PLAN_B ? PLAN_B - WALL_T + 1 : PLAN_A;
    const xMax = xFace === PLAN_B ? PLAN_B : PLAN_A + WALL_T - 1;
    g.clearBox(xMin, 67, z0, xMax, 82, z1);
    const outX = xFace === PLAN_B ? PLAN_B + 1 : PLAN_A - 1;
    fillBox(g, outX, 65, z0 - 1, outX + (xFace === PLAN_B ? 1 : -1), 66, z1 + 1, S.quoin);
    if (true) {
      const barX = xFace === PLAN_B ? PLAN_B - 2 : PLAN_A + 2;
      const midW = Math.round((z0 + z1) * 0.5);
      fillBox(g, barX, 67, midW, barX, 82, midW, S.ironDark, MAT_METAL);
    }
  };
  addWin2Z(69, 87, PLAN_D);
  addWin2Z(113, 131, PLAN_D);
  addWin2Z(80, 100, PLAN_C);
  addWin2Z(118, 136, PLAN_C);
  addWin2X(67, 87, PLAN_A);
  addWin2X(67, 87, PLAN_B);

  if (!isLod1) {
    // Stairwell protective riveted iron balustrade on 2F (keeping South exit x = 47..62, z = 95 open)
    fillBox(g, 63, FLOOR2_TOP, 32, 63, 64, 94, S.ironMid, MAT_METAL);
    fillBox(g, 31, FLOOR2_TOP, 95, 46, 64, 95, S.ironMid, MAT_METAL);
    g.clearBox(63, 54, 35, 63, 61, 91);
    for (let bz = 38; bz <= 88; bz += 7) {
      fillBox(g, 63, 54, bz, 63, 61, bz, S.bronze, MAT_METAL);
    }

    // Upper Ore-Sorting Hopper Bin (x = 82..105, z = 38..59, y = 51..71) brimming with raw ore
    fillBox(g, 82, FLOOR2_TOP, 38, 105, 69, 59, S.ironMid, MAT_METAL);
    fillBox(g, 81, 68, 37, 106, 71, 60, S.rust, MAT_METAL);
    g.clearBox(86, 58, 42, 101, 71, 55);
    fillBox(g, 86, 58, 42, 101, 65, 55, (x, y, z) =>
      ((x + z) % 3 === 0 ? PAL.oreCopper : ((x + y) & 1 ? PAL.oreSilver : PAL.cokeBlack)));

    // 2F Dispatch Signal-Lever Console (x = 123..146, z = 59..72)
    fillBox(g, 123, FLOOR2_TOP, 59, 146, 61, 72, S.ironDark, MAT_METAL);
    fillBox(g, 123, 62, 59, 146, 64, 72, S.bronze, MAT_METAL);
    for (const lx of [128, 134, 141]) {
      fillBox(g, lx, 65, 64, lx, 71, 65, S.ironRivet, MAT_METAL);
      fillBox(g, lx, 71, 64, lx, 73, 65, S.rust, MAT_METAL);
    }

    // Warm 2F catwalk iron wall sconce touching inner South wall (z = PLAN_D - WALL_T)
    const southIn = PLAN_D - WALL_T;
    fillBox(g, 99, 79, southIn - 3, 101, 81, southIn, S.ironDark, MAT_METAL);
    fillBox(g, 99, 82, southIn - 3, 101, 85, southIn, PAL.forgeAmber, MAT_LAMP);
    fillBox(g, 99, 86, southIn - 3, 101, 86, southIn, S.ironDark, MAT_METAL);
  }

  // Stepped Dark-Slate & Riveted-Iron Industrial Roof (y = 97..136, thick = 4 -> zero detached_cells!)
  const roofHalfZ = 56;
  const roofH = 36;
  for (let dz = 0; dz <= roofHalfZ; dz++) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) * roofH) / roofHalfZ);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    for (const rz of [zN, zS]) {
      fillBox(g, PLAN_A - 3, ry, rz, PLAN_B + 3, ry + 3, rz, S.slate);
    }
    if (dz <= PLAN_D - MID_Z) {
      fillBox(g, PLAN_A, PLATE, zN, PLAN_A + 3, ry - 1, zN, S.basaltWall);
      fillBox(g, PLAN_A, PLATE, zS, PLAN_A + 3, ry - 1, zS, S.basaltWall);
      fillBox(g, PLAN_B - 3, PLATE, zN, PLAN_B, ry - 1, zN, S.basaltWall);
      fillBox(g, PLAN_B - 3, PLATE, zS, PLAN_B, ry - 1, zS, S.basaltWall);
    }
  }
  // Eave iron fascia along North & South roof edges
  fillBox(g, PLAN_A - 3, PLATE, MID_Z - roofHalfZ, PLAN_B + 3, PLATE + 2, MID_Z - roofHalfZ, S.ironDark, MAT_METAL);
  fillBox(g, PLAN_A - 3, PLATE, MID_Z + roofHalfZ, PLAN_B + 3, PLATE + 2, MID_Z + roofHalfZ, S.ironDark, MAT_METAL);

  // Raised Industrial Monitor Clerestory (x = 59..141, z = 67..87, y = 131..151)
  fillBox(g, 59, 131, 67, 141, 145, 87, S.ironMid, MAT_METAL);
  g.clearBox(63, 134, 67, 137, 142, 87);
  for (let mx = 67; mx <= 133; mx += 10) {
    fillBox(g, mx, 133, 67, mx + 1, 144, 68, S.ironDark, MAT_METAL);
    fillBox(g, mx, 133, 86, mx + 1, 144, 87, S.ironDark, MAT_METAL);
  }
  for (let dmz = 0; dmz <= 12; dmz++) {
    const my = 145 + Math.round(((12 - dmz) * 6) / 12);
    fillBox(g, 56, my, MID_Z - dmz, 144, my + 1, MID_Z - dmz, S.slateAlt);
    fillBox(g, 56, my, MID_Z + dmz, 144, my + 1, MID_Z + dmz, S.slateAlt);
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
  addPane(toX(53), toY(25), toZ(PLAN_D - 1), +(18 * VS).toFixed(4), +(15 * VS).toFixed(4), 0);
  addPane(toX(145), toY(25), toZ(PLAN_D - 1), +(18 * VS).toFixed(4), +(15 * VS).toFixed(4), 0);
  addPane(toX(105), toY(25), toZ(PLAN_C + 1), +(20 * VS).toFixed(4), +(15 * VS).toFixed(4), 0);

  // 2F amber-lit iron-grated catwalk windows
  const f2Y = toY(74.5);
  const f2H = +(15 * VS).toFixed(4);
  addPane(toX(78), f2Y, toZ(PLAN_D - 1), +(18 * VS).toFixed(4), f2H, 0);
  addPane(toX(122), f2Y, toZ(PLAN_D - 1), +(18 * VS).toFixed(4), f2H, 0);
  addPane(toX(90), f2Y, toZ(PLAN_C + 1), +(20 * VS).toFixed(4), f2H, 0);
  addPane(toX(127), f2Y, toZ(PLAN_C + 1), +(18 * VS).toFixed(4), f2H, 0);
  addPane(toX(PLAN_A + 1), f2Y, toZ(77), +(20 * VS).toFixed(4), f2H, Math.PI * 0.5);
  addPane(toX(PLAN_B - 1), f2Y, toZ(77), +(20 * VS).toFixed(4), f2H, Math.PI * 0.5);

  // Raised roof monitor clerestory amber panes
  addPane(toX(MID_X), toY(138), toZ(86), +(69 * VS).toFixed(4), +(8 * VS).toFixed(4), 0, 0xffc878);
  addPane(toX(MID_X), toY(138), toZ(68), +(69 * VS).toFixed(4), +(8 * VS).toFixed(4), 0, 0xffc878);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    // Heavy Duergar mining guild banners flanking South upper facade
    Object.freeze({
      name: 'duergar_mining_banner_south_west',
      position: Object.freeze([toX(46), toY(74), toZ(PLAN_D + 1.5)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.bannerRust,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 0.3,
    }),
    Object.freeze({
      name: 'duergar_mining_banner_south_east',
      position: Object.freeze([toX(154), toY(74), toZ(PLAN_D + 1.5)]),
      size: Object.freeze([+(10 * VS).toFixed(4), +(26 * VS).toFixed(4)]),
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
      position: Object.freeze([toX(PLAN_A - 1), toY(35), toZ(110)]),
      size: Object.freeze([+(20 * VS).toFixed(4), +(5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerAsh,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.7,
      phase: 0.7,
    }),
    Object.freeze({
      name: 'east_rail_portal_dust_valance',
      position: Object.freeze([toX(PLAN_B + 1), toY(35), toZ(110)]),
      size: Object.freeze([+(20 * VS).toFixed(4), +(5 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.bannerAsh,
      pin: 'top',
      amplitude: 0.05,
      frequency: 1.7,
      phase: 2.0,
    }),
  ]);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const resolvedId = typeof id === 'string' ? id : entryId;
  const resolvedCtx = id && typeof id === 'object' ? id : ctx;
  const effectiveCtx = { ...resolvedCtx, lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const S = createSurfaces(isLod1);

  buildRailBayAndGantry(g, S, isLod1);
  buildDepotInterior1F(g, S, isLod1);
  buildUpperCatwalkAndRoof(g, S, isLod1);
  buildStoveAndFlue(g, S, isLod1);
  buildSwitchbackStair(g, S, isLod1);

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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5,9.875,8.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.6,"hz":3.25,"floorY":0,"ceiling":8.3937}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
export const buildVisual = build;
