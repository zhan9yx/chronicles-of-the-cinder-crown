/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/p4b_brickoven_bakery_branch.js
 * Phase 4 Wave P4A02 - c9_blp_brickoven_bakery_branch (砖炉烘焙分铺, 真实 2 层可通行精修重制).
 *
 * Independent V3 Mastercraft commercial brick-and-timber bakery branch at 1/16m lattice:
 * - Grounded ashlar stone plinth (y = 0..10), street entry steps, cheek walls, and plinth vents
 *   with zero floating geometry (`groundOffsetY === 0`, `detached_cells === 0`).
 * - Thick-walled red-brick vaulted baking oven on the west flank rising into a tall square
 *   brick exhaust chimney with a true hollow unobstructed vertical flue shaft (`interiorMeta.flueChannels`).
 * - Street-facing folding timber counter window hinged open on iron stays displaying freshly
 *   baked loaves, baguettes, tarts, and wicker baskets, plus hanging carved oak signboard with
 *   crossed wheat sheaves and baker's peel.
 * - Continuous, even-aligned 2-flight L-shaped solid oak staircase (`rise=2, run=4`, 14 voxels
 *   wide, 26.6 deg slope) with spacious mid-landing and >= 42 voxels of clear headroom,
 *   guaranteeing walkable 1F-to-2F connectivity at both LOD0 and LOD1.
 * - Steep clay-tile gable roof with flour-hoist dormer, warm brass wall lanterns (`emissive_lamp`),
 *   recessed multi-pane windows (`glassPanes`), and striped bakery awnings (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_blp_brickoven_bakery_branch';
export const entryId = id;

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 180;
const DIM_Y = 180;
const DIM_Z = 144;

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
const PLATE_Y = facadePlan.plate; // 106 -> 6.625m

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
      floorY: r3(FLOOR1_Y * VOXEL_SIZE),
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: 11, y1: 57, z0: 68, z1: 112 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_brickoven_bakehouse',
      name: '一楼红砖烤炉作坊',
      floor: 1,
      floorY: r3(FLOOR1_Y * VOXEL_SIZE),
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: 11, y1: 57, z0: 26, z1: 67 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_flour_loft',
      name: '二楼储粉阁楼与账房',
      floor: 2,
      floorY: r3(FLOOR2_Y * VOXEL_SIZE),
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 156, y0: 61, y1: 105, z0: 26, z1: 112 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east_l_turn',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 88, x1: 155, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 28, z1: 91 }),
      direction: 'north_then_west',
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
  groundOffsetY: 0,
  facadePlan,
  interiorMeta,
});

