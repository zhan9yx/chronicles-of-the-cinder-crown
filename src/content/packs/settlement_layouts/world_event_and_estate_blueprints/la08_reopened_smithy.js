/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_reopened_smithy.js
 * Skill 15 Mastercraft standalone building module for LA08 World Event and Estate Blueprints:
 * `c9_blp_reopened_hearth_smithy` (重开张铁匠铺 / Reopened Hearth Smithy).
 *
 * Restored stone-and-brick smithy architecture:
 * - Grounded weathered fieldstone plinth and original east stone masonry shell from y = 0.
 * - Half-collapsed west gable and upper west corner rebuilt in fresh kiln-fired red brick
 *   along a toothed masonry scar line, reinforced with horizontal forged iron tie-rods and
 *   projecting X-shaped iron wall anchor plates (pattress plates).
 * - Rebuilt bellows forge hearth on the north-west interior with dual-chamber oak-and-leather
 *   bellows, iron tuyere, dark refractory firebox (ZERO baked static fire or smoke), and a
 *   TRUE hollow unobstructed vertical chimney flue shaft from firebox through chimney crown
 *   recorded in `interiorMeta.flueChannels`.
 * - Clean carved granite quench trough with a 100% empty recessed cavity recorded in
 *   `interiorMeta.waterCavities` (ZERO flat painted water planes).
 * - Front reopening courtyard featuring a timber forge porch canopy, freestanding timber-and-iron
 *   anvil signboard, and vibrant red silk reopening ribbons and festive banners (`clothParts`).
 * - Walkable 2-story interior with ground forge hall, east timber staircase, and 2nd-floor
 *   smith's loft opening to a front hoist loading door and pulley beam.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_reopened_hearth_smithy';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 212; // 13.25m
const DIM_Y = 146; // 9.125m
const DIM_Z = 168; // 10.5m

export const facadePlan = Object.freeze({
  a: 20,
  b: 192,
  c: 24,
  d: 126,
  grade: 10,
  plate: 102,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 60; // 3.75m (slab y = 58..60, clear 1F height y = 11..57 = 2.9375m)
const PLATE_Y = facadePlan.plate; // 102 -> 6.375m
const CHIMNEY_TOP_Y = 145; // 9.0625m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Center reference matches occupied bounds x = 4..207 (cx = 106), y = 0..145, z = 4..163 (cz = 84)
const OCC_CX = 106;
const OCC_CZ = 84;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - OCC_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - OCC_CZ) * VOXEL_SIZE),
  ]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_forge_hall',
      name: '一楼重砌铁匠锻造厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 186, y0: 11, y1: 57, z0: 30, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_smith_loft',
      name: '二楼工匠起居与图样阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 186, y0: 61, y1: 101, z0: 30, z1: 120 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'front_reopening_forge_porch',
      name: '门前开张锻造廊棚',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 76, x1: 136, y0: 11, y1: 56, z0: 127, z1: 146 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 164, x1: 184, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 90 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_smithy_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(44 * VOXEL_SIZE),
      clearHeightMeters: r3(45 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 84, x1: 127, y0: 11, y1: 55, z0: 120, z1: 132 }),
    }),
    Object.freeze({
      id: 'rear_coal_yard_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(39 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 136, x1: 159, y0: 11, y1: 49, z0: 20, z1: 30 }),
    }),
    Object.freeze({
      id: 'second_hoist_loft_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(32 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 117, y0: 61, y1: 92, z0: 120, z1: 130 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'rebuilt_bellows_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 46, x1: 76, y0: 11, y1: 42, z0: 24, z1: 46 }),
      boundsVoxels: Object.freeze({ x0: 58, x1: 64, y0: 16, y1: CHIMNEY_TOP_Y, z0: 17, z1: 23 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'hearth_stone_quench_trough',
      kind: 'quench_trough',
      bedY: r4(13 * VOXEL_SIZE),
      lipY: r4(20 * VOXEL_SIZE),
      surfaceY: r4(18.2 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 129, x1: 145, y0: 13, y1: 20, z0: 81, z1: 87 }),
      min: localPos(129, 13, 81),
      max: localPos(146, 20.5, 88),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '重开张铁匠铺',
  nameZh: '重开张铁匠铺',
  nameEn: 'Reopened Hearth Smithy',
  lore: '坍塌半边山墙以新烧红砖与锻铁拉杆补齐，重砌风箱炉膛与直通烟囱，门前新挂红绸开张铁砧木牌。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: 13.25,
  footprintD: 10.5,
  wallHeightM: 9.125,
  roofStyle: 'repaired_gable',
  massingTopology: 'repaired_brick_gable_smithy',
  signatureFeature: 'red_brick_tie_rod_repair_and_reopening_anvil_sign',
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
  return (x, y, z) =>
    fn(
      Math.floor(x / step) * step,
      Math.floor(y / step) * step,
      Math.floor(z / step) * step
    );
}

function addForgeLantern(g, cx, topY, cz, iron, brass, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, brass, 'forged_metal');
}

// Forged iron X-shaped wall anchor plate (pattress plate) for tie-rod reinforcement
function addIronAnchorPlate(stamp, uCenter, vCenter, P) {
  // Central bolt boss
  stamp(uCenter - 1, vCenter - 1, 1, uCenter + 1, vCenter + 1, 4, P.ironDark, 'forged_metal');
  // Diagonal X arms
  for (let k = -4; k <= 4; k += 1) {
    stamp(uCenter + k, vCenter + k, 1, uCenter + k, vCenter + k, 3, P.iron, 'forged_metal');
    stamp(uCenter + k, vCenter - k, 1, uCenter + k, vCenter - k, 3, P.iron, 'forged_metal');
  }
  // End finials on anchor plate
  for (const du of [-4, 4]) {
    for (const dv of [-4, 4]) {
      stamp(uCenter + du, vCenter + dv, 1, uCenter + du, vCenter + dv, 3, P.ironLight, 'forged_metal');
    }
  }
}

