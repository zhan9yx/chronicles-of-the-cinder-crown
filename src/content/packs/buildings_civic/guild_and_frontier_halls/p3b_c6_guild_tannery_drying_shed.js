/**
 * Session 5 Unified Standard (Variant B, 0.0625m / 6.25cm) In-Place Relief Upgrade:
 * Frontier Guild Tannery Drying Shed (`c6_guild_tannery_drying_shed` / 制革晾皮棚)
 *
 * Upgraded in place from 0.08m (S = 1.28x -> 0.0625m):
 *  - Preserves original silhouette, 2-story workshop + East lean-to drying shed
 *    layout, twin dry recessed stone tanning vats (`WATER_LAYOUT_V2`, zero baked
 *    water voxels), unobstructed South arched entry & East vat-yard doorway,
 *    continuous NW switchback timber staircase (`1F -> 2F`), glowing SE charcoal
 *    brazier with hollow continuous chimney flue, dedicated kinetic signboard
 *    (`tannery_guild_hide_sign`), 9 `glassPanes`, 5 `clothParts`, and 100% of
 *    named exports & socket/port IDs.
 *  - Surface craft via `paint()` from `VoxelV3SurfaceCraft.js` across stone
 *    plinth, ashlar workshop walls, lime plaster infill, dark oak framing,
 *    timber shingles, tanning vats, leather hides, and forged ironwork.
 *  - 6.25cm facade relief via `wallFrame`, `steppedPier`, and `archRing` from
 *    `ArchitecturalRelief.js`, plus exposed eave rafter tails (`endgrain`),
 *    molded sills, louvered cupola slats, and workshop interior furnishings.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_tannery_drying_shed';

const VS = 0.0625;
const W = 205;
const H = 190;
const D = 164;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;

const PLAN_A = 20;
const PLAN_B = 159;
const PLAN_C = 26;
const PLAN_D = 133;
const MID_X = 90;
const MID_Z = 79;
const WALL_T = 5;

const GRADE = 0;
const FLOOR1_TOP = 3;
const FLOOR2_SLAB_Y0 = 49;
const FLOOR2_SLAB_Y1 = 50;
const FLOOR2_TOP = 51;
const PLATE = 97;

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
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(29 * VS).toFixed(4),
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
      id: 'tannery_south_archway',
      side: 'front',
      x: toX(MID_X),
      y: F1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'tannery_east_vat_yard_door',
      side: 'right',
      x: toX(PLAN_B),
      y: F1_M,
      z: toZ(MID_Z),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(33 * VS).toFixed(4),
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
      start: Object.freeze({ x: toX(36), y: F1_M, z: toZ(95) }),
      end: Object.freeze({ x: toX(53), y: F2_M, z: toZ(95) }),
      widthM: +(17 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'fleshing_scraping_bench', role: 'workbench', floor: 0, x: toX(109), y: F1_M, z: toZ(73) }),
    Object.freeze({ id: 'tannin_barrel_rack', role: 'rack', floor: 0, x: toX(127), y: F1_M, z: toZ(36) }),
    Object.freeze({ id: 'charcoal_drying_brazier', role: 'hearth', floor: 0, x: toX(138), y: F1_M, z: toZ(113) }),
    Object.freeze({ id: 'loft_leather_grading_table', role: 'table', floor: 1, x: toX(87), y: F2_M, z: toZ(86) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toX(115), toY(40), toZ(PLAN_D + 6)]),
    amplitude: 0.16,
    speed: 1.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'tannery_south_arch_door_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(146) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(PLAN_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(MID_X), y: F1_M, z: toZ(118) }) }),
    }),
    Object.freeze({
      id: 'tannery_signboard_hinge_socket',
      part: MAT_SIGN,
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(115), y: F1_M, z: toZ(146) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(115), y: toY(35), z: toZ(PLAN_D + 6) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(115), y: F1_M, z: toZ(148) }) }),
    }),
    Object.freeze({
      id: 'fleshing_scraping_bench_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(109), y: F1_M, z: toZ(90) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(109), y: F1_M, z: toZ(79) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(109), y: F1_M, z: toZ(92) }) }),
    }),
    Object.freeze({
      id: 'lime_tanning_vat_water_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(161), y: F1_M, z: toZ(54) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(168), y: toY(12.2), z: toZ(54) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(160), y: F1_M, z: toZ(54) }) }),
    }),
    Object.freeze({
      id: 'workshop_charcoal_brazier_socket',
      approachLocal: Object.freeze({ position: Object.freeze({ x: toX(125), y: F1_M, z: toZ(113) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toX(133), y: toY(9), z: toZ(113) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toX(123), y: F1_M, z: toZ(113) }) }),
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
      at: Object.freeze([toX(115), toY(35), toZ(PLAN_D + 6)]),
    }),
    Object.freeze({
      id: 'fleshing_scraping_bench',
      kind: 'station',
      domain: 'leatherworking',
      socket: 'fleshing_scraping_bench_socket',
      at: Object.freeze([toX(109), F1_M, toZ(79)]),
    }),
    Object.freeze({
      id: 'lime_tanning_vat_water',
      kind: 'water',
      socket: 'lime_tanning_vat_water_socket',
      at: Object.freeze([toX(168), toY(12.2), toZ(54)]),
    }),
    Object.freeze({
      id: 'workshop_charcoal_brazier',
      kind: 'light',
      socket: 'workshop_charcoal_brazier_socket',
      at: Object.freeze([toX(133), toY(9), toZ(113)]),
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

function blockPaint(kind, baseHex, sx = 4, sy = 2, sz = 4, extra = null) {
  const fn = paint(kind, baseHex);
  return (x, y, z) => {
    const bx = Math.floor(x / sx) * sx;
    const by = Math.floor(y / sy) * sy;
    const bz = Math.floor(z / sz) * sz;
    let c = fn(bx, by, bz);
    if (extra) c = extra(c, x, y, z);
    return c;
  };
}

function createMaterials() {
  const groundDamp = (c, _x, y) => {
    if (y <= 7) return shadeColorHex(c, 0.84);
    if (y <= 15) return shadeColorHex(c, 0.92);
    return c;
  };
  const eaveShade = (c, _x, y) => {
    if (y >= PLATE - 9 && y <= PLATE) return shadeColorHex(c, 0.88);
    return c;
  };

  const stoneLightFn = blockPaint('ashlar', PAL.stoneLight, 6, 3, 4, groundDamp);
  const stoneDarkFn = blockPaint('ashlar', PAL.stoneDark, 6, 3, 4, groundDamp);

  return {
    plinth: blockPaint('ashlar', PAL.plinth, 6, 2, 6),
    stone: (x, y, z) => (((Math.floor(x / 8) + Math.floor(y / 5) + Math.floor(z / 8)) & 1) === 0
      ? stoneLightFn(x, y, z)
      : stoneDarkFn(x, y, z)),
    stoneDark: stoneDarkFn,
    trim: blockPaint('ashlar', PAL.trim, 4, 3, 4),
    plaster: blockPaint('plaster', PAL.plasterLight, 4, 4, 4, eaveShade),
    vatWall: blockPaint('ashlar', PAL.vatWall, 4, 3, 4, groundDamp),
    vatFloor: blockPaint('ashlar', PAL.vatFloor, 4, 2, 4),
    floorStone: blockPaint('ashlar', PAL.floorStone, 6, 2, 6),
    floorAlt: blockPaint('ashlar', PAL.floorAlt, 6, 2, 6),
    timberDark: blockPaint('timber', PAL.timberDark, 4, 5, 4),
    timberMid: blockPaint('timber', PAL.timberMid, 4, 4, 4),
    timberLight: blockPaint('timber', PAL.timberLight, 4, 4, 4),
    timberEnd: paint('endgrain', PAL.timberDark),
    shingleMain: blockPaint('tile', PAL.shingleMain, 6, 2, 4),
    shingleAlt: blockPaint('tile', PAL.shingleAlt, 6, 2, 4),
    leatherDark: blockPaint('fur', PAL.leatherDark, 2, 3, 2),
    leatherTan: blockPaint('fur', PAL.leatherTan, 2, 3, 2),
    leatherRaw: blockPaint('fur', PAL.leatherRaw, 2, 3, 2),
    iron: paint('metal', PAL.iron),
    steel: paint('metal', PAL.steel),
    copper: paint('metal', PAL.copper),
  };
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

function buildFoundationAndEastTanningYard(g, M, isLod1) {
  const floorChecker = (x, y, z) => (((Math.floor(x / 8) + Math.floor(z / 8)) & 1) === 0
    ? M.floorStone(x, y, z)
    : M.floorAlt(x, y, z));

  // Main workshop cut-stone foundation plinth (y = 0..2)
  fillBox(g, PLAN_A - 3, 0, PLAN_C - 3, PLAN_B + 3, 2, PLAN_D + 3, M.plinth);
  // Connected South courtyard stone apron supporting entrance steps and hide-stretching frames
  fillBox(g, 20, 0, PLAN_D + 1, 159, 0, PLAN_D + 17, M.floorAlt);
  fillBox(g, 69, 1, PLAN_D + 1, 110, 2, PLAN_D + 6, M.floorStone);

  // East side-yard open-air stone tanning vat platform (x = 160..192, z = 31..128, y = 0..2)
  fillBox(g, PLAN_B + 1, 0, 31, 192, 1, 128, M.plinth);
  fillBox(g, PLAN_B + 1, 2, 32, 191, 2, 127, floorChecker);

  // Twin recessed dry stone tanning vats (ZERO static water voxels -> 3D waterLayout v2!)
  for (const [vz0, vz1] of [[36, 72], [82, 118]]) {
    fillBox(g, 164, 3, vz0, 187, 14, vz1, M.vatWall);
    fillBox(g, 163, 13, vz0 - 1, 188, 14, vz1 + 1, M.trim);
    g.clearBox(168, 4, vz0 + 4, 183, 15, vz1 - 4);
    fillBox(g, 168, 3, vz0 + 4, 183, 3, vz1 - 4, M.vatFloor);
  }

  // Open-air heavy-timber East drying shed posts & sloped shingle lean-to roof
  for (const pz of [33, 79, 125]) {
    fillBox(g, 188, 3, pz - 2, 191, 46, pz + 2, M.timberDark);
    fillBox(g, 187, 3, pz - 3, 192, 7, pz + 3, M.plinth);
    // Transverse tie beam linking outer post to East main wall
    fillBox(g, PLAN_B, 44, pz - 1, 191, 46, pz + 1, M.timberDark);
  }
  // Longitudinal outer eave beam & projecting rafter ends
  fillBox(g, 188, 44, 32, 191, 46, 126, M.timberDark);
  for (let rz = 34; rz <= 124; rz += 10) {
    fillBox(g, 191, 44, rz, 194, 45, rz + 1, M.timberEnd);
  }
  // Sloped timber-shingle lean-to canopy spanning x = 159..195 (thick = 3 -> zero detached cells)
  for (let dx = 0; dx <= 36; dx++) {
    const rx = PLAN_B + dx;
    const ry = 56 - Math.floor((dx * 11) / 36);
    const roofFn = (x, y, z) => ((((Math.floor(x / 5) + Math.floor(z / 8)) & 1) === 0)
      ? M.shingleMain(x, y, z)
      : M.shingleAlt(x, y, z));
    fillBox(g, rx, ry, 29, rx, ry + 2, 129, roofFn);
  }

  // Front-West exterior hide-stretching timber racks seated on connected South apron (z = 142..144)
  for (const rx0 of [26, 46]) {
    fillBox(g, rx0, 1, 142, rx0 + 2, 31, 144, M.timberDark);
    fillBox(g, rx0 + 14, 1, 142, rx0 + 16, 31, 144, M.timberDark);
    fillBox(g, rx0 - 1, 28, 142, rx0 + 17, 30, 144, M.timberDark);
    fillBox(g, rx0, 15, 142, rx0 + 16, 17, 144, M.timberLight);
  }

  // Main 1F ashlar stone workshop walls (y = 3..48)
  fillBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB_Y0 - 1, PLAN_D, M.stone);
  // Hollow out 1F interior
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB_Y0 - 1, PLAN_D - WALL_T);
  fillBox(g, PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, 2, PLAN_D - WALL_T, floorChecker);

  // Molded stone stringcourse belt along FLOOR2_SLAB_Y0
  fillBox(g, PLAN_A - 1, FLOOR2_SLAB_Y0 - 1, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y0, PLAN_C + 1, M.trim);
  fillBox(g, PLAN_A - 1, FLOOR2_SLAB_Y0 - 1, PLAN_D - 1, PLAN_B + 1, FLOOR2_SLAB_Y0, PLAN_D + 1, M.trim);
  fillBox(g, PLAN_A - 1, FLOOR2_SLAB_Y0 - 1, PLAN_C - 1, PLAN_A + 1, FLOOR2_SLAB_Y0, PLAN_D + 1, M.trim);
  fillBox(g, PLAN_B - 1, FLOOR2_SLAB_Y0 - 1, PLAN_C - 1, PLAN_B + 1, FLOOR2_SLAB_Y0, PLAN_D + 1, M.trim);

  // =========================================================================
  // ARCHITECTURAL RELIEF: wallFrame, steppedPier & archRing (6.25cm)
  // =========================================================================
  const southStamp = wallFrame(g, 'front', PLAN_D);
  const northStamp = wallFrame(g, 'rear', PLAN_C);
  const westStamp = wallFrame(g, 'left', PLAN_A);
  const eastStamp = wallFrame(g, 'right', PLAN_B);

  // 1F Stepped Cut-Stone Corner & Bay Pilasters (spring - base = 44 >= 14)
  for (const px of [PLAN_A + 5, 66, 114, PLAN_B - 5]) {
    steppedPier(southStamp, {
      center: px,
      base: FLOOR1_TOP,
      spring: FLOOR2_SLAB_Y0 - 2,
      half: 3,
      stone: M.stoneDark,
      trim: M.trim,
    });
  }
  for (const px of [PLAN_A + 5, 68, 122, PLAN_B - 5]) {
    steppedPier(northStamp, {
      center: px,
      base: FLOOR1_TOP,
      spring: FLOOR2_SLAB_Y0 - 2,
      half: 3,
      stone: M.stoneDark,
      trim: M.trim,
    });
  }
  for (const pz of [PLAN_C + 5, PLAN_D - 5]) {
    steppedPier(westStamp, {
      center: pz,
      base: FLOOR1_TOP,
      spring: FLOOR2_SLAB_Y0 - 2,
      half: 3,
      stone: M.stoneDark,
      trim: M.trim,
    });
    steppedPier(eastStamp, {
      center: pz,
      base: FLOOR1_TOP,
      spring: FLOOR2_SLAB_Y0 - 2,
      half: 3,
      stone: M.stoneDark,
      trim: M.trim,
    });
  }

  // Sculpted Stone Arch Rings over South Main Portal, East Vat-Yard Door & 1F Windows
  archRing(southStamp, {
    center: MID_X,
    spring: 26,
    radius: 15,
    thickness: 3,
    depth: 3,
    stone: M.trim,
    joint: M.stoneDark,
    key: 'ashlar',
  });
  archRing(eastStamp, {
    center: MID_Z,
    spring: 24,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: M.trim,
    joint: M.stoneDark,
    key: 'ashlar',
  });
  archRing(westStamp, {
    center: 77,
    spring: 29,
    radius: 10,
    thickness: 2,
    depth: 2,
    stone: M.trim,
    joint: M.stoneDark,
    key: 'ashlar',
  });
  archRing(northStamp, {
    center: 97,
    spring: 29,
    radius: 10,
    thickness: 2,
    depth: 2,
    stone: M.trim,
    joint: M.stoneDark,
    key: 'ashlar',
  });

  // Wide arched South main workshop doorway: clearBox true excavation (zero glass!)
  fillBox(g, 72, FLOOR1_TOP, PLAN_D - WALL_T, 108, 42, PLAN_D + 1, M.trim);
  g.clearBox(75, FLOOR1_TOP, PLAN_D - WALL_T - 2, 104, 35, PLAN_D + 5);
  for (let y = 36; y <= 40; y++) {
    const inset = (y - 35) * 2;
    g.clearBox(75 + inset, y, PLAN_D - WALL_T - 2, 104 - inset, y, PLAN_D + 5);
  }
  fillBox(g, 75, 2, PLAN_D - WALL_T, 104, 2, PLAN_D, M.floorStone);

  // East side-yard access doorway linking 1F workshop to twin tanning vats (zero glass!)
  fillBox(g, PLAN_B - WALL_T, FLOOR1_TOP, 68, PLAN_B + 1, 37, 91, M.trim);
  g.clearBox(PLAN_B - WALL_T - 2, FLOOR1_TOP, 70, PLAN_B + 5, 35, 88);
  fillBox(g, PLAN_B - WALL_T, 2, 70, PLAN_B, 2, 88, M.floorStone);

  // Warm forged-iron workshop lanterns flanking South doorway
  for (const lx of [68, 111]) {
    fillBox(g, lx, 31, PLAN_D + 1, lx + 1, 32, PLAN_D + 5, M.iron, MAT_METAL);
    fillBox(g, lx - 1, 26, PLAN_D + 2, lx + 1, 30, PLAN_D + 5, PAL.lampWarm, MAT_LAMP);
    fillBox(g, lx - 1, 25, PLAN_D + 2, lx + 1, 25, PLAN_D + 5, M.iron, MAT_METAL);
  }

  // Swinging Tannery Guild Leather-Hide Signboard (MAT_SIGN -> dedicated child mesh!)
  // Mounted via iron bracket touching South wall at z = PLAN_D -> zero detached_cells
  fillBox(g, 115, 40, PLAN_D, 116, 41, PLAN_D + 9, M.iron, MAT_METAL);
  fillBox(g, 115, 37, PLAN_D + 4, 116, 39, PLAN_D + 4, M.iron, MAT_SIGN);
  fillBox(g, 115, 37, PLAN_D + 8, 116, 39, PLAN_D + 8, M.iron, MAT_SIGN);
  fillBox(g, 114, 29, PLAN_D + 3, 117, 36, PLAN_D + 9, M.leatherTan, MAT_SIGN);
  fillBox(g, 114, 31, PLAN_D + 4, 117, 35, PLAN_D + 8, M.leatherDark, MAT_SIGN);

  // Recessed 1F workshop louvered ventilation windows (South-East, West, North)
  const addWinZ = (x0, x1, zFace) => {
    const zMin = zFace === PLAN_D ? PLAN_D - WALL_T + 1 : PLAN_C;
    const zMax = zFace === PLAN_D ? PLAN_D : PLAN_C + WALL_T - 1;
    g.clearBox(x0, 18, zMin, x1, 32, zMax);
    const outZ = zFace === PLAN_D ? PLAN_D + 1 : PLAN_C - 1;
    fillBox(g, x0 - 2, 17, outZ, x1 + 2, 17, outZ + (zFace === PLAN_D ? 1 : -1), M.trim);
    fillBox(g, x0 - 2, 33, outZ, x1 + 2, 34, outZ, M.timberDark);
    if (!isLod1) {
      const mx = Math.floor((x0 + x1) * 0.5);
      fillBox(g, mx, 18, zFace === PLAN_D ? PLAN_D - 1 : PLAN_C + 1, mx, 32, zFace === PLAN_D ? PLAN_D - 1 : PLAN_C + 1, M.timberDark);
    }
  };
  const addWinX = (z0, z1, xFace) => {
    const xMin = xFace === PLAN_B ? PLAN_B - WALL_T + 1 : PLAN_A;
    const xMax = xFace === PLAN_B ? PLAN_B : PLAN_A + WALL_T - 1;
    g.clearBox(xMin, 18, z0, xMax, 32, z1);
    const outX = xFace === PLAN_B ? PLAN_B + 1 : PLAN_A - 1;
    fillBox(g, outX, 17, z0 - 2, outX + (xFace === PLAN_B ? 1 : -1), 17, z1 + 2, M.trim);
    fillBox(g, outX, 33, z0 - 2, outX, 34, z1 + 2, M.timberDark);
    if (!isLod1) {
      const mz = Math.floor((z0 + z1) * 0.5);
      fillBox(g, xFace === PLAN_B ? PLAN_B - 1 : PLAN_A + 1, 18, mz, xFace === PLAN_B ? PLAN_B - 1 : PLAN_A + 1, 32, mz, M.timberDark);
    }
  };
  addWinZ(125, 143, PLAN_D);
  addWinZ(87, 108, PLAN_C);
  addWinX(67, 87, PLAN_A);
}

function buildCharcoalBrazierAndFlue(g, M) {
  // SE corner charcoal drying hearth & continuous hollow masonry chimney flue
  fillBox(g, 138, FLOOR1_TOP, 105, 154, 23, 120, M.stoneDark);
  // Chimney shaft rising cleanly through 2F corner and roof up to y = 156
  fillBox(g, 143, 24, 108, 154, 156, 118, M.stoneDark);
  fillBox(g, 142, 157, 107, 155, 159, 119, M.trim);
  // Carve firebox mouth (-X) and continuous hollow vertical flue
  g.clearBox(138, 5, 109, 147, 17, 116);
  g.clearBox(146, 8, 110, 151, 159, 116);
  // Glowing charcoal embers at firebox floor
  fillBox(g, 141, 4, 110, 147, 5, 115, PAL.emberGlow, MAT_LAMP);
}

function buildWorkshopInterior(g, M, isLod1) {
  if (isLod1) return;

  // Sloped wooden fleshing beam & scraping workbench (x = 97..123, z = 69..79)
  fillBox(g, 97, FLOOR1_TOP, 69, 100, 13, 79, M.timberDark);
  fillBox(g, 120, FLOOR1_TOP, 69, 123, 13, 79, M.timberDark);
  fillBox(g, 96, 14, 68, 124, 15, 80, M.timberMid);
  // Draped hide on fleshing table & steel scraping knife
  fillBox(g, 100, 16, 70, 113, 16, 78, M.leatherRaw);
  fillBox(g, 115, 16, 72, 120, 16, 76, M.steel, MAT_METAL);

  // Bark-tannin & lime soaking barrel rack along North wall (x = 108..146, z = 32..41)
  fillBox(g, 108, FLOOR1_TOP, 32, 146, 5, 41, M.timberDark);
  for (const bx of [113, 127, 141]) {
    fillBox(g, bx - 4, 6, 33, bx + 4, 18, 40, M.timberMid);
    fillBox(g, bx - 4, 9, 33, bx + 4, 9, 40, M.iron, MAT_METAL);
    fillBox(g, bx - 4, 15, 33, bx + 4, 15, 40, M.iron, MAT_METAL);
  }

  // Interior warm wall lantern touching inner East wall (x = 154, z = 56..59)
  fillBox(g, 152, 29, 56, 154, 31, 59, M.iron, MAT_METAL);
  fillBox(g, 151, 32, 56, 154, 35, 59, PAL.lampWarm, MAT_LAMP);
  fillBox(g, 151, 36, 56, 154, 36, 59, M.iron, MAT_METAL);
}

function buildSwitchbackStair(g, M) {
  const x0 = 28;
  const z0 = 32;
  const flightW = 17;
  const landingDepth = 16;
  const stepsPerFlight = 24;
  const x1 = x0 + flightW * 2 - 1; // 61
  const f1X0 = x0;
  const f1X1 = x0 + flightW - 1; // 44
  const f2X0 = x0 + flightW; // 45
  const f2X1 = x1; // 61
  const landZ0 = z0; // 32
  const landZ1 = z0 + landingDepth - 1; // 47
  const midY = FLOOR1_TOP + stepsPerFlight - 1; // 26

  // Mid-landing platform supported by corner oak posts down to FLOOR1_TOP
  fillBox(g, x0, midY - 2, landZ0, x1, midY, landZ1, M.timberMid);
  for (const px of [x0, x1 - 1]) {
    for (const pz of [landZ0, landZ1 - 1]) {
      fillBox(g, px, FLOOR1_TOP, pz, px + 1, midY - 3, pz + 1, M.timberDark);
    }
  }

  // Flight 1 (West outer lane, climbing -Z)
  const runStartZ = landZ1 + stepsPerFlight * 2; // 95
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = FLOOR1_TOP + s;
    const sz1 = runStartZ - s * 2;
    const sz0 = sz1 - 1;
    fillBox(g, f1X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f1X1, sy, sz1, M.timberMid);
  }
  fillBox(g, f1X0, FLOOR1_TOP, landZ1 + 18, f1X0 + 1, FLOOR1_TOP + 13, landZ1 + 19, M.timberDark);
  fillBox(g, f1X1 - 1, FLOOR1_TOP, landZ1 + 18, f1X1, FLOOR1_TOP + 13, landZ1 + 19, M.timberDark);

  // Flight 2 (Inner lane, climbing +Z flush onto 2F slab at z = 96)
  for (let s = 0; s < stepsPerFlight; s++) {
    const sy = midY + 1 + s;
    const sz0 = landZ1 + 1 + s * 2;
    const sz1 = sz0 + 1;
    fillBox(g, f2X0, Math.max(FLOOR1_TOP, sy - 2), sz0, f2X1, sy, sz1, M.timberMid);
  }
  fillBox(g, f2X0, FLOOR1_TOP, landZ1 + 26, f2X0 + 1, midY + 10, landZ1 + 27, M.timberDark);
  fillBox(g, f2X1 - 1, FLOOR1_TOP, landZ1 + 26, f2X1, midY + 10, landZ1 + 27, M.timberDark);
}

function buildDryingLoftAndRoof(g, M, isLod1) {
  const plankFn = (x, y, z) => (((Math.floor(x / 8) & 1) === 0) ? M.timberMid(x, y, z) : M.timberLight(x, y, z));

  // Floor 2 timber slab (y = 49..50)
  fillBox(g, PLAN_A, FLOOR2_SLAB_Y0, PLAN_C, PLAN_B, FLOOR2_SLAB_Y1, PLAN_D, plankFn);
  // Clear NW stairwell opening (x = 28..61, z = 32..95)
  g.clearBox(28, FLOOR2_SLAB_Y0, 32, 61, FLOOR2_SLAB_Y1, 95);

  // 2F half-timbered drying loft walls (y = 51..96)
  fillBox(g, PLAN_A, FLOOR2_TOP, PLAN_C, PLAN_B, PLATE - 1, PLAN_D, M.plaster);

  // Dark oak vertical posts and horizontal girts on exterior faces
  const postsX = [PLAN_A, PLAN_A + 33, MID_X - 1, PLAN_B - 33, PLAN_B - 2];
  for (const px of postsX) {
    fillBox(g, px, FLOOR2_TOP, PLAN_C - 1, px + 2, PLATE - 1, PLAN_C + 1, M.timberDark);
    fillBox(g, px, FLOOR2_TOP, PLAN_D - 1, px + 2, PLATE - 1, PLAN_D + 1, M.timberDark);
  }
  const postsZ = [PLAN_C, PLAN_C + 33, MID_Z - 1, PLAN_D - 33, PLAN_D - 2];
  for (const pz of postsZ) {
    fillBox(g, PLAN_A - 1, FLOOR2_TOP, pz, PLAN_A + 1, PLATE - 1, pz + 2, M.timberDark);
    fillBox(g, PLAN_B - 1, FLOOR2_TOP, pz, PLAN_B + 1, PLATE - 1, pz + 2, M.timberDark);
  }
  for (const ry of [FLOOR2_TOP, 67, 83, PLATE - 2]) {
    fillBox(g, PLAN_A - 1, ry, PLAN_C - 1, PLAN_B + 1, ry + 1, PLAN_C + 1, M.timberDark);
    fillBox(g, PLAN_A - 1, ry, PLAN_D - 1, PLAN_B + 1, ry + 1, PLAN_D + 1, M.timberDark);
    fillBox(g, PLAN_A - 1, ry, PLAN_C - 1, PLAN_A + 1, ry + 1, PLAN_D + 1, M.timberDark);
    fillBox(g, PLAN_B - 1, ry, PLAN_C - 1, PLAN_B + 1, ry + 1, PLAN_D + 1, M.timberDark);
  }

  // 2F Stepped Oak Corner Pilasters via ArchitecturalRelief (spring - base = 44 >= 14)
  const southStamp = wallFrame(g, 'front', PLAN_D);
  const northStamp = wallFrame(g, 'rear', PLAN_C);
  const westStamp = wallFrame(g, 'left', PLAN_A);
  const eastStamp = wallFrame(g, 'right', PLAN_B);
  for (const px of [PLAN_A + 4, PLAN_B - 4]) {
    steppedPier(southStamp, { center: px, base: FLOOR2_TOP, spring: PLATE - 2, half: 2, stone: M.timberDark, trim: M.trim });
    steppedPier(northStamp, { center: px, base: FLOOR2_TOP, spring: PLATE - 2, half: 2, stone: M.timberDark, trim: M.trim });
  }
  for (const pz of [PLAN_C + 4, PLAN_D - 4]) {
    steppedPier(westStamp, { center: pz, base: FLOOR2_TOP, spring: PLATE - 2, half: 2, stone: M.timberDark, trim: M.trim });
    steppedPier(eastStamp, { center: pz, base: FLOOR2_TOP, spring: PLATE - 2, half: 2, stone: M.timberDark, trim: M.trim });
  }

  // Hollow out 2F drying loft interior (y = 51..96)
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE - 1, PLAN_D - WALL_T);

  // Louvered 2F drying loft ventilation windows (y = 68..82)
  const addLoftWinZ = (x0, x1, zFace) => {
    const zMin = zFace === PLAN_D ? PLAN_D - WALL_T + 1 : PLAN_C;
    const zMax = zFace === PLAN_D ? PLAN_D + 1 : PLAN_C + WALL_T - 1;
    g.clearBox(x0, 68, zMin, x1, 82, zMax);
    const outZ = zFace === PLAN_D ? PLAN_D + 1 : PLAN_C - 1;
    fillBox(g, x0 - 1, 67, outZ, x1 + 1, 67, outZ, M.timberDark);
    fillBox(g, x0 - 1, 83, outZ, x1 + 1, 83, outZ, M.timberDark);
  };
  const addLoftWinX = (z0, z1, xFace) => {
    const xMin = xFace === PLAN_B ? PLAN_B - WALL_T + 1 : PLAN_A;
    const xMax = xFace === PLAN_B ? PLAN_B + 1 : PLAN_A + WALL_T - 1;
    g.clearBox(xMin, 68, z0, xMax, 82, z1);
    const outX = xFace === PLAN_B ? PLAN_B + 1 : PLAN_A - 1;
    fillBox(g, outX, 67, z0 - 1, outX, 67, z1 + 1, M.timberDark);
    fillBox(g, outX, 83, z0 - 1, outX, 83, z1 + 1, M.timberDark);
  };
  addLoftWinZ(61, 79, PLAN_D);
  addLoftWinZ(100, 118, PLAN_D);
  addLoftWinZ(72, 92, PLAN_C);
  addLoftWinZ(108, 125, PLAN_C);
  addLoftWinX(67, 87, PLAN_A);
  addLoftWinX(61, 82, PLAN_B);

  // 2F Loft interior details (LOD0)
  if (!isLod1) {
    // Stairwell protective balustrade (keeping South exit x = 45..61, z = 96 open)
    fillBox(g, 62, FLOOR2_TOP, 32, 62, 64, 95, M.timberDark);
    fillBox(g, 28, FLOOR2_TOP, 96, 44, 64, 96, M.timberDark);
    g.clearBox(62, 54, 34, 62, 62, 93);
    for (let bz = 38; bz <= 90; bz += 8) {
      fillBox(g, 62, 54, bz, 62, 62, bz + 1, M.timberMid);
    }

    // Leather-grading workbench (x = 79..95, z = 79..92)
    fillBox(g, 79, FLOOR2_TOP, 79, 81, 61, 81, M.timberDark);
    fillBox(g, 93, FLOOR2_TOP, 79, 95, 61, 81, M.timberDark);
    fillBox(g, 79, FLOOR2_TOP, 90, 81, 61, 92, M.timberDark);
    fillBox(g, 93, FLOOR2_TOP, 90, 95, 61, 92, M.timberDark);
    fillBox(g, 78, 62, 78, 96, 64, 93, M.timberMid);
    fillBox(g, 82, 65, 81, 92, 66, 90, M.leatherTan);

    // Interior timber hide-hanging drying frames along North-East loft (x = 87..133, z = 38..51)
    for (const hx of [87, 110, 133]) {
      fillBox(g, hx, FLOOR2_TOP, 38, hx + 2, 82, 40, M.timberDark);
      fillBox(g, hx, FLOOR2_TOP, 49, hx + 2, 82, 51, M.timberDark);
      fillBox(g, hx, 79, 38, hx + 2, 81, 51, M.timberDark);
    }
    fillBox(g, 87, 79, 44, 135, 81, 46, M.timberMid);
    // Draped cured leather hides hanging from upper rail
    for (const lx of [93, 102, 116, 125]) {
      fillBox(g, lx, 64, 44, lx + 5, 78, 46, lx % 2 === 0 ? M.leatherDark : M.leatherTan);
    }

    // Stacked rolled leather hides in SE loft (x = 108..131, z = 108..120)
    fillBox(g, 108, FLOOR2_TOP, 108, 131, 59, 120, M.leatherDark);
    fillBox(g, 110, 60, 110, 128, 64, 118, M.leatherTan);

    // Warm interior loft lantern touching inner South wall (z = 128)
    fillBox(g, 88, 79, 125, 91, 81, 128, M.iron, MAT_METAL);
    fillBox(g, 88, 82, 125, 91, 85, 128, PAL.lampWarm, MAT_LAMP);
    fillBox(g, 88, 86, 125, 91, 86, 128, M.iron, MAT_METAL);
  }

  // Exposed dark-oak eave rafter tails (endgrain) along South & North eaves
  for (let rx = PLAN_A; rx <= PLAN_B; rx += 12) {
    fillBox(g, rx, PLATE - 3, PLAN_D + 1, rx + 2, PLATE - 1, PLAN_D + 4, M.timberEnd);
    fillBox(g, rx, PLATE - 3, PLAN_C - 4, rx + 2, PLATE - 1, PLAN_C - 1, M.timberEnd);
  }

  // Pitched Timber-Shingle Gable Roof (ridge along X at z = MID_Z, y = 97..149, thick = 3!)
  const roofHalfZ = 59;
  const roofH = 51;
  for (let dz = 0; dz <= roofHalfZ; dz++) {
    const ry = PLATE + Math.round(((roofHalfZ - dz) * roofH) / roofHalfZ);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    const roofFn = (x, y, z) => ((((Math.floor(x / 8) + Math.floor(z / 5)) & 1) === 0)
      ? M.shingleMain(x, y, z)
      : M.shingleAlt(x, y, z));
    for (const rz of [zN, zS]) {
      fillBox(g, PLAN_A - 4, ry, rz, PLAN_B + 4, ry + 3, rz, roofFn);
    }
    // Fill West and East timber-plaster gable end triangles
    if (dz <= PLAN_D - MID_Z) {
      fillBox(g, PLAN_A, PLATE, zN, PLAN_A + 3, ry - 1, zN, M.plaster);
      fillBox(g, PLAN_A, PLATE, zS, PLAN_A + 3, ry - 1, zS, M.plaster);
      fillBox(g, PLAN_B - 3, PLATE, zN, PLAN_B, ry - 1, zN, M.plaster);
      fillBox(g, PLAN_B - 3, PLATE, zS, PLAN_B, ry - 1, zS, M.plaster);
    }
  }
  // Ridge timber beam
  fillBox(g, PLAN_A - 4, PLATE + roofH + 2, MID_Z - 2, PLAN_B + 4, PLATE + roofH + 4, MID_Z + 2, M.timberDark);

  // Ventilated Ridge Monitor Cupola (x = 59..120, z = 72..87, y = 146..167 -> 10.50m)
  fillBox(g, 59, 146, 72, 120, 159, 87, M.timberDark);
  g.clearBox(63, 149, 75, 116, 156, 84);
  for (let mx = 66; mx <= 114; mx += 8) {
    fillBox(g, mx, 148, 72, mx + 2, 157, 74, M.timberLight);
    fillBox(g, mx, 148, 85, mx + 2, 157, 87, M.timberLight);
  }
  for (let dmz = 0; dmz <= 9; dmz++) {
    const my = 159 + Math.round(((9 - dmz) * 6) / 9);
    fillBox(g, 56, my, MID_Z - dmz, 123, my + 2, MID_Z - dmz, M.shingleMain);
    fillBox(g, 56, my, MID_Z + dmz, 123, my + 2, MID_Z + dmz, M.shingleMain);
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
  addPane(toX(134), toY(25), toZ(PLAN_D - 1), +(18 * VS).toFixed(4), +(15 * VS).toFixed(4), 0);
  addPane(toX(97), toY(25), toZ(PLAN_C + 1), +(21 * VS).toFixed(4), +(15 * VS).toFixed(4), 0);
  addPane(toX(PLAN_A + 1), toY(25), toZ(77), +(21 * VS).toFixed(4), +(15 * VS).toFixed(4), Math.PI * 0.5);

  // 2F drying loft louvered ventilation windows
  const f2Y = toY(75);
  const f2H = +(15 * VS).toFixed(4);
  addPane(toX(70), f2Y, toZ(PLAN_D - 1), +(18 * VS).toFixed(4), f2H, 0, 0xc8dce2);
  addPane(toX(109), f2Y, toZ(PLAN_D - 1), +(18 * VS).toFixed(4), f2H, 0, 0xc8dce2);
  addPane(toX(82), f2Y, toZ(PLAN_C + 1), +(21 * VS).toFixed(4), f2H, 0, 0xc8dce2);
  addPane(toX(116), f2Y, toZ(PLAN_C + 1), +(18 * VS).toFixed(4), f2H, 0, 0xc8dce2);
  addPane(toX(PLAN_A + 1), f2Y, toZ(77), +(21 * VS).toFixed(4), f2H, Math.PI * 0.5, 0xc8dce2);
  addPane(toX(PLAN_B - 1), f2Y, toZ(72), +(21 * VS).toFixed(4), f2H, Math.PI * 0.5, 0xc8dce2);
  return Object.freeze(panes);
}

function buildClothParts() {
  return Object.freeze([
    // Hanging tanned leather hides on front-West exterior drying racks
    Object.freeze({
      name: 'drying_hide_west_rack_left',
      position: Object.freeze([toX(31), toY(19), toZ(143.6)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.leatherTan,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 0.2,
    }),
    Object.freeze({
      name: 'drying_hide_west_rack_right',
      position: Object.freeze([toX(37), toY(19), toZ(143.6)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.leatherDark,
      pin: 'top',
      amplitude: 0.06,
      frequency: 1.4,
      phase: 1.1,
    }),
    Object.freeze({
      name: 'drying_hide_mid_rack_left',
      position: Object.freeze([toX(51), toY(19), toZ(143.6)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: PAL.leatherRaw,
      pin: 'top',
      amplitude: 0.065,
      frequency: 1.5,
      phase: 0.7,
    }),
    Object.freeze({
      name: 'drying_hide_mid_rack_right',
      position: Object.freeze([toX(58), toY(19), toZ(143.6)]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(17 * VS).toFixed(4)]),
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
      position: Object.freeze([toX(190), toY(33), toZ(79)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, Math.PI * 0.5, 0]),
      tint: PAL.leatherDark,
      pin: 'top',
      amplitude: 0.07,
      frequency: 1.35,
      phase: 2.4,
    }),
  ]);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'east_lime_soaking_vat',
    closedShell: true,
    initialMass: 0,
    capacityL: +((toX(183) - toX(168)) * (toZ(68) - toZ(40)) * (toY(14) - toY(4)) * 1000).toFixed(2),
    spillRimY: toY(14),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_lime_soaking_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((toX(168) + toX(183)) * 0.5).toFixed(4),
          y: toY(14),
          z: +((toZ(40) + toZ(68)) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: +(Math.min(toX(183) - toX(168), toZ(68) - toZ(40)) * 0.5).toFixed(4),
      }),
      Object.freeze({
        id: 'east_lime_soaking_vat_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toX(175), y: toY(12.2), z: toZ(40) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'east_lime_soaking_vat_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toX(175), y: toY(12.2), z: toZ(68) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
  Object.freeze({
    id: 'east_bark_tannin_vat',
    closedShell: true,
    initialMass: 0,
    capacityL: +((toX(183) - toX(168)) * (toZ(114) - toZ(86)) * (toY(14) - toY(4)) * 1000).toFixed(2),
    spillRimY: toY(14),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'east_bark_tannin_vat_open_top',
        kind: 'open_top',
        localPos: Object.freeze({
          x: +((toX(168) + toX(183)) * 0.5).toFixed(4),
          y: toY(14),
          z: +((toZ(86) + toZ(114)) * 0.5).toFixed(4),
        }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: +(Math.min(toX(183) - toX(168), toZ(114) - toZ(86)) * 0.5).toFixed(4),
      }),
      Object.freeze({
        id: 'east_bark_tannin_vat_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: toX(175), y: toY(12.2), z: toZ(86) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
      Object.freeze({
        id: 'east_bark_tannin_vat_outlet',
        kind: 'outlet',
        localPos: Object.freeze({ x: toX(175), y: toY(12.2), z: toZ(114) }),
        normal: Object.freeze({ x: 0, y: 0, z: 1 }),
        radiusM: 0.08,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  let assetId = id;
  let buildCtx = ctx;
  if (id && typeof id === 'object') {
    buildCtx = id;
    assetId = entryId;
  }

  const effectiveCtx = { ...buildCtx, lodLevel: buildCtx.lodLevel ?? buildCtx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const M = createMaterials();

  buildFoundationAndEastTanningYard(g, M, isLod1);
  buildWorkshopInterior(g, M, isLod1);
  buildDryingLoftAndRoof(g, M, isLod1);
  buildCharcoalBrazierAndFlue(g, M);
  buildSwitchbackStair(g, M);

  effectiveCtx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, effectiveCtx, {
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
  build,
};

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
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.375,10.5,8.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.55,"hz":3.3,"floorY":0,"ceiling":8.925}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
