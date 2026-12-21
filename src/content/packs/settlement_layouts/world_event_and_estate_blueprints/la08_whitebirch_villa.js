/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la08_whitebirch_villa.js
 * Skill 15 Mastercraft standalone building module for LA08 World Event and Estate Blueprints:
 * `c9_blp_whitebirch_spring_villa` (白桦泉木别墅 / Whitebirch Spring Villa).
 *
 * Pale silver-birch timber and blue-grey riverstone terraced villa architecture:
 * - Solid grounded blue-grey riverstone foundation from y = 0 to grade with stepped
 *   plinth courses, front stone entry stairs, and zero floating geometry.
 * - True 2-story walkable interior: ground birch salon with cozy west riverstone hearth
 *   and true hollow vertical chimney flue (`interiorMeta.flueChannels`), rear garden
 *   access to the spring terrace, carved east birch staircase, and 2nd-floor master
 *   rooms opening onto front and north cantilevered birch verandas.
 * - Cantilevered 2-tier pale silver-birch timber verandas on the south front with
 *   turned birch posts, carved diagonal braces, slatted balustrades, hanging bronze
 *   lanterns, carved teal-blue louvered shutters, and blooming flower boxes.
 * - North-side terraced mountain-spring riverstone channel with three stepped hollow
 *   water basin cavities (`interiorMeta.waterCavities`, zero painted water planes),
 *   carved stone spring-head spout, mossy boulders, and upper birch overlook balcony.
 * - Pitched emerald-slate shingle gable roof with exposed birch rafter tails, decorative
 *   gable trusses, bronze ridge cresting, and a south-facing pitched dormer (`glassPanes`),
 *   paired with striped veranda sun awnings and villa banners (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_blp_whitebirch_spring_villa';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 200; // 12.50m
const DIM_Y = 154; // 9.625m
const DIM_Z = 154; // 9.625m

export const facadePlan = Object.freeze({
  a: 18,
  b: 182,
  c: 32,
  d: 122,
  grade: 12,
  plate: 104,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = 64; // 4.00m (slab y = 62..64, clear 1F height y = 13..61 = 3.0625m)
const PLATE_Y = facadePlan.plate; // 104 -> 6.50m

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
      id: 'ground_birch_salon',
      name: '一楼白桦壁炉客厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 176, y0: 13, y1: 61, z0: 38, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_lower_veranda',
      name: '一楼南向白桦挑廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 180, y0: 13, y1: 58, z0: 124, z1: 145 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_master_rooms',
      name: '二楼观泉主卧套间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 154, y0: 65, y1: 103, z0: 38, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_upper_veranda',
      name: '二楼南向花箱木廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 180, y0: 65, y1: 99, z0: 124, z1: 145 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'north_spring_overlook',
      name: '二楼北向山泉观景台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 70, x1: 130, y0: 65, y1: 99, z0: 18, z1: 31 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 158, x1: 174, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 44, z1: 98 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(40 * VOXEL_SIZE),
      clearHeightMeters: r3(49 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 80, x1: 119, y0: 13, y1: 61, z0: 117, z1: 127 }),
    }),
    Object.freeze({
      id: 'rear_spring_garden_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 88, x1: 111, y0: 13, y1: 54, z0: 27, z1: 37 }),
    }),
    Object.freeze({
      id: 'second_front_veranda_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 88, x1: 111, y0: 65, y1: 98, z0: 117, z1: 127 }),
    }),
    Object.freeze({
      id: 'second_north_overlook_door',
      face: 'rear',
      floor: 2,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 88, x1: 111, y0: 65, y1: 98, z0: 27, z1: 37 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'north_spring_upper_basin',
      kind: 'terraced_mountain_spring',
      bedYMeters: r4(12 * VOXEL_SIZE),
      rimYMeters: r4(20 * VOXEL_SIZE),
      surfaceYMeters: r4(18.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 32, x1: 68, y0: 12, y1: 19, z0: 10, z1: 23 }),
      rimBoundsVoxels: Object.freeze({ x0: 26, x1: 72, y0: 0, y1: 21, z0: 5, z1: 28 }),
      spoutVoxels: Object.freeze({ x0: 26, x1: 33, y0: 20, y1: 25, z0: 14, z1: 19 }),
    }),
    Object.freeze({
      id: 'north_spring_mid_channel',
      kind: 'terraced_mountain_spring',
      bedYMeters: r4(8 * VOXEL_SIZE),
      rimYMeters: r4(15 * VOXEL_SIZE),
      surfaceYMeters: r4(13.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 74, x1: 122, y0: 8, y1: 14, z0: 10, z1: 23 }),
      rimBoundsVoxels: Object.freeze({ x0: 71, x1: 126, y0: 0, y1: 16, z0: 5, z1: 28 }),
    }),
    Object.freeze({
      id: 'north_spring_lower_pool',
      kind: 'terraced_mountain_spring',
      bedYMeters: r4(4 * VOXEL_SIZE),
      rimYMeters: r4(11 * VOXEL_SIZE),
      surfaceYMeters: r4(9.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 128, x1: 170, y0: 4, y1: 10, z0: 10, z1: 23 }),
      rimBoundsVoxels: Object.freeze({ x0: 125, x1: 176, y0: 0, y1: 12, z0: 5, z1: 28 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_hearth_chimney_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 16, x1: 30, y0: 13, y1: 36, z0: 62, z1: 84 }),
      boundsVoxels: Object.freeze({ x0: 14, x1: 20, y0: 16, y1: 146, z0: 70, z1: 76 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '白桦泉木别墅',
  nameEn: 'Whitebirch Spring Villa',
  lore: '浅色白桦梁柱与青灰河石台基咬合，北侧引山泉入阶梯石槽，双层挑出木廊带雕花百叶窗与花箱。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'concord_emerald_bough',
  blueprintGroup: 'pastoral_estate_manor',
  stories: 2,
  footprintW: 12,
  footprintD: 9.1875,
  wallHeightM: 9.1875,
  roofStyle: 'gabled_dormer',
  massingTopology: 'terraced_villa',
  signatureFeature: 'terraced_spring_veranda',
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

// Coarse-quantized surface painter preserves authentic tonal variation while staying greedy-friendly
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addHangingLantern(g, cx, topY, cz, bronze, iron, glow, chainTopY = topY) {
  clampBox(g, cx, topY - 2, cz, cx, chainTopY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 1, topY - 9, cz - 1, cx + 1, topY - 5, cz + 1, glow, 'emissive_glass');
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, 'forged_metal');
}

function carveLouveredWindow(g, glassSpecs, opts) {
  const {
    face,
    plane,
    uCenter,
    vBottom,
    halfW = 7,
    height = 22,
    wood,
    trim,
    shutter,
    shutterDark,
    boxWood,
    foliageA,
    foliageB,
    bloom,
    glow,
    withFlowerBox = true,
  } = opts;
  const stamp = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;

  // Carve window recess through outer wall
  const clearD0 = -5;
  const clearD1 = 1;
  const ax = side ? plane + sign * clearD0 : uCenter - halfW;
  const bx = side ? plane + sign * clearD1 : uCenter + halfW;
  const az = side ? uCenter - halfW : plane + sign * clearD0;
  const bz = side ? uCenter + halfW : plane + sign * clearD1;
  g.clearBox(
    Math.min(ax, bx),
    vBottom,
    Math.min(az, bz),
    Math.max(ax, bx),
    vBottom + height,
    Math.max(az, bz)
  );

  // Warm interior backing glow behind recessed glass pane
  stamp(uCenter - halfW, vBottom, -3, uCenter + halfW, vBottom + height, -3, glow, 'emissive_glass');

  // Deep timber frame & mullions
  stamp(uCenter - halfW - 2, vBottom - 1, -2, uCenter - halfW - 1, vBottom + height + 1, 2, wood);
  stamp(uCenter + halfW + 1, vBottom - 1, -2, uCenter + halfW + 2, vBottom + height + 1, 2, wood);
  stamp(uCenter - halfW - 3, vBottom + height + 1, -1, uCenter + halfW + 3, vBottom + height + 3, 3, trim);
  stamp(uCenter - halfW - 2, vBottom + height + 4, 0, uCenter + halfW + 2, vBottom + height + 4, 2, wood);
  stamp(uCenter - 1, vBottom, -2, uCenter, vBottom + height, -1, wood);
  const midV = vBottom + Math.floor(height * 0.52);
  stamp(uCenter - halfW, midV, -2, uCenter + halfW, midV + 1, -1, wood);

  // Carved louvered teal-blue shutters flanking the window (deep 3D slats)
  for (const dir of [-1, 1]) {
    const s0 = dir < 0 ? uCenter - halfW - 8 : uCenter + halfW + 3;
    const s1 = dir < 0 ? uCenter - halfW - 3 : uCenter + halfW + 8;
    // Outer shutter stile frame
    stamp(s0, vBottom, 1, s1, vBottom + height, 2, shutter);
    // Carved horizontal louvers projecting to d = 3 for crisp relief
    for (let lv = vBottom + 2; lv <= vBottom + height - 2; lv += 3) {
      stamp(s0 + 1, lv, 2, s1 - 1, lv, 3, shutterDark);
    }
    // Forged iron strap hinges
    stamp(dir < 0 ? s1 - 1 : s0, vBottom + 3, 2, dir < 0 ? s1 + 1 : s0 + 1, vBottom + 4, 3, trim);
    stamp(dir < 0 ? s1 - 1 : s0, vBottom + height - 4, 2, dir < 0 ? s1 + 1 : s0 + 1, vBottom + height - 3, 3, trim);
  }

  // Projecting sill and carved flower box overflowing with foliage and blooms
  stamp(uCenter - halfW - 3, vBottom - 2, -1, uCenter + halfW + 3, vBottom - 1, 3, trim);
  if (withFlowerBox) {
    stamp(uCenter - halfW - 2, vBottom - 6, 1, uCenter + halfW + 2, vBottom - 2, 5, boxWood);
    stamp(uCenter - halfW - 1, vBottom - 7, 1, uCenter - halfW + 1, vBottom - 5, 4, trim);
    stamp(uCenter + halfW - 1, vBottom - 7, 1, uCenter + halfW + 1, vBottom - 5, 4, trim);
    // Foliage mound & spring blossoms
    for (let u = uCenter - halfW; u <= uCenter + halfW; u += 2) {
      const hOff = ((u - uCenter) * (u - uCenter)) % 3;
      stamp(u, vBottom - 1, 2, Math.min(u + 1, uCenter + halfW), vBottom + 1 + hOff, 5, (u & 2) === 0 ? foliageA : foliageB);
      if ((u - uCenter) % 4 === 0) {
        stamp(u, vBottom + 1 + hOff, 3, u + 1, vBottom + 2 + hOff, 6, bloom);
      }
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBottom + height * 0.5,
    d: -2.2,
    size: [r3((halfW * 2 + 1) * VOXEL_SIZE), r3((height + 1) * VOXEL_SIZE)],
    tint: 0xdff2f6,
  });
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    riverStone: coarsePaint('ashlar', 0x6c7377, 4),
    riverStoneDark: coarsePaint('ashlar', 0x555b5e, 4),
    riverStoneLight: coarsePaint('ashlar', 0x858d91, 4),
    cobble: coarsePaint('ashlar', 0x72797c, 4),
    riverStoneFlat: 0x6c7377,
    riverStoneDarkFlat: 0x52585c,
    riverStoneTrim: 0x8d9599,
    moss: 0x487447,
    mossBright: 0x5ea158,

    birchWall: coarsePaint('plaster', 0xe3dfd4, 4),
    birchPlank: coarsePaint('timber', 0xd8d1c2, 4),
    birchPaleFlat: 0xe6e2d7,
    birchBarkFlat: 0xcfc9ba,
    birchLenticel: 0x6c655c,
    plasterWarm: coarsePaint('plaster', 0xefeae0, 4),
    timberWarm: coarsePaint('timber', 0x9b7955, 4),
    timberWarmFlat: 0x9b7955,
    timberHoney: 0xb49168,
    timberDark: 0x5a4431,
    timberDeep: 0x443223,

    roofSlate: coarsePaint('tile', 0x355c4d, 4),
    roofSlateAlt: coarsePaint('tile', 0x467462, 4),
    roofSlateShade: coarsePaint('tile', 0x29463b, 4),
    roofRidge: 0xc8a55a,
    bronze: 0xbd944a,
    iron: 0x3b4147,

    chimneyBrick: coarsePaint('ashlar', 0x795649, 4),
    chimneyDark: 0x5e4137,
    shutterTeal: 0x3b6878,
    shutterDark: 0x2b4f5c,
    flowerBox: 0x965941,
    foliageA: 0x35753c,
    foliageB: 0x5ea158,
    bloomPink: 0xe589a2,
    bloomGold: 0xf3d46b,
    bloomWhite: 0xf6f3ea,

    windowGlow: 0xffe094,
    hearthGlow: 0xff7733,
    springLamp: 0x9ae6ec,
    awningGreen: 0x356c5a,
    awningCream: 0xf1ece0,
    rugSage: 0x5f8572,
    rugCream: 0xe4dcc9,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED BLUE-GREY RIVERSTONE FOUNDATION (y = 0..12)
  // =========================================================================
  // Main villa riverstone base pad
  clampBox(g, a - 4, 0, c - 4, b + 4, 5, d + 4, P.riverStoneDark);
  clampBox(g, a - 2, 6, c - 2, b + 2, grade, d + 2, P.riverStone);
  // Chamfered plinth water-table cap along perimeter
  clampBox(g, a - 3, grade - 1, c - 3, b + 3, grade, c, P.riverStoneTrim);
  clampBox(g, a - 3, grade - 1, d, b + 3, grade, d + 3, P.riverStoneTrim);
  clampBox(g, a - 3, grade - 1, c - 3, a, grade, d + 3, P.riverStoneTrim);
  clampBox(g, b, grade - 1, c - 3, b + 3, grade, d + 3, P.riverStoneTrim);

  // Grounded riverstone veranda substructure on South front (z = 123..146, y = 0..12)
  clampBox(g, a - 2, 0, d + 2, b + 2, 3, 146, P.riverStoneDark);
  // Solid stone veranda deck apron & supporting riverstone piers (zero floating)
  for (const px of [20, 48, 76, 124, 152, 180]) {
    clampBox(g, px - 4, 0, 140, px + 4, grade, 147, P.riverStone);
    clampBox(g, px - 5, 0, 139, px + 5, 4, 148, P.riverStoneDark);
    clampBox(g, px - 4, grade - 1, 140, px + 4, grade, 147, P.riverStoneTrim);
  }
  // Low riverstone garden retaining wall between veranda piers
  clampBox(g, 24, 0, 142, 72, grade - 2, 145, P.riverStone);
  clampBox(g, 128, 0, 142, 176, grade - 2, 145, P.riverStone);
  // Timber veranda deck beams & pale birch decking (y = 10..12)
  clampBox(g, 18, 10, d + 1, 182, 11, 146, P.timberDark);
  clampBox(g, 18, 12, d + 1, 182, 12, 146, P.birchPlank);

  // Grounded broad riverstone entry staircase (x = 78..122, z = 140..150, y = 0..12)
  for (let s = 0; s < 4; s += 1) {
    const sy = (s + 1) * 3;
    const sz = 150 - s * 3;
    clampBox(g, 80, 0, sz - 2, 120, sy, sz, s % 2 === 0 ? P.riverStone : P.riverStoneLight);
  }
  // Stepped stone cheek walls flanking the front stairs
  clampBox(g, 75, 0, 140, 79, grade + 4, 150, P.riverStone);
  clampBox(g, 121, 0, 140, 125, grade + 4, 150, P.riverStone);
  clampBox(g, 74, grade + 5, 139, 80, grade + 6, 150, P.riverStoneTrim);
  clampBox(g, 120, grade + 5, 139, 126, grade + 6, 150, P.riverStoneTrim);

  // =========================================================================
  // 2. NORTH-SIDE TERRACED MOUNTAIN-SPRING STONE CHANNEL (waterCavities)
  // =========================================================================
  // Three stepped blue-grey riverstone terrace basins along Z = 5..28 (ZERO painted water planes!)
  // Upper west intake basin: x = 26..72, rim y = 21, hollow cavity y = 12..19
  clampBox(g, 26, 0, 5, 72, 20, 28, P.riverStone);
  clampBox(g, 25, 20, 4, 73, 21, 9, P.riverStoneTrim);
  clampBox(g, 25, 20, 24, 73, 21, 29, P.riverStoneTrim);
  clampBox(g, 25, 20, 4, 31, 21, 29, P.riverStoneTrim);
  // Carve upper basin cavity (100% empty inside x = 32..68, y = 12..19, z = 10..23)
  g.clearBox(32, 12, 10, 68, 22, 23);
  // Carved weir notch spilling eastward into mid channel
  g.clearBox(69, 16, 13, 73, 22, 20);
  // Carved stone mountain-spring head & spout at west end (x = 22..33, y = 20..28, z = 12..21)
  clampBox(g, 22, 0, 11, 29, 28, 22, P.riverStoneDark);
  clampBox(g, 21, 26, 10, 30, 29, 23, P.riverStoneTrim);
  clampBox(g, 26, 20, 14, 33, 25, 19, P.riverStoneLight);
  g.clearBox(28, 22, 15, 34, 24, 18); // hollow stone water-spout channel
  // Veinsilver spring-head lantern finial
  clampBox(g, 24, 29, 15, 27, 32, 18, P.bronze, 'forged_metal');
  clampBox(g, 25, 30, 16, 26, 31, 17, P.springLamp, 'emissive_glass');

  // Middle cascade channel: x = 71..126, rim y = 16, hollow cavity y = 8..14
  clampBox(g, 71, 0, 5, 126, 15, 28, P.riverStone);
  clampBox(g, 71, 15, 4, 126, 16, 9, P.riverStoneTrim);
  clampBox(g, 71, 15, 24, 126, 16, 29, P.riverStoneTrim);
  g.clearBox(74, 8, 10, 122, 17, 23);
  // Carved weir notch spilling eastward into lower pool
  g.clearBox(123, 12, 13, 127, 17, 20);

  // Lower east outflow pool: x = 125..176, rim y = 12, hollow cavity y = 4..10
  clampBox(g, 125, 0, 5, 176, 11, 28, P.riverStone);
  clampBox(g, 125, 11, 4, 177, 12, 9, P.riverStoneTrim);
  clampBox(g, 125, 11, 24, 177, 12, 29, P.riverStoneTrim);
  clampBox(g, 171, 11, 4, 177, 12, 29, P.riverStoneTrim);
  g.clearBox(128, 4, 10, 170, 13, 23);

  // Mossy riverstone garden boulders & ferns lining the north spring rim
  for (const [bx, by, bz, rw] of [
    [38, 21, 6, 3],
    [62, 21, 5, 4],
    [88, 16, 6, 3],
    [114, 16, 5, 4],
    [142, 12, 6, 3],
    [164, 12, 6, 4],
  ]) {
    clampBox(g, bx - rw, by, bz - 1, bx + rw, by + 3, bz + 2, P.riverStoneDark);
    clampBox(g, bx - rw + 1, by + 3, bz, bx + rw - 1, by + 4, bz + 1, P.moss);
    clampBox(g, bx, by + 4, bz, bx + 1, by + 5, bz + 1, P.mossBright);
  }

  // Stepped riverstone garden bridge crossing over the mid channel to rear portal (x = 90..109)
  clampBox(g, 88, 15, 25, 111, 16, 31, P.riverStoneLight);
  clampBox(g, 86, 12, 27, 113, 14, 32, P.riverStone);

  // =========================================================================
  // 3. MAIN 2-STORY STRUCTURAL SHELL & FLOOR SLABS
  // =========================================================================
  // Outer walls: 5 voxels thick (x = 18..22, x = 178..182, z = 32..36, z = 118..122)
  // 1F lower masonry wainscoting (y = 12..26) + pale silver-birch upper walls (y = 27..104)
  clampBox(g, a, grade, c, b, 26, c + 4, P.riverStone);
  clampBox(g, a, grade, d - 4, b, 26, d, P.riverStone);
  clampBox(g, a, grade, c, a + 4, 26, d, P.riverStone);
  clampBox(g, b - 4, grade, c, b, 26, d, P.riverStone);

  clampBox(g, a, 27, c, b, plate, c + 4, P.birchWall);
  clampBox(g, a, 27, d - 4, b, plate, d, P.birchWall);
  clampBox(g, a, 27, c, a + 4, plate, d, P.birchWall);
  clampBox(g, b - 4, 27, c, b, plate, d, P.birchWall);

  // Carve hollow 2-story interior volume
  g.clearBox(a + 5, grade + 1, c + 5, b - 5, plate - 1, d - 5);

  // 1F pale birch plank floor (y = 12)
  clampBox(g, a + 5, grade, c + 5, b - 5, grade, d - 5, P.birchPlank);

  // 2F timber beam & birch plank floor slab (y = 62..64)
  clampBox(g, a + 4, FLOOR2_Y - 2, c + 4, b - 4, FLOOR2_Y - 1, d - 4, P.timberWarm);
  clampBox(g, a + 5, FLOOR2_Y, c + 5, b - 5, FLOOR2_Y, d - 5, P.birchPlank);
  // Exposed ceiling rafters on 1F underside
  for (let rx = a + 12; rx <= b - 12; rx += 14) {
    clampBox(g, rx, FLOOR2_Y - 4, c + 5, rx + 2, FLOOR2_Y - 2, d - 5, P.timberDark);
  }
  // 2F stairwell opening on east side (x = 156..175, z = 42..100)
  g.clearBox(156, FLOOR2_Y - 4, 42, 175, FLOOR2_Y + 1, 100);

  // 2F ceiling joists at plate (y = 102..104)
  clampBox(g, a + 4, plate - 2, c + 4, b - 4, plate - 1, d - 4, P.timberDark);
  for (let rx = a + 12; rx <= b - 12; rx += 16) {
    clampBox(g, rx, plate - 4, c + 5, rx + 2, plate - 2, d - 5, P.timberWarmFlat);
  }

  // =========================================================================
  // 4. COZY WEST STONE HEARTH & TRUE HOLLOW VERTICAL CHIMNEY FLUE
  // =========================================================================
  // Grounded battered riverstone chimney breast projecting on West face (x = 8..24, z = 62..84)
  clampBox(g, 8, 0, 62, 23, 38, 84, P.riverStone);
  clampBox(g, 7, 0, 61, 24, 12, 85, P.riverStoneDark);
  // Stepped stone shoulders narrowing smoothly upward (y = 39..146)
  clampBox(g, 10, 39, 65, 23, 72, 81, P.riverStone);
  clampBox(g, 11, 73, 67, 23, 126, 79, P.chimneyBrick);
  clampBox(g, 11, 127, 67, 23, 144, 79, P.riverStone);
  // Moulded stone bands on exterior chimney breast for crisp relief
  for (const by of [24, 38, 56, 72, 92, 112, 132]) {
    const bw = by <= 38 ? 2 : by <= 72 ? 1 : 0;
    clampBox(g, 7 + (by > 38 ? 2 : 0), by, 61 + (by > 38 ? 3 : 0), 23, by + 1, 85 - (by > 38 ? 3 : 0), P.riverStoneTrim);
    if (bw > 0) {
      clampBox(g, 6, by, 66, 9, by + 1, 80, P.riverStoneTrim);
    }
  }
  // Chimney crown & stone cap with open smoke vents (y = 144..146)
  clampBox(g, 9, 143, 65, 25, 144, 81, P.riverStoneTrim);
  for (const [cx, cz] of [
    [11, 67],
    [22, 67],
    [11, 78],
    [22, 78],
  ]) {
    clampBox(g, cx, 145, cz, cx + 1, 146, cz + 1, P.riverStoneDark);
  }

  // Interior stone hearth firebox & carved birch mantel (x = 18..30, y = 13..36, z = 62..84)
  clampBox(g, 20, 13, 62, 30, 34, 84, P.riverStone);
  g.clearBox(18, 15, 67, 31, 29, 79); // open arched firebox recess
  clampBox(g, 18, 13, 66, 32, 14, 80, P.riverStoneDark); // raised stone hearth slab
  clampBox(g, 21, 15, 70, 26, 17, 76, P.hearthGlow, 'emissive_glass'); // cozy glowing embers
  clampBox(g, 20, 33, 60, 32, 35, 86, P.timberDark); // carved mantel shelf
  clampBox(g, 22, 36, 65, 28, 38, 81, P.birchPaleFlat); // decorative birch overmantel frame

  // Carve TRUE HOLLOW VERTICAL CHIMNEY FLUE matching interiorMeta.flueChannels[0]
  // boundsVoxels: x0: 14, x1: 20, y0: 16, y1: 146, z0: 70, z1: 76
  g.clearBox(14, 16, 70, 20, 146, 76);

  // =========================================================================
  // 5. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const frontFrame = wallFrame(g, 'front', d);
  const rearFrame = wallFrame(g, 'rear', c);
  const leftFrame = wallFrame(g, 'left', a);
  const rightFrame = wallFrame(g, 'right', b);

  // Stepped riverstone corner quoins & bay piers on all 4 facades
  for (const u of [20, 62, 138, 180]) {
    steppedPier(frontFrame, { center: u, base: grade, spring: 60, half: 3, stone: P.riverStone, trim: P.riverStoneTrim });
    steppedPier(frontFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 3, stone: P.birchBarkFlat, trim: P.timberDark });
    steppedPier(rearFrame, { center: u, base: grade, spring: 60, half: 3, stone: P.riverStone, trim: P.riverStoneTrim });
    steppedPier(rearFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 3, stone: P.birchBarkFlat, trim: P.timberDark });
  }
  for (const u of [36, 118]) {
    steppedPier(leftFrame, { center: u, base: grade, spring: 60, half: 3, stone: P.riverStone, trim: P.riverStoneTrim });
    steppedPier(leftFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 3, stone: P.birchBarkFlat, trim: P.timberDark });
    steppedPier(rightFrame, { center: u, base: grade, spring: 60, half: 3, stone: P.riverStone, trim: P.riverStoneTrim });
    steppedPier(rightFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 3, stone: P.birchBarkFlat, trim: P.timberDark });
  }
  // Extra intermediate piers on Right (East) flanking the bay window
  for (const u of [58, 96]) {
    steppedPier(rightFrame, { center: u, base: grade, spring: 60, half: 2, stone: P.birchBarkFlat, trim: P.timberDark });
    steppedPier(rightFrame, { center: u, base: FLOOR2_Y, spring: plate - 2, half: 2, stone: P.birchBarkFlat, trim: P.timberDark });
  }

  // Deep horizontal belt courses, timber stringcourses, and half-timber vertical studs across all 4 walls
  const addTimberArticulation = (frame, uMin, uMax, skipRanges = []) => {
    const isSkipped = (u) => skipRanges.some(([s0, s1]) => u >= s0 && u <= s1);
    // Horizontal stone dado cap (y = 26..27), mid-story timber belt (y = 58..64), and eave frieze (y = 98..103)
    for (let u = uMin; u <= uMax; u += 1) {
      if (isSkipped(u)) continue;
      frame(u, 25, 0, u, 27, 2, P.riverStoneTrim);
      frame(u, 59, 0, u, 63, 2, P.timberDark);
      frame(u, 60, 2, u, 62, 3, P.birchPaleFlat);
      frame(u, 98, 0, u, 102, 2, P.timberDark);
      frame(u, 100, 2, u, 101, 3, P.timberHoney);
    }
    // Regular vertical silver-birch pilasters & birch bark lenticel accents every 10 voxels
    for (let u = uMin + 6; u <= uMax - 6; u += 10) {
      if (isSkipped(u)) continue;
      frame(u, 28, 1, u + 1, 58, 2, P.timberWarmFlat);
      frame(u, 64, 1, u + 1, 97, 2, P.timberWarmFlat);
      // Birch horizontal cross-rails at mid-wall
      frame(u - 4, 42, 1, u + 5, 43, 2, P.birchBarkFlat);
      frame(u - 4, 80, 1, u + 5, 81, 2, P.birchBarkFlat);
      // Decorative corbel brackets under the belt course & eave frieze
      frame(u, 55, 2, u + 1, 58, 4, P.timberDeep);
      frame(u, 94, 2, u + 1, 97, 4, P.timberDeep);
    }
    // Rusticated riverstone plinth blocks every 8 voxels in lower dado (y = 13..24)
    for (let u = uMin + 4; u <= uMax - 4; u += 8) {
      if (isSkipped(u)) continue;
      frame(u, 14, 1, u + 3, 18, 2, P.riverStoneLight);
      frame(u + 2, 19, 1, u + 5, 23, 2, P.riverStoneDarkFlat);
    }
  };

  addTimberArticulation(frontFrame, a + 2, b - 2, [[76, 124]]);
  addTimberArticulation(rearFrame, a + 2, b - 2, [[84, 116]]);
  addTimberArticulation(leftFrame, c + 2, d - 2, [[60, 86]]);
  addTimberArticulation(rightFrame, c + 2, d - 2, [[58, 96]]);

  // --- MAIN SOUTH PORTAL (x = 80..119, y = 13..61, clear 2.50m x 3.0625m) ---
  g.clearBox(80, 13, 117, 119, 61, 127);
  // Carved timber & riverstone portal surround + arched pediment ring above
  frontFrame(76, 12, -2, 79, 62, 3, P.timberDark);
  frontFrame(120, 12, -2, 123, 62, 3, P.timberDark);
  frontFrame(74, 12, 0, 77, 26, 4, P.riverStoneTrim);
  frontFrame(122, 12, 0, 125, 26, 4, P.riverStoneTrim);
  frontFrame(75, 62, -2, 124, 65, 4, P.timberDark);
  archRing(frontFrame, {
    center: 100,
    spring: 44,
    radius: 20,
    thickness: 4,
    depth: 4,
    stone: P.riverStoneLight,
    joint: P.riverStoneDarkFlat,
    key: P.bronze,
  });
  // Re-clear main portal inside the arch so 40x49 opening stays 100% clear
  g.clearBox(80, 13, 117, 119, 61, 127);

  // --- 2ND FLOOR FRONT VERANDA FRENCH DOOR (x = 88..111, y = 65..98) ---
  g.clearBox(88, 65, 117, 111, 98, 127);
  frontFrame(85, 64, -2, 87, 99, 3, P.timberDark);
  frontFrame(112, 64, -2, 114, 99, 3, P.timberDark);
  frontFrame(84, 99, -2, 115, 102, 4, P.timberDark);
  archRing(frontFrame, {
    center: 100,
    spring: 88,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: P.birchPaleFlat,
    joint: P.timberWarmFlat,
    key: P.bronze,
  });
  g.clearBox(88, 65, 117, 111, 98, 127);

  // --- REAR (NORTH) 1F SPRING GARDEN DOOR & 2F OVERLOOK DOOR ---
  g.clearBox(88, 13, 27, 111, 54, 37);
  rearFrame(85, 12, -2, 87, 55, 3, P.timberDark);
  rearFrame(112, 12, -2, 114, 55, 3, P.timberDark);
  archRing(rearFrame, {
    center: 100,
    spring: 43,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: P.riverStoneLight,
    joint: P.riverStoneDarkFlat,
    key: P.bronze,
  });
  g.clearBox(88, 13, 27, 111, 54, 37);

  g.clearBox(88, 65, 27, 111, 98, 37);
  rearFrame(85, 64, -2, 87, 99, 3, P.timberDark);
  rearFrame(112, 64, -2, 114, 99, 3, P.timberDark);
  rearFrame(84, 99, -2, 115, 102, 4, P.timberDark);

  // --- EAST (RIGHT) CANTILEVERED 2-STORY BIRCH BAY WINDOW (z = 60..94, x = 183..191) ---
  // Grounded riverstone base under the east bay (y = 0..24)
  clampBox(g, b, 0, 59, b + 8, 24, 95, P.riverStone);
  clampBox(g, b, 24, 58, b + 9, 25, 96, P.riverStoneTrim);
  // 1F and 2F bay timber walls (y = 26..99)
  clampBox(g, b, 26, 60, b + 8, 99, 94, P.birchWall);
  g.clearBox(b - 4, 27, 63, b + 5, 60, 91);
  g.clearBox(b - 4, 65, 63, b + 5, 97, 91);
  // Bay horizontal timber belt & carved corbels
  clampBox(g, b, 59, 59, b + 9, 63, 95, P.timberDark);
  clampBox(g, b, 98, 59, b + 10, 101, 95, P.timberDark);
  for (const bz of [62, 70, 77, 84, 92]) {
    clampBox(g, b + 6, 55, bz, b + 9, 58, bz + 1, P.timberDeep);
    clampBox(g, b + 6, 94, bz, b + 9, 97, bz + 1, P.timberDeep);
  }
  // Pitched shingle mini-roof capping the east bay window (y = 100..107)
  for (let s = 0; s < 6; s += 1) {
    clampBox(g, b, 101 + s, 57 + s, b + 11 - s, 102 + s, 97 - s, s % 2 === 0 ? P.roofSlate : P.roofSlateAlt);
  }

  // --- CARVED LOUVERED WINDOWS & BLOOMING FLOWER BOXES ON ALL 4 FACES ---
  const winCommon = {
    wood: P.timberDark,
    trim: P.timberDeep,
    shutter: P.shutterTeal,
    shutterDark: P.shutterDark,
    boxWood: P.flowerBox,
    foliageA: P.foliageA,
    foliageB: P.foliageB,
    glow: P.windowGlow,
  };

  // Front (South) flanking 1F & 2F windows
  for (const [ux, bloom] of [
    [42, P.bloomPink],
    [158, P.bloomGold],
  ]) {
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'front', plane: d, uCenter: ux, vBottom: 31, halfW: 7, height: 22, bloom });
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'front', plane: d, uCenter: ux, vBottom: 70, halfW: 7, height: 22, bloom: bloom === P.bloomPink ? P.bloomGold : P.bloomPink });
  }

  // Rear (North) flanking 1F & 2F windows
  for (const [ux, bloom] of [
    [42, P.bloomWhite],
    [158, P.bloomPink],
  ]) {
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'rear', plane: c, uCenter: ux, vBottom: 31, halfW: 7, height: 22, bloom });
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'rear', plane: c, uCenter: ux, vBottom: 70, halfW: 7, height: 22, bloom: P.bloomGold });
  }

  // Left (West) windows flanking the battered riverstone chimney breast
  for (const [uz, bloom] of [
    [48, P.bloomPink],
    [104, P.bloomGold],
  ]) {
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'left', plane: a, uCenter: uz, vBottom: 31, halfW: 5, height: 22, bloom });
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'left', plane: a, uCenter: uz, vBottom: 70, halfW: 5, height: 22, bloom: P.bloomWhite });
  }

  // Right (East) bay window panes + flanking side windows
  carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'right', plane: b + 8, uCenter: 77, vBottom: 31, halfW: 8, height: 22, bloom: P.bloomPink });
  carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'right', plane: b + 8, uCenter: 77, vBottom: 70, halfW: 8, height: 22, bloom: P.bloomGold });
  for (const [uz, bloom] of [
    [46, P.bloomWhite],
    [108, P.bloomPink],
  ]) {
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'right', plane: b, uCenter: uz, vBottom: 31, halfW: 5, height: 22, bloom });
    carveLouveredWindow(g, glassSpecs, { ...winCommon, face: 'right', plane: b, uCenter: uz, vBottom: 70, halfW: 5, height: 22, bloom: P.bloomGold });
  }

  // =========================================================================
  // 6. CANTILEVERED 2-TIER SILVER-BIRCH VERANDAS & NORTH OVERLOOK BALCONY
  // =========================================================================
  // --- 1st Tier South Veranda Posts, Diagonal Braces & Slatted Railings (y = 13..63) ---
  const verandaCols = [20, 48, 76, 124, 152, 180];
  for (const px of verandaCols) {
    // Pale silver-birch column with dark base plinth & carved capital
    clampBox(g, px - 2, 13, 142, px + 2, 16, 146, P.timberDark);
    clampBox(g, px - 1, 17, 143, px + 1, 59, 145, P.birchPaleFlat);
    // Subtle birch bark lenticel accents on columns
    for (const ly of [24, 34, 44, 52]) {
      clampBox(g, px - 1, ly, 145, px, ly, 145, P.birchLenticel);
    }
    clampBox(g, px - 2, 58, 142, px + 2, 60, 146, P.timberDark);
    // Carved diagonal knee braces
    for (let k = 0; k < 5; k += 1) {
      if (px > 20 && px !== 124) clampBox(g, px - 2 - k, 53 + k, 143, px - 2 - k, 54 + k, 144, P.timberWarmFlat);
      if (px < 180 && px !== 76) clampBox(g, px + 2 + k, 53 + k, 143, px + 2 + k, 54 + k, 144, P.timberWarmFlat);
      clampBox(g, px - 1, 55 + k, 142 - k, px + 1, 56 + k, 142 - k, P.timberWarmFlat);
    }
  }
  // 1st Tier Slatted Birch Balustrade (left & right of entry stair opening x = 76..124)
  for (const [x0, x1] of [
    [22, 74],
    [126, 178],
  ]) {
    clampBox(g, x0, 15, 143, x1, 16, 145, P.timberWarmFlat);
    clampBox(g, x0, 26, 143, x1, 27, 145, P.timberDark);
    for (let bx = x0 + 2; bx <= x1 - 2; bx += 4) {
      clampBox(g, bx, 17, 143, bx + 1, 25, 144, P.birchPaleFlat);
    }
  }
  // Side returns of 1st-tier veranda railing
  for (const sx of [20, 180]) {
    clampBox(g, sx - 1, 15, d + 2, sx + 1, 16, 142, P.timberWarmFlat);
    clampBox(g, sx - 1, 26, d + 2, sx + 1, 27, 142, P.timberDark);
    for (let bz = d + 4; bz <= 140; bz += 4) {
      clampBox(g, sx, 17, bz, sx, 25, bz + 1, P.birchPaleFlat);
    }
  }

  // --- 2nd Tier Cantilevered Birch Veranda Deck, Posts & Flower Boxes (y = 61..101) ---
  // Projecting birch floor joists cantilevered out to z = 148
  for (let jx = 20; jx <= 180; jx += 8) {
    clampBox(g, jx, 60, d + 1, jx + 1, 62, 148, P.timberDark);
  }
  clampBox(g, 18, 61, 143, 182, 63, 147, P.timberWarmFlat); // main veranda fascia beam
  clampBox(g, 18, 63, d + 1, 182, 64, 147, P.birchPlank); // 2F veranda plank deck

  // 2nd Tier Veranda Columns & Carved Arch Spandrels (y = 65..100)
  for (const px of verandaCols) {
    clampBox(g, px - 2, 65, 143, px + 2, 67, 146, P.timberDark);
    clampBox(g, px - 1, 68, 143, px + 1, 98, 145, P.birchPaleFlat);
    clampBox(g, px - 2, 98, 142, px + 2, 100, 146, P.timberDark);
    for (let k = 0; k < 4; k += 1) {
      if (px > 20) clampBox(g, px - 2 - k, 94 + k, 143, px - 2 - k, 95 + k, 144, P.timberWarmFlat);
      if (px < 180) clampBox(g, px + 2 + k, 94 + k, 143, px + 2 + k, 95 + k, 144, P.timberWarmFlat);
    }
  }
  // 2nd Tier Continuous Birch Lattice Balustrade (y = 65..78)
  clampBox(g, 20, 66, 144, 180, 67, 146, P.timberWarmFlat);
  clampBox(g, 20, 77, 144, 180, 78, 146, P.timberDark);
  for (let bx = 23; bx <= 177; bx += 4) {
    clampBox(g, bx, 68, 144, bx + 1, 76, 145, P.birchPaleFlat);
  }
  for (const sx of [20, 180]) {
    clampBox(g, sx - 1, 66, d + 2, sx + 1, 67, 143, P.timberWarmFlat);
    clampBox(g, sx - 1, 77, d + 2, sx + 1, 78, 143, P.timberDark);
    for (let bz = d + 4; bz <= 141; bz += 4) {
      clampBox(g, sx, 68, bz, sx, 76, bz + 1, P.birchPaleFlat);
    }
  }
  // Cantilevered wooden flower boxes hung along the 2nd-tier veranda railing
  for (const [fx0, fx1, bloom] of [
    [28, 44, P.bloomPink],
    [54, 70, P.bloomGold],
    [90, 110, P.bloomWhite],
    [130, 146, P.bloomGold],
    [156, 172, P.bloomPink],
  ]) {
    clampBox(g, fx0, 73, 146, fx1, 77, 149, P.flowerBox);
    for (let u = fx0 + 1; u <= fx1 - 1; u += 2) {
      clampBox(g, u, 78, 146, u + 1, 80 + (u % 2), 149, (u & 2) === 0 ? P.foliageA : P.foliageB);
      if (u % 4 === 0) clampBox(g, u, 80, 147, u + 1, 81, 150, bloom);
    }
  }

  // Hanging bronze porch lanterns on both veranda tiers
  addHangingLantern(g, 76, 59, 138, P.bronze, P.iron, P.windowGlow);
  addHangingLantern(g, 124, 59, 138, P.bronze, P.iron, P.windowGlow);
  addHangingLantern(g, 48, 98, 138, P.bronze, P.iron, P.windowGlow, 110);
  addHangingLantern(g, 152, 98, 138, P.bronze, P.iron, P.windowGlow, 110);

  // --- NORTH 2ND-FLOOR CANTILEVERED SPRING-OVERLOOK BALCONY (x = 70..130, z = 18..31, y = 62..78) ---
  for (let jx = 72; jx <= 128; jx += 8) {
    clampBox(g, jx, 60, 18, jx + 1, 62, c, P.timberDark);
    for (let k = 0; k < 5; k += 1) {
      clampBox(g, jx, 55 + k, c - 1 - k, jx + 1, 56 + k, c - 1 - k, P.timberWarmFlat);
    }
  }
  clampBox(g, 70, 63, 18, 130, 64, c, P.birchPlank);
  clampBox(g, 70, 66, 18, 130, 67, 19, P.timberWarmFlat);
  clampBox(g, 70, 77, 18, 130, 78, 19, P.timberDark);
  for (let bx = 73; bx <= 127; bx += 4) {
    clampBox(g, bx, 68, 18, bx + 1, 76, 19, P.birchPaleFlat);
  }
  for (const sx of [70, 130]) {
    clampBox(g, sx, 65, 18, sx + 1, 99, 19, P.birchPaleFlat);
    clampBox(g, sx, 66, 19, sx + 1, 67, c, P.timberWarmFlat);
    clampBox(g, sx, 77, 19, sx + 1, 78, c, P.timberDark);
    for (let bz = 21; bz <= c - 2; bz += 4) {
      clampBox(g, sx, 68, bz, sx, 76, bz + 1, P.birchPaleFlat);
    }
  }
  addHangingLantern(g, 100, 97, 22, P.bronze, P.iron, P.springLamp, 108);

  // =========================================================================
  // 7. WALKABLE INTERIOR FURNISHINGS & CARVED EAST BIRCH STAIRCASE
  // =========================================================================
  // 1F Salon woven sage-and-cream rug & fireside table
  clampBox(g, 42, 13, 58, 76, 13, 92, P.rugSage);
  clampBox(g, 46, 13, 62, 72, 13, 88, P.rugCream);
  clampBox(g, 48, 14, 68, 66, 20, 82, P.timberHoney);
  g.clearBox(50, 14, 70, 64, 18, 80); // table leg clearance
  // Fireside bench facing the west hearth
  clampBox(g, 68, 14, 64, 74, 19, 86, P.timberDark);
  clampBox(g, 69, 20, 65, 73, 21, 85, P.birchPaleFlat);

  // East dining table & bookcase
  clampBox(g, 126, 13, 62, 146, 22, 86, P.timberWarmFlat);
  g.clearBox(128, 13, 64, 144, 20, 84);
  clampBox(g, 126, 13, 39, 150, 44, 44, P.timberDark);
  for (const sy of [19, 27, 35]) {
    clampBox(g, 128, sy, 40, 148, sy + 4, 44, P.birchBarkFlat);
  }

  // Carved East Birch Staircase ascending from 1F (z = 96, y = 13) to 2F (z = 44, y = 64)
  const stairSteps = 26;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = 13 + s * 2;
    const sz = 96 - s * 2;
    clampBox(g, 158, sy, sz - 1, 174, sy + 1, sz + 1, s % 2 === 0 ? P.birchPlank : P.timberHoney);
    // Solid stair stringer underneath
    clampBox(g, 158, Math.max(13, sy - 4), sz, 159, sy, sz + 1, P.timberDark);
    clampBox(g, 173, Math.max(13, sy - 4), sz, 174, sy, sz + 1, P.timberDark);
  }
  // 2F Stairwell safety balustrade (x = 155, z = 42..100, y = 65..78)
  clampBox(g, 155, 65, 42, 156, 78, 43, P.timberDark);
  clampBox(g, 155, 65, 99, 156, 78, 100, P.timberDark);
  clampBox(g, 155, 77, 42, 156, 78, 100, P.timberDark);
  for (let bz = 46; bz <= 96; bz += 5) {
    clampBox(g, 155, 65, bz, 156, 76, bz + 1, P.birchPaleFlat);
  }

  // 2F Master Suite carved birch bed & writing desk
  clampBox(g, 34, 65, 46, 62, 74, 72, P.timberDark);
  clampBox(g, 36, 70, 48, 60, 75, 70, P.awningCream);
  clampBox(g, 36, 72, 54, 60, 76, 70, P.rugSage);
  clampBox(g, 34, 65, 45, 62, 84, 47, P.timberDark); // headboard
  clampBox(g, 122, 65, 44, 146, 75, 56, P.timberHoney); // writing desk
  g.clearBox(125, 65, 46, 143, 73, 54);

  // =========================================================================
  // 8. PITCHED EMERALD-SLATE SHINGLE GABLE ROOF & SOUTH DORMER (y = 100..146)
  // =========================================================================
  const rX0 = 8;
  const rX1 = 192;
  const rZ0 = 16; // overhangs north spring overlook balcony
  const rZ1 = 149; // overhangs 2-tier south veranda
  const ridgeZ = 82; // slightly south of center to balance veranda depth

  // Exposed birch rafter tails under north and south eaves (y = 100..101)
  for (let rx = rX0 + 4; rx <= rX1 - 4; rx += 8) {
    clampBox(g, rx, 100, rZ0 + 1, rx + 1, 101, c, P.timberWarmFlat);
    clampBox(g, rx, 100, d, rx + 1, 101, rZ1 - 1, P.timberWarmFlat);
  }
  clampBox(g, rX0, 100, rZ0, rX1, 102, rZ0 + 1, P.timberDark);
  clampBox(g, rX0, 100, rZ1 - 1, rX1, 102, rZ1, P.timberDark);

  // Pitched gable roof slopes (2-voxel stepped courses, greedy-friendly, hollow attic interior)
  const halfSpanN = ridgeZ - rZ0; // 66
  const halfSpanS = rZ1 - ridgeZ; // 67
  const roofRise = 40; // y = 102..142
  const roofSteps = 20;
  for (let i = 0; i < roofSteps; i += 1) {
    const y0 = 102 + i * 2;
    const y1 = y0 + 1;
    const frac = i / (roofSteps - 1);
    const zN = Math.round(rZ0 + frac * halfSpanN);
    const zS = Math.round(rZ1 - frac * halfSpanS);
    const col = i % 3 === 0 ? P.roofSlateAlt : i % 3 === 1 ? P.roofSlate : P.roofSlateShade;
    // North & south roof slope bands (5 voxels deep horizontally to guarantee watertight overlap)
    clampBox(g, rX0, y0, zN, rX1, y1, Math.min(ridgeZ, zN + 5), col);
    clampBox(g, rX0, y0, Math.max(ridgeZ, zS - 5), rX1, y1, zS, col);
    // East & West gable infill walls inside the gable triangles (between a and b)
    if (zN + 4 < zS - 4) {
      const gz0 = Math.max(c, zN + 4);
      const gz1 = Math.min(d, zS - 4);
      if (gz0 <= gz1) {
        clampBox(g, a, y0, gz0, a + 4, y1, gz1, P.birchWall);
        clampBox(g, b - 4, y0, gz0, b, y1, gz1, P.birchWall);
      }
    }
    // Decorative dark timber bargeboards on East and West gable overhangs
    clampBox(g, rX0, y0 - 1, zN, rX0 + 2, y1, Math.min(ridgeZ, zN + 4), P.timberDark);
    clampBox(g, rX0, y0 - 1, Math.max(ridgeZ, zS - 4), rX0 + 2, y1, zS, P.timberDark);
    clampBox(g, rX1 - 2, y0 - 1, zN, rX1, y1, Math.min(ridgeZ, zN + 4), P.timberDark);
    clampBox(g, rX1 - 2, y0 - 1, Math.max(ridgeZ, zS - 4), rX1, y1, zS, P.timberDark);
  }
  // Decorative timber king-post & collar-beam truss filigree on East & West gables
  for (const gx of [a - 1, b + 1]) {
    clampBox(g, gx, 105, ridgeZ - 1, gx, 138, ridgeZ + 1, P.timberDark);
    clampBox(g, gx, 118, ridgeZ - 26, gx, 120, ridgeZ + 26, P.timberDark);
    clampBox(g, gx, 129, ridgeZ - 14, gx, 131, ridgeZ + 14, P.timberWarmFlat);
  }

  // Ornamental bronze ridge beam & gable peak finials (y = 141..146)
  clampBox(g, rX0 - 2, 141, ridgeZ - 2, rX1 + 2, 143, ridgeZ + 2, P.roofRidge, 'forged_metal');
  clampBox(g, rX0 - 3, 144, ridgeZ - 1, rX1 + 3, 144, ridgeZ + 1, P.bronze, 'forged_metal');
  for (const fx of [rX0 - 2, rX1 + 2]) {
    clampBox(g, fx - 1, 142, ridgeZ - 1, fx + 1, 146, ridgeZ + 1, P.bronze, 'forged_metal');
  }

  // --- SOUTH-FACING PITCHED ROOF DORMER (x = 80..120, y = 104..134, z = 106..136) ---
  clampBox(g, 82, 104, 106, 118, 124, 132, P.birchWall);
  g.clearBox(86, 105, 104, 114, 122, 128);
  // Dormer side timber corner posts
  clampBox(g, 81, 104, 130, 83, 124, 133, P.timberDark);
  clampBox(g, 117, 104, 130, 119, 124, 133, P.timberDark);
  // Dormer pitched roof
  for (let s = 0; s < 10; s += 1) {
    const dy = 123 + s;
    const dx0 = 78 + s * 2;
    const dx1 = 122 - s * 2;
    if (dx0 > dx1) break;
    clampBox(g, dx0, dy, 102, dx1, dy + 1, 136, s % 2 === 0 ? P.roofSlate : P.roofSlateAlt);
  }
  clampBox(g, 99, 133, 102, 101, 135, 137, P.roofRidge, 'forged_metal');
  // Dormer louvered window & flower box
  carveLouveredWindow(g, glassSpecs, {
    ...winCommon,
    face: 'front',
    plane: 132,
    uCenter: 100,
    vBottom: 108,
    halfW: 7,
    height: 13,
    bloom: P.bloomPink,
  });

  // Re-assert clear main portal, hollow chimney flue, and 100% empty spring water cavities
  g.clearBox(80, 13, 117, 119, 61, 127);
  g.clearBox(14, 16, 70, 20, 146, 76);
  g.clearBox(32, 12, 10, 68, 19, 23);
  g.clearBox(74, 8, 10, 122, 14, 23);
  g.clearBox(128, 4, 10, 170, 10, 23);

  // =========================================================================
  // 9. VERANDA SUN AWNINGS & EMERALD BOUGH BANNERS (`clothParts`)
  // =========================================================================
  for (const [idx, ax] of [34, 62, 138, 166].entries()) {
    clothSpecs.push({
      pos: [ax, 95, 147.2],
      size: [1.45, 0.72],
      tint: idx % 2 === 0 ? P.awningGreen : P.awningCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  // Heraldic villa banners flanking the main south veranda entry
  clothSpecs.push({
    pos: [76, 44, 147.0],
    size: [0.46, 1.45],
    tint: P.awningGreen,
    pin: 'top',
    amplitude: 0.055,
  });
  clothSpecs.push({
    pos: [124, 44, 147.0],
    size: [0.46, 1.45],
    tint: P.awningGreen,
    pin: 'top',
    amplitude: 0.055,
  });
  // Breeze-catching linen curtain on north spring overlook balcony
  clothSpecs.push({
    pos: [100, 92, 17.5],
    size: [1.35, 0.85],
    tint: P.awningCream,
    pin: 'top',
    amplitude: 0.05,
  });

  // =========================================================================
  // 10. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
    id: 'villa_hearth_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.75, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.75, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.75, z: 1.0 }) }),
  }),
  Object.freeze({
    id: 'veranda_lounge_seat',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 3.5938 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 3.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'villa_hearth_port',
      kind: 'station',
      domain: 'estate_hospitality',
      socket: 'villa_hearth_station',
      at: Object.freeze([-1.5, 0.75, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.5,12,10],"options":["plan_primary","plan_alt"]},{"id":"stair_f1_to_f2","kind":"stair","at":[1.5,0.75,0],"yaw":0,"sizeM":[4,7,2],"options":["birch_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.75,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_birch","trim_riverstone"]},{"id":"stair_f1_to_f2_alt","kind":"stair","at":[-1.5,0.75,0],"yaw":0,"sizeM":[4,7,2],"options":["birch_stair_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_birch_salon","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.75,"hz":2.4375,"floorY":0.75,"ceiling":3.0625},{"roomId":"south_lower_veranda","floorId":0,"kind":"porch","x":0,"z":3.5938,"hx":5,"hz":0.6563,"floorY":0.75,"ceiling":3.0625},{"roomId":"second_master_rooms","floorId":1,"kind":"bedroom","x":-0.6875,"z":0,"hx":4.0625,"hz":2.4375,"floorY":4,"ceiling":2.4375},{"roomId":"south_upper_veranda","floorId":1,"kind":"balcony","x":0,"z":3.5938,"hx":5,"hz":0.6563,"floorY":4,"ceiling":2.4375},{"roomId":"north_spring_overlook","floorId":1,"kind":"balcony","x":0,"z":-3.2813,"hx":1.875,"hz":0.4063,"floorY":4,"ceiling":2.4375}],"connectors":[{"id":"door_salon_to_lower_veranda","kind":"door","from":"ground_birch_salon","to":"south_lower_veranda","points":[[0,0.75,1.8],[0,0.75,3.5]]},{"id":"stair_f1_to_f2","kind":"stair","from":"ground_birch_salon","to":"second_master_rooms"},{"id":"door_master_to_upper_veranda","kind":"door","from":"second_master_rooms","to":"south_upper_veranda","points":[[0,4,1.8],[0,4,3.5]]},{"id":"door_master_to_spring_overlook","kind":"door","from":"second_master_rooms","to":"north_spring_overlook","points":[[0,4,-1.8],[0,4,-3.25]]}],"targets":[{"id":"birch_salon_hearth","kind":"room","at":[-1.5,0.75,0]},{"id":"lower_veranda_seat","kind":"room","at":[0,0.75,3.5938]},{"id":"master_rooms_focus","kind":"room","at":[-0.6875,4,0]},{"id":"upper_veranda_view","kind":"room","at":[0,4,3.5938]},{"id":"spring_overlook_view","kind":"room","at":[0,4,-3.2813]}],"parts":[{"id":"finish_trim","roomId":"ground_birch_salon"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_birch_salon","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.75,"hz":2.4375,"floorY":0.75,"ceiling":3.0625},{"roomId":"south_lower_veranda","floorId":0,"kind":"porch","x":0,"z":3.5938,"hx":5,"hz":0.6563,"floorY":0.75,"ceiling":3.0625},{"roomId":"second_master_rooms","floorId":1,"kind":"bedroom","x":0.6875,"z":0,"hx":4.0625,"hz":2.4375,"floorY":4,"ceiling":2.4375},{"roomId":"south_upper_veranda","floorId":1,"kind":"balcony","x":0,"z":3.5938,"hx":5,"hz":0.6563,"floorY":4,"ceiling":2.4375},{"roomId":"north_spring_overlook","floorId":1,"kind":"balcony","x":0,"z":-3.2813,"hx":1.875,"hz":0.4063,"floorY":4,"ceiling":2.4375}],"connectors":[{"id":"door_salon_to_lower_veranda_alt","kind":"door","from":"ground_birch_salon","to":"south_lower_veranda","points":[[0,0.75,1.8],[0,0.75,3.5]]},{"id":"stair_f1_to_f2_alt","kind":"stair","from":"ground_birch_salon","to":"second_master_rooms"},{"id":"door_master_to_upper_veranda_alt","kind":"door","from":"second_master_rooms","to":"south_upper_veranda","points":[[0,4,1.8],[0,4,3.5]]},{"id":"door_master_to_spring_overlook_alt","kind":"door","from":"second_master_rooms","to":"north_spring_overlook","points":[[0,4,-1.8],[0,4,-3.25]]}],"targets":[{"id":"birch_salon_hearth","kind":"room","at":[1.5,0.75,0]},{"id":"lower_veranda_seat","kind":"room","at":[0,0.75,3.5938]},{"id":"master_rooms_focus","kind":"room","at":[0.6875,4,0]},{"id":"upper_veranda_view","kind":"room","at":[0,4,3.5938]},{"id":"spring_overlook_view","kind":"room","at":[0,4,-3.2813]}],"parts":[{"id":"finish_trim","roomId":"ground_birch_salon"}]},{"id":"birch_stair","kind":"stair","widthM":1.1,"points":[[-1.2,0,0],[1.2,3.25,0]]},{"id":"trim_birch","kind":"wall","material":"timber"},{"id":"trim_riverstone","kind":"wall","material":"stone"},{"id":"birch_stair_alt","kind":"stair","widthM":1.1,"points":[[1.2,0,0],[-1.2,3.25,0]]}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_riverstone");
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
