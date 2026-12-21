/**
 * @file src/content/packs/buildings_rural/la27_windmill_farmstead.js
 * Skill 15 Mastercraft standalone building module for LA27 Rural Buildings (Seat 2):
 * `c1_rural_windmill_granary_l_farmstead` (金穗风车谷仓L翼农庄 / Golden-Ear Windmill Granary L-Wing Farmstead).
 *
 * L-shaped rural stone-plinth and heavy-timber windmill granary farmstead grounded at y = 0:
 * - Tapered octagonal stone-and-shingle windmill tower anchored at the south-east corner of
 *   the L-courtyard with cantilevered timber gallery balcony, domed cap, weathervane finial,
 *   and four diagonal wooden lattice sail arms rigged with canvas sailcloths (`clothParts`).
 * - Two-story L-wing stone-and-half-timbered granary barn with intersecting pitched timber
 *   shingle roofs, deep eaves brackets, south loft hoist beam, grounded timber loading dock,
 *   shuttered arched windows (`glassPanes`), golden wheat sheaves, grain sacks, and a
 *   cobblestone millstone yard.
 * - Full walkable interior (`interiorMeta.rooms`): main grinding hall, L-wing loading bay,
 *   octagonal windmill millroom, interior timber staircase, and second-floor granary lofts.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_windmill_granary_l_farmstead';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 216; // 13.5m
const DIM_Y = 192; // 12.0m
const DIM_Z = 176; // 11.0m

export const facadePlan = Object.freeze({
  a: 24,
  b: 194,
  c: 20,
  d: 148,
  grade: 10,
  plate: 98,
});

const WING_X1 = 104;
const MAIN_Z1 = 94;
const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 58; // 3.625m
const PLATE_Y = facadePlan.plate; // 98 -> 6.125m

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
      id: 'barn_main_grinding_hall',
      name: '一楼北翼谷仓主磨坊厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 188, y0: 11, y1: 55, z0: 26, z1: 88 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'lwing_grain_loading_bay',
      name: '一楼西L翼装卸储粮间',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 98, y0: 11, y1: 55, z0: 88, z1: 142 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'windmill_tower_ground_millroom',
      name: '风车塔底层八角石磨室',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 140, x1: 180, y0: 11, y1: 68, z0: 96, z1: 134 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'barn_upper_granary_loft',
      name: '二楼北翼干燥谷物阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 188, y0: 59, y1: 96, z0: 26, z1: 88 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'lwing_hoist_loft',
      name: '二楼西L翼吊粮阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 30, x1: 98, y0: 59, y1: 96, z0: 88, z1: 142 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'barn_north_granary_stair',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 112, x1: 130, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 30, z1: 78 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'lwing_south_loading_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 50, x1: 77, y0: 11, y1: 50, z0: 142, z1: 152 }),
    }),
    Object.freeze({
      id: 'lwing_loft_hoist_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(29 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 53, x1: 74, y0: 59, y1: 87, z0: 142, z1: 152 }),
    }),
    Object.freeze({
      id: 'courtyard_barn_arch_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 112, x1: 133, y0: 11, y1: 48, z0: 88, z1: 98 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '金穗风车谷仓L翼农庄',
  nameZh: '金穗风车谷仓L翼农庄',
  nameEn: 'Golden-Ear Windmill Granary L-Wing Farmstead',
  lore: '八角收分石木风车塔矗立农庄东南角，四叶木格风帆迎风而转；L形两层石基木构谷仓配吊粮横梁、装卸木台与石磨晒场，满载金黄麦捆。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 2,
  footprintW: 13.0,
  footprintD: 10.5,
  wallHeightM: 11.625,
  roofStyle: 'octagonal_windmill_cap_and_intersecting_gables',
  massingTopology: 'l_wing_barn_with_octagonal_windmill_tower',
  signatureFeature: 'octagonal_windmill_lattice_sails_and_lwing_granary',
  voxelSize: VOXEL_SIZE,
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
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

// Octagonal distance metric (infinity norm blended with L1 norm)
function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}

function addFarmLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 8, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 8, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 9, cz + 2, bronze, 'forged_metal');
}

// Shuttered arched farmstead window bay with warm glazing, stone sill, and timber shutters
function addFarmWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  stamp(u0 + 1, vBase + 1, -3, u1 - 1, v1 - 1, -3, P.windowGlow, 'emissive_glass');

  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -2, u, v1, -1, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -2, u1, v, -1, P.timberDarkFlat);
  }

  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.stoneQuoin);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.stoneQuoin);
  stamp(u0 - 4, vBase - 2, -1, u1 + 4, vBase - 1, 4, P.stoneCap);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 3, P.stoneQuoin);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 3, P.stoneQuoin);

  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.stoneQuoin,
      joint: P.mortarJoint,
      key: P.terracottaFlat,
    });
  } else {
    stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat);
  }

  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterOlive);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterOlive);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterOlive);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterOlive);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterOlive);
    }
    stamp(
      dir < 0 ? su1 - 2 : su0,
      vBase + 3,
      3,
      dir < 0 ? su1 : su0 + 2,
      vBase + 4,
      3,
      P.iron,
      'forged_metal'
    );
    stamp(
      dir < 0 ? su1 - 2 : su0,
      v1 - 4,
      3,
      dir < 0 ? su1 : su0 + 2,
      v1 - 3,
      3,
      P.iron,
      'forged_metal'
    );
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -1.8,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe4a8,
  });
}

function addHalfTimberBay(stamp, u0, u1, vBot, vTop, P) {
  stamp(u0 - 1, vBot, 1, u0 + 1, vTop, 3, P.timberDarkFlat);
  stamp(u1 - 1, vBot, 1, u1 + 1, vTop, 3, P.timberDarkFlat);
  const vMid = Math.round((vBot + vTop) * 0.5);
  stamp(u0, vMid - 1, 1, u1, vMid, 2, P.timberMidFlat);
  const spanU = u1 - u0;
  const spanV = vMid - vBot;
  const steps = Math.max(spanU, spanV);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const ua = Math.round(u0 + t * spanU);
    const ub = Math.round(u1 - t * spanU);
    const v = Math.round(vBot + t * spanV);
    stamp(ua, v, 1, ua + 1, v + 1, 2, P.timberDarkFlat);
    stamp(ub - 1, v, 1, ub, v + 1, 2, P.timberDarkFlat);
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.stoneQuoin);
  }
}

// Golden wheat sheaf bundle prop
function addWheatSheaf(g, cx, yBase, cz, P) {
  clampBox(g, cx - 3, yBase, cz - 3, cx + 3, yBase + 3, cz + 3, P.wheatGold);
  clampBox(g, cx - 2, yBase + 4, cz - 2, cx + 2, yBase + 5, cz + 2, P.sackRope);
  clampBox(g, cx - 3, yBase + 6, cz - 3, cx + 3, yBase + 10, cz + 3, P.wheatBright);
  clampBox(g, cx - 2, yBase + 11, cz - 2, cx + 2, yBase + 12, cz + 2, P.wheatGold);
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x57544d, 4),
    wallStone: coarsePaint('ashlar', 0x847e72, 6),
    stoneQuoin: 0xa19b8c,
    stoneCap: 0xb7b1a1,
    mortarJoint: 0x625e56,
    cobbleYard: coarsePaint('ashlar', 0x7a766c, 4),
    plasterWarm: coarsePaint('plaster', 0xebe0c7, 6),
    timberDark: coarsePaint('timber', 0x4b3421, 4),
    timberDarkFlat: 0x4b3421,
    timberMid: coarsePaint('timber', 0x704e31, 4),
    timberMidFlat: 0x704e31,
    timberLight: coarsePaint('timber', 0x996f45, 4),
    timberLightFlat: 0x996f45,
    floorPlank: coarsePaint('timber', 0x8e6742, 4),
    shinglePrimary: coarsePaint('tile', 0x614431, 6),
    shingleAlt: coarsePaint('tile', 0x78553d, 6),
    shingleCap: coarsePaint('tile', 0x49372b, 6),
    terracottaFlat: 0xb55739,
    shutterOlive: 0x49613a,
    shutterDark: 0x314326,
    wheatGold: 0xd49c32,
    wheatBright: 0xe8be54,
    sackLinen: 0xdecca6,
    sackRope: 0x886841,
    sailCanvas: 0xf2e8cf,
    sailTrim: 0xc98c38,
    windowGlow: 0xffd880,
    lanternGlow: 0xffe49c,
    millstoneGrey: 0x8f8e88,
    iron: 0x353b42,
    bronze: 0xc49442,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED STONE PLINTH & COBBLESTONE MILLSTONE YARD (y = 0..10)
  // =========================================================================
  // Broad grounded stone farmstead apron (x = 12..204, z = 10..166, y = 0..4)
  clampBox(g, 12, 0, 10, 204, 4, 158, P.plinthDark);
  // North-East Main Barn Plinth (x = 20..198, z = 16..98, y = 4..10)
  clampBox(g, a - 4, 4, c - 4, b + 4, grade, MAIN_Z1 + 4, P.wallStone);
  // South-West L-Wing Plinth (x = 20..108, z = 90..152, y = 4..10)
  clampBox(g, a - 4, 4, MAIN_Z1 - 4, WING_X1 + 4, grade, d + 4, P.wallStone);
  // Cobblestone Millstone Courtyard Paving (x = 104..198, z = 94..152, y = 4..8)
  clampBox(g, WING_X1, 4, MAIN_Z1, b + 4, 8, d + 4, P.cobbleYard);
  // Low dry-stone courtyard boundary wall along south yard edge (x = 108..140, z = 148..152, y = 8..18)
  clampBox(g, 108, 8, d, 138, 17, d + 3, P.wallStone);
  clampBox(g, 107, 17, d - 1, 139, 19, d + 4, P.stoneCap);

  // =========================================================================
  // 2. TWO-STORY L-WING STONE-AND-HALF-TIMBERED GRANARY BARN SHELL & INTERIOR
  // =========================================================================
  // Main North-East Wing (x = 24..194, z = 20..94)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.wallStone);
  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.plasterWarm);
  // South-West L-Wing (x = 24..104, z = 90..148)
  clampBox(g, a, grade, MAIN_Z1 - 4, WING_X1, FLOOR2_Y - 1, d, P.wallStone);
  clampBox(g, a, FLOOR2_Y, MAIN_Z1 - 4, WING_X1, plate, d, P.plasterWarm);

  // Carve walkable 1F & 2F L-shaped interior spaces
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(a + 6, grade + 1, MAIN_Z1 - 8, WING_X1 - 6, FLOOR2_Y - 3, d - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, MAIN_Z1 - 8, WING_X1 - 6, plate - 1, d - 6);

  // 1F stone flagstone floor & 2F heavy timber granary deck (y = 56..58)
  clampBox(g, a + 6, grade, c + 6, b - 6, grade, MAIN_Z1 - 6, P.cobbleYard);
  clampBox(g, a + 6, grade, MAIN_Z1 - 6, WING_X1 - 6, grade, d - 6, P.cobbleYard);
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.floorPlank);
  clampBox(g, a + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, WING_X1 - 6, FLOOR2_Y, d - 6, P.floorPlank);

  // Interior timber staircase (x = 112..128, z = 32..78, y = 10..58)
  g.clearBox(112, FLOOR2_Y - 2, 30, 130, FLOOR2_Y + 1, 76);
  for (let s = 0; s < 24; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 76 - s * 2;
    clampBox(g, 114, FLOOR1_Y + 1, sz - 1, 128, sy, sz, P.floorPlank);
    clampBox(g, 113, sy + 1, sz, 114, sy + 10, sz, P.timberDarkFlat);
  }

  // Interior grain sacks & wooden bins on 1F & 2F
  for (const [sx, sy, sz] of [
    [40, grade + 1, 38],
    [48, grade + 1, 38],
    [40, grade + 1, 116],
    [48, FLOOR2_Y + 1, 44],
    [56, FLOOR2_Y + 1, 44],
    [152, FLOOR2_Y + 1, 46],
  ]) {
    clampBox(g, sx - 3, sy, sz - 3, sx + 3, sy + 7, sz + 3, P.sackLinen);
    clampBox(g, sx - 2, sy + 5, sz - 3, sx + 2, sy + 5, sz + 3, P.sackRope);
  }

  // =========================================================================
  // 3. TAPERED OCTAGONAL WINDMILL TOWER, GALLERY BALCONY, CAP & 4 LATTICE SAILS
  // =========================================================================
  const tcx = 160;
  const tcz = 114;

  // Grounded octagonal stone plinth (y = 0..12, radius 32)
  for (let y = 0; y <= 12; y += 1) {
    const rad = y <= 5 ? 32 : 30;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const od = octDist(dx, dz);
        if (od <= rad && (y <= grade || od >= rad - 5)) {
          clampBox(g, tcx + dx, y, tcz + dz, tcx + dx, y, tcz + dz, y <= 5 ? P.plinthDark : P.wallStone);
        }
      }
    }
  }

  // Tapered octagonal stone lower tower (y = 13..74, outer radius 29 -> 24)
  // and tapered octagonal timber-shingled upper tower (y = 75..124, outer radius 24 -> 20)
  for (let y = 13; y <= 124; y += 1) {
    const isStone = y <= 74;
    const t = (y - 13) / (124 - 13);
    const rad = 29 - t * 9.5;
    const innerRad = rad - 5;
    const isBand = y === 34 || y === 54 || y === 74 || y === 98 || y === 122;
    const outerR = isBand ? rad + 1.5 : rad;
    const col = isBand
      ? (isStone ? P.stoneCap : P.timberDarkFlat)
      : (isStone ? P.wallStone : (Math.floor(y / 3) % 2 === 0 ? P.shinglePrimary : P.shingleAlt));
    const rInt = Math.ceil(outerR);
    for (let dz = -rInt; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const od = octDist(dx, dz);
        if (od <= outerR && od >= innerRad) {
          clampBox(g, tcx + dx, y, tcz + dz, tcx + dx, y, tcz + dz, col);
        }
      }
    }
  }

  // Open archway connecting the octagonal windmill ground room into the North-East main barn
  g.clearBox(148, grade + 1, 84, 172, 48, 98);
  // Tower interior stone floor & central millstone drum
  clampBox(g, 140, grade, 96, 180, grade, 134, P.cobbleYard);
  clampBox(g, tcx - 8, grade + 1, tcz - 8, tcx + 8, grade + 12, tcz + 8, P.millstoneGrey);
  clampBox(g, tcx - 2, grade + 13, tcz - 2, tcx + 2, 130, tcz + 2, P.timberDarkFlat);

  // Recessed arched windmill tower windows on South, East, and West tower faces (y = 26..44, y = 84..98)
  for (const wy of [28, 86]) {
    g.clearBox(tcx - 4, wy, tcz + 20, tcx + 4, wy + 13, tcz + 33);
    clampBox(g, tcx - 3, wy + 1, tcz + 23, tcx + 3, wy + 12, tcz + 24, P.windowGlow, 'emissive_glass');
    clampBox(g, tcx - 5, wy - 2, tcz + 24, tcx + 5, wy - 1, tcz + 29, P.stoneCap);
    // East tower window
    g.clearBox(tcx + 20, wy, tcz - 4, tcx + 33, wy + 13, tcz + 4);
    clampBox(g, tcx + 23, wy + 1, tcz - 3, tcx + 24, wy + 12, tcz + 3, P.windowGlow, 'emissive_glass');
    clampBox(g, tcx + 24, wy - 2, tcz - 5, tcx + 29, wy - 1, tcz + 5, P.stoneCap);
  }

  // Cantilevered Octagonal Timber Windmill Gallery Balcony (y = 70..83, radius 30)
  for (let dz = -31; dz <= 31; dz += 1) {
    for (let dx = -31; dx <= 31; dx += 1) {
      const od = octDist(dx, dz);
      // Gallery deck slab (y = 71..72)
      if (od >= 23 && od <= 31) {
        clampBox(g, tcx + dx, 71, tcz + dz, tcx + dx, 72, tcz + dz, P.floorPlank);
      }
      // Gallery top handrail & balusters (y = 73..83)
      if (od >= 29.5 && od <= 31) {
        clampBox(g, tcx + dx, 82, tcz + dz, tcx + dx, 83, tcz + dz, P.timberLightFlat);
        if ((Math.abs(dx) + Math.abs(dz)) % 5 === 0) {
          clampBox(g, tcx + dx, 73, tcz + dz, tcx + dx, 81, tcz + dz, P.timberDarkFlat);
        }
      }
    }
  }
  // Diagonal timber gallery support brackets anchored into the octagonal stone tower (y = 60..71)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let s = 0; s <= 10; s += 1) {
      const rr = 23 + s * 0.7;
      const bx = Math.round(tcx + cosA * rr);
      const bz = Math.round(tcz + sinA * rr);
      clampBox(g, bx - 1, 61 + s, bz - 1, bx + 1, 62 + s, bz + 1, P.timberDarkFlat);
    }
  }

  // Domed Timber-Shingled Windmill Cap & Bronze Weathervane Spire (y = 125..158)
  for (let dy = 0; dy <= 25; dy += 1) {
    const t = dy / 25;
    const rad = Math.max(2, Math.round(22 * Math.cos(t * Math.PI * 0.48)));
    const col = dy % 3 === 0 ? P.shingleCap : P.shinglePrimary;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const od = octDist(dx, dz);
        if (od <= rad) {
          clampBox(g, tcx + dx, 125 + dy, tcz + dz, tcx + dx, 125 + dy, tcz + dz, col);
        }
      }
    }
  }
  clampBox(g, tcx - 1, 150, tcz - 1, tcx + 1, 157, tcz + 1, P.bronze, 'forged_metal');
  clampBox(g, tcx - 4, 155, tcz, tcx + 4, 156, tcz, P.bronze, 'forged_metal');

  // Four Diagonal Wooden Lattice Sail Arms (centered at x = 160, y = 135, z = 143)
  const hubX = tcx;
  const hubY = 135;
  const hubZ = 143;
  // Horizontal iron-bound windshaft projecting southward from windmill cap
  clampBox(g, hubX - 3, hubY - 3, tcz + 12, hubX + 3, hubY + 3, hubZ + 3, P.timberDarkFlat);
  clampBox(g, hubX - 4, hubY - 4, hubZ - 1, hubX + 4, hubY + 4, hubZ + 4, P.iron, 'forged_metal');

  const sailAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  const sailLen = 68; // 4.25m per arm -> 8.5m rotor diameter!
  for (const ang of sailAngles) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    // Perpendicular vector for lattice sail width (12 voxels wide)
    const perpX = -sinA;
    const perpY = cosA;
    // Main heavy wooden sail stock along the full arm
    for (let r = 3; r <= sailLen; r += 1) {
      const sx = Math.round(hubX + cosA * r);
      const sy = Math.round(hubY + sinA * r);
      clampBox(g, sx - 1, sy - 1, hubZ, sx + 1, sy + 1, hubZ + 2, P.timberDarkFlat);
      // Outer parallel sail lattice hem bar (offset by 11 voxels along perp)
      if (r >= 14) {
        const lx = Math.round(hubX + cosA * r + perpX * 11);
        const ly = Math.round(hubY + sinA * r + perpY * 11);
        clampBox(g, lx, ly, hubZ + 1, lx + 1, ly + 1, hubZ + 1, P.timberLightFlat);
        // Mid lattice runner bar
        const mx = Math.round(hubX + cosA * r + perpX * 5.5);
        const my = Math.round(hubY + sinA * r + perpY * 5.5);
        clampBox(g, mx, my, hubZ + 1, mx, my, hubZ + 1, P.timberMidFlat);
      }
    }
    // Transverse wooden sail lattice rungs every 6 voxels along the arm
    for (let r = 14; r <= sailLen; r += 6) {
      for (let w = 0; w <= 11; w += 1) {
        const rx = Math.round(hubX + cosA * r + perpX * w);
        const ry = Math.round(hubY + sinA * r + perpY * w);
        clampBox(g, rx, ry, hubZ + 1, rx, ry, hubZ + 1, P.timberLightFlat);
      }
    }
    // Canvas sailcloth (`clothParts`) rigged over each wooden lattice arm
    const midR = 41;
    const clothX = hubX + cosA * midR + perpX * 5.5;
    const clothY = hubY + sinA * midR + perpY * 5.5;
    clothSpecs.push({
      pos: [clothX, clothY, hubZ + 2.6],
      size: [r3(52 * VOXEL_SIZE), r3(10 * VOXEL_SIZE)],
      rotation: [0, 0, ang],
      tint: P.sailCanvas,
      pin: 'top',
      amplitude: 0.045,
    });
  }

  // =========================================================================
  // 4. FOUR-SIDE ARCHITECTURAL RELIEF ON L-WING GRANARY BARN
  // =========================================================================
  const fFrontWing = wallFrame(g, 'front', d);
  const fFrontMain = wallFrame(g, 'front', MAIN_Z1);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRightMain = wallFrame(g, 'right', b);
  const fRightWing = wallFrame(g, 'right', WING_X1);

  // Horizontal plinth caps, jetty beams, eaves brackets, and corner quoins on all barn facades
  for (const [stamp, u0, u1] of [
    [fFrontWing, a, WING_X1],
    [fFrontMain, WING_X1, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRightMain, c, MAIN_Z1],
    [fRightWing, MAIN_Z1, d],
  ]) {
    stamp(u0, grade, 1, u1, grade + 2, 2, P.plinthDark);
    stamp(u0, grade + 3, 1, u1, grade + 4, 3, P.stoneCap);
    stamp(u0, 55, 1, u1, 56, 3, P.stoneCap);
    stamp(u0, 57, 1, u1, 59, 4, P.timberDarkFlat);
    stamp(u0, 94, 1, u1, 98, 3, P.timberDarkFlat);
    for (let u = u0 + 4; u <= u1 - 4; u += 8) {
      stamp(u - 1, 90, 1, u + 1, 93, 3, P.timberMidFlat);
      stamp(u - 1, 94, 3, u + 1, 97, 5, P.timberDarkFlat);
    }
    addCornerQuoins(stamp, u0, 1, grade + 6, 53, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 53, P);
    stamp(u0, 59, 1, u0 + 3, 94, 3, P.timberDarkFlat);
    stamp(u1 - 3, 59, 1, u1, 94, 3, P.timberDarkFlat);
  }

  // --- FRONT L-WING (z = 148): Loading dock doorway, loft hoist door & jib boom ---
  for (const px of [34, 47, 81, 94]) {
    steppedPier(fFrontWing, { center: px, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
  }
  g.clearBox(50, grade + 1, d - 6, 77, 50, d + 6);
  archRing(fFrontWing, {
    center: 64,
    spring: 36,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  // 2F Loft Hoist Doorway & projecting timber hoist jib beam (x = 64, y = 90, z = 148..164)
  g.clearBox(53, FLOOR2_Y + 1, d - 6, 74, 87, d + 4);
  fFrontWing(50, FLOOR2_Y + 1, -1, 52, 88, 3, P.timberDarkFlat);
  fFrontWing(75, FLOOR2_Y + 1, -1, 77, 88, 3, P.timberDarkFlat);
  fFrontWing(43, FLOOR2_Y + 2, 2, 49, 86, 3, P.shutterOlive);
  fFrontWing(78, FLOOR2_Y + 2, 2, 84, 86, 3, P.shutterOlive);
  addHalfTimberBay(fFrontWing, 28, 48, 60, 93, P);
  addHalfTimberBay(fFrontWing, 80, 100, 60, 93, P);
  clampBox(g, 62, 89, d, 66, 91, 164, P.timberDarkFlat);
  for (let s = 0; s <= 10; s += 1) {
    clampBox(g, 63, 79 + s, d + 1 + s, 65, 81 + s, d + 2 + s, P.timberMidFlat);
  }
  clampBox(g, 64, 72, 162, 64, 88, 162, P.sackRope);
  clampBox(g, 63, 70, 161, 65, 72, 163, P.bronze, 'forged_metal');

  // Grounded Timber Loading Dock in front of L-Wing (x = 32..96, z = 149..164, y = 0..10)
  clampBox(g, 32, 0, d + 1, 96, 8, 163, P.plinthDark);
  clampBox(g, 32, 8, d + 1, 96, grade, 164, P.floorPlank);
  // Wide stepped wooden loading stairs reaching z = 169
  clampBox(g, 52, 0, 165, 76, 6, 167, P.timberMidFlat);
  clampBox(g, 52, 0, 168, 76, 3, 170, P.timberMidFlat);
  // Porch awning canopy posts & sloped shingle roof over loading dock
  for (const postX of [34, 50, 78, 94]) {
    clampBox(g, postX - 1, grade + 1, 161, postX + 1, 52, 163, P.timberDarkFlat);
  }
  for (let z = d; z <= 166; z += 1) {
    const t = (z - d) / (166 - d);
    const h = Math.round(59 - t * 8);
    clampBox(g, 30, h - 1, z, 98, h, z, z % 3 === 0 ? P.shinglePrimary : P.shingleAlt);
  }
  addFarmLantern(g, 50, 50, 162, P.bronze, P.iron, P.lanternGlow);
  addFarmLantern(g, 78, 50, 162, P.bronze, P.iron, P.lanternGlow);

  // --- FRONT MAIN BARN COURTYARD FACE (z = 94, x = 104..194) ---
  g.clearBox(112, grade + 1, MAIN_Z1 - 6, 133, 48, MAIN_Z1 + 6);
  archRing(fFrontMain, {
    center: 123,
    spring: 36,
    radius: 11,
    thickness: 3,
    depth: 4,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  addFarmWindowBay(g, fFrontMain, 'front', MAIN_Z1, 123, 66, 7, 19, P, glassSpecs);
  addHalfTimberBay(fFrontMain, 106, 136, 60, 93, P);

  // --- INNER COURTYARD WING FACE (x = 104, z = 94..148) ---
  steppedPier(fRightWing, { center: 106, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
  steppedPier(fRightWing, { center: 138, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
  addFarmWindowBay(g, fRightWing, 'right', WING_X1, 122, 22, 7, 22, P, glassSpecs);
  addFarmWindowBay(g, fRightWing, 'right', WING_X1, 122, 66, 7, 19, P, glassSpecs);
  addHalfTimberBay(fRightWing, 98, 144, 60, 93, P);

  // --- REAR (NORTH) FACADE (z = 20, x = 24..194) ---
  for (const px of [34, 72, 110, 148, 184]) {
    steppedPier(fRear, { center: px, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
  }
  for (const wx of [53, 91, 129, 166]) {
    addFarmWindowBay(g, fRear, 'rear', c, wx, 22, 7, 22, P, glassSpecs);
    addFarmWindowBay(g, fRear, 'rear', c, wx, 66, 7, 19, P, glassSpecs);
  }
  for (const [u0, u1] of [[28, 70], [74, 108], [112, 146], [150, 190]]) {
    addHalfTimberBay(fRear, u0, u1, 60, 93, P);
  }

  // --- LEFT (WEST) FACADE (x = 24, z = 20..148) ---
  for (const pz of [30, 68, 104, 138]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
  }
  for (const wz of [49, 86, 121]) {
    addFarmWindowBay(g, fLeft, 'left', a, wz, 22, 7, 22, P, glassSpecs);
    addFarmWindowBay(g, fLeft, 'left', a, wz, 66, 7, 19, P, glassSpecs);
  }
  for (const [u0, u1] of [[24, 66], [70, 102], [106, 144]]) {
    addHalfTimberBay(fLeft, u0, u1, 60, 93, P);
  }

  // --- RIGHT (EAST) MAIN BARN FACADE (x = 194, z = 20..94) ---
  for (const pz of [32, 62, 86]) {
    steppedPier(fRightMain, { center: pz, base: grade, spring: 55, half: 3, stone: P.stoneQuoin, trim: P.stoneCap });
  }
  for (const wz of [47, 74]) {
    addFarmWindowBay(g, fRightMain, 'right', b, wz, 22, 6, 22, P, glassSpecs);
    addFarmWindowBay(g, fRightMain, 'right', b, wz, 66, 6, 19, P, glassSpecs);
  }
  addHalfTimberBay(fRightMain, 24, 60, 60, 93, P);
  addHalfTimberBay(fRightMain, 64, 90, 60, 93, P);

  // =========================================================================
  // 5. INTERSECTING PITCHED TIMBER SHINGLE ROOFS ON L-WING BARN (y = 98..134)
  // =========================================================================
  const over = 9;
  // Main North-East Wing Gable Roof (ridge along X at z = 57)
  const mrcz = Math.round((c + MAIN_Z1) * 0.5); // 57
  const mHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 46
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mrcz) / mHalfZ;
    if (v > 1.02) continue;
    const h = plate + Math.round(35 * Math.max(0, 1 - v));
    const alt = Math.floor(Math.abs(z - mrcz) / 3) % 2;
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + alt, z, alt ? P.shinglePrimary : P.shingleAlt);
    // West & East gable pediment infill
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 2, h - 1, z, P.plasterWarm);
      clampBox(g, b - 2, plate, z, b, h - 1, z, P.plasterWarm);
    }
  }
  clampBox(g, a - over, 133, mrcz - 2, b + over, 135, mrcz + 2, P.timberDarkFlat);

  // South-West L-Wing Intersecting Gable Roof (ridge along Z at x = 64)
  const wrcx = Math.round((a + WING_X1) * 0.5); // 64
  const wHalfX = (WING_X1 - a) * 0.5 + over; // 49
  for (let x = a - over; x <= WING_X1 + over; x += 1) {
    const u = Math.abs(x - wrcx) / wHalfX;
    if (u > 1.02) continue;
    const h = plate + Math.round(33 * Math.max(0, 1 - u));
    const alt = Math.floor(Math.abs(x - wrcx) / 3) % 2;
    clampBox(g, x, Math.max(plate, h - 2), mrcz, x, h + alt, d + over, alt ? P.shinglePrimary : P.shingleAlt);
    if (x >= a && x <= WING_X1) {
      clampBox(g, x, plate, d - 2, x, h - 1, d, P.plasterWarm);
    }
  }
  clampBox(g, wrcx - 2, 131, mrcz, wrcx + 2, 133, d + over, P.timberDarkFlat);

  // =========================================================================
  // 6. GOLDEN WHEAT SHEAVES, GRAIN SACKS & MILLSTONE YARD PROPS
  // =========================================================================
  // Golden wheat sheaves clustered around the loading dock & cobblestone courtyard
  for (const [wx, wy, wz] of [
    [38, grade + 1, 155],
    [45, grade + 1, 157],
    [84, grade + 1, 156],
    [91, grade + 1, 154],
    [114, 9, 136],
    [122, 9, 138],
  ]) {
    addWheatSheaf(g, wx, wy, wz, P);
  }
  // Spare carved granite millstones leaning in the cobblestone millstone yard (x = 112..130, z = 116)
  for (const mx of [115, 126]) {
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const r = Math.hypot(dy, dz);
        if (r >= 2 && r <= 6.2) {
          clampBox(g, mx, 15 + dy, 118 + dz, mx + 2, 15 + dy, 118 + dz, P.millstoneGrey);
        }
      }
    }
  }
  // Stacked linen grain sacks on loading dock
  for (const [sx, sy, sz] of [
    [39, grade + 1, 151],
    [88, grade + 1, 151],
    [112, 9, 102],
  ]) {
    clampBox(g, sx - 3, sy, sz - 3, sx + 3, sy + 6, sz + 3, P.sackLinen);
    clampBox(g, sx - 2, sy + 4, sz - 3, sx + 2, sy + 4, sz + 3, P.sackRope);
  }

  // Farmstead harvest banner hanging from L-wing hoist beam
  clothSpecs.push({
    pos: [64, 83, 165],
    size: [0.54, 1.08],
    rotation: [0, 0, 0],
    tint: P.sailTrim,
    pin: 'top',
    amplitude: 0.055,
  });

  // Re-assert clear doorways
  g.clearBox(50, grade + 1, d - 6, 77, 50, d + 6);
  g.clearBox(53, FLOOR2_Y + 1, d - 6, 74, 87, d + 4);
  g.clearBox(112, grade + 1, MAIN_Z1 - 6, 133, 48, MAIN_Z1 + 6);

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
        phase: r3(idx * 0.79),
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.7813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3387,"y":0,"z":-0.0047},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3387,"y":0,"z":-0.7547},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3387,"y":0,"z":-0.0047},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.3387,"y":0,"z":1.2028},"yaw":3.1416},"contactLocal":{"position":{"x":1.3387,"y":0,"z":0.4528},"yaw":3.1416},"exitLocal":{"position":{"x":1.3387,"y":0,"z":1.2028},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3387,"y":0,"z":-0.2056},"yaw":3.1416},"contactLocal":{"position":{"x":1.3387,"y":0,"z":-0.9056},"yaw":3.1416},"exitLocal":{"position":{"x":1.3387,"y":0,"z":-0.2056},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.8813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3387,0,-0.7547],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.3387,0,0.4528]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3387,0,-0.9056],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13.55,12.8,10.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.7132,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.3256,"z":0,"hx":2.5194,"hz":3.8238,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.5594,"z":0,"hx":2.2856,"hz":3.8238,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.0659,0,0],[1.4166,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.3256,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.5594,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.7132,"z":0,"hx":2.1318,"hz":3.8238,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.1718,"z":0,"hx":2.6732,"hz":3.8238,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.6473,0,0],[0.8352,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.7132,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.1718,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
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