// Recessed smithy window with iron security bars, timber shutters, and stone or brick surround
function addSmithyWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, isBrickRepair = false) {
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

  // Recessed warm interior glazing at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Forged iron vertical bars & cross-bars at d = -2
  for (let u = u0 + 3; u <= u1 - 3; u += 4) {
    stamp(u, vBase, -2, u, v1, -1, P.iron, 'forged_metal');
  }
  for (let v = vBase + 6; v <= v1 - 4; v += 7) {
    stamp(u0, v, -2, u1, v, -2, P.ironDark, 'forged_metal');
  }

  const trimColor = isBrickRepair ? P.freshBrickTrim : P.stoneQuoin;
  const keyColor = isBrickRepair ? P.stoneQuoin : P.freshBrickFlat;

  // Deep jambs & projecting stone drip sill + corbels
  stamp(u0 - 2, vBase, -2, u0, v1, 2, trimColor);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, trimColor);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.stoneQuoin);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 2, trimColor);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 2, trimColor);

  if (halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: trimColor,
      joint: P.mortarJoint,
      key: keyColor,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, trimColor);
    stamp(u0 - 2, v1 + 3, 1, u1 + 2, v1 + 3, 2, P.timberDarkFlat);
  }

  // Heavy iron-strapped oak shutters flanking both sides
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.timberDarkFlat);
    stamp(su0, vBase, 2, su0, v1, 2, P.timberOakFlat);
    stamp(su1, vBase, 2, su1, v1, 2, P.timberOakFlat);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 4) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.timberOakFlat);
    }
    // Forged iron strap hinges across shutter
    stamp(su0, vBase + 4, 3, su1, vBase + 5, 3, P.iron, 'forged_metal');
    stamp(su0, v1 - 5, 3, su1, v1 - 4, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffdf9e,
  });
}

// Blind masonry relieving arch bay with iron tie-boss or brick infill detail
function addBlindReliefArch(stamp, uCenter, vBase, halfW, height, P, isBrick = false) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  const frameCol = isBrick ? P.freshBrickTrim : P.stoneQuoin;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, frameCol);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, frameCol);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.stoneQuoin);
  for (let v = vBase + 4; v <= v1 - 4; v += 5) {
    stamp(u0, v, 1, u1, v + 1, 2, isBrick ? P.freshBrickFlat : P.wallStoneAltFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  addIronAnchorPlate(stamp, uCenter, vm, P);
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: frameCol,
      joint: P.mortarJoint,
      key: isBrick ? P.stoneQuoin : P.freshBrickFlat,
    });
  }
}

