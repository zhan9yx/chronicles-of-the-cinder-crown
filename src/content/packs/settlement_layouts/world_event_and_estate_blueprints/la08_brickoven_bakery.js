/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_brickoven_bakery.js
 * Skill 15 Mastercraft standalone building module for LA08 World Event and Estate Blueprints:
 * `c9_blp_brickoven_bakery_branch` (砖炉烘焙分铺 / Brickoven Bakery Branch).
 *
 * Commercial brick-and-timber bakery branch architecture:
 * - Solid grounded ashlar stone plinth from y = 0 to grade with rusticated base courses,
 *   blind plinth vents, stone street steps, and zero floating geometry.
 * - Thick-walled red-brick vaulted baking oven projecting on the west flank, rising into a
 *   tall square brick exhaust chimney with a true hollow unobstructed vertical flue shaft
 *   from the oven firebox straight through the chimney crown (`interiorMeta.flueChannels`,
 *   with zero baked static fire or smoke).
 * - Street-facing folding timber counter window hinged open on iron stays, displaying
 *   freshly baked loaves, baguettes, braided wheat bread, tarts, and wicker baskets.
 * - Hanging carved timber signboard suspended from a forged-iron bracket over the shopfront
 *   doorway, sculpted in 3D relief with crossed golden wheat sheaves and a baker's peel.
 * - Rich four-face architectural relief: alternating brick and limestone corner quoins,
 *   half-timbered upper story with jetty corbels, recessed multi-pane windows (`glassPanes`)
 *   with louvered shutters, steep eaves corbels, flour hoist dormer, and linen awnings (`clothParts`).
 * - Walkable two-story interior: ground bakery sales hall, brickoven bakehouse with kneading
 *   table, east timber staircase, and second-floor flour storage loft and baker's desk.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_brickoven_bakery_branch';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 180; // target occupied span ~178 voxels (11.125m)
const DIM_Y = 180; // target occupied span ~176 voxels (11.0m)
const DIM_Z = 144; // target occupied span ~140 voxels (8.75m)

export const facadePlan = Object.freeze({
  a: 18,
  b: 162,
  c: 20,
  d: 118,
  grade: 10,
  plate: 106,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 60; // 3.75m (slab y = 58..60, clear 1F height y = 11..57 = 2.9375m)
const PLATE_Y = facadePlan.plate; // 106 -> 6.625m (clear 2F height y = 61..105 = 2.8125m)

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bakery_sales_hall',
      name: '一楼临街烘焙售卖厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: 11, y1: 57, z0: 68, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_brickoven_bakehouse',
      name: '一楼红砖烤炉作坊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: 11, y1: 57, z0: 26, z1: 67 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_flour_loft',
      name: '二楼储粉阁楼与账房',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: 61, y1: 105, z0: 26, z1: 112 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 136, x1: 155, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 90 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_bakery_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(45 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 96, x1: 131, y0: 11, y1: 55, z0: 112, z1: 124 }),
    }),
    Object.freeze({
      id: 'rear_courtyard_delivery_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 106, x1: 129, y0: 11, y1: 52, z0: 14, z1: 26 }),
    }),
    Object.freeze({
      id: 'second_flour_hoist_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 79, x1: 100, y0: 62, y1: 93, z0: 112, z1: 124 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_brickoven_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 12, x1: 30, y0: 16, y1: 34, z0: 44, z1: 62 }),
      boundsVoxels: Object.freeze({ x0: 14, x1: 20, y0: 20, y1: 175, z0: 50, z1: 56 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '砖炉烘焙分铺',
  nameZh: '砖炉烘焙分铺',
  nameEn: 'Brickoven Bakery Branch',
  lore: '红砖厚壁烤炉连着高耸排烟方囱，临街翻板木窗摆满麦香面点，门头悬交叉麦穗烤铲木牌，二层木构阁楼储粉通风。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  premisesCategory: 'street_general_shop',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: 11.125,
  footprintD: 8.75,
  wallHeightM: 11.0,
  roofStyle: 'steep_gable_with_chimney',
  massingTopology: 'brickoven_wing_timber_upper',
  signatureFeature: 'brickoven_chimney_and_folding_pastry_window',
  voxelSizeMeters: VOXEL_SIZE,
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addWallLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, 'forged_metal');
}

function addBakeryWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, isUpper = false) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed warm interior window glow at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Timber mullions at d = -3..-2
  for (let u = u0; u <= u1; u += 5) {
    stamp(u, vBase, -3, u, v1, -2, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -2, P.timberDarkFlat);
  }

  // Jambs, projecting stone sill, and sill corbels
  const jambCol = isUpper ? P.timberDarkFlat : P.brickQuoin;
  stamp(u0 - 2, vBase, -2, u0, v1, 2, jambCol);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, jambCol);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.stoneTrim);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, P.stoneTrim);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, P.stoneTrim);

  // Arched brick lintel on ground floor or heavy moulded timber header on upper floor
  if (!isUpper && halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.brickQuoin,
      joint: P.mortarJoint,
      key: P.stoneTrim,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 3, 3, P.timberDarkFlat);
    stamp(u0 - 2, v1 + 4, 1, u1 + 2, v1 + 4, 2, P.timberMidFlat);
  }

  // Louvered timber shutters flanking both sides with wrought-iron strap hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterGreen);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterGreen);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterGreen);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterGreen);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: 1.5,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const idx = Math.floor((y - y0) / 5);
    const longCourse = idx % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    const col = idx % 2 === 0 ? P.brickQuoin : P.stoneTrim;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, col);
  }
}

