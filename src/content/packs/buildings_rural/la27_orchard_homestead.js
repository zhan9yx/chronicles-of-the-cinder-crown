/**
 * @file src/content/packs/buildings_rural/la27_orchard_homestead.js
 * Skill 15 Mastercraft standalone building module for LA27 Buildings Rural (Seat 5):
 * `c1_rural_orchard_cider_courtyard_homestead`
 * (晴野果园酿酒三合院农舍 / Sunlit Orchard Cider Press Courtyard Homestead).
 *
 * Three-wing U-shaped sunlit orchard courtyard homestead:
 * - Grounded rusticated limestone plinth at y = 0 supporting a two-story north farmhouse
 *   wing, a west timber-framed cider-press porch wing, an east barrel-cellar barn wing,
 *   and a south wall with a recessed wooden arched courtyard gateway.
 * - Warm limestone ashlar lower walls, half-timbered oak-and-plaster upper framing with
 *   diagonal braces, stepped corner piers, terracotta drip stringcourses, shuttered
 *   farmhouse windows (`glassPanes`), and pitched terracotta-tile roofs.
 * - Timber-framed cider-press porch housing an oak screw press with iron spindle and
 *   stacked iron-hooped cider barrels and apple crates; sunlit courtyard trellised vine
 *   pergola laden with red and gold apples; cloth harvest shade awnings (`clothParts`);
 *   hollow-flue hearth chimney (`interiorMeta.flueChannels`); and walkable courtyard and
 *   farmhouse interiors (`interiorMeta.rooms`).
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_rural_orchard_cider_courtyard_homestead';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 216; // 13.5m
const DIM_Y = 148; // 9.25m
const DIM_Z = 192; // 12.0m

export const facadePlan = Object.freeze({
  a: 14,
  b: 201,
  c: 14,
  d: 177,
  grade: 10,
  plate: 96,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 56; // 3.5m (slab y = 54..56)
const PLATE_Y = facadePlan.plate; // 96 -> 6.0m
const NORTH_D = 88; // South wall of main north farmhouse wing
const WEST_B = 68; // East courtyard edge of west cider-press wing
const EAST_A = 147; // West courtyard edge of east barn wing
const CHIMNEY_TOP_Y = 141; // 8.8125m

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
      id: 'sunlit_orchard_courtyard',
      name: '晴野果园压榨中庭',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: WEST_B + 1, x1: EAST_A - 1, y0: FLOOR1_Y + 1, y1: 64, z0: NORTH_D + 1, z1: 168 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'west_cider_press_porch',
      name: '西翼木构果酒压榨廊',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: WEST_B, y0: FLOOR1_Y + 1, y1: 58, z0: NORTH_D + 1, z1: 171 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'north_farmhouse_ground_hall',
      name: '北翼正房一楼酿酒厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 195, y0: FLOOR1_Y + 1, y1: FLOOR2_Y - 3, z0: 20, z1: NORTH_D - 6 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'north_farmhouse_upper_loft',
      name: '北翼二楼果干起居阁楼',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 20, x1: 195, y0: FLOOR2_Y + 1, y1: PLATE_Y - 2, z0: 20, z1: NORTH_D - 6 }),
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_arched_courtyard_gateway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(36 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 90, x1: 125, y0: FLOOR1_Y + 1, y1: 54, z0: 168, z1: 180 }),
    }),
    Object.freeze({
      id: 'main_farmhouse_courtyard_door',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(28 * VOXEL_SIZE),
      clearHeightMeters: r3(40 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 94, x1: 121, y0: FLOOR1_Y + 1, y1: 50, z0: NORTH_D - 6, z1: NORTH_D + 4 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_farmhouse_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 46, x1: 64, y0: FLOOR1_Y + 1, y1: 34, z0: 18, z1: 32 }),
      boundsVoxels: Object.freeze({ x0: 52, x1: 58, y0: 16, y1: CHIMNEY_TOP_Y, z0: 12, z1: 18 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晴野果园酿酒三合院农舍',
  nameZh: '晴野果园酿酒三合院农舍',
  nameEn: 'Sunlit Orchard Cider Press Courtyard Homestead',
  lore: '环抱苹果压榨前院的三合院富庶农舍，四壁满饰半木交叉斜撑、百叶凹窗与藤蔓花箱，院墙角落成排陈列铁箍橡木果酒桶、货箱与歇脚木长凳。',
  category: 'building',
  archetype: 'ArchitecturalMassingAndDecayBase',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: r3(208 * VOXEL_SIZE),
  footprintD: r3(184 * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(CHIMNEY_TOP_Y * VOXEL_SIZE),
  roofStyle: 'u_wing_terracotta_gable',
  massingTopology: 'courtyard_compound',
  signatureFeature: 'timber_cider_press_porch_and_orchard_vine_pergola',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['rural', 'homestead', 'orchard', 'cider_press', 'courtyard', 'morningstar']),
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

function coarsePaint(kind, base, step = 12) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step + 1, Math.floor(y / step) * step + 1, Math.floor(z / step) * step + 1);
}

// Shuttered farmhouse window with recessed warm glazing, mullions, sill & olive-green shutters
function addFarmhouseWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Warm recessed glazing & dark oak mullions
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_lamp');
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -2, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -2, P.timberDarkFlat);
  }

  // Limestone jambs, terracotta sill + flowerbox, and timber lintel
  stamp(u0 - 2, vBase, -1, u0, v1, 2, P.limestoneQuoin);
  stamp(u1, vBase, -1, u1 + 2, v1, 2, P.limestoneQuoin);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.terracottaFlat);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat);
  stamp(u0 - 4, v1 + 3, 0, u1 + 4, v1 + 3, 2, P.terracottaFlat);

  // Flanking louvered orchard-green wooden shutters
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterGreen);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterGreen);
    for (let lv = vBase + 2; lv <= v1 - 2; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterGreen);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.ironDark, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.ironDark, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffe4a0,
  });
}

// Iron-hooped oak cider barrel
function addCiderBarrel(g, cx, baseY, cz, P) {
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 10, cz + 3, P.oakBarrel);
  clampBox(g, cx - 4, baseY + 2, cz - 3, cx + 4, baseY + 8, cz + 3, P.oakBarrel);
  clampBox(g, cx - 3, baseY + 2, cz - 4, cx + 3, baseY + 8, cz + 4, P.oakBarrel);
  // Forged-iron barrel hoops
  for (const hy of [baseY + 2, baseY + 8]) {
    clampBox(g, cx - 4, hy, cz - 4, cx + 4, hy, cz + 4, P.ironDark, 'forged_metal');
  }
  // Brass tap spigot on top rim
  clampBox(g, cx, baseY + 11, cz, cx, baseY + 11, cz, P.brassMid, 'forged_metal');
}

// Wooden harvest crate overflowing with red and gold orchard apples
function addAppleCrate(g, x0, baseY, z0, P) {
  clampBox(g, x0, baseY, z0, x0 + 9, baseY + 6, z0 + 7, P.timberPlank);
  clampBox(g, x0, baseY + 1, z0, x0 + 9, baseY + 1, z0 + 7, P.timberMidFlat);
  clampBox(g, x0, baseY + 5, z0, x0 + 9, baseY + 5, z0 + 7, P.timberMidFlat);
  // Mound of red and gold apples inside top of crate
  clampBox(g, x0 + 1, baseY + 6, z0 + 1, x0 + 4, baseY + 7, z0 + 4, P.appleRed);
  clampBox(g, x0 + 5, baseY + 6, z0 + 2, x0 + 8, baseY + 8, z0 + 6, P.appleGold);
  clampBox(g, x0 + 2, baseY + 7, z0 + 4, x0 + 5, baseY + 8, z0 + 6, P.appleRed);
}

// Terracotta drip-course belt moulding
function addTerracottaBelt(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.limestoneQuoin);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.terracottaFlat);
  stamp(u0, y + 4, 1, u1, y + 4, 2, P.terracottaDark);
}

function __arch46OrigBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x676157, 14),
    plinthStone: coarsePaint('ashlar', 0x857d70, 14),
    cobbleYard: coarsePaint('ashlar', 0x9c9484, 14),
    cobbleAlt: coarsePaint('ashlar', 0x8c8475, 14),
    limestoneWall: coarsePaint('ashlar', 0xdcd1bc, 16),
    plasterWarm: coarsePaint('plaster', 0xf0e7d4, 16),
    limestoneQuoin: 0xbcb099,
    mortarJoint: 0x766e60,
    terracottaFlat: 0xc26140,
    terracottaDark: 0x96452b,
    roofTile: 0xb35536,
    roofTileAlt: 0xc96947,
    timberDarkFlat: 0x4b3320,
    timberMidFlat: 0x734e30,
    timberPlank: coarsePaint('timber', 0x966c42, 14),
    oakBarrel: 0x805632,
    shutterGreen: 0x456b46,
    shutterDark: 0x2c472d,
    foliageDark: 0x386a34,
    foliageLight: 0x5c944c,
    appleRed: 0xd63c38,
    appleGold: 0xefc044,
    ironDark: 0x2f353d,
    brassMid: 0xc99640,
    windowGlow: 0xffd982,
    lanternGlow: 0xffe49e,
    awningCream: 0xf4ecda,
    awningOchre: 0xc97b38,
    awningOlive: 0x4c7248,
    brickChimney: coarsePaint('tile', 0xa2523c, 12),
    ashBed: 0x6f6a63,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED LIMESTONE PLINTH, COURTYARD PAVING & ENTRY STEPS (y = 0..10)
  // =========================================================================
  // Broad solid grounded stone foundation apron across x = 4..211, z = 4..183
  clampBox(g, 4, 0, 4, 211, 4, 183, P.plinthDark);
  clampBox(g, 10, 5, 10, 205, grade, 180, P.plinthStone);

  // Sunlit central courtyard flagstone paving (x = 68..147, z = 88..170, y = 10)
  for (let z = NORTH_D; z <= 168; z += 12) {
    for (let x = WEST_B; x <= EAST_A; x += 12) {
      const alt = ((Math.floor(x / 12) + Math.floor(z / 12)) % 2) === 0;
      clampBox(g, x, grade, z, Math.min(EAST_A, x + 11), grade, Math.min(168, z + 11), alt ? P.cobbleYard : P.cobbleAlt);
    }
  }

  // South courtyard gateway entrance stairs descending cleanly to y = 0 (z = 178..187)
  clampBox(g, 86, 0, 178, 129, 8, 181, P.plinthStone);
  clampBox(g, 88, 0, 182, 127, 5, 184, P.cobbleYard);
  clampBox(g, 90, 0, 185, 125, 3, 187, P.cobbleYard);
  for (const sx of [82, 129]) {
    clampBox(g, sx, 4, 178, sx + 4, 16, 185, P.limestoneQuoin);
    clampBox(g, sx + 1, 17, 181, sx + 3, 19, 183, P.terracottaFlat);
  }

  // =========================================================================
  // 2. THREE-WING U-SHAPED HOMESTEAD MASSING (NORTH, WEST, EAST + SOUTH GATE)
  // =========================================================================
  // A. North Main 2-Story Farmhouse Wing (x = 14..201, z = 14..88, y = 10..96)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, NORTH_D, P.limestoneWall);
  clampBox(g, a, FLOOR2_Y, c, b, plate, NORTH_D, P.plasterWarm);
  // Carve walkable 1F & 2F north farmhouse interiors
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, NORTH_D - 6);
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 2, NORTH_D - 6);
  // Timber floors & ceiling beams
  clampBox(g, a + 6, grade, c + 6, b - 6, grade, NORTH_D - 6, P.timberPlank);
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, NORTH_D - 6, P.timberPlank);
  for (let bx = a + 20; bx <= b - 20; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, NORTH_D - 6, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, NORTH_D - 6, P.timberDarkFlat);
  }

  // B. West Timber-Framed Cider-Press Porch Wing (x = 14..68, z = 88..177, y = 10..62)
  // Solid outer west & south stone walls, open timber colonnade facing east into the courtyard!
  clampBox(g, a, grade, NORTH_D, a + 5, 62, d, P.limestoneWall);
  clampBox(g, a, grade, d - 5, WEST_B, 62, d, P.limestoneWall);
  // Heavy oak porch colonnade posts along east courtyard edge (x = WEST_B - 2..WEST_B)
  clampBox(g, a, 58, NORTH_D, WEST_B, 62, d, P.timberDarkFlat);
  g.clearBox(a + 6, 58, NORTH_D + 2, WEST_B - 4, 61, d - 6);
  for (const pz of [104, 128, 152, 174]) {
    clampBox(g, WEST_B - 3, grade + 1, pz - 2, WEST_B, grade + 5, pz + 2, P.limestoneQuoin);
    clampBox(g, WEST_B - 2, grade + 6, pz - 1, WEST_B, 58, pz + 1, P.timberDarkFlat);
    // Diagonal timber knee braces under porch plate
    strand(g, [[WEST_B - 1, 48, pz], [WEST_B - 1, 57, Math.min(d - 2, pz + 8)]], P.timberMidFlat, 0);
    strand(g, [[WEST_B - 1, 48, pz], [WEST_B - 1, 57, Math.max(NORTH_D + 2, pz - 8)]], P.timberMidFlat, 0);
  }

  // C. East Orchard Barn & Barrel-Cellar Wing (x = 147..201, z = 88..177, y = 10..66)
  clampBox(g, EAST_A, grade, NORTH_D, b, 46, d, P.limestoneWall);
  clampBox(g, EAST_A, 47, NORTH_D, b, 66, d, P.plasterWarm);
  g.clearBox(EAST_A + 6, grade + 1, NORTH_D + 2, b - 6, 62, d - 6);
  clampBox(g, EAST_A + 6, grade, NORTH_D + 2, b - 6, grade, d - 6, P.timberPlank);
  // Wide arched double barn portal opening from east wing onto courtyard (z = 116..144)
  g.clearBox(EAST_A - 2, grade + 1, 116, EAST_A + 7, 46, 144);
  const fEastInner = wallFrame(g, 'left', EAST_A);
  archRing(fEastInner, {
    center: 130,
    spring: 34,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });

  // D. South Courtyard Gateway Wall & Recessed Wooden Arched Portal (x = 68..147, z = 169..177)
  clampBox(g, WEST_B, grade, d - 8, EAST_A, 60, d, P.limestoneWall);
  // Carve recessed wooden arched gateway passage (clear x = 90..125, y = 11..54)
  g.clearBox(90, grade + 1, d - 10, 125, 54, d + 4);
  // Heavy oak recessed portal jambs & arched timber gate-frame leaves swung half-open inside
  clampBox(g, 87, grade + 1, d - 7, 89, 54, d - 1, P.timberDarkFlat);
  clampBox(g, 126, grade + 1, d - 7, 128, 54, d - 1, P.timberDarkFlat);
  clampBox(g, 88, grade + 1, d - 16, 90, 48, d - 7, P.timberMidFlat);
  clampBox(g, 125, grade + 1, d - 16, 127, 48, d - 7, P.timberMidFlat);
  for (const hy of [22, 40]) {
    clampBox(g, 88, hy, d - 15, 91, hy + 1, d - 8, P.ironDark, 'forged_metal');
    clampBox(g, 124, hy, d - 15, 127, hy + 1, d - 8, P.ironDark, 'forged_metal');
  }

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF, HALF-TIMBERING & SHUTTERED WINDOWS
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // --- REAR (NORTH) FACADE: Full 2-story farmhouse with piers, timber framing & windows ---
  addTerracottaBelt(fRear, a, b, grade + 3, P);
  addTerracottaBelt(fRear, a, b, FLOOR2_Y - 4, P);
  addTerracottaBelt(fRear, a, b, plate - 5, P);
  for (const px of [18, 46, 86, 128, 168, 197]) {
    steppedPier(fRear, { center: px, base: grade, spring: FLOOR2_Y - 4, half: 2, stone: P.limestoneQuoin, trim: P.terracottaFlat });
    steppedPier(fRear, { center: px, base: FLOOR2_Y + 1, spring: plate - 5, half: 2, stone: P.timberDarkFlat, trim: P.terracottaFlat });
  }
  for (const wx of [32, 107, 148, 182]) {
    addFarmhouseWindow(g, fRear, 'rear', c, wx, 24, 7, 20, P, glassSpecs);
    addFarmhouseWindow(g, fRear, 'rear', c, wx, 66, 7, 19, P, glassSpecs);
  }
  // Half-timbered diagonal braces on 2F rear bays
  for (const [x0, x1] of [[49, 83], [131, 165]]) {
    strand(g, [[x0, 62, c - 2], [x1, 88, c - 2]], P.timberMidFlat, 0);
    strand(g, [[x1, 62, c - 2], [x0, 88, c - 2]], P.timberMidFlat, 0);
  }

  // --- FRONT (SOUTH) FACADE: Gateway arch, flanking wing facades & upper 2F farmhouse ---
  addTerracottaBelt(fFront, a, WEST_B, grade + 3, P);
  addTerracottaBelt(fFront, a, WEST_B, 56, P);
  addTerracottaBelt(fFront, EAST_A, b, grade + 3, P);
  addTerracottaBelt(fFront, EAST_A, b, 45, P);
  addTerracottaBelt(fFront, EAST_A, b, 61, P);
  addTerracottaBelt(fFront, WEST_B, EAST_A, 55, P);
  for (const px of [18, 64, 84, 131, 151, 197]) {
    steppedPier(fFront, { center: px, base: grade, spring: 55, half: 2, stone: P.limestoneQuoin, trim: P.terracottaFlat });
  }
  archRing(fFront, {
    center: 108,
    spring: 38,
    radius: 18,
    thickness: 4,
    depth: 5,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  addFarmhouseWindow(g, fFront, 'front', d, 41, 24, 7, 20, P, glassSpecs);
  addFarmhouseWindow(g, fFront, 'front', d, 174, 24, 7, 20, P, glassSpecs);

  // Courtyard-facing south wall of North Main Farmhouse (z = NORTH_D)
  const fNorthCourt = wallFrame(g, 'front', NORTH_D);
  addTerracottaBelt(fNorthCourt, WEST_B, EAST_A, FLOOR2_Y - 4, P);
  addTerracottaBelt(fNorthCourt, a, b, plate - 5, P);
  // Main farmhouse doorway opening into courtyard (x = 94..121, y = 11..50)
  g.clearBox(94, grade + 1, NORTH_D - 6, 121, 50, NORTH_D + 4);
  archRing(fNorthCourt, {
    center: 108,
    spring: 38,
    radius: 14,
    thickness: 3,
    depth: 4,
    stone: P.limestoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  for (const wx of [42, 82, 108, 134, 174]) {
    addFarmhouseWindow(g, fNorthCourt, 'front', NORTH_D, wx, 66, 7, 19, P, glassSpecs);
  }

  // --- LEFT (WEST) FACADE: Full west wall (main house z = 14..88 + cider wing z = 88..177) ---
  addTerracottaBelt(fLeft, c, d, grade + 3, P);
  addTerracottaBelt(fLeft, c, d, FLOOR2_Y - 4, P);
  addTerracottaBelt(fLeft, c, NORTH_D, plate - 5, P);
  for (const pz of [18, 52, 86, 118, 148, 173]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: FLOOR2_Y - 4, half: 2, stone: P.limestoneQuoin, trim: P.terracottaFlat });
  }
  for (const pz of [18, 52, 84]) {
    steppedPier(fLeft, { center: pz, base: FLOOR2_Y + 1, spring: plate - 5, half: 2, stone: P.timberDarkFlat, trim: P.terracottaFlat });
  }
  for (const wz of [35, 69, 102, 133, 160]) {
    addFarmhouseWindow(g, fLeft, 'left', a, wz, 24, 6, 19, P, glassSpecs);
  }
  for (const wz of [35, 69]) {
    addFarmhouseWindow(g, fLeft, 'left', a, wz, 66, 6, 19, P, glassSpecs);
  }

  // --- RIGHT (EAST) FACADE: Full east wall (main house z = 14..88 + barn wing z = 88..177) ---
  addTerracottaBelt(fRight, c, d, grade + 3, P);
  addTerracottaBelt(fRight, c, d, FLOOR2_Y - 4, P);
  addTerracottaBelt(fRight, c, NORTH_D, plate - 5, P);
  for (const pz of [18, 52, 86, 118, 148, 173]) {
    steppedPier(fRight, { center: pz, base: grade, spring: FLOOR2_Y - 4, half: 2, stone: P.limestoneQuoin, trim: P.terracottaFlat });
  }
  for (const pz of [18, 52, 84]) {
    steppedPier(fRight, { center: pz, base: FLOOR2_Y + 1, spring: plate - 5, half: 2, stone: P.timberDarkFlat, trim: P.terracottaFlat });
  }
  for (const wz of [35, 69, 102, 133, 160]) {
    addFarmhouseWindow(g, fRight, 'right', b, wz, 24, 6, 19, P, glassSpecs);
  }
  for (const wz of [35, 69]) {
    addFarmhouseWindow(g, fRight, 'right', b, wz, 66, 6, 19, P, glassSpecs);
  }

  // =========================================================================
  // 4. OAK CIDER SCREW PRESS, BARRELS, APPLE CRATES & VINE PERGOLA
  // =========================================================================
  // Heavy oak cider screw press inside West Porch Wing (x = 30..54, z = 114..138, y = 11..46)
  clampBox(g, 32, grade + 1, 118, 52, grade + 8, 134, P.timberMidFlat);
  // Slatted round-ish oak fruit-pulp basket & pressing platen
  clampBox(g, 36, grade + 9, 121, 48, grade + 20, 131, P.oakBarrel);
  clampBox(g, 35, grade + 12, 120, 49, grade + 13, 132, P.ironDark, 'forged_metal');
  clampBox(g, 35, grade + 17, 120, 49, grade + 18, 132, P.ironDark, 'forged_metal');
  // Twin vertical press-frame posts & overhead oak crosshead beam
  clampBox(g, 31, grade + 1, 124, 34, 44, 128, P.timberDarkFlat);
  clampBox(g, 50, grade + 1, 124, 53, 44, 128, P.timberDarkFlat);
  clampBox(g, 30, 41, 123, 54, 46, 129, P.timberDarkFlat);
  // Forged-iron vertical screw spindle & turning lever bar
  clampBox(g, 41, grade + 21, 125, 43, 50, 127, P.ironDark, 'forged_metal');
  clampBox(g, 34, 36, 125, 50, 38, 127, P.brassMid, 'forged_metal');

  // Stacked iron-hooped oak cider barrels & apple crates in West Porch & Courtyard corners
  for (const [bx, by, bz] of [
    [28, grade + 1, 98],
    [38, grade + 1, 98],
    [33, grade + 12, 98],
    [28, grade + 1, 150],
    [38, grade + 1, 150],
    [138, grade + 1, 102],
    [138, grade + 1, 156],
  ]) {
    addCiderBarrel(g, bx, by, bz, P);
  }
  for (const [cx0, cy0, cz0] of [
    [46, grade + 1, 152],
    [72, grade + 1, 156],
    [130, grade + 1, 118],
    [130, grade + 1, 140],
  ]) {
    addAppleCrate(g, cx0, cy0, cz0, P);
  }

  // Trellised orchard vine pergola spanning the courtyard with red & gold apples (x = 72..142, z = 104..148)
  for (const px of [76, 138]) {
    for (const pz of [108, 144]) {
      clampBox(g, px - 1, grade + 1, pz - 1, px + 1, 44, pz + 1, P.timberDarkFlat);
    }
    clampBox(g, px - 1, 44, 106, px + 1, 46, 146, P.timberMidFlat);
  }
  for (let pz = 108; pz <= 144; pz += 9) {
    clampBox(g, 75, 46, pz, 139, 47, pz + 1, P.timberMidFlat);
  }
  // Draped orchard vine canopy & clusters of red/gold apples hanging along the pergola rafters
  for (let vx = 78; vx <= 136; vx += 12) {
    for (let vz = 110; vz <= 142; vz += 16) {
      g.ellipsoid(vx, 49, vz, 6, 2.5, 6, P.foliageDark);
      g.ellipsoid(vx + 2, 50, vz + 2, 4, 2, 4, P.foliageLight);
      clampBox(g, vx - 2, 46, vz, vx - 1, 47, vz + 1, P.appleRed);
      clampBox(g, vx + 3, 46, vz + 2, vx + 4, 47, vz + 3, P.appleGold);
    }
  }

  // =========================================================================
  // 5. HOLLOW-FLUE FARMHOUSE HEARTH CHIMNEY (ZERO STATIC FIRE OR SMOKE!)
  // =========================================================================
  clampBox(g, 46, grade, 18, 64, 34, 32, P.brickChimney);
  g.clearBox(50, grade + 2, 22, 60, 26, 33);
  clampBox(g, 50, grade + 1, 22, 60, grade + 2, 30, P.ashBed);
  clampBox(g, 45, 34, 18, 65, 36, 33, P.limestoneQuoin);
  // Chimney stack rising through north wall & roof to y = 141
  clampBox(g, 49, 10, 9, 61, CHIMNEY_TOP_Y - 3, 21, P.brickChimney);
  clampBox(g, 47, CHIMNEY_TOP_Y - 3, 7, 63, CHIMNEY_TOP_Y - 1, 23, P.terracottaFlat);
  clampBox(g, 48, CHIMNEY_TOP_Y, 8, 62, CHIMNEY_TOP_Y, 22, P.limestoneQuoin);

  // =========================================================================
  // 6. TERRACOTTA-TILE ROOFS (NORTH MAIN WING, WEST/EAST WINGS, SOUTH GATE)
  // =========================================================================
  // A. North Main 2-Story Hipped-Gable Roof (x = 8..207, z = 8..94, y = 96..132)
  const over = 6;
  const ncx = (a + b) * 0.5;
  const ncz = (c + NORTH_D) * 0.5;
  const nHalfX = (b - a) * 0.5 + over;
  const nHalfZ = (NORTH_D - c) * 0.5 + over;
  for (let z = c - over; z <= NORTH_D + over; z += 1) {
    for (let x = a - over; x <= b + over; x += 1) {
      const u = Math.abs(x - ncx) / nHalfX;
      const v = Math.abs(z - ncz) / nHalfZ;
      const hipT = Math.max(v, Math.max(0, (u - 0.58) / 0.42));
      const h = plate + Math.round(34 * Math.max(0, 1 - hipT));
      const rib = Math.floor(x / 10) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h + rib, z, rib ? P.roofTile : P.roofTileAlt);
    }
  }
  clampBox(g, 56, plate + 34, ncz - 2, 160, plate + 36, ncz + 2, P.terracottaDark);

  // B. West Cider-Press Wing Pitched Roof (x = 8..74, z = 86..182, y = 62..84)
  const wcx = (a + WEST_B) * 0.5;
  const wHalfX = (WEST_B - a) * 0.5 + 6;
  for (let z = NORTH_D - 2; z <= d + 5; z += 1) {
    for (let x = a - 6; x <= WEST_B + 6; x += 1) {
      const u = Math.abs(x - wcx) / wHalfX;
      const h = 62 + Math.round(22 * Math.max(0, 1 - u));
      const rib = Math.floor(z / 10) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(62, h - 2), z, x, h + rib, z, rib ? P.roofTile : P.roofTileAlt);
    }
  }
  // West wing south gable infill
  for (let x = a; x <= WEST_B; x += 1) {
    const u = Math.abs(x - wcx) / wHalfX;
    const h = 62 + Math.round(22 * Math.max(0, 1 - u));
    clampBox(g, x, 62, d - 5, x, h - 1, d, P.plasterWarm);
  }

  // C. East Barn Wing Pitched Roof (x = 141..207, z = 86..182, y = 66..88)
  const ecx = (EAST_A + b) * 0.5;
  const eHalfX = (b - EAST_A) * 0.5 + 6;
  for (let z = NORTH_D - 2; z <= d + 5; z += 1) {
    for (let x = EAST_A - 6; x <= b + 6; x += 1) {
      const u = Math.abs(x - ecx) / eHalfX;
      const h = 66 + Math.round(22 * Math.max(0, 1 - u));
      const rib = Math.floor(z / 10) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(66, h - 2), z, x, h + rib, z, rib ? P.roofTile : P.roofTileAlt);
    }
  }
  // East wing south gable infill
  for (let x = EAST_A; x <= b; x += 1) {
    const u = Math.abs(x - ecx) / eHalfX;
    const h = 66 + Math.round(22 * Math.max(0, 1 - u));
    clampBox(g, x, 66, d - 5, x, h - 1, d, P.plasterWarm);
  }

  // D. South Arched Gateway Pitched Rooflet (x = 70..145, z = 164..182, y = 60..76)
  const gcz = d - 4;
  for (let z = d - 13; z <= d + 5; z += 1) {
    const v = Math.abs(z - gcz) / 9;
    const h = 60 + Math.round(15 * Math.max(0, 1 - v));
    for (let x = WEST_B + 2; x <= EAST_A - 2; x += 1) {
      const rib = Math.floor(x / 10) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(60, h - 2), z, x, h + rib, z, rib ? P.roofTile : P.roofTileAlt);
    }
  }
  clampBox(g, WEST_B + 2, 75, gcz - 1, EAST_A - 2, 76, gcz + 1, P.terracottaDark);

  // =========================================================================
  // 7. CLOTH HARVEST SHADE AWNINGS (`clothParts`) & RE-ASSERT OPENINGS
  // =========================================================================
  // Harvest shade awnings along the West Cider-Press Porch courtyard eave
  for (const [az, idx] of [[108, 0], [130, 1], [152, 2]]) {
    clothSpecs.push({
      pos: [WEST_B + 5.5, 56, az],
      size: [1.35, 0.78],
      rotation: [0, Math.PI * 0.5, -0.36],
      tint: idx % 2 === 0 ? P.awningOchre : P.awningCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  // Harvest shade awning above south front gateway windows
  clothSpecs.push({
    pos: [41, 47, d + 4.8],
    size: [1.32, 0.66],
    rotation: [0.38, 0, 0],
    tint: P.awningOlive,
    pin: 'top',
    amplitude: 0.04,
  });
  clothSpecs.push({
    pos: [174, 47, d + 4.8],
    size: [1.32, 0.66],
    rotation: [0.38, 0, 0],
    tint: P.awningOchre,
    pin: 'top',
    amplitude: 0.04,
  });

  // Re-assert clear south gateway, main farmhouse door, and TRUE HOLLOW CHIMNEY FLUE
  g.clearBox(90, grade + 1, d - 10, 125, 54, d + 4);
  g.clearBox(94, grade + 1, NORTH_D - 6, 121, 50, NORTH_D + 4);
  g.clearBox(52, 16, 12, 58, DIM_Y - 1, 18);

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
        phase: r3(idx * 0.81),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  // Assign canonical semantic materials to slot-1 voxels (zero geometry/RGB change)
  if (g?.cells && g._matIndexByKey && Array.isArray(g.materialKeys)) {
    const _pal = [
      [0x676157, 'ashlar'], [0x857d70, 'ashlar'], [0x9c9484, 'ashlar'], [0x8c8475, 'ashlar'],
      [0xdcd1bc, 'ashlar'], [0xbcb099, 'ashlar'], [0x766e60, 'stone'], [0x6f6a63, 'stone'],
      [0xf0e7d4, 'plaster'],
      [0xc26140, 'tile'], [0x96452b, 'tile'], [0xb35536, 'tile'], [0xc96947, 'tile'], [0xa2523c, 'tile'],
      [0x4b3320, 'timber'], [0x734e30, 'timber'], [0x966c42, 'timber'], [0x805632, 'timber'],
      [0x456b46, 'timber'], [0x2c472d, 'timber'],
      [0x386a34, 'foliage'], [0x5c944c, 'foliage'], [0xd63c38, 'foliage'], [0xefc044, 'foliage'],
      [0x2f353d, 'forged_metal'], [0xc99640, 'brass'],
      [0xffd982, 'emissive_rune'], [0xffe49e, 'emissive_rune'],
      [0xf4ecda, 'fabric'], [0xc97b38, 'fabric'], [0x4c7248, 'fabric'],
    ];
    const _cache = new Map();
    const _matId = (k) => {
      if (!g._matIndexByKey.has(k)) {
        g.materialKeys.push(k);
        g._matIndexByKey.set(k, g.materialKeys.length);
      }
      return g._matIndexByKey.get(k);
    };
    const cells = g.cells;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      if (!c || (c >>> 24) !== 1) continue;
      const rgb = c & 0xffffff;
      let id = _cache.get(rgb);
      if (id === undefined) {
        const r = (rgb >> 16) & 255, gg = (rgb >> 8) & 255, b = rgb & 255;
        let best = 'ashlar', bestD = 1e12;
        for (let p = 0; p < _pal.length; p++) {
          const ph = _pal[p][0];
          const dr = r - ((ph >> 16) & 255), dg = gg - ((ph >> 8) & 255), db = b - (ph & 255);
          const d = dr * dr + dg * dg + db * db;
          if (d < bestD) { bestD = d; best = _pal[p][1]; }
        }
        id = _matId(best);
        _cache.set(rgb, id);
      }
      cells[i] = ((id & 0xff) << 24) | rgb;
    }
  }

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