function addMasonryBelt(stamp, u0, u1, y, P, dentils = true, isBrick = false) {
  const cap = isBrick ? P.freshBrickTrim : P.stoneQuoin;
  const body = isBrick ? P.freshBrickFlat : P.plinthTrim;
  stamp(u0, y, 1, u1, y + 1, 2, body);
  stamp(u0, y + 2, 1, u1, y + 3, 3, cap);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, cap);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P, isBrick = false) {
  const col = isBrick ? P.freshBrickTrim : P.stoneQuoin;
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, col);
  }
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    // Weathered original smithy stone palette
    plinthDark: coarsePaint('ashlar', 0x4b4844, 4),
    plinthStone: coarsePaint('ashlar', 0x625e57, 4),
    plinthTrim: 0x7b756b,
    cobbleFloor: coarsePaint('ashlar', 0x746f67, 4),
    wetStoneBed: 0x3b3d3f,
    wallStone: coarsePaint('ashlar', 0x878073, 4),
    wallStoneAltFlat: 0x767064,
    stoneQuoin: 0x9c9484,
    mortarJoint: 0x575249,
    sootStone: coarsePaint('ashlar', 0x4d4945, 4),
    // Fresh kiln-fired red brick repair palette
    freshBrick: coarsePaint('tile', 0xb64a34, 4),
    freshBrickAlt: coarsePaint('tile', 0xc95a3f, 4),
    freshBrickFlat: 0xb64a34,
    freshBrickTrim: 0x933927,
    firebrick: coarsePaint('tile', 0x8f3e2d, 4),
    // Roof slate (old) and terracotta patch tiles (repaired west section)
    oldRoofSlate: coarsePaint('tile', 0x4c5258, 4),
    oldRoofSlateAlt: coarsePaint('tile', 0x5c636a, 4),
    newRoofTile: coarsePaint('tile', 0xb85236, 4),
    newRoofTileAlt: coarsePaint('tile', 0xce6243, 4),
    // Timber & leather
    timberDark: coarsePaint('timber', 0x4a3322, 4),
    timberDarkFlat: 0x4a3322,
    timberOak: coarsePaint('timber', 0x7d5738, 4),
    timberOakFlat: 0x7d5738,
    timberNewOak: coarsePaint('timber', 0xa6784b, 4),
    timberNewOakFlat: 0xa6784b,
    bellowsLeather: 0x693a24,
    // Forged metals & charcoal
    ironDark: 0x282d33,
    iron: 0x3b424b,
    ironLight: 0x66707c,
    steelAnvil: 0x4e5762,
    brass: 0xc9963e,
    goldTrim: 0xdfa93e,
    charcoalDark: 0x232426,
    // Festive reopening red silk & interior accents
    redSilk: 0xc92424,
    redSilkBright: 0xde3530,
    windowGlow: 0xffd77d,
    lanternGlow: 0xffe49c,
    parchment: 0xe6d7b4,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FIELDSTONE PLINTH & FORGE COURTYARD APRON (y = 0..10)
  // =========================================================================
  // Main base foundation (x = 8..203, z = 12..136)
  clampBox(g, 8, 0, 12, 203, 4, 136, P.plinthDark);
  clampBox(g, 14, 4, 18, 198, grade, 132, P.plinthStone);

  // West & East stepped stone terrace curbs reaching x = 4 and x = 207
  clampBox(g, 4, 0, 22, 14, 5, 126, P.plinthDark);
  clampBox(g, 6, 5, 26, 16, 9, 122, P.plinthStone);
  clampBox(g, 198, 0, 22, 207, 5, 126, P.plinthDark);
  clampBox(g, 196, 5, 26, 205, 9, 122, P.plinthStone);

  // Rear coal-yard stone apron reaching z = 4
  clampBox(g, 20, 0, 4, 192, 4, 18, P.plinthDark);
  clampBox(g, 24, 4, 8, 188, 8, 22, P.plinthStone);

  // Front cobblestone forge courtyard & signboard apron reaching z = 163
  clampBox(g, 22, 0, 132, 190, 4, 163, P.plinthDark);
  clampBox(g, 26, 4, 132, 186, 7, 158, P.cobbleFloor);
  // Broad stone steps leading up to the main smithy porch (z = 126..152)
  clampBox(g, 74, 0, 126, 138, 10, 146, P.plinthStone);
  clampBox(g, 78, 0, 147, 134, 7, 151, P.cobbleFloor);
  clampBox(g, 82, 0, 152, 130, 5, 156, P.cobbleFloor);

  // Carved plinth drainage/relieving recesses along sides
  for (const ax of [38, 62, 150, 174]) {
    g.clearBox(ax - 6, 2, 129, ax + 6, 7, 135);
    clampBox(g, ax - 7, 7, 130, ax + 7, 9, 133, P.plinthTrim);
    g.clearBox(ax - 6, 2, 10, ax + 6, 6, 18);
    clampBox(g, ax - 7, 6, 14, ax + 7, 8, 18, P.plinthTrim);
  }

  // =========================================================================
  // 2. MAIN TWO-STORY SHELL: ORIGINAL WEATHERED STONE + HALF-COLLAPSED RED BRICK REPAIR
  // =========================================================================
  // Build base weathered stone shell (a = 20..b = 192, c = 24..d = 126, y = 10..102)
  clampBox(g, a, grade, c, b, plate, d, P.wallStone);

  // Overwrite the collapsed & rebuilt west section in fresh kiln-fired red brick
  // Toothed stepped masonry scar line: west wall (x = 20..26) from y = 26..102,
  // plus wrapping onto front (z = 120..126) and rear (z = 24..30) from x = 20..74
  // with an authentic staggered stepped scar edge!
  for (let y = 22; y <= plate; y += 4) {
    const band = Math.floor((y - 22) / 4);
    const tooth = (band % 2) * 5;
    // West wall brick rebuild rises diagonally from south-west (z=126) toward north-west (z=24)
    const scarZ = Math.min(d, Math.max(c, Math.round(98 + (y - 22) * 0.45) + tooth));
    clampBox(g, a, y, c, a + 6, Math.min(plate, y + 3), scarZ, band % 2 === 0 ? P.freshBrick : P.freshBrickAlt);
    // Front & rear west-wing brick rebuild
    const scarXFront = Math.min(80, Math.round(38 + (y - 22) * 0.46) + tooth);
    clampBox(g, a, y, d - 6, scarXFront, Math.min(plate, y + 3), d, band % 2 === 0 ? P.freshBrick : P.freshBrickAlt);
    const scarXRear = Math.min(86, Math.round(44 + (y - 22) * 0.48) + tooth);
    clampBox(g, a, y, c, scarXRear, Math.min(plate, y + 3), c + 6, band % 2 === 0 ? P.freshBrick : P.freshBrickAlt);
  }
  // Upper west wall is 100% rebuilt fresh red brick from y = 52..plate
  clampBox(g, a, 52, c, a + 6, plate, d, P.freshBrick);

  // Carve 1F walkable forge interior (x = 26..186, y = 11..57, z = 30..120)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve 2F walkable smith loft interior (x = 26..186, y = 61..101, z = 30..120)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F compacted forge stone flagstone floor
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(
        g,
        x,
        grade,
        z,
        Math.min(b - 6, x + 7),
        grade,
        Math.min(d - 6, z + 7),
        alt ? P.cobbleFloor : P.plinthStone
      );
    }
  }

  // 2F structural oak floor slab & heavy dark timber joists (y = 58..60)
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberOak);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat);
  }

  // Heavy interior timber support posts grounding the 2F loft beams
  for (const [px, pz] of [
    [76, 62],
    [138, 62],
    [138, 96],
  ]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 4, pz + 2, P.stoneQuoin);
    clampBox(g, px - 1, grade + 5, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.timberDarkFlat);
    clampBox(g, px - 2, FLOOR2_Y - 4, pz - 2, px + 2, FLOOR2_Y - 3, pz + 2, P.iron, 'forged_metal');
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF & FORGED IRON TIE-ROD REINFORCEMENT
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Continuous horizontal stringcourses, sill bands, corbelled eaves, and corner quoins
  for (const [stamp, u0, u1, isLeftBrick] of [
    [fFront, a, b, false],
    [fRear, a, b, false],
    [fLeft, c, d, true],
    [fRight, c, d, false],
  ]) {
    // Ground plinth cap & drip molding
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone);
    addMasonryBelt(stamp, u0, u1, grade + 3, P, false, false);
    // 1F window sill band (y = 24..25) & 2F sill band (y = 68..69)
    stamp(u0, 24, 1, u1, 25, 2, isLeftBrick ? P.freshBrickTrim : P.stoneQuoin);
    stamp(u0, 68, 1, u1, 69, 2, isLeftBrick ? P.freshBrickTrim : P.stoneQuoin);
    // Mid-story belt course (y = 56..60)
    addMasonryBelt(stamp, u0, u1, 56, P, true, isLeftBrick);
    // Upper corbelled eave cornice (y = 97..101)
    addMasonryBelt(stamp, u0, u1, 97, P, true, isLeftBrick);
    // Corner quoins
    addCornerQuoins(stamp, u0, 1, grade + 7, plate - 5, P, isLeftBrick);
    addCornerQuoins(stamp, u1, -1, grade + 7, plate - 5, P, isLeftBrick);
  }

  // --- FRONT (SOUTH) FACADE ---
  for (const px of [30, 74, 82, 130, 140, 182]) {
    const brickPier = px <= 74;
    steppedPier(fFront, {
      center: px,
      base: grade,
      spring: 55,
      half: 3,
      stone: brickPier ? P.freshBrickTrim : P.stoneQuoin,
      trim: brickPier ? P.stoneQuoin : P.freshBrickFlat,
    });
    steppedPier(fFront, {
      center: px,
      base: 61,
      spring: 96,
      half: 3,
      stone: brickPier ? P.freshBrickTrim : P.stoneQuoin,
      trim: brickPier ? P.stoneQuoin : P.freshBrickFlat,
    });
  }
  // Main Smithy Double-Door Arched Portal (clear x = 84..127, y = 11..55)
  g.clearBox(84, grade + 1, d - 6, 127, 55, d + 6);
  archRing(fFront, {
    center: 106,
    spring: 36,
    radius: 21,
    thickness: 4,
    depth: 5,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.freshBrickFlat,
  });
  fFront(81, grade + 1, -2, 83, 55, 3, P.stoneQuoin);
  fFront(128, grade + 1, -2, 130, 55, 3, P.stoneQuoin);
  // Heavy iron-studded open door leaves folded flat against outer jambs
  fFront(76, grade + 2, 1, 80, 48, 2, P.timberDarkFlat);
  fFront(131, grade + 2, 1, 135, 48, 2, P.timberDarkFlat);
  for (const hy of [18, 30, 42]) {
    fFront(76, hy, 2, 82, hy + 1, 3, P.iron, 'forged_metal');
    fFront(129, hy, 2, 135, hy + 1, 3, P.iron, 'forged_metal');
  }

  // Front 1F & 2F iron-grilled smithy windows
  addSmithyWindowBay(g, fFront, 'front', d, 52, 22, 8, 26, P, glassSpecs, true);
  addSmithyWindowBay(g, fFront, 'front', d, 52, 68, 8, 22, P, glassSpecs, true);
  addSmithyWindowBay(g, fFront, 'front', d, 161, 22, 8, 26, P, glassSpecs, false);
  addSmithyWindowBay(g, fFront, 'front', d, 161, 68, 8, 22, P, glassSpecs, false);

  // Front forged iron tie-rod bars & wall anchor plates across the rebuilt west brick wing
  fFront(22, 53, 1, 80, 54, 2, P.ironDark, 'forged_metal');
  fFront(22, 92, 1, 84, 93, 2, P.ironDark, 'forged_metal');
  addIronAnchorPlate(fFront, 34, 53, P);
  addIronAnchorPlate(fFront, 72, 53, P);
  addIronAnchorPlate(fFront, 34, 92, P);
  addIronAnchorPlate(fFront, 72, 92, P);

  // 2F Hoist Loft Door (x = 94..117, y = 61..92) + overhead timber hoist beam & iron pulley
  g.clearBox(94, FLOOR2_Y + 1, d - 6, 117, 92, d + 4);
  fFront(91, FLOOR2_Y + 1, -2, 93, 93, 3, P.timberDarkFlat);
  fFront(118, FLOOR2_Y + 1, -2, 120, 93, 3, P.timberDarkFlat);
  fFront(90, 93, -2, 121, 95, 3, P.timberNewOakFlat);
  // Half-height 2F safety rail at hoist sill
  fFront(94, FLOOR2_Y + 1, 1, 117, FLOOR2_Y + 3, 2, P.timberOakFlat);
  fFront(94, FLOOR2_Y + 10, 1, 117, FLOOR2_Y + 11, 2, P.timberOakFlat);
  for (let u = 97; u <= 114; u += 4) {
    fFront(u, FLOOR2_Y + 3, 1, u + 1, FLOOR2_Y + 10, 1, P.iron, 'forged_metal');
  }
  // Projecting oak hoist beam & forged iron pulley wheel
  clampBox(g, 104, 94, d - 4, 108, 97, d + 16, P.timberNewOakFlat);
  clampBox(g, 105, 86, d + 12, 107, 94, d + 14, P.iron, 'forged_metal');
  clampBox(g, 106, 74, d + 13, 106, 86, d + 13, P.ironLight, 'forged_metal');

  // --- REAR (NORTH) FACADE ---
  for (const px of [30, 84, 124, 168, 182]) {
    const brickPier = px <= 84;
    steppedPier(fRear, {
      center: px,
      base: grade,
      spring: 55,
      half: 3,
      stone: brickPier ? P.freshBrickTrim : P.stoneQuoin,
      trim: P.stoneQuoin,
    });
    steppedPier(fRear, {
      center: px,
      base: 61,
      spring: 96,
      half: 3,
      stone: brickPier ? P.freshBrickTrim : P.stoneQuoin,
      trim: P.stoneQuoin,
    });
  }
  // Rear Coal-Yard Service Door (x = 136..159, y = 11..49)
  g.clearBox(136, grade + 1, c - 4, 159, 49, c + 6);
  archRing(fRear, {
    center: 148,
    spring: 37,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.freshBrickFlat,
  });
  // Rear windows (1F & 2F)
  addSmithyWindowBay(g, fRear, 'rear', c, 104, 22, 8, 26, P, glassSpecs, false);
  addSmithyWindowBay(g, fRear, 'rear', c, 104, 68, 8, 22, P, glassSpecs, false);
  addSmithyWindowBay(g, fRear, 'rear', c, 148, 68, 8, 22, P, glassSpecs, false);
  // Rear west blind relieving arches & brick repair tie-rods
  addBlindReliefArch(fRear, 38, 22, 6, 24, P, true);
  addBlindReliefArch(fRear, 38, 68, 6, 22, P, true);
  fRear(22, 53, 1, 86, 54, 2, P.ironDark, 'forged_metal');
  fRear(22, 92, 1, 86, 93, 2, P.ironDark, 'forged_metal');
  addIronAnchorPlate(fRear, 32, 53, P);
  addIronAnchorPlate(fRear, 82, 92, P);

  // --- LEFT (WEST) FACADE: HALF-COLLAPSED GABLE REBUILT IN FRESH RED BRICK + FORGED IRON TIE-RODS ---
  for (const pz of [34, 62, 88, 116]) {
    steppedPier(fLeft, {
      center: pz,
      base: grade,
      spring: 55,
      half: 3,
      stone: pz <= 88 ? P.freshBrickTrim : P.stoneQuoin,
      trim: P.stoneQuoin,
    });
    steppedPier(fLeft, {
      center: pz,
      base: 61,
      spring: 96,
      half: 3,
      stone: P.freshBrickTrim,
      trim: P.stoneQuoin,
    });
  }
  // West windows & central blind relieving arch
  addSmithyWindowBay(g, fLeft, 'left', a, 48, 22, 7, 25, P, glassSpecs, true);
  addSmithyWindowBay(g, fLeft, 'left', a, 48, 68, 7, 22, P, glassSpecs, true);
  addBlindReliefArch(fLeft, 75, 22, 6, 25, P, true);
  addSmithyWindowBay(g, fLeft, 'left', a, 75, 68, 7, 22, P, glassSpecs, true);
  addSmithyWindowBay(g, fLeft, 'left', a, 102, 22, 7, 25, P, glassSpecs, false);
  addSmithyWindowBay(g, fLeft, 'left', a, 102, 68, 7, 22, P, glassSpecs, true);

  // Prominent forged iron horizontal tie-rods & X-anchor plates spanning the rebuilt red-brick west wall
  for (const ty of [40, 58, 86, 98]) {
    fLeft(c + 4, ty, 2, d - 4, ty + 1, 3, P.ironDark, 'forged_metal');
  }
  for (const tz of [38, 62, 88, 112]) {
    addIronAnchorPlate(fLeft, tz, 58, P);
    addIronAnchorPlate(fLeft, tz, 94, P);
  }
  // Vertical forged iron tension straps binding the old stone base to the new red-brick upper wall
  for (const tz of [32, 118]) {
    fLeft(tz - 1, 20, 2, tz, 96, 3, P.iron, 'forged_metal');
  }

  // --- RIGHT (EAST) FACADE: ORIGINAL WEATHERED FIELDSTONE MASONRY ---
  for (const pz of [34, 62, 88, 116]) {
    steppedPier(fRight, {
      center: pz,
      base: grade,
      spring: 55,
      half: 3,
      stone: P.stoneQuoin,
      trim: P.plinthTrim,
    });
    steppedPier(fRight, {
      center: pz,
      base: 61,
      spring: 96,
      half: 3,
      stone: P.stoneQuoin,
      trim: P.plinthTrim,
    });
  }
  addSmithyWindowBay(g, fRight, 'right', b, 48, 22, 7, 25, P, glassSpecs, false);
  addSmithyWindowBay(g, fRight, 'right', b, 48, 68, 7, 22, P, glassSpecs, false);
  addBlindReliefArch(fRight, 75, 22, 6, 25, P, false);
  addSmithyWindowBay(g, fRight, 'right', b, 75, 68, 7, 22, P, glassSpecs, false);
  addSmithyWindowBay(g, fRight, 'right', b, 102, 22, 7, 25, P, glassSpecs, false);
  addSmithyWindowBay(g, fRight, 'right', b, 102, 68, 7, 22, P, glassSpecs, false);

  // Exterior firewood & iron-stock rack grounded on the east stone terrace
  clampBox(g, b + 2, grade, 66, b + 10, grade + 2, 84, P.timberDarkFlat);
  for (const rz of [67, 83]) {
    clampBox(g, b + 8, grade + 2, rz, b + 9, grade + 14, rz + 1, P.timberDarkFlat);
  }
  clampBox(g, b + 3, grade + 3, 68, b + 8, grade + 8, 82, P.timberOakFlat);
  clampBox(g, b + 3, grade + 9, 68, b + 7, grade + 12, 82, P.iron, 'forged_metal');

  // =========================================================================
  // 4. REBUILT BELLOWS FORGE HEARTH + TRUE HOLLOW CHIMNEY FLUE + QUENCH TROUGH CAVITY
  // =========================================================================
  // Heavy firebrick & stone hearth base on north-west interior (x = 46..76, y = 11..42, z = 24..46)
  clampBox(g, 46, grade + 1, 24, 76, 24, 46, P.firebrick);
  clampBox(g, 45, 25, 24, 77, 27, 47, P.stoneQuoin);
  // Forge hearth hood rising smoothly into the rear chimney stack
  for (let hy = 28; hy <= 42; hy += 1) {
    const shrink = Math.round(((hy - 28) / 14) * 6);
    clampBox(g, 46 + shrink, hy, 24, 76 - shrink, hy, 46 - shrink, hy % 3 === 0 ? P.freshBrickTrim : P.sootStone);
  }
  // Open firebox chamber facing south-east (ZERO static fire or smoke voxels!)
  g.clearBox(52, 16, 30, 70, 34, 48);
  // Cold dark refractory charcoal bed and forged iron grate bars inside firebox
  clampBox(g, 53, 16, 31, 69, 18, 43, P.charcoalDark);
  for (let gx = 54; gx <= 68; gx += 3) {
    clampBox(g, gx, 19, 32, gx, 19, 43, P.ironDark, 'forged_metal');
  }

  // Dual-chamber blacksmith oak-and-leather bellows mounted east of hearth (x = 77..96, z = 30..44)
  // Timber bellows frame grounded to floor
  clampBox(g, 80, grade + 1, 32, 82, 26, 34, P.timberDarkFlat);
  clampBox(g, 92, grade + 1, 32, 94, 26, 34, P.timberDarkFlat);
  clampBox(g, 80, grade + 1, 42, 82, 26, 44, P.timberDarkFlat);
  clampBox(g, 92, grade + 1, 42, 94, 26, 44, P.timberDarkFlat);
  // Tapered bellows boards and pleated leather chamber
  clampBox(g, 79, 20, 33, 95, 22, 43, P.timberNewOakFlat);
  clampBox(g, 81, 23, 34, 94, 27, 42, P.bellowsLeather);
  clampBox(g, 79, 28, 33, 95, 30, 43, P.timberNewOakFlat);
  // Forged iron tuyere nozzle feeding directly into the firebox side
  clampBox(g, 71, 22, 37, 79, 24, 39, P.iron, 'forged_metal');
  // Overhead pivoting bellows pump lever arm
  clampBox(g, 84, 30, 38, 86, 42, 39, P.timberDarkFlat);
  clampBox(g, 82, 40, 38, 102, 42, 39, P.timberOakFlat);
  clampBox(g, 101, 26, 38, 102, 40, 39, P.iron, 'forged_metal');

  // Rebuilt brick-and-stone exterior chimney stack rising from ground to y = 145
  // Outer chimney mass: x = 52..70, z = 12..28, y = 10..145
  clampBox(g, 52, grade, 12, 70, 56, 28, P.sootStone);
  clampBox(g, 53, 57, 13, 69, 138, 27, P.freshBrick);
  // Forged iron tension bands clamping the rebuilt brick chimney stack
  for (const cy of [66, 88, 112, 130]) {
    clampBox(g, 52, cy, 12, 70, cy + 1, 28, P.ironDark, 'forged_metal');
  }
  // Stepped corbelled chimney crown (y = 139..145)
  clampBox(g, 51, 139, 11, 71, 141, 29, P.freshBrickTrim);
  clampBox(g, 52, 142, 12, 70, 143, 28, P.stoneQuoin);
  clampBox(g, 53, 144, 13, 69, CHIMNEY_TOP_Y, 27, P.freshBrickTrim);
  // TRUE hollow unobstructed vertical chimney flue shaft from firebox (y = 16) straight through crown (y = 145)
  g.clearBox(58, 16, 17, 64, CHIMNEY_TOP_Y, 23);
  // Connect firebox throat horizontally into flue base
  g.clearBox(58, 18, 23, 64, 32, 32);

  // Heavy Blacksmith Anvil on Iron-Banded Oak Stump (center-west forge bay, x = 96..112, z = 76..88)
  clampBox(g, 99, grade + 1, 78, 109, 20, 86, P.timberDarkFlat);
  clampBox(g, 98, 13, 77, 110, 14, 87, P.ironDark, 'forged_metal');
  clampBox(g, 98, 18, 77, 110, 19, 87, P.ironDark, 'forged_metal');
  // Forged steel anvil foot, waist, face, and tapered horn
  clampBox(g, 99, 21, 79, 109, 22, 85, P.ironDark, 'forged_metal');
  clampBox(g, 101, 23, 80, 107, 25, 84, P.iron, 'forged_metal');
  clampBox(g, 97, 26, 79, 111, 28, 85, P.steelAnvil, 'forged_metal');
  clampBox(g, 94, 27, 81, 97, 28, 83, P.ironLight, 'forged_metal');

  // --- RECESSED STONE QUENCH TROUGH CAVITY (`interiorMeta.waterCavities[0]`, ZERO painted water!) ---
  // Carved granite trough walls: x = 126..148, y = 11..20, z = 78..90
  clampBox(g, 126, grade + 1, 78, 148, 20, 90, P.plinthStone);
  clampBox(g, 125, 19, 77, 149, 20, 91, P.stoneQuoin);
  // Dark wet stone bed at y = 11..12
  clampBox(g, 129, grade + 1, 81, 145, 12, 87, P.wetStoneBed);
  // Carve 100% empty recessed water cavity (x = 129..145, y = 13..20, z = 81..87)
  g.clearBox(129, 13, 81, 145, 20, 87);

  // =========================================================================
  // 5. INTERIOR STAIRCASE (1F -> 2F) & WALKABLE FURNISHINGS
  // =========================================================================
  // Cut clean stairwell opening in 2F floor slab (x = 164..185, z = 34..88)
  g.clearBox(164, FLOOR2_Y - 2, 34, 185, FLOOR2_Y + 1, 88);
  const stairSteps = 25;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 86 - s * 2;
    clampBox(g, 166, FLOOR1_Y + 1, sz - 1, 184, sy, sz, P.timberOakFlat);
    clampBox(g, 165, sy + 1, sz, 166, sy + 10, sz, P.timberDarkFlat);
    clampBox(g, 165, sy + 10, sz - 1, 166, sy + 11, sz + 1, P.timberNewOakFlat);
  }
  // 2F stairwell safety balustrade
  clampBox(g, 163, FLOOR2_Y + 1, 34, 164, FLOOR2_Y + 12, 88, P.timberDarkFlat);
  for (let z = 38; z <= 84; z += 6) {
    g.clearBox(163, FLOOR2_Y + 3, z, 164, FLOOR2_Y + 10, z + 3);
  }

  // 1F Smithy tool rack & workbench along west interior wall
  clampBox(g, 28, grade + 1, 64, 40, 22, 102, P.timberOakFlat);
  g.clearBox(30, grade + 1, 68, 38, 19, 98);
  clampBox(g, 28, 23, 72, 34, 24, 94, P.ironLight, 'forged_metal');

  // 2F Smith's loft drafting table, pattern chest, and timber cot
  clampBox(g, 88, FLOOR2_Y + 1, 56, 122, FLOOR2_Y + 9, 74, P.timberNewOakFlat);
  g.clearBox(91, FLOOR2_Y + 1, 59, 119, FLOOR2_Y + 7, 71);
  clampBox(g, 94, FLOOR2_Y + 10, 60, 116, FLOOR2_Y + 10, 70, P.parchment);
  // Pattern storage chest
  clampBox(g, 36, FLOOR2_Y + 1, 44, 54, FLOOR2_Y + 10, 56, P.timberDarkFlat);
  clampBox(g, 36, FLOOR2_Y + 5, 44, 54, FLOOR2_Y + 6, 56, P.iron, 'forged_metal');
  clampBox(g, 44, FLOOR2_Y + 7, 56, 46, FLOOR2_Y + 9, 57, P.brass, 'forged_metal');

  // =========================================================================
  // 6. FRONT FORGE PORCH CANOPY & REOPENING ANVIL SIGNBOARD WITH RED SILK
  // =========================================================================
  // Open timber-framed forge porch canopy sheltering the main doorway (x = 74..138, z = 127..146)
  for (const px of [78, 134]) {
    clampBox(g, px - 2, grade, 141, px + 2, grade + 5, 145, P.stoneQuoin);
    clampBox(g, px - 1, grade + 6, 142, px + 1, 54, 144, P.timberDarkFlat);
    // Diagonal timber knee braces
    for (let k = 0; k <= 8; k += 1) {
      clampBox(g, px - 1, 44 + k, 142 - k, px + 1, 45 + k, 143 - k, P.timberNewOakFlat);
    }
  }
  // Porch header beam & sloped timber-and-tile lean-to awning roof (y = 54..62)
  clampBox(g, 74, 53, 141, 138, 56, 145, P.timberDarkFlat);
  for (let z = 127; z <= 147; z += 1) {
    const rise = Math.round(((147 - z) / 20) * 7);
    clampBox(g, 72, 55 + rise, z, 140, 57 + rise, z, z % 4 === 0 ? P.newRoofTile : P.newRoofTileAlt);
  }
  // Hanging forge lanterns flanking the porch entry
  addForgeLantern(g, 82, 52, 142, P.iron, P.brass, P.lanternGlow);
  addForgeLantern(g, 130, 52, 142, P.iron, P.brass, P.lanternGlow);

  // Freestanding Reopening Anvil Signboard Gallows Post (x = 150..180, z = 148..156)
  // Grounded stone post pedestal
  clampBox(g, 170, 4, 148, 180, 14, 158, P.plinthStone);
  clampBox(g, 171, 15, 149, 179, 17, 157, P.stoneQuoin);
  // Heavy new oak vertical signboard post (x = 174..176, y = 18..68, z = 152..154)
  clampBox(g, 174, 18, 152, 176, 68, 154, P.timberNewOakFlat);
  clampBox(g, 173, 68, 151, 177, 70, 155, P.iron, 'forged_metal');
  // Projecting horizontal gallows arm & scrolled iron brace (x = 148..176, y = 62..65, z = 152..154)
  clampBox(g, 148, 62, 152, 176, 65, 154, P.timberNewOakFlat);
  clampBox(g, 146, 62, 152, 148, 66, 154, P.iron, 'forged_metal');
  for (let k = 0; k <= 10; k += 1) {
    clampBox(g, 163 + k, 52 + k, 153, 164 + k, 53 + k, 153, P.iron, 'forged_metal');
  }
  // Iron hanging chains holding the oak signboard
  for (const cx of [154, 168]) {
    clampBox(g, cx, 55, 153, cx, 62, 153, P.ironLight, 'forged_metal');
  }
  // Carved Oak Reopening Signboard Plaque (x = 150..172, y = 40..55, z = 152..154)
  clampBox(g, 150, 40, 152, 172, 55, 154, P.timberDarkFlat);
  clampBox(g, 151, 41, 152, 171, 54, 154, P.timberNewOakFlat);
  // Gilded border trim on signboard
  clampBox(g, 151, 41, 155, 171, 42, 155, P.goldTrim, 'forged_metal');
  clampBox(g, 151, 53, 155, 171, 54, 155, P.goldTrim, 'forged_metal');
  // Raised Forged Iron Anvil Emblem on BOTH faces of the wooden signboard (z = 151 and z = 155)
  for (const ez of [151, 155]) {
    clampBox(g, 156, 44, ez, 166, 45, ez, P.ironDark, 'forged_metal');
    clampBox(g, 158, 46, ez, 164, 48, ez, P.iron, 'forged_metal');
    clampBox(g, 154, 49, ez, 168, 51, ez, P.steelAnvil, 'forged_metal');
    clampBox(g, 152, 50, ez, 154, 51, ez, P.ironLight, 'forged_metal');
  }

  // Front courtyard decorative coal bin & spare iron wagon wheel rim near west front wall
  clampBox(g, 34, grade, 130, 56, grade + 11, 144, P.timberDarkFlat);
  g.clearBox(36, grade + 2, 132, 54, grade + 11, 142);
  clampBox(g, 36, grade + 2, 132, 54, grade + 8, 142, P.charcoalDark);

  // =========================================================================
  // 7. REPAIRED GABLE ROOF (OLD WEATHERED SLATE EAST + FRESH RED TERRACOTTA WEST)
  // =========================================================================
  const overX = 8;
  const overZ = 8;
  const rx0 = a - overX; // 12
  const rx1 = b + overX; // 200
  const rz0 = c - overZ; // 16
  const rz1 = d + overZ; // 134
  const rcz = (c + d) * 0.5; // 75
  const halfSpanZ = (d - c) * 0.5 + overZ; // 59
  const roofRise = 34; // ridge peaks at y = 102 + 34 = 136

  // Exposed timber rafter tails under north & south eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    const rafterCol = x <= 84 ? P.timberNewOakFlat : P.timberDarkFlat;
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, rafterCol);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, rafterCol);
  }

  // Fill both triangular gable end walls (West = fresh red brick + iron tie-rods; East = weathered stone)
  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    if (h <= plate) continue;
    // West repaired red-brick gable wall (x = a..a+5)
    clampBox(g, a, plate, z, a + 5, h - 1, z, z % 6 < 3 ? P.freshBrick : P.freshBrickAlt);
    // East original weathered stone gable wall (x = b-5..b)
    clampBox(g, b - 5, plate, z, b, h - 1, z, P.wallStone);
  }
  // West repaired brick gable relief: horizontal forged iron tie-rod, anchor plates, and circular louver oculus
  clampBox(g, a - 2, 112, 46, a - 1, 113, 104, P.ironDark, 'forged_metal');
  addIronAnchorPlate(fLeft, 52, 112, P);
  addIronAnchorPlate(fLeft, 98, 112, P);
  // Circular gable vent oculus on west & east gables (centered at z = 75, y = 118)
  for (const [gx, col] of [
    [a, P.stoneQuoin],
    [b, P.stoneQuoin],
  ]) {
    g.clearBox(gx - 2, 114, 71, gx + 2, 122, 79);
    clampBox(g, gx - 1, 113, 71, gx + 1, 114, 79, col);
    clampBox(g, gx - 1, 122, 71, gx + 1, 123, 79, col);
    clampBox(g, gx - 1, 114, 70, gx + 1, 122, 71, col);
    clampBox(g, gx - 1, 114, 79, gx + 1, 122, 80, col);
    clampBox(g, gx, 114, 75, gx, 122, 75, P.iron, 'forged_metal');
    clampBox(g, gx, 118, 71, gx, 118, 79, P.iron, 'forged_metal');
  }

  // Pitched Gable Roof Deck: west repaired half (x <= 88, staggered patch edge) in fresh red terracotta tiles;
  // east original half in weathered dark slate tiles
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v));
    for (let x = rx0; x <= rx1; x += 1) {
      const patchLine = 84 + ((Math.floor(z / 5) % 2) * 8);
      const isRepaired = x <= patchLine;
      const rib = Math.floor(x / 5) % 2 === 0 ? 1 : 0;
      const col = isRepaired
        ? rib
          ? P.newRoofTile
          : P.newRoofTileAlt
        : rib
          ? P.oldRoofSlate
          : P.oldRoofSlateAlt;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, col);
    }
  }

  // Ridge cap & timber bargeboards at both gable ends
  clampBox(g, rx0, plate + roofRise, rcz - 2, 88, plate + roofRise + 2, rcz + 2, P.freshBrickTrim);
  clampBox(g, 89, plate + roofRise, rcz - 2, rx1, plate + roofRise + 2, rcz + 2, P.plinthDark);
  clampBox(g, rx0 + 2, plate + roofRise + 3, rcz - 1, rx1 - 2, plate + roofRise + 3, rcz + 1, P.iron, 'forged_metal');
  // Forged iron weathervane / anvil finial at west ridge peak
  clampBox(g, rx0 + 6, plate + roofRise + 3, rcz, rx0 + 6, plate + roofRise + 9, rcz, P.ironDark, 'forged_metal');
  clampBox(g, rx0 + 3, plate + roofRise + 7, rcz, rx0 + 9, plate + roofRise + 8, rcz, P.brass, 'forged_metal');

  // Re-assert clear portals, 2F hoist door, TRUE hollow vertical chimney flue, and empty stone quench trough cavity
  g.clearBox(84, grade + 1, d - 6, 127, 55, d + 6);
  g.clearBox(136, grade + 1, c - 4, 159, 49, c + 6);
  g.clearBox(94, FLOOR2_Y + 1, d - 6, 117, 92, d + 4);
  g.clearBox(58, 16, 17, 64, CHIMNEY_TOP_Y, 23);
  g.clearBox(58, 18, 23, 64, 32, 32);
  g.clearBox(129, 13, 81, 145, 20, 87);

  // =========================================================================
  // 8. REOPENING RED SILK RIBBONS & FESTIVE BANNERS (`clothParts`)
  // =========================================================================
  // Crimson red silk reopening ribbons draped from the front anvil signboard beam
  clothSpecs.push(
    {
      pos: [148.5, 51, 153],
      size: [0.28, 1.35],
      tint: P.redSilkBright,
      pin: 'top',
      amplitude: 0.085,
    },
    {
      pos: [173.0, 51, 153],
      size: [0.28, 1.35],
      tint: P.redSilk,
      pin: 'top',
      amplitude: 0.08,
    },
    // Festive reopening crimson silk garland valance across top of signboard
    {
      pos: [161.0, 59.5, 155.4],
      size: [1.45, 0.44],
      tint: P.redSilkBright,
      pin: 'top',
      amplitude: 0.06,
    },
    // Paired red silk reopening banners hanging from the front forge porch canopy eaves
    {
      pos: [85.0, 44.0, 146.2],
      size: [0.46, 1.55],
      tint: P.redSilk,
      pin: 'top',
      amplitude: 0.075,
    },
    {
      pos: [127.0, 44.0, 146.2],
      size: [0.46, 1.55],
      tint: P.redSilk,
      pin: 'top',
      amplitude: 0.075,
    },
    // Central reopening crimson silk festoon banner over main forge doorway
    {
      pos: [106.0, 51.5, 146.4],
      size: [2.15, 0.48],
      tint: P.redSilkBright,
      pin: 'top',
      amplitude: 0.055,
    },
    // Reopening red silk pennant streaming from the 2F hoist beam
    {
      pos: [106.0, 88.5, d + 16.5],
      size: [0.42, 0.92],
      tint: P.redSilkBright,
      pin: 'top',
      amplitude: 0.09,
    }
  );

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.83),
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
    groundOffsetY: 0,
  });
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'reopened_smithy_south_porch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.1 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'reopened_hearth_smithy',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'reopened_smithy_station',
      kind: 'station',
      domain: 'craft',
      socket: 'reopened_smithy_south_porch',
      at: Object.freeze([0, 0, 4.1]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.75,9.13,10],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_forge_hall","floorId":0,"floorY":0,"ceiling":3.4,"kind":"smithy","x":0,"z":0,"hx":4.5,"hz":3.4}],"connectors":[],"targets":[{"id":"target_reopened_smithy","kind":"craft","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_forge_hall","floorId":0,"floorY":0,"ceiling":3.4,"kind":"smithy","x":-2.0425,"z":0,"hx":2.4575,"hz":3.4},{"roomId":"ground_forge_hall_alcove","floorId":0,"floorY":0,"ceiling":3.4,"kind":"alcove","x":2.5825,"z":0,"hx":1.9175,"hz":3.4}],"connectors":[{"id":"door_alt_ground_forge_hall_alcove","kind":"doorway","from":"ground_forge_hall","to":"ground_forge_hall_alcove","points":[[-0.568,0,0],[1.432,0,0]]}],"targets":[{"id":"target_reopened_smithy","kind":"craft","at":[-2.0425,0,0]},{"id":"ground_forge_hall_alcove_target","kind":"room","at":[2.5825,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
