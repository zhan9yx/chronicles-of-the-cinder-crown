/**
 * @file src/content/packs/cultures/kingdom_morningstar/la32_ms_bld_griffin_chancery_manor.js
 * LA32 Seat 1 Standalone Architectural Module:
 * `c3_ms_bld_griffin_chancery_manor` - 狮鹫纹章政务庄园 (Morningstar Griffin Chancery Manor).
 *
 * Kingdom Morningstar white-stone double-wing chancery manor featuring:
 *  1. Deep solid granite foundation (`GRADE = 16`, `minY = -1.0m`), zero-error LOD0/LOD1
 *     direct buffer Y-shift (`groundOffsetY = 0`), warm-white dressed ashlar lower masonry,
 *     half-timbered ivory upper council hall, and stepped stone buttresses on all 4 facades.
 *  2. Front (+Z) arched heraldic gatehouse portico crowned by a sculpted gilded-gold & crimson
 *     Griffin Shield Crest, 2F stone balcony, wrought-iron lanterns, and 4 royal heraldic banners
 *     (`clothParts`, all `pin: 'top'`).
 *  3. Steep royal-blue tiled roof with crimson ridge trim, front & rear mansard dormers
 *     (`glassPanes`), and a gilded griffin weathervane finial (vane & lantern sway descriptors
 *     in `kineticMetadata`, `kineticParts = []`).
 *  4. West (-X) grand chancery hall fireplace with glowing embers and an uninterrupted hollow
 *     vertical through-flue rising straight to the carved stone chimney crown (registered in
 *     `facilities.hearths`).
 *  5. East (+X) cloistered archive gallery wing paired with a sculpted dry-masonry courtyard
 *     fountain stone basin (ZERO baked static water voxels; empty cavity registered in
 *     `spec.waterBasin` and `interiorMeta.waterBasins`).
 */

