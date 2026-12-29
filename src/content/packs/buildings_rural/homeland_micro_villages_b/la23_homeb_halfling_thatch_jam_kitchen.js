/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la23_homeb_halfling_thatch_jam_kitchen.js
 * LA23 Seat 5 Standalone Architectural Module:
 * `c7_homeb_halfling_thatch_jam_kitchen` - 半身人茅草果酱小厨房 (Halfling Thatch Berry-Jam Kitchen).
 *
 * Cozy pastoral halfling berry-jam kitchen featuring:
 *  1. Solid warm-stone foundation skirt & garden flagstone apron (`GRADE = 14`, `minY = -0.875m`),
 *     stepped stone buttresses (`steppedPier`), quoined corners, and cream half-timber walls.
 *  2. Thick golden wheat-thatch pitched roof (`sag: 4`, `over: 7`) with a central front
 *     thatched loft dormer, painted green round-arched halfling door, berry-vine timber
 *     pergola, terracotta jam-jar display racks, and red-cream cottage awnings (`clothParts`).
 *  3. West (-X) pot-bellied redbrick & stone jam-simmering hearth housing a copper cauldron
 *     over glowing embers and an uninterrupted hollow vertical through-flue rising straight
 *     to the stout brick chimney crown, flanked by an applewood shed & berry-barrel porch.
 *  4. East (+X) thatched berry-press porch with a dry-masonry stone berry-washing trough
 *     (ZERO baked water voxels; empty stone basin registered in `spec.waterBasin` and
 *     `interiorMeta.waterBasins`).
 *  5. Deeply recessed warm-lit latticed cottage windows (`glassPanes`) on all 4 facades,
 *     rear arched pantry door & fruit crates, and an open passable interior jam kitchen.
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

export const entryId = 'c7_homeb_halfling_thatch_jam_kitchen';

const VS = 1 / 16;
const DIM_X = 200;
const DIM_Y = 188;
const DIM_Z = 176;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 36;
const B = 164;
const C = 34;
const D = 120;
const MID_X = 100;
const FLOOR1 = GRADE + 4;
const PLATE = GRADE + 64;
const RISE = 40;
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

// Dry-masonry stone berry-washing trough on East porch (ZERO baked water voxels)
// Cavity voxel bounds: x = B+4..B+12 (168..176), y = 21..28, z = 82..98
// Occupied footprint symmetric X: 18..182 (center 100), Z: 22..150 (center 86)
const BERRY_WASH_BASIN = Object.freeze({
  id: 'halfling_berry_wash_trough',
  kind: 'dry_masonry_wash_trough',
  floorY: 0.4375,
  rimY: 0.875,
  waterLevelY: 0.75,
  centerMeters: Object.freeze([4.5, 0.6563, 0.25]),
  sizeMeters: Object.freeze([0.5, 0.4375, 1.0]),
  boundsMeters: Object.freeze({
    minX: 4.25,
    maxX: 4.75,
    minY: 0.4375,
    maxY: 0.875,
    minZ: -0.25,
    maxZ: 0.75,
  }),
  bakedWaterVoxels: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '半身人茅草果酱小厨房',
  nameEn: 'Halfling Thatch Berry-Jam Kitchen',
  lore: '厚实金色麦秆茅草坡顶配圆润暖石半木墙的半身人果酱小厨房，门前搭起浆果藤蔓花棚与彩陶果酱罐木架，西翼大肚砖石熬煮灶台直连粗壮暖砖贯通烟囱，东檐置干砌洗果石槽与榨汁木桶，处处飘散蜜糖浆果甜香。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  homelandGroup: 'halfling_rivervale',
  premisesCategory: 'street_general_shop',
  weeklyRentGp: 46,
  landlordNpcId: 'npc_halfling_orchard_cook',
  polityId: 'kingdom_morningstar',
  stories: 1,
  doorClearWidthM: 1.5,
  waterBasin: BERRY_WASH_BASIN,
  tags: Object.freeze(['buildings_rural', 'homeland', 'halfling', 'jam_kitchen', 'leasable']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([3.75]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 1.5, height: 2.125 }),
  waterBasins: Object.freeze([BERRY_WASH_BASIN]),
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    plate: PLATE,
    rise: RISE,
    doorHalf: 11,
    doorH: 34,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'halfling_jam_kitchen_1f',
      name: '半身人熬酱主厨房与果酱储藏间',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.6875, maxX: 3.6875, minY: 0.25, maxY: 4.0, minZ: -2.9375, maxZ: 1.8125 }),
      features: Object.freeze(['西墙大肚砖石熬酱灶台与贯通烟道', '红铜熬煮大锅', '中央橡木装罐长桌与彩陶果酱架', '东檐干砌洗果石槽']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x52463f),
  plinth: paint('ashlar', 0x695a52),
  quoin: paint('ashlar', 0x9c7360),
  cobble: paint('tile', 0x7d6b61),
  plaster: paint('plaster', 0xf0e6d2),
  plasterWarm: paint('plaster', 0xd4c7ae),
  brick: paint('ashlar', 0xaa5544),
  brickDark: paint('ashlar', 0x8a4032),
  oak: paint('timber', 0x6b472b),
  oakDark: paint('timber', 0x4b301c),
  plank: paint('timber', 0xc9a67a),
  plankDark: paint('timber', 0xa18058),
  thatch: paint('thatch', 0xc8a152),
  thatchDark: paint('thatch', 0x9e7b38),
  shutterRed: paint('timber', 0x8f3838),
  doorGreen: paint('timber', 0x476b40),
  vineGreen: paint('thatch', 0x528540),
  vineDark: paint('thatch', 0x39602b),
  berryJar: paint('glaze', 0xc93856),
  honeyJar: paint('glaze', 0xe6ad45),
  plumJar: paint('glaze', 0x7c3e7a),
  awningRed: paint('silk', 0xad3b3b),
  awningCream: paint('silk', 0xf5ebd6),
  iron: paint('metal', 0x38302c),
  copper: paint('metal', 0xc97f3e),
  emberGlow: 0xff7d29,
  lanternGlow: 0xffc74f,
});

