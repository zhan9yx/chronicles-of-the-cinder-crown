/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/la20_roadwatch_lookout.js
 * Skill 15 Mastercraft standalone building module for LA20 Roads, Bridges and Waystations:
 * `c10_rdw_roadwatch_timber_lookout` (守路木望台 / Roadwatch Timber Lookout Tower).
 *
 * Timber highway watchtower architecture:
 * - Grounded battered fieldstone guardroom plinth at y = 0 with stepped corner buttresses,
 *   rusticated limestone stringcourses, recessed arched guardroom windows (`glassPanes`),
 *   arched south timber-and-iron entry portal, and walkable guardroom interior with hearth.
 * - Cross-braced heavy pine timber bents rising from dressed stone pad-stones with iron
 *   strap-plates, diagonal X-braces on all four faces, and a mid-level timber ladder landing.
 * - Cantilevered upper watch-platform carried on carved diagonal timber corbel brackets,
 *   rimmed with timber crenellations, embrasures, hanging hammered brass signal gong, and
 *   windproof wrought-iron signal brazier.
 * - Steep pitched cedar-shingle watch-hut roof with overhanging rafter tails, bronze ridge
 *   crest, signal mast, and road-guard heraldic banners (`clothParts`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_rdw_roadwatch_timber_lookout';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 144; // 9.00m
const DIM_Y = 200; // 12.50m
const DIM_Z = 128; // 8.00m

export const facadePlan = Object.freeze({
  a: 24,
  b: 120,
  c: 22,
  d: 106,
  grade: 8,
  plate: 146,
});

const FLOOR1_Y = facadePlan.grade; // 8 -> 0.50m guardroom floor
const FLOOR2_Y = 58; // 3.625m stone plinth roof / lower bent deck
const MID_LANDING_Y = 82; // 5.125m mid-level ladder landing
const WATCH_DECK_Y = 108; // 6.75m cantilevered upper watch-platform floor
const ROOF_PLATE_Y = facadePlan.plate; // 146 -> 9.125m watch-hut eave plate
const TOWER_TOP_Y = 191; // 11.9375m signal mast crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((MID_LANDING_Y - FLOOR2_Y) * VOXEL_SIZE),
    r3((WATCH_DECK_Y - MID_LANDING_Y) * VOXEL_SIZE),
    r3((ROOF_PLATE_Y - WATCH_DECK_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'fieldstone_guardroom',
      name: '一层毛石守路值班室',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 114, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 28, z1: 100 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'lower_timber_bent_deck',
      name: '二层木架转折平台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 114, y0: FLOOR2_Y + 1, y1: MID_LANDING_Y - 2, z0: 28, z1: 100 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'mid_ladder_landing',
      name: '三层攀爬木梯休整台',
      floor: 3,
      floorYMeters: r3(MID_LANDING_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 32, x1: 112, y0: MID_LANDING_Y + 1, y1: WATCH_DECK_Y - 2, z0: 30, z1: 98 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'upper_watch_platform',
      name: '顶层外挑锯齿垛口瞭望台',
      floor: 4,
      floorYMeters: r3(WATCH_DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 18, x1: 126, y0: WATCH_DECK_Y + 1, y1: ROOF_PLATE_Y - 2, z0: 16, z1: 112 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'guardroom_timber_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 92, x1: 110, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 34, z1: 86 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'bent_ladder_lower',
      fromFloor: 2,
      toFloor: 3,
      boundsVoxels: Object.freeze({ x0: 36, x1: 50, y0: FLOOR2_Y, y1: MID_LANDING_Y, z0: 42, z1: 72 }),
      direction: 'south',
    }),
    Object.freeze({
      id: 'bent_ladder_upper',
      fromFloor: 3,
      toFloor: 4,
      boundsVoxels: Object.freeze({ x0: 90, x1: 104, y0: MID_LANDING_Y, y1: WATCH_DECK_Y, z0: 42, z1: 72 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'guardroom_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 60, x1: 83, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 36, z0: 100, z1: 112 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'guardroom_corner_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 32, x1: 44, y0: FLOOR1_Y + 1, y1: FLOOR1_Y + 22, z0: 28, z1: 40 }),
      boundsVoxels: Object.freeze({ x0: 36, x1: 40, y0: FLOOR1_Y + 10, y1: 68, z0: 24, z1: 28 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '守路木望台',
  nameZh: '守路木望台',
  nameEn: 'Roadwatch Timber Lookout Tower',
  lore: '山林官道制高处以收分毛石值班基座稳托粗壮松木交叉斜撑高架，上承挑出式垛口瞭望平台与坡顶哨亭，台角悬示警铜锣、防风火盆与守路旗幡。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_central_highway',
  stories: 4,
  footprintW: r3(136 * VOXEL_SIZE),
  footprintD: r3(120 * VOXEL_SIZE),
  wallHeightM: r3(ROOF_PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3((TOWER_TOP_Y + 1) * VOXEL_SIZE),
  roofStyle: 'pitched_watch_hut_shingle',
  massingTopology: 'battered_stone_plinth_and_cantilevered_timber_lookout',
  signatureFeature: 'cross_braced_pine_bents_crenellated_platform_and_brass_gong',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['road_network', 'watchtower', 'waystation', 'road_security', 'timber_lookout']),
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

function addGuardWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm watchroom glow
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_rune');
  // Forged iron security bars & timber mullions
  for (let u = u0 + 2; u <= u1 - 2; u += 4) {
    stamp(u, vBase, -3, u, v1, -2, P.ironDark, 'forged_metal');
  }
  stamp(u0, Math.round((vBase + v1) * 0.5), -3, u1, Math.round((vBase + v1) * 0.5), -2, P.ironDark, 'forged_metal');

  // Heavy dressed limestone jambs, sill, and relieving arch
  stamp(u0 - 2, vBase, -1, u0, v1, 3, P.limestoneQuoin, 'ashlar');
  stamp(u1, vBase, -1, u1 + 2, v1, 3, P.limestoneQuoin, 'ashlar');
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase - 1, 4, P.limestoneBright, 'ashlar');
  archRing(stamp, {
    center: uCenter,
    spring: v1 - 2,
    radius: halfW,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.limestoneBright,
  });

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.2,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe2a0,
  });
}

function addTimberBrace(g, p0, p1, radius, color) {
  strand(g, [p0, p1], color, radius, 'timber');
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE, materialKeys: ['ashlar'] });
  const { a, b, c, d, grade } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x56524b, 4),
    fieldstone: coarsePaint('ashlar', 0x767065, 4),
    fieldstoneWarm: coarsePaint('ashlar', 0x8b8375, 4),
    limestoneQuoin: 0xb6ad9b,
    limestoneBright: 0xd4cbb8,
    mortarJoint: 0x5c574e,
    cobbleFloor: coarsePaint('ashlar', 0x857e72, 4),
    pineDark: coarsePaint('timber', 0x4f3520, 4),
    pineDarkFlat: 0x4f3520,
    pineBeam: coarsePaint('timber', 0x734e2f, 4),
    pineBeamFlat: 0x734e2f,
    pinePlank: coarsePaint('timber', 0x946840, 4),
    pinePlankFlat: 0x946840,
    pineTrim: 0xb28252,
    shingleDark: coarsePaint('tile', 0x3f474f, 4),
    shingleAlt: coarsePaint('tile', 0x525c66, 4),
    shingleMoss: 0x4d6644,
    iron: 0x353c44,
    ironDark: 0x24292e,
    bronze: 0xc9963e,
    brassGong: 0xe3b854,
    windowGlow: 0xffd778,
    brazierGlow: 0xff6e26,
    lanternGlow: 0xffe7a6,
    bannerCrimson: 0x9e2a2b,
    bannerGold: 0xdca842,
    bannerNavy: 0x264b6e,
    shieldRed: 0x7d2d28,
    ropeTan: 0xa88b5b,
  };

  const matMap = new Map([
    [P.plinthDark, 'stone'],
    [P.fieldstone, 'ashlar'],
    [P.fieldstoneWarm, 'ashlar'],
    [P.limestoneQuoin, 'ashlar'],
    [P.limestoneBright, 'ashlar'],
    [P.mortarJoint, 'stone'],
    [P.cobbleFloor, 'ashlar'],
    [P.pineDark, 'timber'],
    [P.pineDarkFlat, 'timber'],
    [P.pineBeam, 'timber'],
    [P.pineBeamFlat, 'timber'],
    [P.pinePlank, 'timber'],
    [P.pinePlankFlat, 'timber'],
    [P.pineTrim, 'timber'],
    [P.shingleDark, 'tile'],
    [P.shingleAlt, 'tile'],
    [P.shingleMoss, 'foliage'],
    [P.iron, 'forged_metal'],
    [P.ironDark, 'iron'],
    [P.bronze, 'brass'],
    [P.brassGong, 'brass'],
    [P.windowGlow, 'emissive_rune'],
    [P.brazierGlow, 'emissive_rune'],
    [P.lanternGlow, 'emissive_rune'],
    [P.shieldRed, 'timber'],
    [P.ropeTan, 'fabric'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) {
      if (mat === 'emissive_glass' || mat === 'emissive_lamp') return 'emissive_rune';
      return mat;
    }
    if (matMap.has(col)) return matMap.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat) => origSet(x, y, z, col, resolveMat(col, mat));

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FIELDSTONE TERRACE APRON & BATTERED GUARDROOM PLINTH (y = 0..58)
  // =========================================================================
  // Broad grounded stone footing terrace spanning x = 4..139 (136 vx), z = 4..123 (120 vx)
  clampBox(g, 14, 0, 14, 130, 4, 114, P.plinthDark);
  clampBox(g, 18, 4, 16, 126, grade, 110, P.fieldstone);
  // Corner rock embankment spurs reaching x = 4 / 139 and z = 4 / 123
  clampBox(g, 4, 0, 26, 16, 5, 102, P.plinthDark);
  clampBox(g, 8, 5, 32, 20, 9, 96, P.fieldstoneWarm);
  clampBox(g, 128, 0, 26, 139, 5, 102, P.plinthDark);
  clampBox(g, 124, 5, 32, 135, 9, 96, P.fieldstoneWarm);
  clampBox(g, 28, 0, 4, 116, 5, 16, P.plinthDark);
  clampBox(g, 34, 5, 8, 110, 9, 20, P.fieldstoneWarm);
  // South grand stone entry steps reaching z = 123
  clampBox(g, 52, 0, 106, 92, 8, 113, P.fieldstoneWarm);
  clampBox(g, 54, 0, 114, 90, 5, 118, P.fieldstone);
  clampBox(g, 56, 0, 119, 88, 2, 123, P.cobbleFloor);
  // Entry step flanking stone cheek walls & iron hitching rings
  for (const sx of [50, 90]) {
    clampBox(g, sx, 3, 106, sx + 4, 14, 119, P.limestoneQuoin);
    clampBox(g, sx - 1, 15, 115, sx + 5, 16, 120, P.limestoneBright);
    clampBox(g, sx + 1, 10, 120, sx + 3, 12, 120, P.ironDark, 'forged_metal');
  }

  // Main battered fieldstone guardroom shell (x = a..b, y = grade..FLOOR2_Y, z = c..d)
  clampBox(g, a, grade, c, b, FLOOR2_Y, d, P.fieldstone);
  // Battered lower skirt courses stepping outward at y = 8..24 for fortress-like stability
  clampBox(g, a - 4, grade, c - 4, b + 4, 15, d + 4, P.fieldstoneWarm);
  clampBox(g, a - 2, 16, c - 2, b + 2, 24, d + 2, P.fieldstone);
  // Carve walkable 1F guardroom interior (x = 30..114, y = 9..55, z = 28..100)
  g.clearBox(a + 6, FLOOR1_Y + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Guardroom flagstone floor & heavy timber ceiling beams supporting Floor 2
  clampBox(g, a + 6, FLOOR1_Y, c + 6, b - 6, FLOOR1_Y, d - 6, P.cobbleFloor);
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.pinePlank);
  for (let bx = a + 14; bx <= b - 14; bx += 16) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.pineDarkFlat);
  }

  // =========================================================================
  // 2. FOUR-SIDE ARCHITECTURAL RELIEF ON BATTERED FIELDSTONE PLINTH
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
    // Rusticated horizontal limestone belt courses & battered drip sills
    stamp(u0 - 1, 15, 1, u1 + 1, 16, 5, P.limestoneQuoin);
    stamp(u0 - 1, 24, 1, u1 + 1, 25, 4, P.limestoneBright);
    stamp(u0, 38, 1, u1, 39, 3, P.limestoneQuoin);
    // Heavy corbelled stone cornice crowning the guardroom plinth (y = 54..58)
    stamp(u0 - 2, 55, 1, u1 + 2, 58, 5, P.limestoneBright);
    for (let u = u0 + 2; u <= u1 - 2; u += 6) {
      stamp(u, 52, 1, u + 2, 54, 4, P.limestoneQuoin);
    }
    // Corner rusticated limestone quoins
    for (let y = 26; y <= 50; y += 6) {
      const len = ((y - 26) / 6) % 2 === 0 ? 7 : 4;
      stamp(u0, y, 1, u0 + len, y + 3, 3, P.limestoneQuoin);
      stamp(u1 - len, y, 1, u1, y + 3, 3, P.limestoneQuoin);
    }
  }

  // Front (South) facade: Stepped piers, main arched guardroom portal, flanking windows
  for (const px of [30, 54, 90, 114]) {
    steppedPier(fFront, { center: px, base: grade, spring: 54, half: 3, stone: P.limestoneQuoin, trim: P.limestoneBright });
  }
  // Open arched guardroom south portal (x = 60..83, y = 9..44)
  g.clearBox(60, FLOOR1_Y + 1, d - 6, 83, FLOOR1_Y + 36, d + 6);
  archRing(fFront, {
    center: 72,
    spring: 33,
    radius: 12,
    thickness: 4,
    depth: 5,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.limestoneBright,
  });
  fFront(57, FLOOR1_Y + 1, -2, 59, 44, 3, P.pineDarkFlat);
  fFront(84, FLOOR1_Y + 1, -2, 86, 44, 3, P.pineDarkFlat);
  // Flanking arrow-slit watch windows on Front
  addGuardWindow(g, fFront, 'front', d, 42, 28, 5, 18, P, glassSpecs);
  addGuardWindow(g, fFront, 'front', d, 102, 28, 5, 18, P, glassSpecs);

  // Rear (North) facade: Stepped piers, watch windows & chimney breast relief
  for (const px of [30, 56, 88, 114]) {
    steppedPier(fRear, { center: px, base: grade, spring: 54, half: 3, stone: P.limestoneQuoin, trim: P.limestoneBright });
  }
  addGuardWindow(g, fRear, 'rear', c, 72, 28, 7, 18, P, glassSpecs);
  addGuardWindow(g, fRear, 'rear', c, 101, 28, 5, 18, P, glassSpecs);

  // Left (West) & Right (East) facades: Stepped piers & paired arched guardroom windows
  for (const [stamp, face, plane] of [
    [fLeft, 'left', a],
    [fRight, 'right', b],
  ]) {
    for (const pz of [28, 64, 100]) {
      steppedPier(stamp, { center: pz, base: grade, spring: 54, half: 3, stone: P.limestoneQuoin, trim: P.limestoneBright });
    }
    addGuardWindow(g, stamp, face, plane, 46, 28, 7, 18, P, glassSpecs);
    addGuardWindow(g, stamp, face, plane, 82, 28, 7, 18, P, glassSpecs);
  }

  // Guardroom interior: hearth + hollow flue, timber desk, weapons rack, and staircase to 2F
  clampBox(g, 32, FLOOR1_Y + 1, 24, 44, FLOOR1_Y + 22, 38, P.plinthDark);
  g.clearBox(35, FLOOR1_Y + 2, 30, 41, FLOOR1_Y + 14, 40);
  clampBox(g, 36, FLOOR1_Y + 2, 31, 40, FLOOR1_Y + 4, 34, P.brazierGlow, 'emissive_rune');
  clampBox(g, 34, FLOOR1_Y + 23, 22, 42, 68, 30, P.fieldstone);
  clampBox(g, 33, 67, 21, 43, 69, 31, P.limestoneBright);
  g.clearBox(36, FLOOR1_Y + 10, 24, 40, 71, 28); // Hollow flue

  // Guardroom timber duty table & benches
  clampBox(g, 60, FLOOR1_Y + 1, 56, 80, FLOOR1_Y + 8, 68, P.pineDarkFlat);
  g.clearBox(63, FLOOR1_Y + 1, 59, 77, FLOOR1_Y + 6, 65);
  clampBox(g, 64, FLOOR1_Y + 9, 60, 76, FLOOR1_Y + 9, 64, P.limestoneBright);

  // Guardroom east timber stair rising from FLOOR1_Y (8) to FLOOR2_Y (58)
  g.clearBox(92, FLOOR2_Y - 2, 34, 112, FLOOR2_Y + 1, 84);
  for (let s = 0; s < 24; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 84 - s * 2;
    clampBox(g, 94, FLOOR1_Y + 1, sz - 1, 110, sy, sz, P.pinePlankFlat);
    clampBox(g, 93, sy + 1, sz, 94, sy + 10, sz, P.pineDarkFlat);
  }

  // =========================================================================
  // 3. CROSS-BRACED HEAVY PINE TIMBER BENTS & MID-LEVEL LANDING (y = 58..108)
  // =========================================================================
  // Stone pad-stones crowning the plinth corners & mid-spans supporting the timber posts
  const postXs = [30, 72, 114];
  const postZs = [28, 64, 100];
  for (const px of postXs) {
    for (const pz of postZs) {
      if (px === 72 && pz === 64) continue; // Keep tower center open for stairs/ladders
      const corner = (px !== 72) && (pz !== 64);
      const hr = corner ? 3 : 2;
      // Dressed limestone pad-stone base
      clampBox(g, px - hr - 1, FLOOR2_Y + 1, pz - hr - 1, px + hr + 1, FLOOR2_Y + 4, pz + hr + 1, P.limestoneQuoin);
      // Heavy vertical pine post rising from y = 62 to WATCH_DECK_Y (108)
      clampBox(g, px - hr, FLOOR2_Y + 5, pz - hr, px + hr, WATCH_DECK_Y, pz + hr, P.pineBeam);
      // Forged iron structural tie-straps at y = 64, 82, 102
      for (const sy of [64, MID_LANDING_Y, 102]) {
        clampBox(g, px - hr - 1, sy, pz - hr - 1, px + hr + 1, sy + 1, pz + hr + 1, P.ironDark, 'forged_metal');
      }
    }
  }

  // Horizontal perimeter girt beams at Floor 2 (y = 60..62), Mid Landing (y = 81..84), and Deck Ring (y = 104..107)
  for (const gy of [60, MID_LANDING_Y - 1, 104]) {
    clampBox(g, 28, gy, 26, 116, gy + 3, 30, P.pineDarkFlat);
    clampBox(g, 28, gy, 98, 116, gy + 3, 102, P.pineDarkFlat);
    clampBox(g, 28, gy, 26, 32, gy + 3, 102, P.pineDarkFlat);
    clampBox(g, 112, gy, 26, 116, gy + 3, 102, P.pineDarkFlat);
  }

  // Heavy diagonal pine X-braces on ALL 4 FACES across both lower bent (62..82) & upper bent (84..105)
  for (const [y0, y1] of [
    [62, MID_LANDING_Y],
    [MID_LANDING_Y + 2, 105],
  ]) {
    // Front (z = 100) & Rear (z = 28) two-bay X-bracing
    for (const bz of [28, 100]) {
      for (const [xa, xb] of [[31, 71], [73, 113]]) {
        addTimberBrace(g, [xa, y0, bz], [xb, y1, bz], 1.6, P.pineBeamFlat);
        addTimberBrace(g, [xb, y0, bz], [xa, y1, bz], 1.6, P.pineBeamFlat);
        // Central forged iron X-intersection bolt plate
        const mx = Math.round((xa + xb) * 0.5);
        const my = Math.round((y0 + y1) * 0.5);
        clampBox(g, mx - 2, my - 2, bz - 2, mx + 2, my + 2, bz + 2, P.iron, 'forged_metal');
      }
    }
    // Left (x = 30) & Right (x = 114) two-bay X-bracing
    for (const bx of [30, 114]) {
      for (const [za, zb] of [[29, 63], [65, 99]]) {
        addTimberBrace(g, [bx, y0, za], [bx, y1, zb], 1.6, P.pineBeamFlat);
        addTimberBrace(g, [bx, y0, zb], [bx, y1, za], 1.6, P.pineBeamFlat);
        const mz = Math.round((za + zb) * 0.5);
        const my = Math.round((y0 + y1) * 0.5);
        clampBox(g, bx - 2, my - 2, mz - 2, bx + 2, my + 2, mz + 2, P.iron, 'forged_metal');
      }
    }
  }

  // Mid-level walkable timber ladder landing (y = 82..83) + safety railings + interior timber ladders
  clampBox(g, 32, MID_LANDING_Y - 1, 30, 112, MID_LANDING_Y, 98, P.pinePlank);
  // Ladder hatches cut cleanly into Floor 3 and Floor 4 decks
  g.clearBox(36, MID_LANDING_Y - 1, 44, 50, MID_LANDING_Y + 1, 70);
  // Lower bent timber ladder (Floor 2 -> Mid Landing on West side)
  for (let y = FLOOR2_Y + 1; y <= MID_LANDING_Y + 4; y += 1) {
    const lz = 68 - Math.round(((y - FLOOR2_Y) / (MID_LANDING_Y - FLOOR2_Y)) * 18);
    clampBox(g, 38, y, lz, 39, y, lz + 1, P.pineDarkFlat);
    clampBox(g, 48, y, lz, 49, y, lz + 1, P.pineDarkFlat);
    if (y % 4 === 0) {
      clampBox(g, 39, y, lz, 48, y, lz + 1, P.pineTrim);
    }
  }
  // Upper bent timber ladder (Mid Landing -> Watch Platform on East side)
  for (let y = MID_LANDING_Y + 1; y <= WATCH_DECK_Y + 4; y += 1) {
    const lz = 48 + Math.round(((y - MID_LANDING_Y) / (WATCH_DECK_Y - MID_LANDING_Y)) * 18);
    clampBox(g, 92, y, lz, 93, y, lz + 1, P.pineDarkFlat);
    clampBox(g, 102, y, lz, 103, y, lz + 1, P.pineDarkFlat);
    if (y % 4 === 0) {
      clampBox(g, 93, y, lz, 102, y, lz + 1, P.pineTrim);
    }
  }

  // =========================================================================
  // 4. CANTILEVERED UPPER WATCH-PLATFORM & TIMBER CRENELLATIONS (y = 94..146)
  // =========================================================================
  const wx0 = 14;
  const wx1 = 130;
  const wz0 = 12;
  const wz1 = 116;

  // Heavy carved diagonal timber corbel brackets projecting outward on all 4 faces (y = 92..108)
  for (const bx of [30, 52, 72, 92, 114]) {
    for (const [zStart, zEnd] of [[26, wz0 + 2], [102, wz1 - 2]]) {
      addTimberBrace(g, [bx, 92, zStart], [bx, 107, zEnd], 1.8, P.pineDarkFlat);
      clampBox(g, bx - 2, 105, Math.min(zStart, zEnd), bx + 2, 107, Math.max(zStart, zEnd), P.pineBeamFlat);
    }
  }
  for (const bz of [28, 46, 64, 82, 100]) {
    for (const [xStart, xEnd] of [[28, wx0 + 2], [116, wx1 - 2]]) {
      addTimberBrace(g, [xStart, 92, bz], [xEnd, 107, bz], 1.8, P.pineDarkFlat);
      clampBox(g, Math.min(xStart, xEnd), 105, bz - 2, Math.max(xStart, xEnd), 107, bz + 2, P.pineBeamFlat);
    }
  }

  // Cantilevered watch-platform plank deck (y = 108..110) with iron-studded fascia trim
  clampBox(g, wx0, WATCH_DECK_Y, wz0, wx1, WATCH_DECK_Y + 2, wz1, P.pinePlank);
  clampBox(g, wx0 - 1, WATCH_DECK_Y, wz0 - 1, wx1 + 1, WATCH_DECK_Y + 1, wz0, P.pineDarkFlat);
  clampBox(g, wx0 - 1, WATCH_DECK_Y, wz1, wx1 + 1, WATCH_DECK_Y + 1, wz1 + 1, P.pineDarkFlat);
  clampBox(g, wx0 - 1, WATCH_DECK_Y, wz0, wx0, WATCH_DECK_Y + 1, wz1, P.pineDarkFlat);
  clampBox(g, wx1, WATCH_DECK_Y, wz0, wx1 + 1, WATCH_DECK_Y + 1, wz1, P.pineDarkFlat);
  // Keep ladder hatch open at east side of watch-platform
  g.clearBox(90, WATCH_DECK_Y, 54, 104, WATCH_DECK_Y + 3, 72);

  // Crenellated timber breastwork parapet on all 4 sides (y = 111..127)
  // Solid lower hoarding breastwork (y = 111..120) with projecting timber battens & iron straps
  clampBox(g, wx0, 111, wz0, wx1, 120, wz0 + 3, P.pineBeam);
  clampBox(g, wx0, 111, wz1 - 3, wx1, 120, wz1, P.pineBeam);
  clampBox(g, wx0, 111, wz0, wx0 + 3, 120, wz1, P.pineBeam);
  clampBox(g, wx1 - 3, 111, wz0, wx1, 120, wz1, P.pineBeam);
  // Iron rim band around the breastwork at y = 115..116
  clampBox(g, wx0 - 1, 115, wz0 - 1, wx1 + 1, 116, wz0, P.ironDark, 'forged_metal');
  clampBox(g, wx0 - 1, 115, wz1, wx1 + 1, 116, wz1 + 1, P.ironDark, 'forged_metal');
  clampBox(g, wx0 - 1, 115, wz0, wx0, 116, wz1, P.ironDark, 'forged_metal');
  clampBox(g, wx1, 115, wz0, wx1 + 1, 116, wz1, P.ironDark, 'forged_metal');

  // Alternating timber crenellations (merlons y = 121..127, embrasures open at y = 121..127)
  for (let x = wx0; x <= wx1 - 10; x += 16) {
    clampBox(g, x, 121, wz0, x + 9, 127, wz0 + 3, P.pinePlank);
    clampBox(g, x - 1, 127, wz0 - 1, x + 10, 128, wz0 + 4, P.pineDarkFlat);
    clampBox(g, x, 121, wz1 - 3, x + 9, 127, wz1, P.pinePlank);
    clampBox(g, x - 1, 127, wz1 - 4, x + 10, 128, wz1 + 1, P.pineDarkFlat);
  }
  for (let z = wz0; z <= wz1 - 10; z += 16) {
    clampBox(g, wx0, 121, z, wx0 + 3, 127, z + 9, P.pinePlank);
    clampBox(g, wx0 - 1, 127, z - 1, wx0 + 4, 128, z + 10, P.pineDarkFlat);
    clampBox(g, wx1 - 3, 121, z, wx1, 127, z + 9, P.pinePlank);
    clampBox(g, wx1 - 4, 127, z - 1, wx1 + 1, 128, z + 10, P.pineDarkFlat);
  }

  // Watch-hut corner & mid roof-support timber posts (y = 111..146) + curved knee braces
  for (const [cx, cz] of [
    [wx0 + 2, wz0 + 2],
    [wx1 - 2, wz0 + 2],
    [wx0 + 2, wz1 - 2],
    [wx1 - 2, wz1 - 2],
    [72, wz0 + 2],
    [72, wz1 - 2],
    [wx0 + 2, 64],
    [wx1 - 2, 64],
  ]) {
    clampBox(g, cx - 2, 111, cz - 2, cx + 2, ROOF_PLATE_Y, cz + 2, P.pineDarkFlat);
    clampBox(g, cx - 3, 142, cz - 3, cx + 3, 144, cz + 3, P.pineBeamFlat);
  }
  // Upper watch-hut frieze tie-beams & open timber balustrade under eaves (y = 141..146)
  clampBox(g, wx0, 143, wz0, wx1, 146, wz0 + 3, P.pineDarkFlat);
  clampBox(g, wx0, 143, wz1 - 3, wx1, 146, wz1, P.pineDarkFlat);
  clampBox(g, wx0, 143, wz0, wx0 + 3, 146, wz1, P.pineDarkFlat);
  clampBox(g, wx1 - 3, 143, wz0, wx1, 146, wz1, P.pineDarkFlat);
  for (let x = wx0 + 8; x <= wx1 - 8; x += 8) {
    clampBox(g, x, 139, wz0 + 1, x + 2, 142, wz0 + 2, P.pineTrim);
    clampBox(g, x, 139, wz1 - 2, x + 2, 142, wz1 - 1, P.pineTrim);
  }
  for (let z = wz0 + 8; z <= wz1 - 8; z += 8) {
    clampBox(g, wx0 + 1, 139, z, wx0 + 2, 142, z + 2, P.pineTrim);
    clampBox(g, wx1 - 2, 139, z, wx1 - 1, 142, z + 2, P.pineTrim);
  }

  // Hanging Hammered Brass Signal Gong in Southwest watch-platform corner (x = 22..32, z = 104..110)
  clampBox(g, 22, 111, 106, 23, 142, 108, P.pineDarkFlat);
  clampBox(g, 33, 111, 106, 34, 142, 108, P.pineDarkFlat);
  clampBox(g, 21, 140, 105, 35, 142, 109, P.pineBeamFlat);
  // Hanging iron chains & hammered brass gong disc (radius ~4.5 voxels)
  clampBox(g, 25, 135, 107, 25, 139, 107, P.ironDark, 'forged_metal');
  clampBox(g, 31, 135, 107, 31, 139, 107, P.ironDark, 'forged_metal');
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 4.3) {
        const col = dist <= 1.6 ? P.bronze : P.brassGong;
        clampBox(g, 28 + dx, 130 + dy, 107, 28 + dx, 130 + dy, 108, col, 'forged_metal');
      }
    }
  }

  // Windproof Wrought-Iron Signal Brazier in Southeast watch-platform corner (x = 114..122, z = 102..110)
  clampBox(g, 113, 111, 101, 123, 111, 111, P.mortarJoint, 'stone'); // soot apron
  clampBox(g, 116, 111, 104, 120, 118, 108, P.ironDark, 'iron');
  clampBox(g, 114, 119, 102, 122, 124, 110, P.iron, 'forged_metal');
  clampBox(g, 115, 122, 103, 121, 127, 109, P.brazierGlow, 'emissive_rune');
  // Four corner iron wind-guard struts + conical iron rain cap over brazier
  for (const [bx, bz] of [[114, 102], [122, 102], [114, 110], [122, 110]]) {
    clampBox(g, bx, 125, bz, bx, 133, bz, P.ironDark, 'iron');
  }
  clampBox(g, 114, 134, 102, 122, 135, 110, P.ironDark, 'iron');
  clampBox(g, 116, 136, 104, 120, 137, 108, P.bronze, 'brass');

  // Weathered timber-and-iron round scrap shields lashed along cantilevered watch-deck parapet
  for (const sx of [38, 104]) {
    clampBox(g, sx - 4, 113, wz1 + 1, sx + 4, 121, wz1 + 1, P.shieldRed, 'timber');
    clampBox(g, sx - 4, 116, wz1 + 2, sx + 4, 117, wz1 + 2, P.ironDark, 'iron');
    clampBox(g, sx - 1, 116, wz1 + 2, sx + 1, 118, wz1 + 2, P.bronze, 'brass');
    clampBox(g, sx - 4, 113, wz0 - 1, sx + 4, 121, wz0 - 1, P.shieldRed, 'timber');
    clampBox(g, sx - 1, 116, wz0 - 2, sx + 1, 118, wz0 - 2, P.bronze, 'brass');
  }
  // Watch-deck coiled climbing rope & ration supply crate tucked at NW corner
  clampBox(g, 20, 111, 20, 31, 119, 29, P.pineBeam, 'timber');
  clampBox(g, 20, 115, 20, 31, 116, 29, P.ironDark, 'iron');
  clampBox(g, 33, 111, 20, 39, 114, 26, P.ropeTan, 'fabric');

  // Hanging watch-lanterns under South entry portal & watch-platform eaves
  for (const [lx, ly, lz] of [[58, 43, d + 4], [86, 43, d + 4], [72, 142, wz1 + 2]]) {
    clampBox(g, lx, ly - 1, lz, lx, ly + 1, lz, P.ironDark, 'iron');
    clampBox(g, lx - 1, ly - 5, lz - 1, lx + 1, ly - 2, lz + 1, P.lanternGlow, 'emissive_rune');
    clampBox(g, lx - 2, ly - 6, lz - 2, lx + 2, ly - 6, lz + 2, P.bronze, 'brass');
  }

  // =========================================================================
  // 5. PITCHED WATCH-HUT SHINGLE ROOF & SIGNAL MAST (y = 146..191)
  // =========================================================================
  const over = 7;
  const rx0 = wx0 - over;
  const rx1 = wx1 + over;
  const rz0 = wz0 - over;
  const rz1 = wz1 + over;
  const rcx = (wx0 + wx1) * 0.5;
  const rcz = (wz0 + wz1) * 0.5;
  const halfX = (wx1 - wx0) * 0.5 + over;
  const halfZ = (wz1 - wz0) * 0.5 + over;
  const roofRise = 30; // peaks at y = 146 + 30 = 176

  // Exposed pine rafter tails under all 4 overhanging eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, ROOF_PLATE_Y - 2, rz0 + 1, x + 1, ROOF_PLATE_Y - 1, wz0, P.pineDarkFlat);
    clampBox(g, x, ROOF_PLATE_Y - 2, wz1, x + 1, ROOF_PLATE_Y - 1, rz1 - 1, P.pineDarkFlat);
  }
  for (let z = rz0 + 4; z <= rz1 - 4; z += 6) {
    clampBox(g, rx0 + 1, ROOF_PLATE_Y - 2, z, wx0, ROOF_PLATE_Y - 1, z + 1, P.pineDarkFlat);
    clampBox(g, wx1, ROOF_PLATE_Y - 2, z, rx1 - 1, ROOF_PLATE_Y - 1, z + 1, P.pineDarkFlat);
  }

  // Steep pitched hipped cedar-shingle roof with stepped courses
  for (let z = rz0; z <= rz1; z += 1) {
    for (let x = rx0; x <= rx1; x += 1) {
      const u = Math.abs(x - rcx) / halfX;
      const v = Math.abs(z - rcz) / halfZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.18) / 0.82));
      if (hipT > 1.02) continue;
      const h = ROOF_PLATE_Y + Math.round(roofRise * Math.max(0, 1 - hipT));
      const course = Math.floor(h / 4) % 2 === 0;
      const col = (x + z) % 19 === 0 && h < 156 ? P.shingleMoss : course ? P.shingleDark : P.shingleAlt;
      clampBox(g, x, Math.max(ROOF_PLATE_Y, h - 2), z, x, h + (course ? 1 : 0), z, col);
    }
  }
  // Bronze ridge crest & wrought-iron highway signal mast reaching y = 191
  clampBox(g, rcx - 12, 176, rcz - 2, rcx + 12, 178, rcz + 2, P.pineDarkFlat);
  clampBox(g, rcx - 10, 179, rcz - 1, rcx + 10, 180, rcz + 1, P.bronze, 'forged_metal');
  clampBox(g, rcx, 180, rcz, rcx, TOWER_TOP_Y, rcz, P.ironDark, 'forged_metal');
  clampBox(g, rcx - 1, TOWER_TOP_Y - 1, rcz - 1, rcx + 1, TOWER_TOP_Y, rcz + 1, P.brassGong, 'forged_metal');

  // =========================================================================
  // 6. ROAD-GUARD BANNERS & SIGNAL PENNANT (`clothParts`)
  // =========================================================================
  clothSpecs.push(
    // Top signal pennant flying from roof mast
    {
      pos: [rcx + 8.5, 186.5, rcz],
      size: [1.05, 0.42],
      tint: P.bannerCrimson,
      pin: 'left',
      amplitude: 0.07,
    },
    // Front & Rear hanging road-guard heraldic banners suspended from cantilevered watch-deck
    {
      pos: [52, 102, wz1 + 2.2],
      size: [0.64, 1.25],
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.045,
    },
    {
      pos: [92, 102, wz1 + 2.2],
      size: [0.64, 1.25],
      tint: P.bannerGold,
      pin: 'top',
      amplitude: 0.045,
    },
    {
      pos: [72, 102, wz0 - 2.2],
      size: [0.68, 1.25],
      tint: P.bannerNavy,
      pin: 'top',
      amplitude: 0.045,
    }
  );

  // Re-assert clear south portal & hollow guardroom chimney flue
  g.clearBox(60, FLOOR1_Y + 1, d - 6, 83, FLOOR1_Y + 36, d + 6);
  g.clearBox(36, FLOOR1_Y + 10, 24, 40, 71, 28);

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
        phase: r3(idx * 0.89),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  ctx.inspectGrid?.(g, 'root');
  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lookout_guard_entry',
    role: 'enter_roadwatch_guardroom',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 2.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
  }),
  Object.freeze({
    id: 'sock_lookout_gong_control',
    role: 'sound_watch_alarm_gong',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 6.75, z: 1.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 6.75, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 6.75, z: 0.8 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([8.5, 7.5]),
  heightM: 12.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lookout_guard_door',
      kind: 'door',
      socket: 'sock_lookout_guard_entry',
      at: Object.freeze([0, 0.5, 2.25]),
    }),
    Object.freeze({
      id: 'lookout_signal_control',
      kind: 'control',
      socket: 'sock_lookout_gong_control',
      at: Object.freeze([1.5, 6.75, 1.5]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9,12.5,8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0.5,2.25],"yaw":0,"sizeM":[1.5,2.25,0.5],"options":["guard_door"]},{"id":"stair_1_2","kind":"stair","at":[1.5,0.5,0],"yaw":0,"sizeM":[1,3.25,3.5],"options":["flight_1_2"]},{"id":"stair_2_3","kind":"stair","at":[-1.5,3.625,0],"yaw":0,"sizeM":[1,1.625,3.5],"options":["flight_2_3"]},{"id":"stair_3_4","kind":"stair","at":[1.5,5.125,0],"yaw":0,"sizeM":[1,1.75,3.5],"options":["flight_3_4"]},{"id":"finish_trim","kind":"wall","at":[0,0.5,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"fieldstone_guardroom","floorId":0,"kind":"guardroom","x":0,"z":0,"hx":2.625,"hz":2.25,"floorY":0.5,"ceiling":2.875},{"roomId":"lower_timber_bent_deck","floorId":1,"kind":"deck","x":0,"z":0,"hx":2.625,"hz":2.25,"floorY":3.625,"ceiling":1.375},{"roomId":"mid_ladder_landing","floorId":2,"kind":"landing","x":0,"z":0,"hx":2.5,"hz":2.125,"floorY":5.125,"ceiling":1.5},{"roomId":"upper_watch_platform","floorId":3,"kind":"platform","x":0,"z":0,"hx":3.375,"hz":3,"floorY":6.75,"ceiling":2.25}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"fieldstone_guardroom","to":"lower_timber_bent_deck"},{"id":"stair_2_3","kind":"stair","from":"lower_timber_bent_deck","to":"mid_ladder_landing"},{"id":"stair_3_4","kind":"stair","from":"mid_ladder_landing","to":"upper_watch_platform"}],"targets":[{"id":"guard_target","kind":"room","at":[0,0.5,0]},{"id":"deck_target","kind":"room","at":[0,3.625,0]},{"id":"mid_target","kind":"room","at":[0,5.125,0]},{"id":"watch_target","kind":"room","at":[0,6.75,0]}],"parts":[{"id":"entry_door","roomId":"fieldstone_guardroom"},{"id":"finish_trim","roomId":"fieldstone_guardroom"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"fieldstone_guardroom","floorId":0,"kind":"guardroom","x":0,"z":0,"hx":2.5,"hz":2.25,"floorY":0.5,"ceiling":2.875},{"roomId":"lower_timber_bent_deck","floorId":1,"kind":"deck","x":0,"z":0,"hx":2.625,"hz":2.25,"floorY":3.625,"ceiling":1.375},{"roomId":"mid_ladder_landing","floorId":2,"kind":"landing","x":0,"z":0,"hx":2.5,"hz":2.125,"floorY":5.125,"ceiling":1.5},{"roomId":"upper_watch_platform","floorId":3,"kind":"platform","x":0,"z":0,"hx":3.375,"hz":3,"floorY":6.75,"ceiling":2.25}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"fieldstone_guardroom","to":"lower_timber_bent_deck"},{"id":"stair_2_3","kind":"stair","from":"lower_timber_bent_deck","to":"mid_ladder_landing"},{"id":"stair_3_4","kind":"stair","from":"mid_ladder_landing","to":"upper_watch_platform"}],"targets":[{"id":"guard_target","kind":"room","at":[0.25,0.5,0]},{"id":"deck_target","kind":"room","at":[0,3.625,0]},{"id":"mid_target","kind":"room","at":[0,5.125,0]},{"id":"watch_target","kind":"room","at":[0,6.75,0]}],"parts":[{"id":"entry_door","roomId":"fieldstone_guardroom"},{"id":"finish_trim","roomId":"fieldstone_guardroom"}]},{"id":"guard_door","kind":"door","frame":"timber_arch","sizeM":[1.5,2.25,0.5]},{"id":"flight_1_2","kind":"stair","widthM":0.6,"points":[[0,0,1],[0,3.125,-1]]},{"id":"flight_2_3","kind":"stair","widthM":0.6,"points":[[0,0,-1],[0,1.5,1]]},{"id":"flight_3_4","kind":"stair","widthM":0.6,"points":[[0,0,1],[0,1.625,-1]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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

const _ROOMKIT_FLOORS = Object.freeze([0,1,2,3]);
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