function measureOccupiedBounds(g) {
  const { dimX: X, dimY: Y, dimZ: Z, cells } = g;
  let minVX = X;
  let minVY = Y;
  let minVZ = Z;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  const strideY = X * Z;
  for (let y = 0; y < Y; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < Z; z += 1) {
      const zOff = yOff + z * X;
      for (let x = 0; x < X; x += 1) {
        if (!cells[zOff + x]) continue;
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

function addWallLantern(g, cx, topY, wallZ, cz, bronze, iron, glow) {
  // Horizontal iron wall bracket anchored solidly into the masonry at wallZ
  clampBox(g, cx, topY - 1, Math.min(wallZ, cz), cx, topY, Math.max(wallZ, cz), iron, 'metallic_forged');
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'metallic_forged');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'metallic_forged');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_lamp');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'metallic_forged');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, 'metallic_forged');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, 'metallic_forged');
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
    Math.max(c0[2], c1[2]),
  );

  // Crisp timber cross-mullions at d = -3..-2 (real glassPanes fill the open glazing plane)
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -3, uCenter, v1, -2, P.timberDarkFlat);
  stamp(u0, vMid, -3, u1, vMid, -2, P.timberDarkFlat);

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
    for (let lv = vBase + 4; lv <= v1 - 4; lv += 4) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, 'metallic_forged');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, 'metallic_forged');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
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
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.timberDarkFlat);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.timberDarkFlat);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.timberDarkFlat);
  stamp(u0, y0, 1, u0 + 2, y1, 2, P.timberDarkFlat);
  stamp(u1 - 2, y0, 1, u1, y1, 2, P.timberDarkFlat);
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
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.bronze, 'metallic_forged');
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

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  // Immediately evaluate paint(...) helpers to integer hex colors
  const plinthFn = paint('ashlar', 0x6a645a);
  const plinthDarkFn = paint('ashlar', 0x4f4a43);
  const cobbleFn = paint('ashlar', 0x8d8578);
  const brickFn = paint('ashlar', 0xa64935);
  const brickAccentFn = paint('ashlar', 0x8f3c2b);
  const plasterFn = paint('plaster', 0xf0e6d0);
  const plankFn = paint('timber', 0xa67b4f);
  const tileFn = paint('tile', 0x9c462e);
  const tileAltFn = paint('tile', 0xb6583b);

  const P = {
    plinthStone: plinthFn(6, 6, 6),
    plinthDark: plinthDarkFn(6, 6, 6),
    stoneTrim: 0x9b9282,
    cobbleFloor: cobbleFn(4, 4, 4),
    tileFloorWarm: 0xb68b67,
    brickPrimary: brickFn(6, 6, 6),
    brickAlt: brickFn(12, 12, 6),
    brickAccent: brickAccentFn(6, 6, 6),
    brickQuoin: 0xb7573f,
    brickDarkFlat: 0x763022,
    brickLightFlat: 0xc2694f,
    mortarJoint: 0xd4c8b2,
    wallPlaster: plasterFn(6, 12, 6),
    wallPlasterAlt: plasterFn(14, 20, 10),
    timberDarkFlat: 0x4a3221,
    timberMidFlat: 0x6d4b31,
    timberLightFlat: 0x8f6642,
    timberPlank: plankFn(6, 6, 6),
    roofTile: tileFn(6, 6, 6),
    roofTileAlt: tileAltFn(6, 6, 6),
    roofRidge: 0x7a3320,
    shutterGreen: 0x3b6748,
    shutterDark: 0x284932,
    awningStripeA: 0xb54434,
    awningStripeB: 0xf3ead6,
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
    clampBox(g, sx + 1, 14, 131, sx + 3, 16, 133, P.bronze, 'metallic_forged');
  }
  // Plinth recessed cellar vents on front and east
  for (const vx of [46, 70, 146]) {
    g.clearBox(vx - 5, 3, 118, vx + 5, 7, 125);
    clampBox(g, vx - 6, 8, 119, vx + 6, 9, 122, P.stoneTrim);
    for (let bx = vx - 3; bx <= vx + 3; bx += 3) {
      clampBox(g, bx, 3, 120, bx, 7, 120, P.iron, 'metallic_forged');
    }
  }
  for (const vz of [46, 88]) {
    g.clearBox(161, 3, vz - 5, 168, 7, vz + 5);
    clampBox(g, 162, 8, vz - 6, 166, 9, vz + 6, P.stoneTrim);
  }

  // =========================================================================
  // 2. TWO-STORY SHELL: RED-BRICK 1F + HALF-TIMBERED 2F & WALKABLE INTERIOR
  // =========================================================================
  clampBox(g, a, grade, c, b, FLOOR2_Y - 2, d, P.brickPrimary);
  clampBox(g, a, FLOOR2_Y - 1, c, b, plate, d, P.wallPlaster);

  // Carve 1F & 2F walkable interior volumes
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F warm terracotta-and-cobble checkerboard floor
  for (let z = c + 6; z <= d - 6; z += 16) {
    for (let x = a + 6; x <= b - 6; x += 16) {
      const alt = ((Math.floor(x / 16) + Math.floor(z / 16)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(b - 6, x + 15), grade, Math.min(d - 6, z + 15), alt ? P.cobbleFloor : P.tileFloorWarm);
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
    stamp(u0, grade, 1, u1, grade + 2, 2, P.plinthStone);
    stamp(u0, grade + 3, 1, u1, grade + 4, 3, P.stoneTrim);
    stamp(u0, 24, 1, u1, 25, 2, P.stoneTrim);
    addBeltCourse(stamp, u0, u1, 56, P, true);
    stamp(u0, 70, 1, u1, 71, 2, P.timberMidFlat);
    addBeltCourse(stamp, u0, u1, 101, P, true);
    addCornerQuoins(stamp, u0, 1, 15, 55, P);
    addCornerQuoins(stamp, u1, -1, 15, 55, P);
    stamp(u0, 60, 1, u0 + 3, 102, 3, P.timberDarkFlat);
    stamp(u1 - 3, 60, 1, u1, 102, 3, P.timberDarkFlat);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [28, 86, 140, 154]) {
    steppedPier(fFront, { center: px, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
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
  g.clearBox(79, FLOOR2_Y + 2, d - 6, 100, 93, d + 4);
  fFront(76, FLOOR2_Y + 1, -2, 78, 95, 3, P.timberDarkFlat);
  fFront(101, FLOOR2_Y + 1, -2, 103, 95, 3, P.timberDarkFlat);
  fFront(76, 94, -2, 103, 96, 3, P.timberDarkFlat);
  fFront(70, FLOOR2_Y + 2, 2, 75, 93, 3, P.shutterGreen);
  fFront(104, FLOOR2_Y + 2, 2, 109, 93, 3, P.shutterGreen);
  fFront(70, FLOOR2_Y + 10, 4, 76, FLOOR2_Y + 11, 4, P.iron, 'metallic_forged');
  fFront(103, FLOOR2_Y + 10, 4, 109, FLOOR2_Y + 11, 4, P.iron, 'metallic_forged');

  // --- STREET-FACING FOLDING TIMBER COUNTER WINDOW WITH LOAVES & PASTRIES (x = 38..78) ---
  g.clearBox(40, 26, d - 6, 76, 48, d + 6);
  fFront(36, 20, -2, 39, 50, 3, P.brickQuoin);
  fFront(77, 20, -2, 80, 50, 3, P.brickQuoin);
  fFront(35, 49, -2, 81, 52, 4, P.timberDarkFlat);
  fFront(40, 15, 1, 76, 23, 2, P.timberLightFlat);
  for (let wx = 44; wx <= 72; wx += 7) {
    fFront(wx, 16, 2, wx + 2, 22, 3, P.timberDarkFlat);
  }
  clampBox(g, 36, 24, d - 4, 80, 26, d + 10, P.timberPlank);
  clampBox(g, 36, 26, d + 9, 80, 27, d + 10, P.timberDarkFlat);
  for (const bx of [40, 58, 76]) {
    clampBox(g, bx - 1, 16, d + 1, bx + 1, 23, d + 3, P.timberDarkFlat);
    for (let s = 0; s <= 7; s += 1) {
      clampBox(g, bx - 1, 17 + s, d + 2 + s, bx + 1, 18 + s, d + 3 + s, P.timberMidFlat);
    }
  }
  // Hinged upper folding timber shutter propped open upward (overlapping steps -> zero detached)
  for (let s = 0; s <= 10; s += 1) {
    const sy = 50 + Math.round(s * 0.45);
    const sz = d + 1 + s;
    clampBox(g, 38, sy, sz - 1, 78, sy + 1, sz, s % 3 === 0 ? P.timberDarkFlat : P.timberLightFlat);
  }
  // Forged-iron diagonal stay rods (2-voxel vertical overlap per step -> solidly connected)
  for (const rx of [40, 76]) {
    for (let s = 0; s <= 8; s += 1) {
      const sy0 = 40 + Math.round(s * 1.4);
      clampBox(g, rx, sy0, d + s, rx, sy0 + 2, d + 1 + s, P.iron, 'metallic_forged');
    }
  }
  // Baked goods & pastries arranged densely across the projecting street counter
  clampBox(g, 41, 27, d + 1, 51, 29, d + 8, P.basketWicker);
  g.clearBox(42, 28, d + 2, 50, 29, d + 7);
  clampBox(g, 42, 28, d + 2, 46, 31, d + 6, P.breadCrust);
  clampBox(g, 43, 31, d + 3, 45, 32, d + 5, P.breadGolden);
  clampBox(g, 47, 28, d + 3, 50, 31, d + 7, P.breadCrust);
  clampBox(g, 48, 31, d + 4, 49, 32, d + 6, P.flourDust);
  clampBox(g, 53, 27, d + 2, 64, 28, d + 8, P.timberDarkFlat);
  clampBox(g, 54, 29, d + 2, 63, 30, d + 4, P.breadGolden);
  clampBox(g, 56, 30, d + 3, 57, 30, d + 3, P.breadDark);
  clampBox(g, 60, 30, d + 3, 61, 30, d + 3, P.breadDark);
  clampBox(g, 54, 29, d + 6, 63, 31, d + 8, P.breadCrust);
  clampBox(g, 55, 31, d + 6, 62, 31, d + 7, P.wheatGold);
  clampBox(g, 66, 27, d + 1, 76, 29, d + 8, P.basketWicker);
  clampBox(g, 67, 30, d + 2, 70, 31, d + 5, P.pastryCream);
  clampBox(g, 68, 31, d + 3, 69, 32, d + 4, P.berryJam);
  clampBox(g, 72, 30, d + 2, 75, 31, d + 5, P.breadGolden);
  clampBox(g, 73, 31, d + 3, 74, 32, d + 4, P.berryJam);
  clampBox(g, 69, 30, d + 6, 74, 32, d + 8, P.breadCrust);
  clampBox(g, 70, 32, d + 7, 73, 32, d + 7, P.flourDust);
  clampBox(g, 40, 27, d - 6, 76, 28, d - 1, P.timberPlank);
  for (let lx = 44; lx <= 72; lx += 8) {
    clampBox(g, lx, 29, d - 5, lx + 4, 31, d - 2, P.breadGolden);
    clampBox(g, lx + 1, 32, d - 4, lx + 3, 32, d - 3, P.flourDust);
  }
  glassSpecs.push({
    face: 'front',
    plane: d,
    u: 58,
    v: 44,
    d: -2.0,
    size: [r3(34 * VOXEL_SIZE), r3(8 * VOXEL_SIZE)],
    tint: 0xffe6ad,
  });

  // --- HANGING CROSSED WHEAT SHEAVES & BAKER'S PEEL WOODEN SIGNBOARD ---
  clampBox(g, 113, 68, d, 115, 78, d + 2, P.iron, 'metallic_forged');
  clampBox(g, 113, 75, d + 2, 115, 76, d + 14, P.iron, 'metallic_forged');
  for (let s = 0; s <= 7; s += 1) {
    clampBox(g, 114, 68 + s, d + 2 + s, 114, 69 + s, d + 3 + s, P.iron, 'metallic_forged');
  }
  clampBox(g, 108, 72, d + 11, 108, 75, d + 12, P.iron, 'metallic_forged');
  clampBox(g, 120, 72, d + 11, 120, 75, d + 12, P.iron, 'metallic_forged');
  clampBox(g, 106, 75, d + 11, 122, 76, d + 12, P.iron, 'metallic_forged');
  clampBox(g, 104, 59, d + 10, 124, 72, d + 13, P.timberDarkFlat);
  clampBox(g, 106, 61, d + 10, 122, 70, d + 13, P.timberLightFlat);
  for (const sx of [105, 123]) {
    for (const sy of [60, 71]) {
      clampBox(g, sx, sy, d + 9, sx, sy, d + 14, P.bronze, 'metallic_forged');
    }
  }
  for (let s = 0; s <= 8; s += 1) {
    clampBox(g, 108 + s, 61 + s, d + 9, 109 + s, 62 + s, d + 14, P.breadCrust);
  }
  clampBox(g, 116, 66, d + 9, 121, 70, d + 14, P.breadGolden);
  for (let s = 0; s <= 8; s += 1) {
    clampBox(g, 120 - s, 61 + s, d + 9, 120 - s, 62 + s, d + 14, P.wheatGold);
  }
  clampBox(g, 107, 67, d + 9, 112, 70, d + 14, P.wheatBright);
  clampBox(g, 109, 66, d + 9, 111, 69, d + 14, P.wheatGold);

  // --- REAR (NORTH) FACADE ---
  for (const px of [28, 66, 98, 136, 154]) {
    steppedPier(fRear, { center: px, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  addHalfTimberBay(fRear, 22, 66, 60, 101, P, true);
  addHalfTimberBay(fRear, 66, 112, 60, 101, P, true);
  addHalfTimberBay(fRear, 112, 158, 60, 101, P, true);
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

  // --- LEFT (WEST) FACADE ---
  for (const pz of [30, 80, 108]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 55, half: 3, stone: P.brickQuoin, trim: P.stoneTrim });
  }
  addHalfTimberBay(fLeft, 24, 68, 60, 101, P, true);
  addHalfTimberBay(fLeft, 68, 114, 60, 101, P, true);
  addBakeryWindowBay(g, fLeft, 'left', a, 94, 25, 7, 24, P, glassSpecs, false);
  addBakeryWindowBay(g, fLeft, 'left', a, 94, 70, 7, 22, P, glassSpecs, true);
  addBlindBrickArch(fLeft, 34, 70, 6, 22, P);

  // --- RIGHT (EAST) FACADE ---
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

  // East stacked birch firewood rack tucked under timber rain hood
  clampBox(g, 163, 8, 58, 172, 22, 80, P.timberLightFlat);
  for (let fy = 10; fy <= 20; fy += 4) {
    for (let fz = 60; fz <= 78; fz += 4) {
      clampBox(g, 164, fy, fz, 173, fy + 2, fz + 2, (fy + fz) % 2 === 0 ? P.timberPlank : P.timberMidFlat);
    }
  }
  clampBox(g, 163, 23, 57, 174, 25, 81, P.roofTile);
  clampBox(g, 172, 8, 58, 173, 23, 59, P.timberDarkFlat);
  clampBox(g, 172, 8, 79, 173, 23, 80, P.timberDarkFlat);

  // =========================================================================
  // 4. THICK-WALLED RED-BRICK BAKING OVEN & TALL SQUARE EXHAUST CHIMNEY
  // =========================================================================
  clampBox(g, 4, grade, 36, 34, 34, 70, P.brickPrimary);
  clampBox(g, 3, 18, 35, 19, 20, 71, P.stoneTrim);
  clampBox(g, 3, 32, 35, 19, 34, 71, P.brickDarkFlat);
  for (let step = 0; step < 10; step += 1) {
    const sy = 35 + step * 2;
    const x0 = Math.min(8, 4 + Math.floor(step * 0.5));
    const x1 = Math.max(26, 34 - step);
    const z0 = Math.min(44, 36 + Math.floor(step * 0.9));
    const z1 = Math.max(62, 70 - Math.floor(step * 0.9));
    clampBox(g, x0, sy, z0, x1, sy + 1, z1, step % 2 === 0 ? P.brickPrimary : P.brickAccent);
  }
  clampBox(g, 8, 55, 44, 26, 112, 62, P.brickPrimary);
  clampBox(g, 9, 113, 45, 25, 167, 61, P.brickPrimary);
  for (const cy of [64, 88, 112, 136, 156]) {
    clampBox(g, 7, cy, 43, 27, cy + 1, 63, P.stoneTrim);
    clampBox(g, 7, cy + 2, 43, 27, cy + 2, 63, P.iron, 'metallic_forged');
  }
  clampBox(g, 7, 168, 43, 27, 170, 63, P.brickQuoin);
  clampBox(g, 6, 171, 42, 28, 173, 64, P.stoneTrim);
  clampBox(g, 8, 174, 44, 26, 175, 62, P.brickDarkFlat);

  // Vaulted oven firebox, hearth, mouth, and true hollow vertical flue shaft
  g.clearBox(12, 16, 44, 30, 32, 62);
  clampBox(g, 12, 15, 44, 30, 15, 62, P.firebrickAsh);
  g.clearBox(28, 16, 47, 36, 29, 59);
  clampBox(g, 33, 14, 44, 38, 15, 62, P.stoneTrim);
  clampBox(g, 33, 30, 46, 35, 31, 60, P.iron, 'metallic_forged');
  g.clearBox(14, 20, 50, 20, 179, 56);

  // =========================================================================
  // 5. CONTINUOUS EVEN-ALIGNED 2-FLIGHT L-SHAPED STAIRCASE & FURNISHINGS
  //    Flight 1: East wall ascending North (x=142..155, z=91..44, y=12..34, rise=2, run=4)
  //    Mid-landing: NE corner (x=140..155, z=28..43, y=34)
  //    Flight 2: North bay ascending West (x=139..88, z=28..41, y=36..60, rise=2, run=4)
  // =========================================================================
  // Carve wide unobstructed stairwell opening through Story 2 floor slab & rafters
  g.clearBox(140, FLOOR2_Y - 4, 28, 155, PLATE_Y - 4, 91);
  g.clearBox(88, FLOOR2_Y - 4, 28, 139, PLATE_Y - 4, 41);

  // Flight 1 (12 steps, y = 12..34)
  for (let s = 0; s < 12; s += 1) {
    const syTop = FLOOR1_Y + (s + 1) * 2; // 12..34
    const sz1 = 91 - s * 4;
    const sz0 = sz1 - 3;
    clampBox(g, 142, FLOOR1_Y + 1, sz0, 155, syTop - 1, sz1, P.timberDarkFlat);
    clampBox(g, 142, syTop, sz0, 155, syTop, sz1, P.timberPlank);
    g.clearBox(142, syTop + 1, sz0, 155, Math.min(PLATE_Y - 4, syTop + 44), sz1);
  }
  // Clear bottom approach landing on 1F (x=136..155, z=92..112)
  g.clearBox(136, FLOOR1_Y + 1, 92, 155, FLOOR2_Y - 5, 112);

  // Mid-landing at NE corner (y = 34, x = 140..155, z = 28..43)
  clampBox(g, 140, FLOOR1_Y + 1, 28, 155, 33, 43, P.timberDarkFlat);
  clampBox(g, 140, 34, 28, 155, 34, 43, P.timberPlank);
  g.clearBox(140, 35, 28, 155, PLATE_Y - 4, 43);

  // Flight 2 (13 steps, y = 36..60) — solid 5-voxel soffit connected to north wall & mid-landing
  for (let s = 0; s < 13; s += 1) {
    const syTop = 34 + (s + 1) * 2; // 36..60
    const sx1 = 139 - s * 4;
    const sx0 = sx1 - 3;
    clampBox(g, sx0, syTop - 5, 28, sx1, syTop - 1, 41, P.timberDarkFlat);
    clampBox(g, sx0, syTop, 28, sx1, syTop, 41, P.timberPlank);
    g.clearBox(sx0, syTop + 1, 28, sx1, PLATE_Y - 4, 41);
  }
  // Clear top exit landing on 2F (x=64..87, z=28..52)
  g.clearBox(64, FLOOR2_Y + 1, 28, 87, PLATE_Y - 4, 52);

  // 2F stairwell safety balustrades (kept strictly outside the 14-voxel clear tread corridor)
  clampBox(g, 139, FLOOR2_Y + 1, 42, 139, FLOOR2_Y + 11, 91, P.timberDarkFlat);
  for (let z = 46; z <= 86; z += 6) {
    g.clearBox(139, FLOOR2_Y + 3, z, 139, FLOOR2_Y + 9, z + 3);
  }
  clampBox(g, 88, FLOOR2_Y + 1, 42, 139, FLOOR2_Y + 11, 42, P.timberDarkFlat);
  for (let x = 92; x <= 134; x += 6) {
    g.clearBox(x, FLOOR2_Y + 3, 42, x + 3, FLOOR2_Y + 9, 42);
  }

  // 1F bakehouse heavy oak dough-kneading table with flour dust & proofing loaves
  clampBox(g, 64, grade + 1, 44, 98, grade + 9, 60, P.timberLightFlat);
  g.clearBox(67, grade + 1, 47, 95, grade + 7, 57);
  clampBox(g, 68, grade + 10, 47, 94, grade + 10, 57, P.flourDust);
  clampBox(g, 72, grade + 11, 50, 77, grade + 12, 54, P.pastryCream);
  clampBox(g, 83, grade + 11, 50, 88, grade + 12, 54, P.pastryCream);

  // 1F sales hall wooden counter & flour barrels (clear of east stair approach!)
  clampBox(g, 38, grade + 1, 96, 82, grade + 10, 102, P.timberPlank);
  clampBox(g, 38, grade + 11, 95, 82, grade + 11, 103, P.timberDarkFlat);
  for (const [bx, bz] of [[32, 82], [32, 92]]) {
    clampBox(g, bx - 3, grade + 1, bz - 3, bx + 3, grade + 10, bz + 3, P.timberMidFlat);
    clampBox(g, bx - 3, grade + 3, bz - 3, bx + 3, grade + 3, bz + 3, P.iron, 'metallic_forged');
    clampBox(g, bx - 3, grade + 8, bz - 3, bx + 3, grade + 8, bz + 3, P.iron, 'metallic_forged');
    clampBox(g, bx - 2, grade + 11, bz - 2, bx + 2, grade + 11, bz + 2, P.flourDust);
  }

  // 2F flour storage loft: stacked burlap flour sacks & baker's ledger desk (clear of top landing)
  for (const [sx, sz] of [[36, 36], [46, 36], [36, 46], [46, 46], [38, 76], [48, 76]]) {
    clampBox(g, sx - 3, FLOOR2_Y + 1, sz - 3, sx + 3, FLOOR2_Y + 7, sz + 3, P.flourSack);
    clampBox(g, sx - 2, FLOOR2_Y + 8, sz - 2, sx + 2, FLOOR2_Y + 11, sz + 2, P.flourSack);
  }
  clampBox(g, 76, FLOOR2_Y + 1, 64, 104, FLOOR2_Y + 9, 76, P.timberDarkFlat);
  g.clearBox(79, FLOOR2_Y + 1, 67, 101, FLOOR2_Y + 7, 73);
  clampBox(g, 82, FLOOR2_Y + 10, 68, 98, FLOOR2_Y + 10, 72, P.flourDust);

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
  const roofRise = 40;

  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 3, rz0 + 2, x + 1, plate - 1, c, P.timberDarkFlat);
    clampBox(g, x, plate - 3, d, x + 1, plate - 1, rz1 - 2, P.timberDarkFlat);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 2, plate - 3, z, a, plate - 1, z + 1, P.timberDarkFlat);
    clampBox(g, b, plate - 3, z, rx1 - 2, plate - 1, z + 1, P.timberDarkFlat);
  }

  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    if (h <= plate) continue;
    clampBox(g, a, plate, z, a + 4, h - 1, z, P.wallPlaster);
    clampBox(g, b - 4, plate, z, b, h - 1, z, P.wallPlaster);
    if (Math.abs(z - rcz) % 10 === 0) {
      clampBox(g, a - 1, plate, z, a, h - 2, z + 1, P.timberDarkFlat);
      clampBox(g, b, plate, z, b + 1, h - 2, z + 1, P.timberDarkFlat);
    }
  }
  clampBox(g, a - 1, plate + 14, c + 16, a, plate + 16, d - 16, P.timberDarkFlat);
  clampBox(g, b, plate + 14, c + 16, b + 1, plate + 16, d - 16, P.timberDarkFlat);
  clampBox(g, a - 1, plate + 26, c + 28, a, plate + 28, d - 28, P.timberDarkFlat);
  clampBox(g, b, plate + 26, c + 28, b + 1, plate + 28, d - 28, P.timberDarkFlat);

  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    const col = Math.floor(Math.abs(z - rcz) / 5) % 2 === 0 ? P.roofTile : P.roofTileAlt;
    clampBox(g, rx0, Math.max(plate, h - 2), z, rx1, h, z, col);
  }
  clampBox(g, rx0 + 1, plate + roofRise, rcz - 2, rx1 - 1, plate + roofRise + 2, rcz + 2, P.roofRidge);
  clampBox(g, rx0 + 2, plate + roofRise + 3, rcz - 1, rx1 - 2, plate + roofRise + 3, rcz + 1, P.bronze, 'metallic_forged');
  for (const fx of [rx0 + 4, rx1 - 4]) {
    clampBox(g, fx - 1, plate + roofRise + 3, rcz - 1, fx + 1, plate + roofRise + 6, rcz + 1, P.bronze, 'metallic_forged');
  }

  // Front flour-hoist gable dormer
  const dcx = 90;
  for (let x = 74; x <= 106; x += 1) {
    const u = Math.abs(x - dcx) / 16;
    const h = plate + 4 + Math.round(22 * Math.max(0, 1 - u));
    clampBox(g, x, plate, 114, x, h - 1, 120, P.wallPlaster);
    clampBox(g, x, h - 1, 102, x, h + 1, 126, Math.floor(x / 4) % 2 === 0 ? P.roofTile : P.roofTileAlt);
  }
  clampBox(g, dcx - 2, plate + 22, 114, dcx + 2, plate + 25, 134, P.timberDarkFlat);
  clampBox(g, dcx, plate + 16, 132, dcx, plate + 21, 132, P.iron, 'metallic_forged');
  clampBox(g, dcx - 1, plate + 14, 131, dcx + 1, plate + 16, 133, P.bronze, 'metallic_forged');

  // Warm brass wall lanterns anchored solidly to front masonry at z = d
  addWallLantern(g, 90, 52, d, d + 4, P.bronze, P.iron, P.lanternGlow);
  addWallLantern(g, 137, 52, d, d + 4, P.bronze, P.iron, P.lanternGlow);
  addWallLantern(g, 34, 52, d, d + 4, P.bronze, P.iron, P.lanternGlow);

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
  // 7. STRIPED BAKERY LINEN AWNINGS (`clothParts`)
  // =========================================================================
  for (const [idx, ax] of [44, 58, 72].entries()) {
    clothSpecs.push({
      pos: [ax, 54.5, d + 9.5],
      size: [0.84, 0.52],
      rotation: [0.38, 0, 0],
      tint: idx % 2 === 0 ? P.awningStripeA : P.awningStripeB,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  clothSpecs.push({
    pos: [b + 4.5, 53, 43],
    size: [1.05, 0.58],
    rotation: [0, Math.PI * 0.5, -0.36],
    tint: P.awningStripeA,
    pin: 'top',
    amplitude: 0.035,
  });
  clothSpecs.push({
    pos: [b + 4.5, 53, 95],
    size: [1.05, 0.58],
    rotation: [0, Math.PI * 0.5, -0.36],
    tint: P.awningStripeB,
    pin: 'top',
    amplitude: 0.035,
  });
  clothSpecs.push({
    pos: [118, 54, c - 4.2],
    size: [1.45, 0.55],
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
      return Object.freeze({
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        rotation: Object.freeze([0, side ? r4(Math.PI * 0.5) : 0, 0]),
        tint: gs.tint,
      });
    }),
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) =>
      Object.freeze({
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        rotation: Object.freeze(cs.rotation.map((v) => r4(v))),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      }),
    ),
  );

  return finish(entryId, g, finishOpts, {
    interiorMode: 'procedural',
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  id,
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.25,11,8.75],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.544,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.182,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.544,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.182,"z":0,"hx":2.343,"hz":3.275,"floorY":0,"ceiling":4.02},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.363,"z":0,"hx":2.162,"hz":3.275,"floorY":0,"ceiling":4.02},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.182,"z":0,"hx":2.343,"hz":3.275,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.363,"z":0,"hx":2.162,"hz":3.275,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-0.7762,0,0],[1.0658,0,0]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-0.7762,4.2,0],[1.0658,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.182,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.363,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.182,4.2,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.363,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_stall_aisle","floorId":0,"kind":"hall","x":-2.544,"z":0,"hx":1.981,"hz":3.275,"floorY":0,"ceiling":4.02},{"roomId":"f0_tack_room","floorId":0,"kind":"storage","x":2.001,"z":0,"hx":2.524,"hz":3.275,"floorY":0,"ceiling":4.02},{"roomId":"f1_hay_loft","floorId":1,"kind":"storage","x":-2.544,"z":0,"hx":1.981,"hz":3.275,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_groom_quarters","floorId":1,"kind":"bedroom","x":2.001,"z":0,"hx":2.524,"hz":3.275,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_stall_aisle","to":"f0_tack_room","points":[[-1.3554,0,0],[0.4866,0,0]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_hay_loft","to":"f1_groom_quarters","points":[[-1.3554,4.2,0],[0.4866,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_stall_aisle","to":"f1_hay_loft"}],"targets":[{"id":"target_f0_stall_aisle","kind":"room","at":[-2.544,0,0]},{"id":"target_f0_tack_room","kind":"room","at":[2.001,0,0]},{"id":"target_f1_hay_loft","kind":"room","at":[-2.544,4.2,0]},{"id":"target_f1_groom_quarters","kind":"room","at":[2.001,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_stall_aisle"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.625,"z":5.125},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.625,"z":4.225},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.625,"z":5.125},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1681,"y":0.625,"z":0.0938},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1681,"y":0.625,"z":-0.6562},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1681,"y":0.625,"z":0.0938},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1681,"y":0.625,"z":1.1438},"yaw":3.1416},"contactLocal":{"position":{"x":1.1681,"y":0.625,"z":0.3938},"yaw":3.1416},"exitLocal":{"position":{"x":1.1681,"y":0.625,"z":1.1438},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1681,"y":0.625,"z":-0.0875},"yaw":3.1416},"contactLocal":{"position":{"x":1.1681,"y":0.625,"z":-0.7875},"yaw":3.1416},"exitLocal":{"position":{"x":1.1681,"y":0.625,"z":-0.0875},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":2.025,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":2.025,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":2.025,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.625,4.225]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1681,0.625,-0.6562],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1681,0.625,0.3938]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1681,0.625,-0.7875],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,2.025,0]}]});
export const kineticParts = Object.freeze([]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