import {
  finish,
  grid,
  lockRoof,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_ms_bld_griffin_chancery_manor';

const VS = 1 / 16;
const DIM_X = 204;
const DIM_Y = 184;
const DIM_Z = 172;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 32;
const B = 156;
const C = 30;
const D = 120;
const MID_X = 94;
const FLOOR1 = 21;
const FLOOR2 = 66;
const PLATE = 104;
const RISE = 36;
const RIDGE_Y = PLATE + RISE;

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

// Dry-masonry sculpted white-stone courtyard fountain basin in SE forecourt (ZERO baked water voxels)
// Occupied footprint symmetric X: 16..186 (center 101), Z: 20..146 (center 83)
// Cavity voxel bounds: x = 166..180, y = 20..26, z = 100..114
const COURTYARD_FOUNTAIN_BASIN = Object.freeze({
  id: 'chancery_courtyard_fountain_basin',
  kind: 'dry_masonry_ornamental_fountain',
  floorY: 0.25,
  rimY: 0.625,
  waterLevelY: 0.5,
  centerMeters: Object.freeze([4.5, 0.4375, 1.5]),
  sizeMeters: Object.freeze([0.875, 0.375, 0.875]),
  boundsMeters: Object.freeze({
    minX: 4.0625,
    maxX: 4.9375,
    minY: 0.25,
    maxY: 0.625,
    minZ: 1.0625,
    maxZ: 1.9375,
  }),
  inletMeters: Object.freeze({ x: 4.5, y: 1.0, z: 1.5, width: 0.1875, direction: '-Y' }),
  outletMeters: Object.freeze({ x: 4.5, y: 0.25, z: 1.5, width: 0.1875, direction: '-Y' }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_chancery_great_hall_hearth',
      roomId: 'chancery_reception_hall_1f',
      positionMeters: Object.freeze([-4.6875, 0.875, -0.8125]),
      flueExitMeters: Object.freeze([-4.8125, 8.625, -0.8125]),
      throughFlue: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze([
  Object.freeze({ id: 'ridge_gilded_griffin_weathervane', kind: 'rotating_weathervane', pivotMeters: [-0.4375, 8.5, -0.5], axis: 'y', amplitudeDeg: 45.0 }),
  Object.freeze({ id: 'portico_iron_lantern_west', kind: 'swaying_courtyard_lantern', pivotMeters: [-1.5, 3.0, 3.0], axis: 'z', amplitudeDeg: 4.5 }),
  Object.freeze({ id: 'portico_iron_lantern_east', kind: 'swaying_courtyard_lantern', pivotMeters: [0.625, 3.0, 3.0], axis: 'z', amplitudeDeg: 4.5 }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '狮鹫纹章政务庄园',
  nameEn: 'Morningstar Griffin Chancery Manor',
  lore: '晨星王国白石双翼政务庄园，门楼拱券高悬鎏金狮鹫纹章徽盾与皇家旗幡，绛红脊饰配深蓝瓦折坡陡顶立有鎏金狮鹫风向标，西壁大厅壁炉贯通垂直石烟囱，东侧回廊档案厅前设干砌雕石喷泉池。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'griffin_chancery_manor',
  massingTopology: 'jettied_upper',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 2.0,
  waterBasin: COURTYARD_FOUNTAIN_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze(['culture', 'morningstar', 'kingdom_morningstar', 'building', 'jettied_upper', 'chancery_manor']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([2.8125, 2.375]),
  doorBaseY: 0.3125,
  doorClearanceMeters: Object.freeze({ width: 2.0, height: 2.375 }),
  waterBasins: Object.freeze([COURTYARD_FOUNTAIN_BASIN]),
  facilities: FACILITIES,
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    floor2: FLOOR2,
    plate: PLATE,
    rise: RISE,
    doorHalf: 16,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'chancery_reception_hall_1f',
      name: '一层狮鹫政务正厅与档案廊',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -4.0, maxX: 3.125, minY: 0.3125, maxY: 3.125, minZ: -2.875, maxZ: 2.0 }),
      features: Object.freeze(['西墙贯通烟道大厅壁炉', '绛红皇家地毯与政务议事长案', '东翼档案卷宗回廊', '实心橡木礼仪楼梯']),
    }),
    Object.freeze({
      id: 'privy_council_chamber_2f',
      name: '二层枢密议事阁与纹章露台',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -4.0, maxX: 3.125, minY: 3.125, maxY: 5.5, minZ: -2.875, maxZ: 2.0 }),
      features: Object.freeze(['门楼狮鹫徽盾观景阳台', '枢密圆桌与档案柜']),
    }),
  ]),
});

const PAL = Object.freeze({
  plinthStone: paint('ashlar', 0x625c54),
  quoin: paint('ashlar', 0x8e867a),
  ashlar: paint('ashlar', 0xd8cec0),
  plaster: paint('plaster', 0xeae3d5),
  cobble: paint('tile', 0x767068),
  darkOak: paint('timber', 0x483020),
  floorOak: paint('timber', 0x705030),
  royalBlueRoof: paint('tile', 0x264178),
  royalBlueDark: paint('tile', 0x1a2e58),
  crimsonTrim: paint('tile', 0x8e282e),
  azureShutter: paint('timber', 0x243f82),
  gildedGold: paint('metal', 0xd8a838),
  iron: paint('metal', 0x2e3440),
  brick: paint('ashlar', 0x824434),
  foliage: paint('plaster', 0x467432),
  lanternGlow: 0xffd27a,
  hearthGlow: 0xff7e28,
});
const SURF = PAL;

function vxToWorld(vx, vy, vz, centerX = 101, centerZ = 83) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function addManorWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 5 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 5;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.darkOak);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.darkOak);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.quoin);
  g.box(x0 - 2, y1, sillZ0, x1 + 2, y1 + 2, sillZ1, PAL.quoin);
  // Royal azure shutters flanking window
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 3, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.azureShutter);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 3, y1 - 1, shZ1, PAL.azureShutter);
  const mullZ = wallZ - outDir;
  const mx = Math.floor((x0 + x1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mx, y0 + 1, mullZ, mx, y1 - 1, mullZ, PAL.darkOak);
  g.box(x0 + 2, my, mullZ, x1 - 2, my, mullZ, PAL.darkOak);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xdce8f4,
  });
}

function addManorWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 5 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 5;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.darkOak);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.darkOak);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.quoin);
  g.box(sillX0, y1, z0 - 2, sillX1, y1 + 2, z1 + 2, PAL.quoin);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 3, shX1, y1 - 1, z0 - 1, PAL.azureShutter);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 3, PAL.azureShutter);
  const mullX = wallX - outDir;
  const mz = Math.floor((z0 + z1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, mz, mullX, y1 - 1, mz, PAL.darkOak);
  g.box(mullX, my, z0 + 2, mullX, my, z1 - 2, PAL.darkOak);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xdce8f4,
  });
}

function drawCourtyardLantern(g, cx, topY, cz) {
  g.box(cx, topY - 2, cz, cx, topY, cz, PAL.iron, MAT_METAL);
  g.box(cx - 2, topY - 3, cz - 2, cx + 2, topY - 3, cz + 2, PAL.iron, MAT_METAL);
  g.box(cx - 1, topY - 7, cz - 1, cx + 1, topY - 4, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, PAL.iron, MAT_METAL);
}

function buildGriffinChanceryManorVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. DEEP SOLID GRANITE FOUNDATION & WHITE-STONE CHANCERY MANOR SHELL
  // =========================================================================
  // Continuous buried granite foundation (y = 0..GRADE-1) ensuring minY = -1.0m
  g.box(16, 0, 20, 186, GRADE - 1, 146, PAL.plinthStone);
  g.box(18, GRADE, 22, 184, GRADE + 1, 144, PAL.cobble);
  g.box(A - 4, GRADE + 1, C - 4, B + 4, FLOOR1 - 1, D + 4, PAL.quoin);
  g.box(A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, PAL.floorOak);

  // 1F Warm-White Dressed Ashlar Masonry & 2F Ivory Plaster Half-Timber Council Hall
  g.box(A, FLOOR1, C, B, FLOOR2 - 1, D, PAL.ashlar);
  g.box(A, FLOOR2, C, B, PLATE, D, PAL.plaster);
  g.clear(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 2, D - 5);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, PAL.floorOak);
  g.clear(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 1, D - 5);

  // Horizontal Molded Quoin Stringcourses & Dark-Oak Timber Belt Mouldings
  for (const [cy, ch, col] of [
    [FLOOR2 - 2, 3, PAL.quoin],
    [FLOOR2 + 1, 2, PAL.darkOak],
    [PLATE - 3, 3, PAL.darkOak],
  ]) {
    g.box(A - 2, cy, C - 2, B + 2, cy + ch - 1, C + 1, col);
    g.box(A - 2, cy, D - 1, B + 2, cy + ch - 1, D + 2, col);
    g.box(A - 2, cy, C - 2, A + 1, cy + ch - 1, D + 2, col);
    g.box(B - 1, cy, C - 2, B + 2, cy + ch - 1, D + 2, col);
  }

  // Stepped Stone Buttresses & Half-Timber 2F Vertical Posts on all 4 facades
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const bx of [A + 8, MID_X - 28, MID_X + 28, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.quoin, trim: PAL.ashlar });
    steppedPier(rearStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.quoin, trim: PAL.ashlar });
  }
  for (const bz of [C + 10, Math.floor((C + D) / 2), D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.quoin, trim: PAL.ashlar });
    steppedPier(rightStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.quoin, trim: PAL.ashlar });
  }

  // =========================================================================
  // 2. FRONT (+Z) HERALDIC GATEHOUSE PORTICO, GILDED GRIFFIN SHIELD & BANNERS
  // =========================================================================
  const doorHalf = 16;
  const doorH = 38;
  g.clear(MID_X - doorHalf, FLOOR1, D - 5, MID_X + doorHalf, FLOOR1 + doorH, D + 3);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 13,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.quoin,
    joint: PAL.plinthStone,
    key: PAL.gildedGold,
  });

  // Projecting White-Stone Gatehouse Portico (z = D+1..D+16) + Grand Approach Steps
  g.box(MID_X - 24, GRADE + 1, D + 1, MID_X + 24, FLOOR1 - 1, D + 18, PAL.quoin);
  for (let s = 0; s < 3; s += 1) {
    g.box(MID_X - 20, GRADE + 1, D + 19 + s * 2, MID_X + 20, FLOOR1 - 1 - s, D + 20 + s * 2, PAL.ashlar);
  }
  for (const px of [MID_X - 22, MID_X + 22]) {
    g.box(px - 2, FLOOR1, D + 13, px + 2, FLOOR2 - 2, D + 17, PAL.ashlar);
    g.box(px - 3, FLOOR1, D + 12, px + 3, FLOOR1 + 4, D + 18, PAL.quoin);
    g.box(px - 3, FLOOR2 - 4, D + 12, px + 3, FLOOR2 - 1, D + 18, PAL.quoin);
  }
  // Portico Entablature, 2F Stone Balcony Balustrade & Gilded Griffin Heraldic Shield Crest!
  g.box(MID_X - 24, FLOOR2 - 2, D + 1, MID_X + 24, FLOOR2 + 1, D + 18, PAL.ashlar);
  g.box(MID_X - 24, FLOOR2 + 2, D + 16, MID_X + 24, FLOOR2 + 11, D + 18, PAL.quoin);
  for (let bx = MID_X - 20; bx <= MID_X + 20; bx += 6) {
    g.clear(bx, FLOOR2 + 3, D + 16, bx + 2, FLOOR2 + 9, D + 18);
  }
  // Sculpted Gilded-Gold & Crimson Griffin Heraldic Shield centered on Portico Entablature
  g.box(MID_X - 7, FLOOR2 - 3, D + 18, MID_X + 7, FLOOR2 + 11, D + 19, PAL.gildedGold, MAT_METAL);
  g.box(MID_X - 5, FLOOR2 - 1, D + 19, MID_X + 5, FLOOR2 + 9, D + 20, PAL.crimsonTrim);
  g.box(MID_X - 3, FLOOR2 + 1, D + 20, MID_X + 3, FLOOR2 + 7, D + 20, PAL.gildedGold, MAT_METAL);
  // Hanging wrought-iron portico lanterns
  drawCourtyardLantern(g, MID_X - 18, FLOOR2 - 3, D + 15);
  drawCourtyardLantern(g, MID_X + 18, FLOOR2 - 3, D + 15);

  // 4 Morningstar Royal Crimson & Azure Heraldic Banners (`clothParts`, all `pin: 'top'`)
  const bannerDefs = [
    { vx: MID_X - 26, vy: FLOOR2 - 12, vz: D + 16.5, w: 0.62, h: 1.5, tint: 0x8e282e, ph: 0.25 },
    { vx: MID_X + 26, vy: FLOOR2 - 12, vz: D + 16.5, w: 0.62, h: 1.5, tint: 0x243f82, ph: 1.35 },
    { vx: MID_X - 28, vy: FLOOR2 - 12, vz: C - 4.2, w: 0.62, h: 1.5, tint: 0x243f82, ph: 2.45 },
    { vx: MID_X + 28, vy: FLOOR2 - 12, vz: C - 4.2, w: 0.62, h: 1.5, tint: 0x8e282e, ph: 3.55 },
  ];
  for (const bd of bannerDefs) {
    const [wx, wy, wz] = vxToWorld(bd.vx, bd.vy, bd.vz);
    clothParts.push({
      position: [wx, wy, wz],
      size: [bd.w, bd.h],
      rotation: [0, 0, 0],
      tint: bd.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: bd.ph,
    });
  }

  // =========================================================================
  // 3. WEST (-X) CHANCERY GREAT-HALL FIREPLACE & TRUE VERTICAL STONE CHIMNEY
  // =========================================================================
  // Carved limestone & firebrick hearth stack on West wall (x = 18..A+2, z = 58..82)
  g.box(18, 0, 58, A + 2, FLOOR1 + 26, 82, PAL.ashlar);
  g.box(17, FLOOR1, 57, A + 2, FLOOR1 + 5, 83, PAL.quoin);
  g.box(20, FLOOR1 + 27, 60, A, FLOOR2 + 16, 80, PAL.brick);
  g.box(21, FLOOR2 + 17, 63, 31, 152, 77, PAL.ashlar);
  g.box(20, 151, 62, 32, 154, 78, SURF.quoin);
  // Interior fireplace firebox opening facing +X + glowing embers
  g.clear(23, FLOOR1 + 5, 64, A + 6, FLOOR1 + 19, 76);
  g.box(23, FLOOR1 + 4, 65, 34, FLOOR1 + 6, 75, PAL.hearthGlow, MAT_LAMP);
  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from firebox straight to open crown!
  g.clear(23, FLOOR1 + 7, 67, 29, 156, 73);

  // =========================================================================
  // 4. EAST (+X) ARCHIVE ARCADE WING & DRY COURTYARD FOUNTAIN BASIN (0 WATER)
  // =========================================================================
  const ex0 = B + 1;
  const ex1 = 186;
  const ez0 = 34;
  const ez1 = 92;
  g.box(ex0, FLOOR1, ez0, ex1, FLOOR2 + 2, ez1, PAL.ashlar);
  g.clear(B - 4, FLOOR1, ez0 + 6, ex1 - 5, FLOOR2 - 4, ez1 - 6);
  // Pitched royal-blue tile roof with crimson ridge over East archive wing
  for (let dz = 0; dz <= 29; dz += 1) {
    const ry = FLOOR2 + 2 + Math.floor(dz / 2);
    g.box(B, ry, ez0 - 2 + dz, ex1 + 2, ry + 2, ez0 - 2 + dz, PAL.royalBlueRoof);
    g.box(B, ry, ez1 + 2 - dz, ex1 + 2, ry + 2, ez1 + 2 - dz, PAL.royalBlueRoof);
  }
  g.box(B, FLOOR2 + 17, Math.floor((ez0 + ez1) / 2) - 1, ex1 + 2, FLOOR2 + 19, Math.floor((ez0 + ez1) / 2) + 1, PAL.crimsonTrim);
  addManorWindowX(g, ez0 + 16, ez1 - 16, FLOOR1 + 14, FLOOR1 + 34, ex1, 1, glassPanes);

  // Sculpted White-Stone Courtyard Fountain Basin in SE Forecourt (ZERO baked static water!)
  // Outer carved rim: x = 164..182, y = 17..26, z = 98..116
  // Inner empty dry cavity: x = 166..180, y = 20..26, z = 100..114
  g.box(164, GRADE + 1, 98, 182, GRADE + 10, 116, PAL.ashlar);
  g.box(163, GRADE + 9, 97, 183, GRADE + 10, 117, PAL.quoin);
  g.clear(166, GRADE + 4, 100, 180, GRADE + 12, 114);
  // Central sculpted stone & gilded-gold fountain pedestal inside dry cavity
  g.box(171, GRADE + 4, 105, 175, GRADE + 15, 109, PAL.quoin);
  g.box(172, GRADE + 16, 106, 174, GRADE + 18, 108, PAL.gildedGold, MAT_METAL);
  // Trimmed courtyard hedges flanking forecourt
  g.box(A - 12, GRADE + 2, D + 4, A - 4, GRADE + 10, D + 14, PAL.foliage);

  // =========================================================================
  // 5. ROYAL BLUE & CRIMSON ROOF, DORMERS & GILDED GRIFFIN WEATHERVANE
  // =========================================================================
  lockRoof(g, {
    x0: A - 2,
    x1: B + 2,
    z0: C - 2,
    z1: D + 2,
    plate: PLATE,
    rise: RISE,
    hip: true,
    cover: PAL.royalBlueRoof,
    wall: PAL.plaster,
    over: 7,
  });
  // Crimson ridge cresting & gilded Griffin Weathervane crowning the central ridge!
  const midZ = Math.floor((C + D) / 2);
  g.box(MID_X - 24, RIDGE_Y, midZ - 1, MID_X + 24, RIDGE_Y + 3, midZ + 1, PAL.crimsonTrim);
  g.box(MID_X - 1, RIDGE_Y + 3, midZ - 1, MID_X + 1, RIDGE_Y + 14, midZ + 1, PAL.gildedGold, MAT_METAL);
  g.box(MID_X - 7, RIDGE_Y + 9, midZ, MID_X + 7, RIDGE_Y + 12, midZ, PAL.gildedGold, MAT_METAL);

  // Front & Rear Mansard Dormers
  for (const [dz0, dz1, dWall, outDir] of [
    [D - 14, D + 4, D + 4, 1],
    [C - 4, C + 14, C - 4, -1],
  ]) {
    g.box(MID_X - 12, PLATE - 2, dz0, MID_X + 12, PLATE + 18, dz1, PAL.plaster);
    g.clear(MID_X - 8, PLATE, dz0 + 2, MID_X + 8, PLATE + 15, dz1 - 2);
    addManorWindowZ(g, MID_X - 7, MID_X + 7, PLATE + 2, PLATE + 15, dWall, outDir, glassPanes);
    lockRoof(g, {
      x0: MID_X - 12,
      x1: MID_X + 12,
      z0: dz0,
      z1: dz1,
      plate: PLATE + 18,
      rise: 10,
      hip: false,
      cover: PAL.royalBlueDark,
      wall: PAL.crimsonTrim,
      over: 3,
    });
  }

  // Rear (-Z) Cloistered Bay Window Projection for strong North (-Z) relief
  g.box(MID_X - 18, FLOOR1, C - 8, MID_X + 18, FLOOR2 + 1, C - 1, PAL.ashlar);
  g.clear(MID_X - 14, FLOOR1, C - 5, MID_X + 14, FLOOR2 - 3, C + 4);
  for (let j = 0; j <= 8; j += 1) {
    const ry = FLOOR2 + 1 + Math.floor(j / 2);
    g.box(MID_X - 20, ry, C - 10 + j, MID_X + 20, ry + 2, C - 10 + j, PAL.royalBlueDark);
  }
  addManorWindowZ(g, MID_X - 10, MID_X + 10, FLOOR1 + 14, FLOOR1 + 36, C - 8, -1, glassPanes);

  // =========================================================================
  // 6. RECESSED WINDOWS (`glassPanes`) & 2-STORY WALKABLE CHANCERY INTERIOR
  // =========================================================================
  addManorWindowZ(g, A + 16, A + 32, FLOOR1 + 14, FLOOR1 + 36, D, 1, glassPanes);
  addManorWindowZ(g, B - 32, B - 16, FLOOR1 + 14, FLOOR1 + 36, D, 1, glassPanes);
  addManorWindowZ(g, A + 16, A + 32, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);
  addManorWindowZ(g, MID_X - 9, MID_X + 9, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);
  addManorWindowZ(g, B - 32, B - 16, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);

  addManorWindowZ(g, A + 16, A + 32, FLOOR1 + 14, FLOOR1 + 36, C, -1, glassPanes);
  addManorWindowZ(g, B - 32, B - 16, FLOOR1 + 14, FLOOR1 + 36, C, -1, glassPanes);
  addManorWindowZ(g, A + 16, A + 32, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);
  addManorWindowZ(g, MID_X - 9, MID_X + 9, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);
  addManorWindowZ(g, B - 32, B - 16, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);

  addManorWindowX(g, C + 12, C + 26, FLOOR1 + 14, FLOOR1 + 36, A, -1, glassPanes);
  addManorWindowX(g, D - 26, D - 12, FLOOR1 + 14, FLOOR1 + 36, A, -1, glassPanes);
  addManorWindowX(g, C + 14, C + 28, FLOOR2 + 8, FLOOR2 + 28, A, -1, glassPanes);
  addManorWindowX(g, D - 28, D - 14, FLOOR2 + 8, FLOOR2 + 28, A, -1, glassPanes);

  addManorWindowX(g, C + 14, C + 28, FLOOR2 + 8, FLOOR2 + 28, B, 1, glassPanes);
  addManorWindowX(g, D - 28, D - 14, FLOOR2 + 8, FLOOR2 + 28, B, 1, glassPanes);

  // 1F Interior Royal Crimson Carpet, Council Table & Solid 15-Step Oak Staircase
  g.box(MID_X - 8, FLOOR1 - 1, C + 12, MID_X + 8, FLOOR1 - 1, D - 4, PAL.crimsonTrim);
  g.box(MID_X - 14, FLOOR1, C + 26, MID_X + 14, FLOOR1 + 10, C + 44, PAL.darkOak);
  g.box(MID_X - 12, FLOOR1 + 10, C + 28, MID_X + 12, FLOOR1 + 11, C + 42, PAL.gildedGold, MAT_METAL);

  const stX0 = B - 22;
  const stX1 = B - 8;
  g.clear(stX0 - 1, FLOOR2 - 1, C + 40, stX1 + 1, FLOOR2 + 2, D - 10);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + Math.floor(((i + 1) * (FLOOR2 - FLOOR1)) / 15);
    const sz0 = D - 14 - i * 2;
    g.box(stX0, FLOOR1, sz0, stX1, sy, sz0 + 1, PAL.floorOak);
  }
  drawCourtyardLantern(g, MID_X, PLATE - 4, midZ);

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildGriffinChanceryManorVoxels();
  ctx.inspectGrid?.(g, 'root');
  const h = finish(id, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
    kineticMetadata: KINETIC_METADATA,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds?.min && buf.bounds?.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = +(h.bounds.min.y + ORIGIN_Y).toFixed(4);
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = KINETIC_METADATA;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.75},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.85},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.75},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1419,"y":0,"z":0.15},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1419,"y":0,"z":-0.6},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1419,"y":0,"z":0.15},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1419,"y":0,"z":1.11},"yaw":3.1416},"contactLocal":{"position":{"x":1.1419,"y":0,"z":0.36},"yaw":3.1416},"exitLocal":{"position":{"x":1.1419,"y":0,"z":1.11},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.8156,"y":0.85,"z":0.1},"yaw":3.1416},"contactLocal":{"position":{"x":0.8156,"y":0.85,"z":-0.6},"yaw":3.1416},"exitLocal":{"position":{"x":0.8156,"y":0.85,"z":0.1},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.65},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.8},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.65},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.85]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1419,0,-0.6],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1419,0,0.36]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.8156,0.85,-0.6]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.8]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.675,10.4875,8.8],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3142,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.9836,"z":0,"hx":2.1489,"hz":3.04,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":2.1889,"z":0,"hx":1.9436,"hz":3.04,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.9092,0,0],[1.2171,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.9836,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[2.1889,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-2.3142,"z":0,"hx":1.8183,"hz":3.04,"floorY":0,"ceiling":3.25},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.8583,"z":0,"hx":2.2742,"hz":3.04,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-1.4051,0,0],[0.7212,0,0]]}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-2.3142,0,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.8583,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c3_ms_bld_griffin_chancery_manor_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c3_ms_bld_griffin_chancery_manor_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
