/**
 * @file src/content/packs/buildings_rural/la27_crossroad_inn.js
 * Skill 15 Mastercraft standalone building module for LA27 Rural Buildings (Seat 4):
 * `c1_rural_crossroad_jettied_waystation_inn` (官道十字挑楼乡间驿站 / Royal Crossroad Jettied Timber Waystation Inn).
 *
 * Two-story jettied half-timbered royal crossroad waystation inn:
 * - Grounded stepped fieldstone plinth and cobblestone forecourt apron at y = 0, with
 *   hitching post rail, carved timber porch benches, and stone entry steps.
 * - Dressed stone ground-floor arcade along the south crossroad front with rusticated piers,
 *   projecting limestone arch rings, arched taproom portal, and leaded mullion windows (`glassPanes`).
 * - Overhanging corbeled second-floor half-timbered gallery with carved oak brackets,
 *   dark oak timber framing, diagonal braces, cream plaster infill, and shuttered casements.
 * - Steep pitched clay-tile roof with overhanging rafter tails, prominent south dormer gable,
 *   hanging forged-iron inn signboard, and cloth tavern awnings and pennants (`clothParts`).
 * - Walkable two-story interior with taproom bar, east oak staircase, and north stone hearth
 *   connected to a true hollow unobstructed vertical chimney flue straight through the roof
 *   crown (`interiorMeta.flueChannels`; zero baked static fire or smoke).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_crossroad_jettied_waystation_inn';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 216; // 13.50m
const DIM_Y = 176; // 11.00m
const DIM_Z = 184; // 11.50m

export const facadePlan = Object.freeze({
  a: 20,
  b: 196,
  c: 20,
  d: 146,
  grade: 10,
  plate: 108,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m taproom floor
const FLOOR2_Y = 62; // 3.875m jettied second-floor deck (slab 60..62)
const PLATE_Y = facadePlan.plate; // 108 -> 6.75m eave plate
const CHIMNEY_TOP_Y = 167; // 10.4375m chimney crown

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
      id: 'ground_taproom_hall',
      name: '一楼官道驿站酒肆大堂',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 26, x1: 190, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 26, z1: 140 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_south_stone_arcade',
      name: '一楼南向拱券歇脚廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 192, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 147, z1: 158 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_traveler_gallery',
      name: '二楼外挑木构客房长廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 196, y0: FLOOR2_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: 146 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_overhanging_balcony',
      name: '二楼南挑观道木廊台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 192, y0: FLOOR2_Y + 1, y1: PLATE_Y - 2, z0: 148, z1: 160 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 168, x1: 188, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 42, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'taproom_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(32 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 92, x1: 123, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 42, z0: 140, z1: 152 }),
    }),
    Object.freeze({
      id: 'rear_yard_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 138, x1: 159, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 38, z0: 16, z1: 26 }),
    }),
    Object.freeze({
      id: 'second_balcony_doorway',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 121, y0: FLOOR2_Y + 1, y1: FLOOR2_Y + 34, z0: 144, z1: 154 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'taproom_north_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 46, x1: 68, y0: FLOOR1_Y + 1, y1: 38, z0: 20, z1: 36 }),
      boundsVoxels: Object.freeze({ x0: 54, x1: 60, y0: 18, y1: CHIMNEY_TOP_Y, z0: 22, z1: 28 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '官道十字挑楼乡间驿站',
  nameZh: '官道十字挑楼乡间驿站',
  nameEn: 'Royal Crossroad Jettied Timber Waystation Inn',
  lore: '王家官道十字路口的双层挑楼石木乡间驿站，底层毛石拱廊配栓马桩与廊下长凳，二层深挑托梁承托露木泥墙客房与陶瓦老虎窗，大堂北壁砌筑贯通屋脊的真中空壁炉烟道，廊角悬锻铁酒旗招牌与条纹布幔。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: r3(208 * VOXEL_SIZE),
  footprintD: r3(176 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3((CHIMNEY_TOP_Y + 1) * VOXEL_SIZE),
  roofStyle: 'pitched_clay_tile_with_dormer_gable',
  massingTopology: 'jettied_upper_with_ground_stone_arcade',
  signatureFeature: 'corbeled_jettied_gallery_dormer_and_hollow_chimney_flue',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['rural_building', 'waystation', 'inn', 'jettied_timber', 'crossroad_tavern']),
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

const COARSE_MAT = new WeakMap();
const INN_MAT_BY_COLOR = new Map([
  [0xc4b9a3, 'ashlar'], // limestoneQuoin
  [0xdfd6c3, 'ashlar'], // limestoneBright
  [0x615b52, 'stone'], // mortarJoint
  [0x452d1b, 'timber'], // oakDarkFlat
  [0x69462a, 'timber'], // oakBeamFlat
  [0x8f643d, 'timber'], // oakPlankFlat
  [0xb04d32, 'tile'], // clayTile
  [0xc76042, 'tile'], // clayTileAlt
  [0x8a3822, 'tile'], // clayRidge
  [0x345e47, 'timber'], // shutterGreen
  [0x244232, 'timber'], // shutterDark
  [0x262b30, 'iron'], // ironDark
  [0x3b424a, 'iron'], // ironMid
  [0xc99642, 'brass'], // bronze
  [0xffda82, 'emissive_rune'], // windowGlow
  [0xffe7a3, 'emissive_rune'], // lanternGlow
  [0x9c2e2b, 'fabric'], // awningCrimson
  [0xf2ead6, 'fabric'], // awningCream
  [0xdca742, 'fabric'], // pennantGold
  [0x3d6e3a, 'foliage'], // foliageBox
  [0xd94e52, 'foliage'], // bloomRed
  [0x2b2927, 'stone'], // hearthCharcoal
]);

function inferInnMat(color) {
  if (typeof color === 'function') return COARSE_MAT.get(color) ?? 'ashlar';
  return INN_MAT_BY_COLOR.get(color) ?? 'ashlar';
}

function matFrame(g, face, plane) {
  const wf = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, color, key) => wf(
    u0, v0, d0, u1, v1, d1, color,
    (key === null || key === undefined || key === 1) ? inferInnMat(color) : key,
  );
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = null) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  const resolvedMat = (mat === null || mat === undefined || mat === 1) ? inferInnMat(color) : mat;
  g.box(ax, ay, az, bx, by, bz, color, resolvedMat);
}

function coarsePaint(kind, base, step = 12) {
  const fn = paint(kind, base);
  const out = (x, y, z) => fn(Math.floor(x / step) * step + 1, Math.floor(y / step) * step + 1, Math.floor(z / step) * step + 1);
  COARSE_MAT.set(out, kind);
  return out;
}

function addLeadedWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs, withShutters = true) {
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

  // Recessed warm interior leaded glazing backing
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_lamp');

  // Leaded mullion & transom lattice at d = -3..-2
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -2, P.oakDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -2, P.oakDarkFlat);
  }

  // Timber or stone surround, projecting sill & corbels
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.oakDarkFlat);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.oakDarkFlat);
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 3, P.limestoneQuoin);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.oakDarkFlat);

  if (withShutters) {
    const shW = 5;
    for (const dir of [-1, 1]) {
      const su0 = dir < 0 ? u0 - 2 - shW : u1 + 3;
      const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shW;
      stamp(su0, vBase, 1, su1, v1, 2, P.shutterGreen);
      for (let lv = vBase + 3; lv <= v1 - 3; lv += 4) {
        stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterDark);
      }
      stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.ironDark, 'forged_metal');
      stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.ironDark, 'forged_metal');
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.2,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe09c,
  });
}

function addHalfTimberBay(stamp, u0, u1, v0, v1, P) {
  // Recessed warm cream lime plaster panel with proud dark oak vertical studs, mid-rail & diagonal braces
  stamp(u0, v0, 1, u1, v0 + 2, 3, P.oakDarkFlat);
  stamp(u0, v1 - 2, 1, u1, v1, 3, P.oakDarkFlat);
  const vm = Math.round((v0 + v1) * 0.5);
  stamp(u0, vm - 1, 1, u1, vm + 1, 3, P.oakDarkFlat);
  // Vertical studs every 10 voxels
  for (let u = u0; u <= u1; u += 10) {
    stamp(u, v0, 1, Math.min(u1, u + 2), v1, 3, P.oakDarkFlat);
  }
  // Diagonal timber knee-braces in corner sub-panels
  const span = Math.min(10, Math.floor((u1 - u0) * 0.35));
  for (let step = 0; step <= span; step += 1) {
    stamp(u0 + step, v0 + 2 + step, 1, u0 + step + 1, v0 + 3 + step, 3, P.oakBeamFlat);
    stamp(u1 - step - 1, v0 + 2 + step, 1, u1 - step, v0 + 3 + step, 3, P.oakBeamFlat);
  }
}

function __arch46OrigBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x57524b, 14),
    fieldstone: coarsePaint('ashlar', 0x7b7469, 14),
    fieldstoneWarm: coarsePaint('ashlar', 0x91887a, 14),
    limestoneQuoin: 0xc4b9a3,
    limestoneBright: 0xdfd6c3,
    mortarJoint: 0x615b52,
    cobbleForecourt: coarsePaint('ashlar', 0x867f73, 14),
    cobbleWalk: coarsePaint('ashlar', 0xa69e8f, 14),
    plasterCream: coarsePaint('plaster', 0xefe6d2, 16),
    plasterWarm: coarsePaint('plaster', 0xe3d6bc, 16),
    oakDark: coarsePaint('timber', 0x452d1b, 12),
    oakDarkFlat: 0x452d1b,
    oakBeam: coarsePaint('timber', 0x69462a, 12),
    oakBeamFlat: 0x69462a,
    oakPlank: coarsePaint('timber', 0x8f643d, 14),
    oakPlankFlat: 0x8f643d,
    clayTile: 0xb04d32,
    clayTileAlt: 0xc76042,
    clayRidge: 0x8a3822,
    chimneyBrick: coarsePaint('ashlar', 0x9c4635, 12),
    shutterGreen: 0x345e47,
    shutterDark: 0x244232,
    ironDark: 0x262b30,
    ironMid: 0x3b424a,
    bronze: 0xc99642,
    windowGlow: 0xffda82,
    lanternGlow: 0xffe7a3,
    awningCrimson: 0x9c2e2b,
    awningCream: 0xf2ead6,
    pennantGold: 0xdca742,
    foliageBox: 0x3d6e3a,
    bloomRed: 0xd94e52,
    hearthCharcoal: 0x2b2927,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FIELDSTONE PLINTH, FORECOURT APRON, HITCHING POST & BENCHES (y = 0..10)
  // =========================================================================
  // Broad grounded cobble & stone terrace spanning x = 4..211 (208 vx), z = 4..179 (176 vx)
  clampBox(g, 8, 0, 8, 208, 4, 166, P.plinthDark);
  clampBox(g, 14, 4, 14, 202, grade, 160, P.fieldstone);
  // Outer crossroad cobble skirts reaching x = 4 / 211 and z = 4 / 179
  clampBox(g, 4, 0, 18, 14, 5, 158, P.cobbleForecourt);
  clampBox(g, 202, 0, 18, 211, 5, 158, P.cobbleForecourt);
  clampBox(g, 18, 0, 4, 198, 5, 14, P.cobbleForecourt);
  clampBox(g, 14, 0, 160, 202, 4, 179, P.cobbleForecourt);
  // Stepped stone crossroad entry stairs centered on front arcade (x = 82..134, z = 161..179)
  clampBox(g, 82, 0, 161, 134, 8, 166, P.fieldstoneWarm);
  clampBox(g, 84, 0, 167, 132, 6, 172, P.fieldstone);
  clampBox(g, 86, 0, 173, 130, 3, 179, P.cobbleWalk);
  for (const sx of [80, 132]) {
    clampBox(g, sx, 4, 161, sx + 4, 15, 174, P.limestoneQuoin);
    clampBox(g, sx - 1, 16, 170, sx + 5, 17, 175, P.limestoneBright);
  }

  // Timber Hitching Post & Rail on Southwest crossroad forecourt (x = 24..64, z = 168..174)
  for (const hx of [26, 44, 62]) {
    clampBox(g, hx - 1, 5, 170, hx + 1, 21, 172, P.oakDarkFlat);
    clampBox(g, hx - 2, 5, 169, hx + 2, 7, 173, P.limestoneQuoin);
    clampBox(g, hx, 16, 173, hx, 18, 173, P.ironDark, 'forged_metal');
  }
  clampBox(g, 25, 18, 170, 63, 20, 172, P.oakBeamFlat);

  // Carved timber porch benches on Southeast & Southwest forecourt under arcade
  for (const bx of [36, 154]) {
    clampBox(g, bx, grade + 1, 150, bx + 26, grade + 6, 154, P.oakBeamFlat);
    clampBox(g, bx + 2, grade + 1, 150, bx + 24, grade + 4, 154, P.oakDarkFlat);
    g.clearBox(bx + 4, grade + 1, 150, bx + 22, grade + 4, 154);
    clampBox(g, bx, grade + 7, 150, bx + 26, grade + 12, 151, P.oakPlankFlat);
  }

  // =========================================================================
  // 2. GROUND-FLOOR STONE TAPROOM SHELL & SOUTH STONE ARCADE (y = 10..62)
  // =========================================================================
  // Main 1F dressed stone shell (x = a..b, y = grade..FLOOR2_Y, z = c..d)
  clampBox(g, a, grade, c, b, FLOOR2_Y, d, P.fieldstone);
  // Carve walkable 1F taproom hall (x = 26..190, y = 11..59, z = 26..140)
  g.clearBox(a + 6, FLOOR1_Y + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);

  // Taproom flagstone checker floor & heavy oak ceiling joists
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, FLOOR1_Y, z, Math.min(b - 6, x + 7), FLOOR1_Y, Math.min(d - 6, z + 7), alt ? P.cobbleForecourt : P.cobbleWalk);
    }
  }
  // 2F timber floor slab extending over the jettied footprint (x = a-6..b+6, z = c-6..160)
  clampBox(g, a - 6, FLOOR2_Y - 2, c - 6, b + 6, FLOOR2_Y, 160, P.oakPlank);
  for (let bx = a + 10; bx <= b - 10; bx += 18) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.oakDarkFlat);
  }

  // Ground-floor South Stone Arcade colonnade (z = 156..160, y = 10..59)
  const arcadePiers = [24, 58, 90, 126, 158, 192];
  for (const px of arcadePiers) {
    clampBox(g, px - 4, grade, 154, px + 4, 15, 160, P.limestoneQuoin);
    clampBox(g, px - 3, 16, 155, px + 3, 56, 159, P.fieldstoneWarm);
    clampBox(g, px - 4, 55, 154, px + 4, 59, 160, P.limestoneBright);
  }
  // Stone arcade spandrel wall & open semicircular limestone arches across all 5 bays
  clampBox(g, 20, 42, 155, 196, 59, 159, P.fieldstone);
  const fArcade = matFrame(g, 'front', 159);
  for (const [cx, rad] of [[41, 13], [74, 12], [108, 14], [142, 12], [175, 13]]) {
    // Carve open semicircular arch underneath each bay
    for (let dx = -rad; dx <= rad; dx += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, rad * rad - dx * dx)));
      g.clearBox(cx + dx, grade + 1, 153, cx + dx, 41 + h, 162);
    }
    archRing(fArcade, {
      center: cx,
      spring: 41,
      radius: rad,
      thickness: 3,
      depth: 4,
      stone: P.limestoneQuoin,
      joint: P.mortarJoint,
      key: P.limestoneBright,
    });
  }

  // Ground-floor facade relief on Rear (c), Left (a), Right (b), and inner Front wall (d)
  const f1Front = matFrame(g, 'front', d);
  const f1Rear = matFrame(g, 'rear', c);
  const f1Left = matFrame(g, 'left', a);
  const f1Right = matFrame(g, 'right', b);

  for (const [stamp, u0, u1] of [
    [f1Front, a, b],
    [f1Rear, a, b],
    [f1Left, c, d],
    [f1Right, c, d],
  ]) {
    stamp(u0, grade, 1, u1, grade + 4, 3, P.plinthDark);
    stamp(u0, grade + 5, 1, u1, grade + 6, 4, P.limestoneQuoin);
    stamp(u0, 34, 1, u1, 35, 3, P.limestoneQuoin);
    for (let y = grade + 8; y <= 52; y += 6) {
      const len = ((y - grade) / 6) % 2 === 0 ? 7 : 4;
      stamp(u0, y, 1, u0 + len, y + 3, 3, P.limestoneQuoin);
      stamp(u1 - len, y, 1, u1, y + 3, 3, P.limestoneQuoin);
    }
  }

  // Taproom South main arched portal (x = 92..123, y = 11..52) & flanking leaded windows
  g.clearBox(92, FLOOR1_Y + 1, d - 6, 123, FLOOR1_Y + 42, d + 4);
  archRing(f1Front, {
    center: 108,
    spring: 38,
    radius: 15,
    thickness: 4,
    depth: 5,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.limestoneBright,
  });
  for (const wx of [44, 72, 144, 172]) {
    addLeadedWindow(g, f1Front, 'front', d, wx, 24, 7, 22, P, glassSpecs, false);
  }

  // Rear 1F stepped piers, service door (x = 138..159), and leaded windows
  for (const px of [30, 82, 126, 186]) {
    steppedPier(f1Rear, { center: px, base: grade, spring: 56, half: 3, stone: P.limestoneQuoin, trim: P.limestoneBright });
  }
  g.clearBox(138, FLOOR1_Y + 1, c - 4, 159, FLOOR1_Y + 38, c + 6);
  archRing(f1Rear, {
    center: 149,
    spring: 38,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.limestoneBright,
  });
  addLeadedWindow(g, f1Rear, 'rear', c, 104, 24, 8, 22, P, glassSpecs, true);
  addLeadedWindow(g, f1Rear, 'rear', c, 172, 24, 6, 22, P, glassSpecs, false);

  // Left & Right 1F stepped piers & leaded windows
  for (const [stamp, face, plane] of [[f1Left, 'left', a], [f1Right, 'right', b]]) {
    for (const pz of [30, 64, 102, 136]) {
      steppedPier(stamp, { center: pz, base: grade, spring: 56, half: 3, stone: P.limestoneQuoin, trim: P.limestoneBright });
    }
    for (const wz of [47, 83, 119]) {
      addLeadedWindow(g, stamp, face, plane, wz, 24, 8, 22, P, glassSpecs, true);
    }
  }

  // =========================================================================
  // 3. OVERHANGING CORBELED 2F JETTIED HALF-TIMBERED GALLERY (y = 52..108)
  // =========================================================================
  const jA = a - 6; // 14
  const jB = b + 6; // 202
  const jC = c - 6; // 14
  const jD = d + 6; // 152 (front 2F main wall; balcony extends to z = 160)

  // Carved stepped oak corbel brackets around all 4 sides supporting the jetty overhang (y = 52..61)
  for (let x = jA + 4; x <= jB - 4; x += 12) {
    // Rear corbels
    clampBox(g, x - 1, 52, c - 2, x + 1, 61, c, P.oakDarkFlat);
    clampBox(g, x - 1, 55, c - 4, x + 1, 61, c - 2, P.oakBeamFlat);
    clampBox(g, x - 1, 58, jC, x + 1, 61, c - 4, P.oakDarkFlat);
    // Front corbels over arcade beam
    clampBox(g, x - 1, 56, 159, x + 1, 61, 162, P.oakDarkFlat);
  }
  for (let z = jC + 4; z <= 156; z += 12) {
    // Left corbels
    clampBox(g, a - 2, 52, z - 1, a, 61, z + 1, P.oakDarkFlat);
    clampBox(g, a - 4, 55, z - 1, a - 2, 61, z + 1, P.oakBeamFlat);
    clampBox(g, jA, 58, z - 1, a - 4, 61, z + 1, P.oakDarkFlat);
    // Right corbels
    clampBox(g, b, 52, z - 1, b + 2, 61, z + 1, P.oakDarkFlat);
    clampBox(g, b + 2, 55, z - 1, b + 4, 61, z + 1, P.oakBeamFlat);
    clampBox(g, b + 4, 58, z - 1, jB, 61, z + 1, P.oakDarkFlat);
  }

  // 2F Jettied cream-plaster shell (x = jA..jB, y = FLOOR2_Y+1..PLATE_Y, z = jC..jD)
  clampBox(g, jA, FLOOR2_Y + 1, jC, jB, PLATE_Y, jD, P.plasterCream);
  // Carve walkable 2F traveler gallery interior (x = 20..196, y = 63..106, z = 20..146)
  g.clearBox(jA + 6, FLOOR2_Y + 1, jC + 6, jB - 6, PLATE_Y - 2, jD - 6);
  // 2F ceiling tie-beams
  for (let bx = jA + 14; bx <= jB - 14; bx += 18) {
    clampBox(g, bx - 1, PLATE_Y - 3, jC + 6, bx + 1, PLATE_Y - 1, jD - 6, P.oakDarkFlat);
  }

  // Half-timber framing & shuttered leaded casement windows on ALL 4 jettied 2F facades
  const f2Front = matFrame(g, 'front', jD);
  const f2Rear = matFrame(g, 'rear', jC);
  const f2Left = matFrame(g, 'left', jA);
  const f2Right = matFrame(g, 'right', jB);

  for (const [stamp, u0, u1] of [
    [f2Front, jA, jB],
    [f2Rear, jA, jB],
    [f2Left, jC, jD],
    [f2Right, jC, jD],
  ]) {
    addHalfTimberBay(stamp, u0, u1, FLOOR2_Y + 1, PLATE_Y - 1, P);
    // Projecting timber eave fascia cornice
    stamp(u0 - 1, PLATE_Y - 2, 1, u1 + 1, PLATE_Y, 4, P.oakDarkFlat);
  }

  // 2F Front balcony doorway (x = 94..121, y = 63..96) & flanking casements
  g.clearBox(94, FLOOR2_Y + 1, jD - 6, 121, FLOOR2_Y + 34, jD + 4);
  f2Front(91, FLOOR2_Y + 1, -2, 93, FLOOR2_Y + 34, 3, P.oakDarkFlat);
  f2Front(122, FLOOR2_Y + 1, -2, 124, FLOOR2_Y + 34, 3, P.oakDarkFlat);
  f2Front(91, FLOOR2_Y + 34, -2, 124, FLOOR2_Y + 36, 3, P.oakDarkFlat);
  for (const wx of [42, 72, 144, 174]) {
    addLeadedWindow(g, f2Front, 'front', jD, wx, 72, 7, 22, P, glassSpecs, true);
  }

  // 2F South overhanging gallery timber balustrade & gallery roof posts (z = 158..160)
  clampBox(g, jA + 4, FLOOR2_Y + 1, 159, jB - 4, FLOOR2_Y + 3, 160, P.oakDarkFlat);
  clampBox(g, jA + 4, FLOOR2_Y + 14, 159, jB - 4, FLOOR2_Y + 15, 160, P.oakBeamFlat);
  for (let x = jA + 6; x <= jB - 6; x += 5) {
    clampBox(g, x, FLOOR2_Y + 4, 159, x + 1, FLOOR2_Y + 13, 160, P.oakPlankFlat);
  }
  for (const px of arcadePiers) {
    clampBox(g, px - 2, FLOOR2_Y + 1, 158, px + 2, PLATE_Y, 160, P.oakDarkFlat);
  }
  // Balustrade flower boxes on front 2F gallery
  for (const fx of [42, 174]) {
    clampBox(g, fx - 7, FLOOR2_Y + 10, 161, fx + 7, FLOOR2_Y + 14, 164, P.oakBeamFlat);
    clampBox(g, fx - 6, FLOOR2_Y + 15, 161, fx + 6, FLOOR2_Y + 18, 164, P.foliageBox);
    clampBox(g, fx - 4, FLOOR2_Y + 16, 163, fx - 2, FLOOR2_Y + 18, 164, P.bloomRed);
    clampBox(g, fx + 2, FLOOR2_Y + 16, 163, fx + 4, FLOOR2_Y + 18, 164, P.pennantGold);
  }

  // 2F Rear casement windows (skip chimney zone x = 48..66)
  for (const wx of [30, 96, 134, 174]) {
    addLeadedWindow(g, f2Rear, 'rear', jC, wx, 72, 7, 22, P, glassSpecs, true);
  }
  // 2F Left & Right casement windows
  for (const [stamp, face, plane] of [[f2Left, 'left', jA], [f2Right, 'right', jB]]) {
    for (const wz of [38, 76, 114]) {
      addLeadedWindow(g, stamp, face, plane, wz, 72, 8, 22, P, glassSpecs, true);
    }
  }

  // =========================================================================
  // 4. INTERIOR TAPROOM, STAIRCASE & TRUE HOLLOW CHIMNEY FLUE (ZERO FIRE/SMOKE)
  // =========================================================================
  // East oak staircase (x = 168..188, z = 42..96, y = 10..62)
  g.clearBox(166, FLOOR2_Y - 2, 38, 190, FLOOR2_Y + 1, 94);
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 92 - s * 2;
    clampBox(g, 168, FLOOR1_Y + 1, sz - 1, 188, sy, sz, P.oakPlankFlat);
    clampBox(g, 167, sy + 1, sz, 168, sy + 11, sz, P.oakDarkFlat);
  }

  // Taproom oak serving bar counter & tavern tables
  clampBox(g, 126, FLOOR1_Y + 1, 52, 156, FLOOR1_Y + 12, 60, P.oakBeamFlat);
  clampBox(g, 125, FLOOR1_Y + 13, 51, 157, FLOOR1_Y + 14, 61, P.oakDarkFlat);
  for (const [tx, tz] of [[54, 88], [108, 96]]) {
    clampBox(g, tx - 12, FLOOR1_Y + 1, tz - 6, tx + 12, FLOOR1_Y + 9, tz + 6, P.oakDarkFlat);
    g.clearBox(tx - 9, FLOOR1_Y + 1, tz - 4, tx + 9, FLOOR1_Y + 7, tz + 4);
  }

  // Ground-floor North Taproom Stone Hearth & TRUE HOLLOW VERTICAL CHIMNEY FLUE (y = 11..167)
  // NEVER bake static fire or smoke voxels! Use clean dark hearthstone + forged-iron grate.
  clampBox(g, 46, FLOOR1_Y + 1, 18, 68, 38, 34, P.fieldstone);
  // Open firebox facing south into taproom (x = 51..63, y = 12..28, z = 25..36)
  g.clearBox(51, FLOOR1_Y + 2, 25, 63, 28, 36);
  // Clean dark charcoal hearth bed + forged-iron fire-grate bars (ZERO fire/smoke!)
  clampBox(g, 52, FLOOR1_Y + 1, 25, 62, FLOOR1_Y + 2, 31, P.hearthCharcoal);
  for (let gx = 53; gx <= 61; gx += 2) {
    clampBox(g, gx, FLOOR1_Y + 3, 26, gx, FLOOR1_Y + 4, 30, P.ironDark, 'forged_metal');
  }
  // Carved limestone mantelpiece
  clampBox(g, 44, 31, 24, 70, 34, 36, P.limestoneQuoin);
  clampBox(g, 46, 35, 26, 68, 36, 35, P.limestoneBright);
  // Vertical stone-and-brick chimney stack rising straight through 2F and clay-tile roof to y = 167
  clampBox(g, 50, 38, 18, 64, 158, 32, P.chimneyBrick);
  clampBox(g, 48, 159, 16, 66, 162, 34, P.limestoneQuoin);
  clampBox(g, 49, 163, 17, 65, CHIMNEY_TOP_Y, 33, P.chimneyBrick);
  clampBox(g, 48, CHIMNEY_TOP_Y - 1, 16, 66, CHIMNEY_TOP_Y, 34, P.limestoneBright);
  // Carve TRUE HOLLOW UNOBSTRUCTED vertical flue straight through roof crown (x = 54..60, z = 22..28)
  g.clearBox(54, 18, 22, 60, CHIMNEY_TOP_Y + 4, 28);

  // =========================================================================
  // 5. PITCHED CLAY-TILE ROOF, SOUTH DORMER GABLE & HANGING INN SIGNBOARD
  // =========================================================================
  const over = 7;
  const rx0 = jA - over;
  const rx1 = jB + over;
  const rz0 = jC - over;
  const rz1 = 160 + over;
  const rcx = (jA + jB) * 0.5;
  const rcz = (jC + 160) * 0.5;
  const halfX = (jB - jA) * 0.5 + over;
  const halfZ = (160 - jC) * 0.5 + over;
  const roofRise = 40; // peaks at y = 108 + 40 = 148

  // Exposed oak rafter tails under all 4 overhanging eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, PLATE_Y - 2, rz0 + 1, x + 1, PLATE_Y - 1, jC, P.oakDarkFlat);
    clampBox(g, x, PLATE_Y - 2, 160, x + 1, PLATE_Y - 1, rz1 - 1, P.oakDarkFlat);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 1, PLATE_Y - 2, z, jA, PLATE_Y - 1, z + 1, P.oakDarkFlat);
    clampBox(g, jB, PLATE_Y - 2, z, rx1 - 1, PLATE_Y - 1, z + 1, P.oakDarkFlat);
  }

  // Steeply pitched hipped clay-tile main roof
  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / halfX;
      const v = Math.abs(z - rcz) / halfZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.36) / 0.64));
      if (hipT > 1.02) continue;
      const h = PLATE_Y + Math.round(roofRise * Math.max(0, 1 - hipT));
      const rib = Math.floor(x / 10) % 2 === 0 && v > 0.06 ? 1 : 0;
      clampBox(g, x, Math.max(PLATE_Y, h - 2), z, x, h + rib, z, rib ? P.clayTile : P.clayTileAlt);
    }
  }
  // Terracotta ridge crest & bronze ridge finials (y = 148..153)
  clampBox(g, 66, 148, rcz - 2, 150, 150, rcz + 2, P.clayRidge);
  for (const fx of [68, 108, 148]) {
    clampBox(g, fx - 1, 151, rcz - 1, fx + 1, 154, rcz + 1, P.bronze, 'forged_metal');
  }

  // Prominent South Dormer Gable projecting out of the main clay-tile roof (x = 86..130, z = 132..162, y = 108..140)
  const dcx = 108;
  clampBox(g, 88, PLATE_Y + 1, 134, 128, 128, 158, P.plasterCream);
  // Half-timbered dormer gable triangle & front trim
  for (let dy = 0; dy <= 16; dy += 1) {
    const hw = Math.max(1, Math.round(20 * (1 - dy / 17)));
    clampBox(g, dcx - hw, 124 + dy, 156, dcx + hw, 124 + dy, 158, P.plasterWarm);
    clampBox(g, dcx - hw - 1, 124 + dy, 157, dcx - hw + 1, 124 + dy, 159, P.oakDarkFlat);
    clampBox(g, dcx + hw - 1, 124 + dy, 157, dcx + hw + 1, 124 + dy, 159, P.oakDarkFlat);
  }
  // Pitched clay-tile dormer roof
  for (let z = 128; z <= 162; z += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const h = 124 + Math.round(18 * Math.max(0, 1 - Math.abs(dx) / 24));
      clampBox(g, dcx + dx, Math.max(122, h - 2), z, dcx + dx, h, z, Math.floor(Math.abs(dx) / 6) % 2 === 0 ? P.clayTile : P.clayTileAlt);
    }
  }
  clampBox(g, dcx - 1, 142, 128, dcx + 1, 144, 162, P.clayRidge);
  // Dormer front leaded mullion attic window
  const fDormer = matFrame(g, 'front', 158);
  addLeadedWindow(g, fDormer, 'front', 158, dcx, 112, 7, 14, P, glassSpecs, false);

  // Hanging Forged-Iron Waystation Inn Signboard projecting from Southwest jetty corner (x = 4..14, y = 66..84, z = 156)
  clampBox(g, 4, 83, 156, jA, 84, 157, P.ironDark, 'forged_metal');
  clampBox(g, 11, 77, 156, jA, 83, 157, P.ironMid, 'forged_metal');
  clampBox(g, 6, 80, 156, 6, 82, 157, P.ironDark, 'forged_metal');
  clampBox(g, 12, 80, 156, 12, 82, 157, P.ironDark, 'forged_metal');
  // Carved oak & bronze hanging signboard plaque
  clampBox(g, 5, 68, 155, 13, 79, 158, P.oakDarkFlat);
  clampBox(g, 6, 69, 155, 12, 78, 158, P.bronze, 'forged_metal');
  // Hanging porch lantern beside main south entrance
  for (const lx of [90, 126]) {
    clampBox(g, lx, 51, 161, lx, 54, 161, P.ironDark, 'forged_metal');
    clampBox(g, lx - 1, 46, 160, lx + 1, 50, 162, P.lanternGlow, 'emissive_lamp');
    clampBox(g, lx - 2, 45, 159, lx + 2, 45, 163, P.bronze, 'forged_metal');
  }

  // Re-assert TRUE HOLLOW UNOBSTRUCTED CHIMNEY FLUE straight through the roof crown!
  g.clearBox(54, 18, 22, 60, CHIMNEY_TOP_Y + 4, 28);
  // Re-assert clear south & rear portals
  g.clearBox(92, FLOOR1_Y + 1, d - 6, 123, FLOOR1_Y + 42, d + 4);
  g.clearBox(138, FLOOR1_Y + 1, c - 4, 159, FLOOR1_Y + 38, c + 6);

  // =========================================================================
  // 6. CLOTH TAVERN AWNINGS & WAYSTATION PENNANTS (`clothParts`)
  // =========================================================================
  clothSpecs.push(
    // Striped tavern awnings above the flanking ground-floor arcade bays
    {
      pos: [41, 56, 163.2],
      size: [1.65, 0.72],
      rotation: [0.38, 0, 0],
      tint: P.awningCrimson,
      pin: 'top',
      amplitude: 0.04,
    },
    {
      pos: [175, 56, 163.2],
      size: [1.65, 0.72],
      rotation: [0.38, 0, 0],
      tint: P.awningCream,
      pin: 'top',
      amplitude: 0.04,
    },
    // Royal crossroad tavern pennants fluttering from the front arcade piers & dormer
    {
      pos: [86, 86, 162.5],
      size: [0.54, 1.12],
      tint: P.awningCrimson,
      pin: 'top',
      amplitude: 0.05,
    },
    {
      pos: [130, 86, 162.5],
      size: [0.54, 1.12],
      tint: P.pennantGold,
      pin: 'top',
      amplitude: 0.05,
    }
  );

  // =========================================================================
  // 7. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.81),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