function addHalfTimberBay(stamp, u0, u1, y0, y1, P, withDiagonals = true) {
  const yMid = Math.round((y0 + y1) * 0.5);
  // Horizontal jetty sill, mid rail, and top wall plate
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.timberDarkFlat);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.timberDarkFlat);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.timberDarkFlat);
  // Vertical timber posts
  stamp(u0, y0, 1, u0 + 2, y1, 2, P.timberDarkFlat);
  stamp(u1 - 2, y0, 1, u1, y1, 2, P.timberDarkFlat);
  // Diagonal braces in lower or upper quadrant
  if (withDiagonals && u1 - u0 >= 14) {
    const span = Math.min(12, Math.floor((u1 - u0) * 0.4));
    for (let s = 0; s <= span; s += 1) {
      const t = s / Math.max(1, span);
      const uy = Math.round(y0 + 2 + t * (yMid - y0 - 3));
      stamp(u0 + 2 + s, uy, 1, u0 + 3 + s, uy + 1, 2, P.timberMidFlat);
      stamp(u1 - 3 - s, uy, 1, u1 - 2 - s, uy + 1, 2, P.timberMidFlat);
    }
  }
}

function addBeltCourse(stamp, u0, u1, y, P, corbels = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.stoneTrim);
  stamp(u0, y + 2, 1, u1, y + 3, 3, P.brickDarkFlat);
  stamp(u0, y + 4, 1, u1, y + 4, 4, P.timberDarkFlat);
  if (corbels) {
    for (let u = u0 + 3; u <= u1 - 3; u += 6) {
      stamp(u, y - 2, 1, u + 1, y, 3, P.timberDarkFlat);
    }
  }
}

function addBlindBrickArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.brickQuoin);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.brickQuoin);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.stoneTrim);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, P.brickLightFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.stoneTrim);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.bronze, 'forged_metal');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.brickQuoin,
      joint: P.mortarJoint,
      key: P.stoneTrim,
    });
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthStone: coarsePaint('ashlar', 0x6a645a, 6),
    plinthDark: coarsePaint('ashlar', 0x4f4a43, 6),
    stoneTrim: 0x9b9282,
    cobbleFloor: coarsePaint('ashlar', 0x8d8578, 4),
    tileFloorWarm: 0xb68b67,
    brickPrimary: coarsePaint('ashlar', 0xa64935, 6),
    brickAccent: coarsePaint('ashlar', 0x8f3c2b, 6),
    brickQuoin: 0xb7573f,
    brickDarkFlat: 0x763022,
    brickLightFlat: 0xc2694f,
    mortarJoint: 0xd4c8b2,
    wallPlaster: coarsePaint('plaster', 0xf0e6d0, 6),
    wallPlasterFlat: 0xf0e6d0,
    timberDark: coarsePaint('timber', 0x4a3221, 4),
    timberDarkFlat: 0x4a3221,
    timberMidFlat: 0x6d4b31,
    timberLight: coarsePaint('timber', 0x8f6642, 4),
    timberLightFlat: 0x8f6642,
    timberPlank: coarsePaint('timber', 0xa67b4f, 6),
    roofTile: coarsePaint('tile', 0x9c462e, 6),
    roofTileAlt: coarsePaint('tile', 0xb6583b, 6),
    roofRidge: 0x7a3320,
    shutterGreen: 0x3b6748,
    shutterDark: 0x284932,
    awningStripeA: 0xb54434,
    awningStripeB: 0xf3ead6,
    windowGlow: 0xffd782,
    lanternGlow: 0xffe49e,
    iron: 0x343a42,
    bronze: 0xc99442,
    wheatGold: 0xebb844,
    wheatBright: 0xf6d36b,
    breadCrust: 0xc87d32,
    breadGolden: 0xe2a54b,
    breadDark: 0x8b4d1d,
    pastryCream: 0xf5e5be,
    berryJam: 0xa62e3d,
    basketWicker: 0xb88b4a,
    flourSack: 0xe6d9be,
    flourDust: 0xf7f2e7,
    firebrickAsh: 0x5c534c,
    foliageA: 0x3f7039,
    foliageB: 0x5e914e,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED RUSTICATED STONE PLINTH & STREET APRON (y = 0..10)
  // =========================================================================
  // Broad solid plinth base grounding main building and west brickoven footprint
  clampBox(g, 12, 0, 14, 168, 4, 124, P.plinthDark);
  clampBox(g, 15, 4, 17, 165, grade, 121, P.plinthStone);
  // West brickoven foundation pad reaching x = 1
  clampBox(g, 1, 0, 32, 18, 5, 78, P.plinthDark);
  clampBox(g, 3, 5, 34, 18, grade, 76, P.plinthStone);
  // East wood-delivery curb & step terrace reaching x = 178
  clampBox(g, 162, 0, 26, 178, 4, 112, P.plinthDark);
  clampBox(g, 162, 4, 30, 174, 8, 108, P.plinthStone);
  // Rear service courtyard apron reaching z = 2
  clampBox(g, 24, 0, 2, 154, 4, 17, P.plinthDark);
  clampBox(g, 96, 4, 6, 138, 8, 18, P.plinthStone);
  // Front street sidewalk & main bakery entry steps reaching z = 141
  clampBox(g, 28, 0, 121, 152, 3, 134, P.plinthDark);
  clampBox(g, 88, 0, 121, 140, 10, 127, P.plinthStone);
  clampBox(g, 90, 0, 128, 138, 7, 132, P.plinthStone);
  clampBox(g, 92, 0, 133, 136, 4, 137, P.plinthStone);
  clampBox(g, 94, 0, 138, 134, 2, 141, P.cobbleFloor);
  // Flanking stone entry cheek walls with bronze bollards
  for (const sx of [88, 136]) {
    clampBox(g, sx, 3, 121, sx + 4, 13, 134, P.stoneTrim);
    clampBox(g, sx + 1, 14, 131, sx + 3, 16, 133, P.bronze, 'forged_metal');
  }
  // Plinth recessed cellar vents on front, rear, and east
  for (const vx of [46, 70, 146]) {
    g.clearBox(vx - 5, 3, 118, vx + 5, 7, 125);
    clampBox(g, vx - 6, 8, 119, vx + 6, 9, 122, P.stoneTrim);
    for (let bx = vx - 3; bx <= vx + 3; bx += 3) {
      clampBox(g, bx, 3, 120, bx, 7, 120, P.iron, 'forged_metal');
    }
  }
  for (const vz of [46, 88]) {
    g.clearBox(161, 3, vz - 5, 168, 7, vz + 5);
    clampBox(g, 162, 8, vz - 6, 166, 9, vz + 6, P.stoneTrim);
  }

  // =========================================================================
  // 2. TWO-STORY SHELL: RED-BRICK 1F + HALF-TIMBERED 2F & WALKABLE INTERIOR
  // =========================================================================
  // 1F thick red-brick exterior shell (y = 10..58)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 2, d, P.brickPrimary);
  // 2F lime-plaster half-timbered exterior shell (y = 59..106)
  clampBox(g, a, FLOOR2_Y - 1, c, b, plate, d, P.wallPlaster);

  // Carve 1F walkable interior (x = 24..156, y = 11..57, z = 26..112)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve 2F walkable interior (x = 24..156, y = 61..105, z = 26..112)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F warm terracotta-and-cobble checkerboard floor
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 7), grade, Math.min(d - 6, z + 7), alt ? P.cobbleFloor : P.tileFloorWarm);
    }
  }
  // 2F structural timber floor slab & ceiling rafters (y = 58..60)
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat);
  }
  // Interior structural timber columns dividing sales hall and bakehouse
  for (const px of [58, 114]) {
    clampBox(g, px - 2, grade + 1, 66, px + 2, grade + 3, 70, P.stoneTrim);
    clampBox(g, px - 2, grade + 4, 66, px + 2, FLOOR2_Y - 5, 70, P.timberDarkFlat);
    clampBox(g, px - 3, FLOOR2_Y - 4, 65, px + 3, FLOOR2_Y - 3, 71, P.timberMidFlat);
  }

  // =========================================================================
  // 3. FOUR-FACE ARCHITECTURAL RELIEF (BRICK QUOINS, TIMBER FRAMING, CORBELS)
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    // Plinth stone cap & brick water-table drip band (y = 10..15)
    stamp(u0, grade, 1, u1, grade + 2, 2, P.plinthStone);
    stamp(u0, grade + 3, 1, u1, grade + 4, 3, P.stoneTrim);
    // 1F brick sill band (y = 24..25)
    stamp(u0, 24, 1, u1, 25, 2, P.stoneTrim);
    // 1F-to-2F jetty belt course with carved timber corbels (y = 56..60)
    addBeltCourse(stamp, u0, u1, 56, P, true);
    // Upper 2F timber sill rail (y = 70..71)
    stamp(u0, 70, 1, u1, 71, 2, P.timberMidFlat);
    // Steep eaves corbelled cornice (y = 101..105)
    addBeltCourse(stamp, u0, u1, 101, P, true);
    // Alternating brick & limestone corner quoins on 1F (y = 15..55)
    addCornerQuoins(stamp, u0, 1, 15, 55, P);
    addCornerQuoins(stamp, u1, -1, 15, 55, P);
    // Corner heavy dark-oak timber posts on 2F (y = 60..102)
    stamp(u0, 60, 1, u0 + 3, 102, 3, P.timberDarkFlat);
    stamp(u1 - 3, 60, 1, u1, 102, 3, P.timberDarkFlat);
  }

  // --- FRONT (SOUTH) FACADE: Folding pastry counter window, main arched portal, timber bays ---
  for (const px of [28, 86, 140, 154]) {
    steppedPier(fFront, { center: px, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  // 2F half-timbered bays across front facade
  addHalfTimberBay(fFront, 22, 74, 60, 101, P, true);
  addHalfTimberBay(fFront, 74, 106, 60, 101, P, false);
  addHalfTimberBay(fFront, 106, 158, 60, 101, P, true);

  // Main ground portal (clear x = 96..131, y = 11..55, z = 112..124)
  g.clearBox(96, grade + 1, d - 6, 131, 55, d + 6);
  archRing(fFront, {
    center: 114,
    spring: 39,
    radius: 18,
    thickness: 4,
    depth: 5,
    stone: P.brickQuoin,
    joint: P.mortarJoint,
    key: P.stoneTrim,
  });
  fFront(92, grade + 1, -2, 95, 54, 3, P.stoneTrim);
  fFront(132, grade + 1, -2, 135, 54, 3, P.stoneTrim);

  // 2F Front windows flanking the central flour-hoist loft door
  addBakeryWindowBay(g, fFront, 'front', d, 48, 70, 8, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fFront, 'front', d, 132, 70, 8, 22, P, glassSpecs, true);
  // 2F central flour hoist double doors (clear x = 79..100, y = 62..93)
  g.clearBox(79, FLOOR2_Y + 2, d - 6, 100, 93, d + 4);
  fFront(76, FLOOR2_Y + 1, -2, 78, 95, 3, P.timberDarkFlat);
  fFront(101, FLOOR2_Y + 1, -2, 103, 95, 3, P.timberDarkFlat);
  fFront(76, 94, -2, 103, 96, 3, P.timberDarkFlat);
  // Half-open timber loft shutter leaves framing the hoist doorway
  fFront(70, FLOOR2_Y + 2, 2, 75, 93, 3, P.shutterGreen);
  fFront(104, FLOOR2_Y + 2, 2, 109, 93, 3, P.shutterGreen);
  fFront(70, FLOOR2_Y + 10, 4, 76, FLOOR2_Y + 11, 4, P.iron, 'forged_metal');
  fFront(103, FLOOR2_Y + 10, 4, 109, FLOOR2_Y + 11, 4, P.iron, 'forged_metal');

  // --- STREET-FACING FOLDING TIMBER COUNTER WINDOW WITH LOAVES & PASTRIES (x = 38..78) ---
  g.clearBox(40, 26, d - 6, 76, 48, d + 6);
  // Brick arch surround over the folding counter window
  fFront(36, 20, -2, 39, 50, 3, P.brickQuoin);
  fFront(77, 20, -2, 80, 50, 3, P.brickQuoin);
  fFront(35, 49, -2, 81, 52, 4, P.timberDarkFlat);
  // Lower wainscoting wood panel below counter (y = 14..24)
  fFront(40, 15, 1, 76, 23, 2, P.timberLightFlat);
  for (let wx = 44; wx <= 72; wx += 7) {
    fFront(wx, 16, 2, wx + 2, 22, 3, P.timberDarkFlat);
  }
  // Projecting folding timber serving counter ledge (x = 36..80, y = 24..26, z = 114..128)
  clampBox(g, 36, 24, d - 4, 80, 26, d + 10, P.timberPlank);
  clampBox(g, 36, 26, d + 9, 80, 27, d + 10, P.timberDarkFlat);
  // Carved diagonal counter support brackets under the ledge
  for (const bx of [40, 58, 76]) {
    clampBox(g, bx - 1, 16, d + 1, bx + 1, 23, d + 3, P.timberDarkFlat);
    for (let s = 0; s <= 7; s += 1) {
      clampBox(g, bx - 1, 17 + s, d + 2 + s, bx + 1, 18 + s, d + 3 + s, P.timberMidFlat);
    }
  }
  // Hinged upper folding timber shutter propped open upward at an angle (y = 49..56, z = 119..130)
  for (let s = 0; s <= 10; s += 1) {
    const sy = 50 + Math.round(s * 0.45);
    const sz = d + 1 + s;
    clampBox(g, 38, sy, sz, 78, sy + 1, sz, s % 3 === 0 ? P.timberDarkFlat : P.timberLightFlat);
  }
  // Forged-iron diagonal stay rods holding the folding wooden shutter open
  for (const rx of [40, 76]) {
    for (let s = 0; s <= 8; s += 1) {
      clampBox(g, rx, 40 + Math.round(s * 1.4), d + 1 + s, rx, 41 + Math.round(s * 1.4), d + 1 + s, P.iron, 'forged_metal');
    }
  }
  // Baked goods & pastries arranged densely across the projecting street counter (y = 27..33, z = 116..126)
  // 1. Wicker basket of golden sourdough boules (x = 41..51)
  clampBox(g, 41, 27, d + 1, 51, 29, d + 8, P.basketWicker);
  g.clearBox(42, 28, d + 2, 50, 29, d + 7);
  clampBox(g, 42, 28, d + 2, 46, 31, d + 6, P.breadCrust);
  clampBox(g, 43, 31, d + 3, 45, 32, d + 5, P.breadGolden);
  clampBox(g, 47, 28, d + 3, 50, 31, d + 7, P.breadCrust);
  clampBox(g, 48, 31, d + 4, 49, 32, d + 6, P.flourDust);
  // 2. Scored golden baguettes & braided wheat loaves (x = 53..65)
  clampBox(g, 53, 27, d + 2, 64, 28, d + 8, P.timberDarkFlat);
  clampBox(g, 54, 29, d + 2, 63, 30, d + 4, P.breadGolden);
  clampBox(g, 56, 30, d + 3, 57, 30, d + 3, P.breadDark);
  clampBox(g, 60, 30, d + 3, 61, 30, d + 3, P.breadDark);
  clampBox(g, 54, 29, d + 6, 63, 31, d + 8, P.breadCrust);
  clampBox(g, 55, 31, d + 6, 62, 31, d + 7, P.wheatGold);
  // 3. Berry tarts & cream pastries on wooden display tier (x = 66..76)
  clampBox(g, 66, 27, d + 1, 76, 29, d + 8, P.basketWicker);
  clampBox(g, 67, 30, d + 2, 70, 31, d + 5, P.pastryCream);
  clampBox(g, 68, 31, d + 3, 69, 32, d + 4, P.berryJam);
  clampBox(g, 72, 30, d + 2, 75, 31, d + 5, P.breadGolden);
  clampBox(g, 73, 31, d + 3, 74, 32, d + 4, P.berryJam);
  clampBox(g, 69, 30, d + 6, 74, 32, d + 8, P.breadCrust);
  clampBox(g, 70, 32, d + 7, 73, 32, d + 7, P.flourDust);
  // Interior baker's display shelf behind the open counter window
  clampBox(g, 40, 27, d - 6, 76, 28, d - 1, P.timberPlank);
  for (let lx = 44; lx <= 72; lx += 8) {
    clampBox(g, lx, 29, d - 5, lx + 4, 31, d - 2, P.breadGolden);
    clampBox(g, lx + 1, 32, d - 4, lx + 3, 32, d - 3, P.flourDust);
  }
  // Upper transom glass pane inside the counter window
  glassSpecs.push({
    face: 'front',
    plane: d,
    u: 58,
    v: 44,
    d: 1.5,
    size: [r3(34 * VOXEL_SIZE), r3(8 * VOXEL_SIZE)],
    tint: 0xffe6ad,
  });

  // --- HANGING CROSSED WHEAT SHEAVES & BAKER'S PEEL WOODEN SIGNBOARD (OVER PORTAL) ---
  // Forged-iron projecting bracket anchored into the front masonry at x = 114, y = 73..76
  clampBox(g, 113, 68, d + 1, 115, 78, d + 2, P.iron, 'forged_metal');
  clampBox(g, 113, 75, d + 2, 115, 76, d + 14, P.iron, 'forged_metal');
  // Diagonal iron scroll brace under the bracket arm
  for (let s = 0; s <= 7; s += 1) {
    clampBox(g, 114, 68 + s, d + 2 + s, 114, 69 + s, d + 3 + s, P.iron, 'forged_metal');
  }
  // Iron hanging rings connecting bracket down to signboard top edge
  clampBox(g, 108, 72, d + 11, 108, 75, d + 12, P.iron, 'forged_metal');
  clampBox(g, 120, 72, d + 11, 120, 75, d + 12, P.iron, 'forged_metal');
  // Horizontal iron spreader bar across signboard top
  clampBox(g, 106, 75, d + 11, 122, 76, d + 12, P.iron, 'forged_metal');
  // Carved oak signboard frame & warm cedar plaque (x = 104..124, y = 59..72, z = 128..131)
  clampBox(g, 104, 59, d + 10, 124, 72, d + 13, P.timberDarkFlat);
  clampBox(g, 106, 61, d + 10, 122, 70, d + 13, P.timberLightFlat);
  // Bronze corner studs on signboard
  for (const sx of [105, 123]) {
    for (const sy of [60, 71]) {
      clampBox(g, sx, sy, d + 9, sx, sy, d + 14, P.bronze, 'forged_metal');
    }
  }
  // Sculpted 3D relief on front (z = d + 14) and back (z = d + 9) of the wooden signboard:
  // 1) Diagonal wooden baker's peel (bottom-left to top-right, paddle blade at top-right)
  for (let s = 0; s <= 8; s += 1) {
    clampBox(g, 108 + s, 61 + s, d + 9, 109 + s, 62 + s, d + 14, P.breadCrust);
  }
  clampBox(g, 116, 66, d + 9, 121, 70, d + 14, P.breadGolden);
  // 2) Crossed golden wheat sheaf (bottom-right to top-left, bright wheat ears at top-left)
  for (let s = 0; s <= 8; s += 1) {
    clampBox(g, 120 - s, 61 + s, d + 9, 120 - s, 62 + s, d + 14, P.wheatGold);
  }
  clampBox(g, 107, 67, d + 9, 112, 70, d + 14, P.wheatBright);
  clampBox(g, 109, 66, d + 9, 111, 69, d + 14, P.wheatGold);

  // --- REAR (NORTH) FACADE: Stepped brick piers, delivery door, half-timbering, windows ---
  for (const px of [28, 66, 98, 136, 154]) {
    steppedPier(fRear, { center: px, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  addHalfTimberBay(fRear, 22, 66, 60, 101, P, true);
  addHalfTimberBay(fRear, 66, 112, 60, 101, P, true);
  addHalfTimberBay(fRear, 112, 158, 60, 101, P, true);
  // Rear delivery door (clear x = 106..129, y = 11..52)
  g.clearBox(106, grade + 1, c - 4, 129, 52, c + 6);
  archRing(fRear, {
    center: 118,
    spring: 40,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.brickQuoin,
    joint: P.mortarJoint,
    key: P.stoneTrim,
  });
  addBakeryWindowBay(g, fRear, 'rear', c, 48, 25, 7, 24, P, glassSpecs, false);
  addBakeryWindowBay(g, fRear, 'rear', c, 82, 25, 7, 24, P, glassSpecs, false);
  addBakeryWindowBay(g, fRear, 'rear', c, 46, 70, 7, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fRear, 'rear', c, 88, 70, 8, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fRear, 'rear', c, 134, 70, 7, 22, P, glassSpecs, true);

  // --- LEFT (WEST) FACADE: Brickoven wing, stepped piers, half-timbering, windows ---
  for (const pz of [30, 80, 108]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  addHalfTimberBay(fLeft, 24, 68, 60, 101, P, true);
  addHalfTimberBay(fLeft, 68, 114, 60, 101, P, true);
  addBakeryWindowBay(g, fLeft, 'left', a, 94, 25, 7, 24, P, glassSpecs, false);
  addBakeryWindowBay(g, fLeft, 'left', a, 94, 70, 7, 22, P, glassSpecs, true);
  addBlindBrickArch(fLeft, 34, 70, 6, 22, P);

  // --- RIGHT (EAST) FACADE: 3-bay brick & half-timbered street side with firewood lean-to ---
  for (const pz of [30, 56, 82, 108]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  addHalfTimberBay(fRight, 24, 56, 60, 101, P, true);
  addHalfTimberBay(fRight, 56, 82, 60, 101, P, false);
  addHalfTimberBay(fRight, 82, 114, 60, 101, P, true);
  addBakeryWindowBay(g, fRight, 'right', b, 43, 25, 6, 24, P, glassSpecs, false);
  addBakeryWindowBay(g, fRight, 'right', b, 95, 25, 6, 24, P, glassSpecs, false);
  addBlindBrickArch(fRight, 69, 25, 6, 24, P);
  addBakeryWindowBay(g, fRight, 'right', b, 43, 70, 6, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fRight, 'right', b, 69, 70, 6, 22, P, glassSpecs, true);
  addBakeryWindowBay(g, fRight, 'right', b, 95, 70, 6, 22, P, glassSpecs, true);

  // East stacked birch firewood rack tucked under timber rain hood (x = 163..172, z = 58..80)
  clampBox(g, 163, 8, 58, 172, 22, 80, P.timberLightFlat);
  for (let fy = 10; fy <= 20; fy += 3) {
    for (let fz = 60; fz <= 78; fz += 3) {
      clampBox(g, 164, fy, fz, 173, fy + 1, fz + 1, (fy + fz) % 2 === 0 ? P.timberPlank : P.timberMidFlat);
    }
  }
  clampBox(g, 163, 23, 57, 174, 25, 81, P.roofTile);
  clampBox(g, 172, 8, 58, 173, 23, 59, P.timberDarkFlat);
  clampBox(g, 172, 8, 79, 173, 23, 80, P.timberDarkFlat);

  // =========================================================================
  // 4. THICK-WALLED RED-BRICK BAKING OVEN & TALL SQUARE EXHAUST CHIMNEY
  //    (TRUE HOLLOW UNOBSTRUCTED VERTICAL FLUE SHAFT; ZERO STATIC FIRE/SMOKE)
  // =========================================================================
  // Thick-walled red-brick oven base & vaulted masonry dome (x = 4..34, y = 10..44, z = 36..70)
  clampBox(g, 4, grade, 36, 34, 34, 70, P.brickPrimary);
  // Decorative stone & dark-brick oven belt bands on west/north/south exterior
  clampBox(g, 3, 18, 35, 19, 20, 71, P.stoneTrim);
  clampBox(g, 3, 32, 35, 19, 34, 71, P.brickDarkFlat);
  // Stepped brick vault shoulders tapering from oven chamber into the square chimney shaft (y = 35..54)
  for (let step = 0; step < 10; step += 1) {
    const sy = 35 + step * 2;
    const x0 = Math.min(8, 4 + Math.floor(step * 0.5));
    const x1 = Math.max(26, 34 - step);
    const z0 = Math.min(44, 36 + Math.floor(step * 0.9));
    const z1 = Math.max(62, 70 - Math.floor(step * 0.9));
    clampBox(g, x0, sy, z0, x1, sy + 1, z1, step % 2 === 0 ? P.brickPrimary : P.brickAccent);
  }
  // Tall square red-brick exhaust chimney rising straight to y = 175 (11.0m)
  clampBox(g, 8, 55, 44, 26, 112, 62, P.brickPrimary);
  // Slight architectural taper above roof eave (y = 113..167)
  clampBox(g, 9, 113, 45, 25, 167, 61, P.brickPrimary);
  // Raised corner brick pilasters & iron tie-bands along chimney height
  for (const cy of [64, 88, 112, 136, 156]) {
    clampBox(g, 7, cy, 43, 27, cy + 1, 63, P.stoneTrim);
    clampBox(g, 7, cy + 2, 43, 27, cy + 2, 63, P.iron, 'forged_metal');
  }
  // Corbelled brick chimney crown & cap (y = 168..175)
  clampBox(g, 7, 168, 43, 27, 170, 63, P.brickQuoin);
  clampBox(g, 6, 171, 42, 28, 173, 64, P.stoneTrim);
  clampBox(g, 8, 174, 44, 26, 175, 62, P.brickDarkFlat);

  // Carve vaulted interior oven firebox & arched oven mouth facing east into 1F bakehouse
  g.clearBox(12, 16, 44, 30, 32, 62);
  // Clean firebrick hearth floor (y = 15, ash-toned masonry, zero static fire!)
  clampBox(g, 12, 15, 44, 30, 15, 62, P.firebrickAsh);
  // Arched oven mouth opening into 1F bakehouse (x = 30..36, y = 16..29, z = 47..59)
  g.clearBox(28, 16, 47, 36, 29, 59);
  // Projecting stone oven hearth shelf & iron arch lintel inside 1F bakehouse
  clampBox(g, 33, 14, 44, 38, 15, 62, P.stoneTrim);
  clampBox(g, 33, 30, 46, 35, 31, 60, P.iron, 'forged_metal');
  // Carve TRUE HOLLOW UNOBSTRUCTED VERTICAL FLUE SHAFT from firebox straight through chimney crown
  g.clearBox(14, 20, 50, 20, 179, 56);

  // =========================================================================
  // 5. INTERIOR STAIRCASE & BAKERY FURNISHINGS (1F & 2F)
  // =========================================================================
  // East timber staircase (x = 136..155, z = 34..90, y = 10..60)
  g.clearBox(136, FLOOR2_Y - 2, 32, 156, FLOOR2_Y + 1, 88);
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 86 - s * 2;
    clampBox(g, 138, FLOOR1_Y + 1, sz - 1, 155, sy, sz, P.timberPlank);
    clampBox(g, 137, sy + 1, sz, 138, sy + 10, sz, P.timberDarkFlat);
    clampBox(g, 137, sy + 10, sz - 1, 138, sy + 11, sz + 1, P.timberLightFlat);
  }
  // 2F stairwell safety balustrade
  clampBox(g, 135, FLOOR2_Y + 1, 32, 136, FLOOR2_Y + 11, 88, P.timberDarkFlat);
  for (let z = 36; z <= 84; z += 6) {
    g.clearBox(135, FLOOR2_Y + 3, z, 136, FLOOR2_Y + 9, z + 3);
  }

  // 1F bakehouse heavy oak dough-kneading table with flour dust & proofing loaves (x = 64..98, z = 44..60)
  clampBox(g, 64, grade + 1, 44, 98, grade + 9, 60, P.timberLightFlat);
  g.clearBox(67, grade + 1, 47, 95, grade + 7, 57);
  clampBox(g, 68, grade + 10, 47, 94, grade + 10, 57, P.flourDust);
  clampBox(g, 72, grade + 11, 50, 77, grade + 12, 54, P.pastryCream);
  clampBox(g, 83, grade + 11, 50, 88, grade + 12, 54, P.pastryCream);

  // 1F sales hall wooden counter & flour barrels
  clampBox(g, 38, grade + 1, 96, 82, grade + 10, 102, P.timberPlank);
  clampBox(g, 38, grade + 11, 95, 82, grade + 11, 103, P.timberDarkFlat);
  for (const [bx, bz] of [[32, 82], [32, 92], [148, 104]]) {
    clampBox(g, bx - 3, grade + 1, bz - 3, bx + 3, grade + 10, bz + 3, P.timberMidFlat);
    clampBox(g, bx - 3, grade + 3, bz - 3, bx + 3, grade + 3, bz + 3, P.iron, 'forged_metal');
    clampBox(g, bx - 3, grade + 8, bz - 3, bx + 3, grade + 8, bz + 3, P.iron, 'forged_metal');
    clampBox(g, bx - 2, grade + 11, bz - 2, bx + 2, grade + 11, bz + 2, P.flourDust);
  }

  // 2F flour storage loft: stacked burlap flour sacks, cooling rack, and baker's ledger desk
  for (const [sx, sz] of [[36, 36], [46, 36], [36, 46], [46, 46], [38, 76], [48, 76]]) {
    clampBox(g, sx - 3, FLOOR2_Y + 1, sz - 3, sx + 3, FLOOR2_Y + 7, sz + 3, P.flourSack);
    clampBox(g, sx - 2, FLOOR2_Y + 8, sz - 2, sx + 2, FLOOR2_Y + 11, sz + 2, P.flourSack);
  }
  // 2F baker's ledger desk near north window
  clampBox(g, 82, FLOOR2_Y + 1, 34, 108, FLOOR2_Y + 9, 46, P.timberDarkFlat);
  g.clearBox(85, FLOOR2_Y + 1, 37, 105, FLOOR2_Y + 7, 43);
  clampBox(g, 88, FLOOR2_Y + 10, 38, 102, FLOOR2_Y + 10, 42, P.flourDust);

  // =========================================================================
  // 6. STEEP GABLE CLAY-TILE ROOF, EAVES CORBELS & FLOUR HOIST DORMER
  // =========================================================================
  const over = 8;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = d + over;
  const rcz = (c + d) * 0.5;
  const halfSpanZ = (d - c) * 0.5 + over;
  const roofRise = 40; // ridge at y = 106 + 40 = 146

  // Steep eaves corbels & exposed rafter tails along north, south, west, east eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 3, rz0 + 2, x + 1, plate - 1, c, P.timberDarkFlat);
    clampBox(g, x, plate - 3, d, x + 1, plate - 1, rz1 - 2, P.timberDarkFlat);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 2, plate - 3, z, a, plate - 1, z + 1, P.timberDarkFlat);
    clampBox(g, b, plate - 3, z, rx1 - 2, plate - 1, z + 1, P.timberDarkFlat);
  }

  // East & West half-timbered gable end walls filling cleanly up to roof pitch
  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    if (h <= plate) continue;
    clampBox(g, a, plate, z, a + 4, h - 1, z, P.wallPlaster);
    clampBox(g, b - 4, plate, z, b, h - 1, z, P.wallPlaster);
    // Decorative vertical timber studs on the gable triangles
    if (Math.abs(z - rcz) % 10 === 0) {
      clampBox(g, a - 1, plate, z, a, h - 2, z + 1, P.timberDarkFlat);
      clampBox(g, b, plate, z, b + 1, h - 2, z + 1, P.timberDarkFlat);
    }
  }
  // Horizontal gable tie-beams & attic vent louvers on west & east gables
  clampBox(g, a - 1, plate + 14, c + 16, a, plate + 16, d - 16, P.timberDarkFlat);
  clampBox(g, b, plate + 14, c + 16, b + 1, plate + 16, d - 16, P.timberDarkFlat);
  clampBox(g, a - 1, plate + 26, c + 28, a, plate + 28, d - 28, P.timberDarkFlat);
  clampBox(g, b, plate + 26, c + 28, b + 1, plate + 28, d - 28, P.timberDarkFlat);

  // Main steep gable clay-tile roof slopes (ridge along X)
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    for (let x = rx0; x <= rx1; x += 1) {
      const rib = (Math.floor(x / 5) % 2 === 0 && v > 0.06) ? 1 : 0;
      const col = rib ? P.roofTile : P.roofTileAlt;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, col);
    }
  }
  // Terracotta & bronze ridge crest along the main roof spine
  clampBox(g, rx0 + 1, plate + roofRise, rcz - 2, rx1 - 1, plate + roofRise + 2, rcz + 2, P.roofRidge);
  clampBox(g, rx0 + 2, plate + roofRise + 3, rcz - 1, rx1 - 2, plate + roofRise + 3, rcz + 1, P.bronze, 'forged_metal');
  for (const fx of [rx0 + 4, rx1 - 4]) {
    clampBox(g, fx - 1, plate + roofRise + 3, rcz - 1, fx + 1, plate + roofRise + 6, rcz + 1, P.bronze, 'forged_metal');
  }

  // Front flour-hoist gable dormer (x = 74..106, z = 104..128, y = 104..132)
  const dcx = 90;
  for (let x = 74; x <= 106; x += 1) {
    const u = Math.abs(x - dcx) / 16;
    const h = plate + 4 + Math.round(22 * Math.max(0, 1 - u));
    clampBox(g, x, plate, 114, x, h - 1, 120, P.wallPlaster);
    clampBox(g, x, h - 1, 102, x, h + 1, 126, Math.floor(x / 4) % 2 === 0 ? P.roofTile : P.roofTileAlt);
  }
  // Projecting oak hoist beam & wrought-iron flour pulley hook
  clampBox(g, dcx - 2, plate + 22, 114, dcx + 2, plate + 25, 134, P.timberDarkFlat);
  clampBox(g, dcx, plate + 16, 132, dcx, plate + 21, 132, P.iron, 'forged_metal');
  clampBox(g, dcx - 1, plate + 14, 131, dcx + 1, plate + 16, 133, P.bronze, 'forged_metal');

  // Warm brass wall lanterns flanking the shopfront portal & street counter
  addWallLantern(g, 90, 52, d + 4, P.bronze, P.iron, P.lanternGlow);
  addWallLantern(g, 137, 52, d + 4, P.bronze, P.iron, P.lanternGlow);
  addWallLantern(g, 34, 52, d + 4, P.bronze, P.iron, P.lanternGlow);

  // Herb planter boxes along front plinth corners
  for (const px of [24, 152]) {
    clampBox(g, px - 5, grade + 1, d + 1, px + 5, grade + 5, d + 5, P.timberDarkFlat);
    clampBox(g, px - 4, grade + 6, d + 2, px + 4, grade + 9, d + 4, P.foliageA);
    clampBox(g, px - 2, grade + 8, d + 2, px + 2, grade + 10, d + 4, P.foliageB);
  }

  // Re-assert clear portals, oven firebox mouth, and TRUE HOLLOW UNOBSTRUCTED CHIMNEY FLUE
  g.clearBox(96, grade + 1, d - 6, 131, 55, d + 6);
  g.clearBox(106, grade + 1, c - 4, 129, 52, c + 6);
  g.clearBox(79, FLOOR2_Y + 2, d - 6, 100, 93, d + 4);
  g.clearBox(12, 16, 44, 30, 32, 62);
  g.clearBox(28, 16, 47, 36, 29, 59);
  g.clearBox(14, 20, 50, 20, 179, 56);

  // =========================================================================
  // 7. STRIPED BAKERY LINEN AWNINGS & GUILD PENNANT (`clothParts`)
  // =========================================================================
  // Striped baker's awning valances above the street folding counter window
  for (const [idx, ax] of [44, 58, 72].entries()) {
    clampBox(g, ax - 6, 58, d + 8, ax + 6, 60, d + 10, P.timberDarkFlat);
    clothSpecs.push({
      pos: [ax, 54.5, d + 9.5],
      size: [0.70, 0.52],
      rotation: [0.38, 0, 0],
      tint: idx % 2 === 0 ? P.awningStripeA : P.awningStripeB,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  // East street-side window awnings
  clampBox(g, b + 3, 57, 37, b + 6, 59, 49, P.timberDarkFlat);
  clothSpecs.push({
    pos: [b + 4.5, 53, 43],
    size: [0.70, 0.58],
    rotation: [0, Math.PI * 0.5, -0.36],
    tint: P.awningStripeA,
    pin: 'top',
    amplitude: 0.035,
  });
  clampBox(g, b + 3, 57, 89, b + 6, 59, 101, P.timberDarkFlat);
  clothSpecs.push({
    pos: [b + 4.5, 53, 95],
    size: [0.70, 0.58],
    rotation: [0, Math.PI * 0.5, -0.36],
    tint: P.awningStripeB,
    pin: 'top',
    amplitude: 0.035,
  });
  // Rear delivery canopy valance
  clampBox(g, 112, 58, c - 5, 124, 60, c - 3, P.timberDarkFlat);
  clothSpecs.push({
    pos: [118, 54, c - 4.2],
    size: [0.70, 0.55],
    rotation: [-0.36, 0, 0],
    tint: P.awningStripeA,
    pin: 'top',
    amplitude: 0.04,
  });

  // =========================================================================
  // 8. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });
  h.atomicSpec = atomicSpec;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.roomKit = roomKit;
  h.kineticParts = kineticParts;
  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bakery_counter_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 1.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.625, z: 2.0 }) }),
  }),
  Object.freeze({
    id: 'brickoven_baking_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.625, z: -0.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.625, z: -1.5938 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.625, z: -0.9 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bakery_counter_port',
      kind: 'station',
      domain: 'bakery_craft',
      socket: 'bakery_counter_station',
      at: Object.freeze([0, 0.625, 1.125]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12,12,10],"options":["plan_primary","plan_alt"]},{"id":"stair_f1_to_f2","kind":"stair","at":[2,0.625,-1.5],"yaw":0,"sizeM":[4,7,2],"options":["timber_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.625,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_brick","trim_weathered"]},{"id":"stair_f1_to_f2_alt","kind":"stair","at":[2,0.625,1.5],"yaw":0,"sizeM":[4,7,2],"options":["timber_stair_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_bakery_sales_hall","floorId":0,"kind":"shop","x":0,"z":1.125,"hx":4.125,"hz":1.375,"floorY":0.625,"ceiling":2.9375},{"roomId":"ground_brickoven_bakehouse","floorId":0,"kind":"workshop","x":0,"z":-1.5938,"hx":4.125,"hz":1.2813,"floorY":0.625,"ceiling":2.9375},{"roomId":"second_flour_loft","floorId":1,"kind":"storage","x":0,"z":-0.1875,"hx":4.125,"hz":2.6875,"floorY":3.75,"ceiling":2.8125}],"connectors":[{"id":"door_sales_to_bakehouse","kind":"door","from":"ground_bakery_sales_hall","to":"ground_brickoven_bakehouse","points":[[0,0.625,0.25],[0,0.625,-0.75]]},{"id":"stair_f1_to_f2","kind":"stair","from":"ground_brickoven_bakehouse","to":"second_flour_loft"}],"targets":[{"id":"bakery_sales_counter","kind":"room","at":[0,0.625,1.125]},{"id":"brickoven_hearth_focus","kind":"room","at":[-1.5,0.625,-1.5938]},{"id":"flour_loft_focus","kind":"room","at":[0,3.75,-0.1875]}],"parts":[{"id":"finish_trim","roomId":"ground_bakery_sales_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_bakery_sales_hall","floorId":0,"kind":"shop","x":0,"z":-1.125,"hx":4.125,"hz":1.375,"floorY":0.625,"ceiling":2.9375},{"roomId":"ground_brickoven_bakehouse","floorId":0,"kind":"workshop","x":0,"z":1.5938,"hx":4.125,"hz":1.2813,"floorY":0.625,"ceiling":2.9375},{"roomId":"second_flour_loft","floorId":1,"kind":"storage","x":0,"z":0.1875,"hx":4.125,"hz":2.6875,"floorY":3.75,"ceiling":2.8125}],"connectors":[{"id":"door_sales_to_bakehouse_alt","kind":"door","from":"ground_bakery_sales_hall","to":"ground_brickoven_bakehouse","points":[[0,0.625,-0.25],[0,0.625,0.75]]},{"id":"stair_f1_to_f2_alt","kind":"stair","from":"ground_brickoven_bakehouse","to":"second_flour_loft"}],"targets":[{"id":"bakery_sales_counter","kind":"room","at":[0,0.625,-1.125]},{"id":"brickoven_hearth_focus","kind":"room","at":[-1.5,0.625,1.5938]},{"id":"flour_loft_focus","kind":"room","at":[0,3.75,0.1875]}],"parts":[{"id":"finish_trim","roomId":"ground_bakery_sales_hall"}]},{"id":"timber_stair","kind":"stair","widthM":1.1,"points":[[-1.2,0,0],[1.2,3.125,0]]},{"id":"trim_brick","kind":"wall","material":"brick"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"timber_stair_alt","kind":"stair","widthM":1.1,"points":[[-1.2,0,0],[1.2,3.125,0]]}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  atomicSpec,
  interactionSockets,
  furnishingMeta,
  roomKit,
  kineticParts,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