function vxToWorld(vx, vy, vz, centerX = 100, centerZ = 86) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function addCorniceBand(g, x0, x1, z0, z1, y, h, proj, col) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + h - 1, z0, col);
  g.box(x0 - proj, y, z1, x1 + proj, y + h - 1, z1 + proj, col);
  g.box(x0 - proj, y, z0, x0, y + h - 1, z1, col);
  g.box(x1, y, z0, x1 + proj, y + h - 1, z1, col);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col);
  }
}

function addLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.copper, MAT_METAL);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.copper, MAT_METAL);
}

function addCottageWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes, withFlowerBox = true) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.oak);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.oak);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.oak);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.quoin);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.oakDark);
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutterRed);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, PAL.shutterRed);
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.oakDark);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.oakDark);
  if (withFlowerBox) {
    const fbZ0 = outDir > 0 ? wallZ + 1 : wallZ - 5;
    const fbZ1 = outDir > 0 ? wallZ + 5 : wallZ - 1;
    g.box(x0, y0 - 5, fbZ0, x1, y0 - 2, fbZ1, PAL.oak);
    g.box(x0 + 1, y0 - 1, fbZ0 + 1, x1 - 1, y0 + 1, fbZ1 - 1, PAL.vineGreen);
    g.box(midU - 2, y0 + 1, fbZ0 + 2, midU + 2, y0 + 2, fbZ1 - 2, PAL.berryJar);
  }
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xf5c973,
  });
}

function addCottageWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes, withFlowerBox = true) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.oak);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.oak);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.oak);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.quoin);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.oakDark);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 4, shX1, y1 - 1, z0 - 1, PAL.shutterRed);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 4, PAL.shutterRed);
  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.oakDark);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.oakDark);
  if (withFlowerBox) {
    const fbX0 = outDir > 0 ? wallX + 1 : wallX - 5;
    const fbX1 = outDir > 0 ? wallX + 5 : wallX - 1;
    g.box(fbX0, y0 - 5, z0, fbX1, y0 - 2, z1, PAL.oak);
    g.box(fbX0 + 1, y0 - 1, z0 + 1, fbX1 - 1, y0 + 1, z1 - 1, PAL.vineGreen);
    g.box(fbX0 + 2, y0 + 1, midU - 2, fbX1 - 2, y0 + 2, midU + 2, PAL.berryJar);
  }
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xf5c973,
  });
}

function buildHalflingJamKitchenVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const palMatMap = new Map([
    [PAL.stoneDeep, 'stone'],
    [PAL.plinth, 'stone'],
    [PAL.quoin, 'ashlar'],
    [PAL.cobble, 'stone'],
    [PAL.plaster, 'plaster'],
    [PAL.plasterWarm, 'plaster'],
    [PAL.brick, 'ashlar'],
    [PAL.brickDark, 'ashlar'],
    [PAL.oak, 'timber'],
    [PAL.oakDark, 'timber'],
    [PAL.plank, 'timber'],
    [PAL.plankDark, 'timber'],
    [PAL.thatch, 'thatch'],
    [PAL.thatchDark, 'thatch'],
    [PAL.shutterRed, 'timber'],
    [PAL.doorGreen, 'timber'],
    [PAL.vineGreen, 'foliage'],
    [PAL.vineDark, 'foliage'],
    [PAL.berryJar, 'glaze'],
    [PAL.honeyJar, 'glaze'],
    [PAL.plumJar, 'glaze'],
    [PAL.awningRed, 'fabric'],
    [PAL.awningCream, 'fabric'],
    [PAL.iron, 'iron'],
    [PAL.copper, 'brass'],
  ]);
  const resolveMat = (c, m) => (m === null || m === undefined || m === 1) ? (palMatMap.get(c) ?? 'ashlar') : m;
  const rawBox = g.box.bind(g);
  const rawSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => rawBox(x0, y0, z0, x1, y1, z1, c, resolveMat(c, m));
  g.set = (x, y, z, c, m) => rawSet(x, y, z, c, resolveMat(c, m));
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. SYMMETRIC WARM-STONE FOUNDATION SKIRT & GARDEN FLAGSTONE APRON
  // =========================================================================
  // Symmetric X: 18..182 (center 100), Z: 22..150 (center 86)
  g.box(18, 0, 22, 182, GRADE - 1, 150, PAL.stoneDeep);
  g.box(20, GRADE, 24, 180, GRADE + 2, 148, PAL.cobble);
  g.box(A - 2, GRADE + 3, C - 2, B + 2, FLOOR1 - 1, D + 4, PAL.plinth);
  g.box(A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, PAL.plank);
  // Warm curved garden threshold steps
  g.box(MID_X - 16, GRADE + 3, D + 4, MID_X + 16, GRADE + 4, D + 10, PAL.quoin);
  g.box(MID_X - 13, GRADE + 2, D + 10, MID_X + 13, GRADE + 3, D + 14, PAL.quoin);

  // =========================================================================
  // 2. WARM STONE DADO & CREAM HALF-TIMBER COTTAGE SHELL
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 16, D, PAL.plinth);
  g.box(A, FLOOR1 + 17, C, B, PLATE, D, PAL.plaster);
  addCorniceBand(g, A, B, C, D, FLOOR1 + 16, 2, 2, PAL.oak);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 2, PAL.oakDark);

  // Hollow cozy jam-kitchen interior
  g.clear(A + 5, FLOOR1, C + 5, B - 5, PLATE - 2, D - 5);

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  addQuoinColumn(g, A, C, FLOOR1, PLATE - 4, -1, -1, PAL.quoin);
  addQuoinColumn(g, B, C, FLOOR1, PLATE - 4, 1, -1, PAL.quoin);
  addQuoinColumn(g, A, D, FLOOR1, PLATE - 4, -1, 1, PAL.quoin);
  addQuoinColumn(g, B, D, FLOOR1, PLATE - 4, 1, 1, PAL.quoin);

  for (const bx of [A + 8, MID_X - 24, MID_X + 24, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }
  for (const bz of [C + 10, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.quoin });
  }

  // Projecting half-timber framing posts & rails on rear & flanks
  for (const tx of [A + 30, MID_X, B - 30]) {
    g.box(tx - 1, FLOOR1 + 17, C - 2, tx + 1, PLATE - 3, C, PAL.oak);
  }
  g.box(A, FLOOR1 + 38, C - 2, B, FLOOR1 + 40, C, PAL.oak);

  // =========================================================================
  // 3. FRONT (+Z) PAINTED ARCHED DOOR, BERRY-VINE PERGOLA & JAM-JAR RACKS
  // =========================================================================
  g.clear(MID_X - 11, FLOOR1, D - 5, MID_X + 11, FLOOR1 + 34, D + 2);
  // Painted cottage-green recessed arch door frame & brass ring
  g.box(MID_X - 11, FLOOR1, D - 4, MID_X - 9, FLOOR1 + 32, D - 2, PAL.doorGreen);
  g.box(MID_X + 9, FLOOR1, D - 4, MID_X + 11, FLOOR1 + 32, D - 2, PAL.doorGreen);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 23, radius: 11, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.brickDark, key: PAL.copper });
  addLantern(g, MID_X, FLOOR1 + 30, D + 8);

  // Projecting Berry-Vine Timber Pergola over front doorway (x = MID_X-22..MID_X+22, z = D+1..D+22)
  for (const px of [MID_X - 20, MID_X + 20]) {
    g.box(px - 2, GRADE + 3, D + 18, px + 2, GRADE + 10, D + 22, PAL.plinth);
    g.box(px - 1, GRADE + 11, D + 19, px + 1, FLOOR1 + 42, D + 21, PAL.oakDark);
  }
  g.box(MID_X - 22, FLOOR1 + 41, D + 18, MID_X + 22, FLOOR1 + 43, D + 22, PAL.oak);
  for (let rx = MID_X - 20; rx <= MID_X + 20; rx += 6) {
    g.box(rx - 1, FLOOR1 + 43, D + 1, rx + 1, FLOOR1 + 44, D + 23, PAL.oakDark);
  }
  // Lush berry vines & crimson raspberry clusters climbing pergola roof & posts
  for (let vx = MID_X - 21; vx <= MID_X + 21; vx += 3) {
    const vz = D + 3 + ((vx * 5) % 18);
    g.box(vx - 1, FLOOR1 + 44, D + 2, vx + 1, FLOOR1 + 46, D + 22, vx % 2 === 0 ? PAL.vineGreen : PAL.vineDark);
    g.box(vx, FLOOR1 + 45, vz, vx + 1, FLOOR1 + 47, vz + 1, PAL.berryJar);
  }
  g.box(MID_X - 22, FLOOR1 + 14, D + 18, MID_X - 18, FLOOR1 + 38, D + 22, PAL.vineGreen);
  g.box(MID_X + 18, FLOOR1 + 18, D + 18, MID_X + 22, FLOOR1 + 40, D + 22, PAL.vineDark);

  // Flanking Front Terracotta Jam-Jar Display Shelves + Red-Cream Striped Awnings (`clothParts`)
  const jarCols = [PAL.berryJar, PAL.honeyJar, PAL.plumJar];
  for (const [sx0, sx1] of [[A + 10, MID_X - 25], [MID_X + 25, B - 10]]) {
    g.box(sx0, GRADE + 3, D + 1, sx1, FLOOR1 + 6, D + 9, PAL.oak);
    g.box(sx0, FLOOR1 + 13, D + 1, sx1, FLOOR1 + 14, D + 8, PAL.plank);
    g.box(sx0, GRADE + 3, D + 1, sx0 + 1, FLOOR1 + 16, D + 9, PAL.oakDark);
    g.box(sx1 - 1, GRADE + 3, D + 1, sx1, FLOOR1 + 16, D + 9, PAL.oakDark);
    let idx = 0;
    for (let jx = sx0 + 3; jx <= sx1 - 5; jx += 5) {
      g.box(jx, FLOOR1 + 7, D + 3, jx + 2, FLOOR1 + 11, D + 6, jarCols[idx % 3]);
      g.box(jx, FLOOR1 + 15, D + 3, jx + 2, FLOOR1 + 19, D + 6, jarCols[(idx + 1) % 3]);
      idx += 1;
    }
    // Red-and-cream cottage awning above each jam-jar rack
    for (let dz = 0; dz <= 12; dz += 1) {
      const ay = FLOOR1 + 45 - Math.floor((dz * 6) / 12);
      for (let ax = sx0 - 1; ax <= sx1 + 1; ax += 6) {
        const col = Math.floor((ax - sx0) / 6) % 2 === 0 ? PAL.awningRed : PAL.awningCream;
        g.box(ax, ay, D + dz, Math.min(ax + 5, sx1 + 1), ay + 1, D + dz, col);
      }
    }
  }
  for (const [cx, tint, ph] of [
    [A + 24, 0xad3b3b, 0.2],
    [B - 24, 0xf5ebd6, 0.9],
  ]) {
    const [wx, wy, wz] = vxToWorld(cx, FLOOR1 + 37, D + 12.5);
    clothParts.push({
      position: [wx, wy, wz],
      size: [1.85, 0.42],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.05,
      phase: ph,
    });
  }
  // Two pastoral apron/orchard guild flags flanking pergola
  for (const [fx, tint, ph] of [[MID_X - 22, 0xad3b3b, 1.4], [MID_X + 22, 0xf5ebd6, 2.0]]) {
    const [wx, wy, wz] = vxToWorld(fx, FLOOR1 + 29, D + 22.4);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.46, 0.95],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.07,
      phase: ph,
    });
  }

  // =========================================================================
  // 4. WEST (-X) POT-BELLIED BRICK JAM HEARTH, TRUE HOLLOW FLUE & WOODSHED
  // =========================================================================
  g.box(A - 16, GRADE + 3, 56, A + 10, FLOOR1 + 14, 96, PAL.plinth);
  g.box(A - 17, FLOOR1 + 14, 55, A + 10, FLOOR1 + 16, 97, PAL.quoin);
  // Pot-bellied warm-brick stove body tapering into stout chimney (y = FLOOR1+17..PLATE-6)
  for (let dy = 0; dy <= 38; dy += 1) {
    const t = dy / 38;
    const inset = Math.floor(t * t * 7);
    g.box(A - 16 + inset, FLOOR1 + 17 + dy, 57 + inset, A + 8, FLOOR1 + 17 + dy, 95 - inset, dy % 4 === 0 ? PAL.brickDark : PAL.brick);
  }
  // Stout warm-brick chimney stack rising to y = 150 + corbelled crown & chimney pot
  g.box(A - 12, PLATE - 6, 65, A + 4, 146, 87, PAL.brick);
  for (const cy of [PLATE + 8, RIDGE_Y - 2, 138]) {
    g.box(A - 13, cy, 64, A + 5, cy + 2, 88, PAL.quoin);
  }
  g.box(A - 14, 146, 63, A + 6, 149, 89, PAL.brickDark);
  g.box(A - 11, 150, 68, A + 3, 154, 84, PAL.quoin);
  // Carve jam-hearth firebox into kitchen & TRUE UNINTERRUPTED HOLLOW FLUE straight to sky!
  g.clear(A - 8, FLOOR1 + 5, 68, A + 11, FLOOR1 + 24, 84);
  g.clear(A - 7, FLOOR1 + 14, 72, A - 1, 160, 80);
  g.box(A - 7, FLOOR1 + 3, 70, A + 5, FLOOR1 + 6, 82, PAL.emberGlow, MAT_LAMP);
  // Hammered-copper jam-simmering cauldron resting over glowing hearth coals
  g.box(A + 1, FLOOR1 + 7, 72, A + 9, FLOOR1 + 14, 80, PAL.copper, MAT_METAL);
  g.box(A + 2, FLOOR1 + 14, 73, A + 8, FLOOR1 + 15, 79, PAL.berryJar);

  // North-West applewood firewood rack shed (x = A-12..A, z = C+4..54)
  g.box(A - 12, GRADE + 3, C + 4, A - 10, FLOOR1 + 22, C + 6, PAL.oakDark);
  g.box(A - 12, GRADE + 3, 52, A - 10, FLOOR1 + 22, 54, PAL.oakDark);
  g.box(A - 11, FLOOR1, C + 7, A - 2, FLOOR1 + 15, 51, PAL.plankDark);
  for (let dx = 0; dx <= 12; dx += 1) {
    const cy = FLOOR1 + 30 - Math.floor((dx * 6) / 12);
    g.box(A - dx, cy, C + 2, A - dx, cy + 1, 55, dx % 3 === 0 ? PAL.thatchDark : PAL.thatch);
  }
  // South-West berry-basket & cider-barrel porch (x = A-11..A, z = 98..D-4)
  g.box(A - 10, GRADE + 3, 100, A - 2, FLOOR1 + 12, 108, PAL.plankDark);
  g.box(A - 10, FLOOR1 + 5, 99, A - 2, FLOOR1 + 6, 108, PAL.iron, MAT_METAL);
  g.box(A - 9, FLOOR1 + 13, 101, A - 3, FLOOR1 + 16, 107, PAL.berryJar);
  for (let dx = 0; dx <= 11; dx += 1) {
    const cy = FLOOR1 + 30 - Math.floor((dx * 5) / 11);
    g.box(A - dx, cy, 98, A - dx, cy + 1, D - 4, dx % 3 === 0 ? PAL.thatchDark : PAL.thatch);
  }
  addLantern(g, A - 6, FLOOR1 + 34, 104);
  for (const fz of [58, 68, 84, 94]) {
    g.box(A - 18, GRADE + 4, fz - 1, A - 16, FLOOR1 + 26, fz + 1, PAL.quoin);
  }
  g.clear(A - 16, FLOOR1 + 3, 71, A - 13, FLOOR1 + 12, 81);
  g.box(A - 14, FLOOR1 + 4, 72, A - 13, FLOOR1 + 9, 80, PAL.emberGlow, MAT_LAMP);
  for (let bz = 73; bz <= 79; bz += 2) {
    g.box(A - 16, FLOOR1 + 3, bz, A - 16, FLOOR1 + 12, bz, PAL.iron, MAT_METAL);
  }
  g.box(A - 17, FLOOR1 + 24, 66, A - 13, FLOOR1 + 26, 86, PAL.oakDark);
  g.box(A - 16, FLOOR1 + 27, 69, A - 13, FLOOR1 + 31, 73, PAL.berryJar);
  g.box(A - 16, FLOOR1 + 27, 79, A - 13, FLOOR1 + 31, 83, PAL.honeyJar);
  for (let lz = C + 6; lz <= D - 6; lz += 8) {
    g.box(A - 4, PLATE - 4, lz - 1, A - 1, PLATE - 2, lz + 1, PAL.oakDark);
  }

  // =========================================================================
  // 5. EAST (+X) THATCHED BERRY-PRESS PORCH & DRY-MASONRY WASH TROUGH (NO WATER!)
  // =========================================================================
  g.box(B + 1, GRADE + 3, 48, B + 16, FLOOR1 - 1, 106, PAL.plinth);
  for (const pz of [50, 104]) {
    g.box(B + 13, FLOOR1, pz - 1, B + 15, FLOOR1 + 34, pz + 1, PAL.oakDark);
  }
  // Sloping golden thatch lean-to canopy over East berry-press porch
  for (let dx = 0; dx <= 16; dx += 1) {
    const cy = FLOOR1 + 42 - Math.floor((dx * 9) / 16);
    g.box(B + dx, cy, 46, B + dx, cy + 2, 108, dx % 3 === 0 ? PAL.thatchDark : PAL.thatch);
  }
  // Wooden berry-press barrel & fruit baskets on North side of East porch (z = 52..72)
  g.box(B + 3, FLOOR1, 54, B + 12, FLOOR1 + 14, 64, PAL.plankDark);
  g.box(B + 3, FLOOR1 + 4, 54, B + 13, FLOOR1 + 5, 64, PAL.iron, MAT_METAL);
  g.box(B + 3, FLOOR1 + 10, 54, B + 13, FLOOR1 + 11, 64, PAL.iron, MAT_METAL);
  g.box(B + 4, FLOOR1 + 14, 55, B + 11, FLOOR1 + 16, 63, PAL.berryJar);
  g.box(B + 7, FLOOR1 + 16, 58, B + 8, FLOOR1 + 24, 60, PAL.oakDark);
  g.box(B + 4, FLOOR1 + 22, 58, B + 11, FLOOR1 + 23, 60, PAL.iron, MAT_METAL);

  // DRY-MASONRY STONE BERRY-WASHING TROUGH (ZERO BAKED WATER VOXELS!)
  // Outer stone curb: x = B+2..B+14 (166..178), z = 78..102, y = GRADE+3..GRADE+14
  g.box(B + 2, GRADE + 3, 78, B + 14, GRADE + 13, 102, PAL.plinth);
  g.box(B + 1, GRADE + 13, 77, B + 15, GRADE + 14, 103, PAL.quoin);
  // Carve CLEAN EMPTY dry-masonry basin cavity (x = 168..176, y = 21..28, z = 82..98)
  g.clear(B + 4, GRADE + 7, 82, B + 12, GRADE + 16, 98);
  addLantern(g, B + 8, FLOOR1 + 28, 76);

  // =========================================================================
  // 6. REAR (-Z) ARCHED PANTRY DOOR, THATCH HOOD & FRUIT BARRELS
  // =========================================================================
  g.clear(MID_X - 9, FLOOR1, C - 2, MID_X + 9, FLOOR1 + 30, C + 5);
  g.box(MID_X - 9, FLOOR1, C + 2, MID_X + 9, FLOOR1 + 30, C + 3, PAL.doorGreen);
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 21, radius: 9, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.brickDark, key: PAL.copper });
  for (let dz = 0; dz <= 10; dz += 1) {
    const cy = FLOOR1 + 40 - Math.floor((dz * 5) / 10);
    g.box(MID_X - 16, cy, C - dz, MID_X + 16, cy + 2, C - dz, dz % 3 === 0 ? PAL.thatchDark : PAL.thatch);
  }
  for (const bx of [MID_X - 14, MID_X + 14]) {
    for (let k = 0; k < 7; k += 1) {
      g.box(bx - 1, FLOOR1 + 28 + k, C - 1 - k, bx + 1, FLOOR1 + 29 + k, C - k, PAL.oakDark);
    }
  }
  // Rear berry crates & sealed jam barrels
  for (const bx of [A + 20, B - 20]) {
    g.box(bx - 5, GRADE + 3, C - 9, bx + 5, GRADE + 15, C - 2, PAL.plankDark);
    g.box(bx - 5, GRADE + 7, C - 10, bx + 5, GRADE + 8, C - 2, PAL.iron, MAT_METAL);
    g.box(bx - 3, GRADE + 16, C - 8, bx + 3, GRADE + 19, C - 3, PAL.honeyJar);
  }
  addLantern(g, MID_X - 18, FLOOR1 + 34, C - 5);
  addLantern(g, MID_X + 18, FLOOR1 + 34, C - 5);

  // =========================================================================
  // 7. THICK GOLDEN WHEAT-THATCH GABLE ROOF & CENTRAL FRONT LOFT DORMER
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: false,
    sag: 4,
    cover: PAL.thatch,
    wall: PAL.plaster,
    over: 7,
  });
  // Decorative braided ridge-thatch cap & timber gable cross-beams
  g.box(A - 5, RIDGE_Y - 4, 75, B + 5, RIDGE_Y - 1, 79, PAL.thatchDark);
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 4, C - 6, rx + 1, PLATE - 2, C - 1, PAL.oakDark);
    g.box(rx - 1, PLATE - 4, D + 1, rx + 1, PLATE - 2, D + 6, PAL.oakDark);
  }
  // Front central thatched loft dormer window (x = MID_X-14..MID_X+14, z = D-14..D+4)
  g.box(MID_X - 14, PLATE - 2, D - 14, MID_X + 14, PLATE + 18, D + 4, PAL.plaster);
  g.clear(MID_X - 10, PLATE, D - 10, MID_X + 10, PLATE + 15, D + 1);
  addCottageWindowZ(g, MID_X - 8, MID_X + 8, PLATE + 2, PLATE + 15, D + 4, 1, glassPanes, true);
  lockRoof(g, {
    x0: MID_X - 14,
    x1: MID_X + 14,
    z0: D - 14,
    z1: D + 4,
    plate: PLATE + 18,
    rise: 12,
    hip: false,
    cover: PAL.thatchDark,
    wall: PAL.plasterWarm,
    over: 4,
  });

  // =========================================================================
  // 8. RECESSED WARM-LIT LATTICE WINDOWS (glassPanes) & INTERIOR JAM KITCHEN
  // =========================================================================
  // Front (+Z) 2 warm-lit cottage windows above jam-jar racks
  addCottageWindowZ(g, A + 14, A + 28, FLOOR1 + 20, FLOOR1 + 38, D, 1, glassPanes, true);
  addCottageWindowZ(g, B - 28, B - 14, FLOOR1 + 20, FLOOR1 + 38, D, 1, glassPanes, true);
  // Rear (-Z) 2 balanced cottage windows + upper gable vent window
  addCottageWindowZ(g, A + 14, A + 28, FLOOR1 + 20, FLOOR1 + 40, C, -1, glassPanes, true);
  addCottageWindowZ(g, B - 28, B - 14, FLOOR1 + 20, FLOOR1 + 40, C, -1, glassPanes, true);
  addCottageWindowZ(g, MID_X - 8, MID_X + 8, FLOOR1 + 44, FLOOR1 + 58, C, -1, glassPanes, false);
  // West (-X) 2 cottage windows flanking the pot-bellied hearth chimney
  addCottageWindowX(g, C + 10, C + 24, FLOOR1 + 32, FLOOR1 + 52, A, -1, glassPanes, true);
  addCottageWindowX(g, D - 24, D - 10, FLOOR1 + 32, FLOOR1 + 52, A, -1, glassPanes, true);
  // East (+X) 2 cottage windows flanking berry-press porch + upper gable casement
  addCottageWindowX(g, C + 8, C + 22, FLOOR1 + 20, FLOOR1 + 40, B, 1, glassPanes, true);
  addCottageWindowX(g, D - 22, D - 8, FLOOR1 + 20, FLOOR1 + 40, B, 1, glassPanes, true);
  addCottageWindowX(g, 68, 84, PLATE + 4, PLATE + 18, B, 1, glassPanes, false);

  // Interior Central Oak Jam-Potting Table & Rear Wall Pantry Shelves
  g.box(MID_X - 18, FLOOR1, 70, MID_X + 18, FLOOR1 + 12, 86, PAL.oak);
  g.box(MID_X - 19, FLOOR1 + 13, 69, MID_X + 19, FLOOR1 + 14, 87, PAL.plank);
  for (let jx = MID_X - 14; jx <= MID_X + 12; jx += 7) {
    g.box(jx, FLOOR1 + 15, 74, jx + 3, FLOOR1 + 19, 80, jarCols[Math.abs(jx) % 3]);
  }
  g.box(A + 14, FLOOR1, C + 8, MID_X - 16, FLOOR1 + 30, C + 16, PAL.oakDark);
  for (const sy of [FLOOR1 + 10, FLOOR1 + 20, FLOOR1 + 30]) {
    g.box(A + 15, sy, C + 9, MID_X - 17, sy + 1, C + 15, PAL.plank);
  }

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildHalflingJamKitchenVoxels();
  ctx.inspectGrid?.(g, 'root');
  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.7813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":3.8813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.7813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.0828,"y":0,"z":0.1453},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0828,"y":0,"z":-0.6047},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0828,"y":0,"z":0.1453},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.0828,"y":0,"z":1.1128},"yaw":3.1416},"contactLocal":{"position":{"x":1.0828,"y":0,"z":0.3628},"yaw":3.1416},"exitLocal":{"position":{"x":1.0828,"y":0,"z":1.1128},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0828,"y":0,"z":-0.0256},"yaw":3.1416},"contactLocal":{"position":{"x":1.0828,"y":0,"z":-0.7256},"yaw":3.1416},"exitLocal":{"position":{"x":1.0828,"y":0,"z":-0.0256},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.6813},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.8313},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.6813},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,3.8813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.0828,0,-0.6047],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.0828,0,0.3628]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0828,0,-0.7256],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.8313]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.1126,10.4875,8.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1945,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.881,"z":0,"hx":2.0378,"hz":3.0638,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.0778,"z":0,"hx":1.841,"hz":3.0638,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.8621,0,0],[1.1573,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.881,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.0778,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.1945,"z":0,"hx":1.7243,"hz":3.0638,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.7643,"z":0,"hx":2.1546,"hz":3.0638,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.3324,0,0],[0.687,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.1945,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.7643,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c7_homeb_halfling_thatch_jam_kitchen_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c7_homeb_halfling_thatch_jam_kitchen_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
