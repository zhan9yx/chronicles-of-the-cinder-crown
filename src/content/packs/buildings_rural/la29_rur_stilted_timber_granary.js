/**
 * @file src/content/packs/buildings_rural/la29_rur_stilted_timber_granary.js
 * LA29 Seat 4 Standalone Architectural Module:
 * `c5_rur_stilted_timber_granary` - 架空防潮木构粮仓 (Damp-Proof Stilted Timber Harvest Granary).
 *
 * Morning-Star countryside timber-and-dressed-stone harvest granary featuring:
 *  1. Deep solid dressed-stone foundation footings (`GRADE = 16`, `minY = -1.0m`), zero-error
 *     LOD0/LOD1 direct buffer Y-shift (`groundOffsetY = 0`), and a full perimeter grid of
 *     mushroom-cap anti-rodent dressed-stone stilt piers elevating the heavy oak sill beams
 *     and 1F grain floor (`FLOOR1 = 36`, `+1.25m`) above ground dampness.
 *  2. Two-story jettied timber granary body (`jettied_upper`) with recessed horizontal
 *     ventilation louver bays, dark oak timber framing, carved corbel brackets, sage-green
 *     shuttered windows (`glassPanes`), and a ventilated ridge cupola lantern.
 *  3. Front (+Z) elevated timber loading deck with 8-step access stair, stacked burlap grain
 *     sacks, wrought-iron wheat-sheaf signpost, cantilevered 2F sack-hoist cathead beam with
 *     iron pulley & hanging grain sack, and 4 harvest canvas banners (`clothParts`, `pin: 'top'`).
 *  4. West (-X) covered grain-winnowing porch with golden wheat trough, paired with a rear-west
 *     warm-brick grain-drying stove featuring glowing embers and an uninterrupted hollow vertical
 *     through-flue rising straight to the open chimney crown (registered in `facilities.hearths`).
 *  5. East (+X) covered grain-cart unloading porch with timber crates and a dry-masonry
 *     rainwater catchment stone trough (ZERO baked water voxels; empty stone cavity registered
 *     in `spec.waterBasin` and `interiorMeta.waterBasins`).
 */

import {
  finish,
  grid,
  lockRoof,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  steppedPier,
  wallFrame,
} from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_stilted_timber_granary';

const VS = 1 / 16;
const DIM_X = 200;
const DIM_Y = 196;
const DIM_Z = 176;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 36;
const B = 164;
const C = 32;
const D = 118;
const MID_X = 100;
const FLOOR1 = 36;
const FLOOR2 = 76;
const PLATE = 114;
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

// Dry-masonry rainwater drainage & catchment stone trough under East eaves (ZERO baked water voxels)
// Occupied footprint symmetric X: 14..186 (center 100), Z: 24..156 (center 90)
// Cavity voxel bounds: x = 173..179, y = 19..25, z = 86..100
const DRAINAGE_TROUGH_BASIN = Object.freeze({
  id: 'granary_rainwater_drainage_trough',
  kind: 'dry_masonry_drainage_trough',
  floorY: 0.1875,
  rimY: 0.5625,
  waterLevelY: 0.4375,
  centerMeters: Object.freeze([4.75, 0.375, 0.1875]),
  sizeMeters: Object.freeze([0.375, 0.375, 0.875]),
  boundsMeters: Object.freeze({
    minX: 4.5625,
    maxX: 4.9375,
    minY: 0.1875,
    maxY: 0.5625,
    minZ: -0.25,
    maxZ: 0.625,
  }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_grain_drying_kiln_hearth',
      roomId: 'stilted_grain_bins_1f',
      positionMeters: Object.freeze([-4.625, 0.75, -3.5]),
      flueExitMeters: Object.freeze([-4.625, 9.625, -3.5]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '架空防潮木构粮仓',
  nameEn: 'Damp-Proof Stilted Stone-Pillar Harvest Granary',
  lore: '采用防鼠蘑菇状阶梯石墩与高脚重木承梁架空的双层挑楼丰收谷仓，四壁以透气木百叶格栅与斜撑木骨拼构，前设高台卸粮木廊、悬挑滑轮吊粮梁与麦穗锻铁招牌，西翼附扬谷雨棚与贯通烟道烘粮砖灶，东廊置干砌防潮蓄水石槽。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  buildingRole: 'stilted_harvest_granary',
  massingTopology: 'jettied_upper',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 1.75,
  waterBasin: DRAINAGE_TROUGH_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze(['rural', 'c5_rework', 'stilted_granary', 'jettied_upper', 'prosperous_dressed_stone', 'morningstar']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([2.5, 2.375]),
  doorBaseY: 1.25,
  doorClearanceMeters: Object.freeze({ width: 1.75, height: 2.25 }),
  waterBasins: Object.freeze([DRAINAGE_TROUGH_BASIN]),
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
    doorHalf: 14,
    doorH: 36,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'stilted_grain_bins_1f',
      name: '一层架空防潮分仓谷廪',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.75, maxX: 3.75, minY: 1.25, maxY: 3.75, minZ: -3.375, maxZ: 1.5 }),
      features: Object.freeze(['防鼠蘑菇石墩架空承重梁', '分区杉木储粮仓格与金黄麦堆', '麻布粮袋垛与记账木台', '实心橡木楼梯']),
    }),
    Object.freeze({
      id: 'ventilated_seed_loft_2f',
      name: '二层挑楼通风晒种高阁',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -3.9375, maxX: 3.9375, minY: 3.75, maxY: 6.125, minZ: -3.5625, maxZ: 1.6875 }),
      features: Object.freeze(['外挑木百叶透气窗带', '前檐双扇吊粮大门与滑轮梁', '晒种木架与屋脊通风气楼']),
    }),
  ]),
});

const PAL = Object.freeze({
  plinth: paint('ashlar', 0x5c554c),
  wainscot: paint('ashlar', 0x787065),
  quoin: paint('ashlar', 0x8e8578),
  cobble: paint('tile', 0x6d665c),
  wall: paint('timber', 0xc29563),
  wallUpper: paint('timber', 0xd6ad79),
  timber: paint('timber', 0x462d1b),
  timberDark: paint('timber', 0x332012),
  plank: paint('timber', 0x8f623d),
  louver: paint('timber', 0x694528),
  roof: paint('tile', 0xa4562a),
  roofAlt: paint('tile', 0x7c3f1d),
  shutter: paint('timber', 0x3b5e46),
  brick: paint('ashlar', 0x824936),
  brickDark: paint('ashlar', 0x653525),
  grainGold: paint('plaster', 0xe5b94c),
  burlap: paint('silk', 0xc5aa7e),
  iron: paint('metal', 0x2c3036),
  brass: paint('metal', 0xc99c3c),
  undercroftShadow: paint('ashlar', 0x3d3832),
  hearthGlow: 0xff7e26,
  lanternGlow: 0xffcf78,
});

function vxToWorld(vx, vy, vz, centerX = 100, centerZ = 90) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function drawMushroomStiltPier(g, cx, cz, yBot, yTop) {
  // Deep buried footing below grade
  g.box(cx - 4, 0, cz - 4, cx + 4, GRADE - 1, cz + 4, PAL.plinth);
  // Tapered dressed-stone pier shaft
  g.box(cx - 4, yBot, cz - 4, cx + 4, yBot + 4, cz + 4, PAL.plinth);
  g.box(cx - 3, yBot + 5, cz - 3, cx + 3, yTop - 4, cz + 3, PAL.wainscot);
  // Overhanging mushroom-cap anti-rodent limestone disc (projecting 2-3 vx all around)
  g.box(cx - 5, yTop - 3, cz - 5, cx + 5, yTop - 1, cz + 5, PAL.quoin);
  g.box(cx - 4, yTop, cz - 4, cx + 4, yTop, cz + 4, PAL.quoin);
}

function addGranaryWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.timber);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.timber);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.timber);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.quoin);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.timberDark);
  // Open sage-green shutters flanking window
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 3, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutter);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 3, y1 - 1, shZ1, PAL.shutter);
  // Cross muntins
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.timberDark);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.timberDark);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xdcc8a0,
  });
}

function addGranaryWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.timber);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.timber);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.timber);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.quoin);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.timberDark);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 3, shX1, y1 - 1, z0 - 1, PAL.shutter);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 3, PAL.shutter);
  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.timberDark);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.timberDark);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xdcc8a0,
  });
}

function drawVentLouversZ(g, x0, x1, y0, y1, wallZ, outDir) {
  g.box(x0 - 1, y0 - 1, wallZ, x1 + 1, y1 + 1, wallZ + outDir, PAL.timberDark);
  for (let ly = y0 + 1; ly <= y1 - 1; ly += 3) {
    g.box(x0, ly, wallZ + outDir, x1, ly + 1, wallZ + outDir * 2, PAL.louver);
  }
}

function drawVentLouversX(g, z0, z1, y0, y1, wallX, outDir) {
  g.box(wallX, y0 - 1, z0 - 1, wallX + outDir, y1 + 1, z1 + 1, PAL.timberDark);
  for (let ly = y0 + 1; ly <= y1 - 1; ly += 3) {
    g.box(wallX + outDir, ly, z0, wallX + outDir * 2, ly + 1, z1, PAL.louver);
  }
}

function drawBurlapSack(g, cx, y0, cz, h = 8) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + h - 2, cz + 3, PAL.burlap);
  g.box(cx - 2, y0 + h - 1, cz - 2, cx + 2, y0 + h, cz + 2, PAL.burlap);
  g.box(cx - 1, y0 + h - 2, cz - 1, cx + 1, y0 + h - 2, cz + 1, PAL.timber);
}

function addLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.iron, MAT_METAL);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.iron, MAT_METAL);
}

function buildStiltedTimberGranaryVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. DEEP SOLID FOUNDATION FOOTING & MUSHROOM-CAP ANTI-RODENT STILT PIERS
  // =========================================================================
  // Continuous buried foundation pad (y = 0..GRADE-1) ensuring minY = -1.0m on slopes
  g.box(A - 4, 0, C - 4, B + 4, GRADE - 1, D + 4, PAL.plinth);
  g.box(A - 2, GRADE - 2, C - 2, B + 2, GRADE - 1, D + 2, PAL.cobble);

  // Recessed dark ventilated stone undercroft core (recessed 5 vx inside stilt perimeter)
  g.box(A + 5, GRADE, C + 5, B - 5, FLOOR1 - 5, D - 5, PAL.undercroftShadow);
  g.clear(A + 10, GRADE + 2, C + 10, B - 10, FLOOR1 - 6, D - 10);
  for (const ax of [A + 22, MID_X - 16, MID_X + 16, B - 22]) {
    g.clear(ax - 5, GRADE + 3, C + 4, ax + 5, FLOOR1 - 9, C + 11);
    g.clear(ax - 5, GRADE + 3, D - 11, ax + 5, FLOOR1 - 9, D - 4);
  }

  // Perimeter Mushroom-Cap Anti-Rodent Dressed Stone Stilt Piers
  const stiltXs = [A, A + 32, MID_X, B - 32, B];
  const stiltZs = [C, Math.floor((C + D) / 2), D];
  for (const px of stiltXs) {
    for (const pz of stiltZs) {
      if (px !== A && px !== B && pz !== C && pz !== D) continue;
      drawMushroomStiltPier(g, px, pz, GRADE, FLOOR1 - 5);
    }
  }
  // Heavy dark oak carrier sill beams & transverse joists atop mushroom-cap piers
  g.box(A - 3, FLOOR1 - 4, C - 3, B + 3, FLOOR1 - 1, C + 2, PAL.timberDark);
  g.box(A - 3, FLOOR1 - 4, D - 2, B + 3, FLOOR1 - 1, D + 3, PAL.timberDark);
  g.box(A - 3, FLOOR1 - 4, C - 3, A + 2, FLOOR1 - 1, D + 3, PAL.timberDark);
  g.box(B - 2, FLOOR1 - 4, C - 3, B + 3, FLOOR1 - 1, D + 3, PAL.timberDark);
  for (let jx = A + 8; jx <= B - 8; jx += 12) {
    g.box(jx - 1, FLOOR1 - 4, C - 4, jx + 1, FLOOR1 - 2, D + 4, PAL.timber);
  }

  // =========================================================================
  // 2. TWO-STORY JETTIED TIMBER GRANARY SHELL (1F + OVERHANGING 2F)
  // =========================================================================
  g.box(A, FLOOR1 - 1, C, B, FLOOR1, D, PAL.plank);
  g.box(A, FLOOR1, C, B, FLOOR2 - 1, D, PAL.wall);
  g.clear(A + 4, FLOOR1 + 1, C + 4, B - 4, FLOOR2 - 2, D - 4);

  // 1F Heavy Timber Corner Posts, Mid Studs & Belt Rails
  for (const tx of [A, A + 32, MID_X - 22, MID_X + 22, B - 32, B]) {
    g.box(tx - 1, FLOOR1, D - 1, tx + 1, FLOOR2 - 1, D + 1, PAL.timberDark);
    g.box(tx - 1, FLOOR1, C - 1, tx + 1, FLOOR2 - 1, C + 1, PAL.timberDark);
  }
  for (const tz of [C, C + 28, D - 28, D]) {
    g.box(A - 1, FLOOR1, tz - 1, A + 1, FLOOR2 - 1, tz + 1, PAL.timberDark);
    g.box(B - 1, FLOOR1, tz - 1, B + 1, FLOOR2 - 1, tz + 1, PAL.timberDark);
  }

  // Carved oak corbel brackets supporting the jettied 2nd floor (+3 vx overhang all around)
  const JA = A - 3;
  const JB = B + 3;
  const JC = C - 3;
  const JD = D + 3;
  for (let cx = A; cx <= B; cx += 16) {
    g.box(cx - 1, FLOOR2 - 5, D + 1, cx + 1, FLOOR2 - 2, D + 2, PAL.timberDark);
    g.box(cx - 1, FLOOR2 - 3, D + 2, cx + 1, FLOOR2 - 1, JD + 1, PAL.timberDark);
    g.box(cx - 1, FLOOR2 - 5, C - 2, cx + 1, FLOOR2 - 2, C - 1, PAL.timberDark);
    g.box(cx - 1, FLOOR2 - 3, JC - 1, cx + 1, FLOOR2 - 1, C - 2, PAL.timberDark);
  }
  for (let cz = C; cz <= D; cz += 16) {
    g.box(A - 2, FLOOR2 - 5, cz - 1, A - 1, FLOOR2 - 2, cz + 1, PAL.timberDark);
    g.box(JA - 1, FLOOR2 - 3, cz - 1, A - 2, FLOOR2 - 1, cz + 1, PAL.timberDark);
    g.box(B + 1, FLOOR2 - 5, cz - 1, B + 2, FLOOR2 - 2, cz + 1, PAL.timberDark);
    g.box(B + 2, FLOOR2 - 3, cz - 1, JB + 1, FLOOR2 - 1, cz + 1, PAL.timberDark);
  }

  // 2F Jettied Floor Deck & Upper Sunlit Timber Walls
  g.box(JA, FLOOR2 - 1, JC, JB, FLOOR2, JD, PAL.timberDark);
  g.box(JA + 1, FLOOR2, JC + 1, JB - 1, FLOOR2, JD - 1, PAL.plank);
  g.box(JA, FLOOR2 + 1, JC, JB, PLATE, JD, PAL.wallUpper);
  g.clear(JA + 4, FLOOR2 + 1, JC + 4, JB - 4, PLATE - 1, JD - 4);

  // 2F Timber Posts, Horizontal Girt Mouldings & Eave Cornice
  for (const tx of [JA, JA + 26, MID_X - 20, MID_X + 20, JB - 26, JB]) {
    g.box(tx - 1, FLOOR2, JD - 1, tx + 1, PLATE, JD + 1, PAL.timberDark);
    g.box(tx - 1, FLOOR2, JC - 1, tx + 1, PLATE, JC + 1, PAL.timberDark);
  }
  for (const tz of [JC, JC + 32, JD - 32, JD]) {
    g.box(JA - 1, FLOOR2, tz - 1, JA + 1, PLATE, tz + 1, PAL.timberDark);
    g.box(JB - 1, FLOOR2, tz - 1, JB + 1, PLATE, tz + 1, PAL.timberDark);
  }
  g.box(JA - 1, FLOOR2 + 1, JC - 1, JB + 1, FLOOR2 + 2, JD + 1, PAL.timberDark);
  g.clear(JA + 1, FLOOR2 + 1, JC + 1, JB - 1, FLOOR2 + 2, JD - 1);
  g.box(JA - 2, PLATE - 2, JC - 2, JB + 2, PLATE, JD + 2, PAL.timberDark);
  g.clear(JA + 2, PLATE - 2, JC + 2, JB - 2, PLATE, JD - 2);

  // =========================================================================
  // 3. SIGNATURE VENTILATED TIMBER LOUVER PANELS ON ALL 4 FACADES
  // =========================================================================
  drawVentLouversZ(g, A + 10, A + 28, FLOOR1 + 8, FLOOR1 + 26, D, 1);
  drawVentLouversZ(g, B - 28, B - 10, FLOOR1 + 8, FLOOR1 + 26, D, 1);
  drawVentLouversZ(g, A + 10, A + 28, FLOOR1 + 8, FLOOR1 + 26, C, -1);
  drawVentLouversZ(g, B - 28, B - 10, FLOOR1 + 8, FLOOR1 + 26, C, -1);
  drawVentLouversX(g, C + 12, C + 32, FLOOR1 + 8, FLOOR1 + 26, A, -1);
  drawVentLouversX(g, D - 32, D - 12, FLOOR1 + 8, FLOOR1 + 26, A, -1);
  drawVentLouversX(g, C + 12, C + 32, FLOOR1 + 8, FLOOR1 + 26, B, 1);
  drawVentLouversX(g, D - 32, D - 12, FLOOR1 + 8, FLOOR1 + 26, B, 1);

  drawVentLouversZ(g, JA + 8, JA + 22, FLOOR2 + 8, FLOOR2 + 28, JD, 1);
  drawVentLouversZ(g, JB - 22, JB - 8, FLOOR2 + 8, FLOOR2 + 28, JD, 1);
  drawVentLouversZ(g, JA + 8, JA + 22, FLOOR2 + 8, FLOOR2 + 28, JC, -1);
  drawVentLouversZ(g, JB - 22, JB - 8, FLOOR2 + 8, FLOOR2 + 28, JC, -1);
  drawVentLouversX(g, JC + 36, JD - 36, FLOOR2 + 10, FLOOR2 + 28, JA, -1);
  drawVentLouversX(g, JC + 36, JD - 36, FLOOR2 + 10, FLOOR2 + 28, JB, 1);

  // =========================================================================
  // 4. FRONT (+Z) ELEVATED LOADING DECK, 8-STEP STAIR, HOIST BEAM & SIGNPOST
  // =========================================================================
  const deckX0 = A + 12;
  const deckX1 = B - 12;
  const deckZ0 = D + 1;
  const deckZ1 = D + 20;

  // Buried stone foundation pad under front deck & stairs
  g.box(deckX0 - 4, 0, deckZ0, deckX1 + 4, GRADE - 1, D + 38, PAL.plinth);
  g.box(deckX0 - 2, GRADE - 1, D + 20, deckX1 + 2, GRADE - 1, D + 38, PAL.cobble);

  for (const px of [deckX0 + 4, MID_X - 20, MID_X + 20, deckX1 - 4]) {
    drawMushroomStiltPier(g, px, deckZ1 - 3, GRADE, FLOOR1 - 5);
  }
  g.box(deckX0, FLOOR1 - 4, deckZ0, deckX1, FLOOR1 - 2, deckZ1, PAL.timberDark);
  g.box(deckX0, FLOOR1 - 1, deckZ0, deckX1, FLOOR1, deckZ1, PAL.plank);

  // Solid 8-step access staircase rising from grade (y=16) to loading deck (y=36)
  const stairX0 = MID_X - 18;
  const stairX1 = MID_X + 10;
  for (let s = 0; s < 8; s += 1) {
    const sy = GRADE + Math.floor(((s + 1) * (FLOOR1 - GRADE)) / 8);
    const sz0 = deckZ1 + 1 + (7 - s) * 2;
    const sz1 = sz0 + 1;
    g.box(stairX0, GRADE, sz0, stairX1, sy, sz1, PAL.plank);
    g.box(stairX0 - 3, GRADE, sz0, stairX0 - 1, sy + 2, sz1, PAL.wainscot);
    g.box(stairX1 + 1, GRADE, sz0, stairX1 + 3, sy + 2, sz1, PAL.wainscot);
  }
  // Wheelbarrow grain-sack plank ramp beside the stairs
  for (let r = 0; r < 16; r += 1) {
    const ry = GRADE + Math.floor(((16 - r) * (FLOOR1 - GRADE)) / 16);
    g.box(stairX1 + 4, GRADE, deckZ1 + 1 + r, stairX1 + 13, ry, deckZ1 + 1 + r, PAL.timber);
  }

  // Balustrades & Porch Posts
  g.box(deckX0, FLOOR1 + 1, deckZ1 - 1, stairX0 - 2, FLOOR1 + 2, deckZ1, PAL.timber);
  g.box(deckX0, FLOOR1 + 11, deckZ1 - 1, stairX0 - 2, FLOOR1 + 13, deckZ1, PAL.timberDark);
  for (let bx = deckX0 + 2; bx <= stairX0 - 4; bx += 6) {
    g.box(bx, FLOOR1 + 2, deckZ1 - 1, bx + 1, FLOOR1 + 11, deckZ1, PAL.plank);
  }
  g.box(deckX0, FLOOR1 + 1, deckZ0, deckX0 + 1, FLOOR1 + 13, deckZ1, PAL.timberDark);
  g.box(deckX1 - 1, FLOOR1 + 1, deckZ0, deckX1, FLOOR1 + 13, deckZ1, PAL.timberDark);
  for (const px of [deckX0 + 2, MID_X - 22, MID_X + 22, deckX1 - 2]) {
    g.box(px - 1, FLOOR1 + 1, deckZ1 - 2, px + 1, FLOOR2 + 2, deckZ1, PAL.timberDark);
    for (let k = 0; k < 6; k += 1) {
      g.box(px - 1, FLOOR2 - 6 + k, deckZ1 - 2 - k, px + 1, FLOOR2 - 5 + k, deckZ1 - 1 - k, PAL.timber);
    }
  }
  // Front Loading Deck Sloped Shingle Awning Roof
  for (let j = 0; j <= 18; j += 1) {
    const ry = FLOOR2 + 1 + Math.floor((18 - j) / 2);
    g.box(deckX0 - 2, ry, D + 2 + j, MID_X - 18, ry + 2, D + 2 + j, PAL.roofAlt);
    g.box(MID_X + 18, ry, D + 2 + j, deckX1 + 2, ry + 2, D + 2 + j, PAL.roofAlt);
  }

  // Front 1F Wide Double Granary Doorway with Arched Surround
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const doorHalf = 14;
  const doorH = 36;
  g.clear(MID_X - doorHalf, FLOOR1 + 1, D - 4, MID_X + doorHalf, FLOOR1 + doorH, D + 3);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 12,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.timberDark,
    joint: PAL.timber,
    key: PAL.brass,
  });
  g.box(MID_X - doorHalf - 8, FLOOR1 + 1, D + 2, MID_X - doorHalf - 1, FLOOR1 + doorH - 4, D + 3, PAL.plank);
  g.box(MID_X + doorHalf + 1, FLOOR1 + 1, D + 2, MID_X + doorHalf + 8, FLOOR1 + doorH - 4, D + 3, PAL.plank);
  g.box(MID_X - doorHalf - 8, FLOOR1 + 10, D + 4, MID_X - doorHalf - 1, FLOOR1 + 11, D + 4, PAL.iron, MAT_METAL);
  g.box(MID_X + doorHalf + 1, FLOOR1 + 10, D + 4, MID_X + doorHalf + 8, FLOOR1 + 11, D + 4, PAL.iron, MAT_METAL);
  addLantern(g, MID_X - doorHalf - 5, FLOOR1 + 22, D + 6);
  addLantern(g, MID_X + doorHalf + 5, FLOOR1 + 22, D + 6);

  // Stacked burlap grain sacks & open grain tub on front loading deck
  drawBurlapSack(g, deckX0 + 10, FLOOR1 + 1, deckZ0 + 8, 9);
  drawBurlapSack(g, deckX0 + 18, FLOOR1 + 1, deckZ0 + 9, 8);
  drawBurlapSack(g, deckX0 + 14, FLOOR1 + 10, deckZ0 + 8, 7);
  g.box(deckX1 - 18, FLOOR1 + 1, deckZ0 + 5, deckX1 - 6, FLOOR1 + 9, deckZ0 + 15, PAL.timber);
  g.box(deckX1 - 17, FLOOR1 + 9, deckZ0 + 6, deckX1 - 7, FLOOR1 + 11, deckZ0 + 14, PAL.grainGold);

  // Wrought-Iron Harvest Wheat-Sheaf Signpost on front-east corner of deck
  const signX = deckX1 - 2;
  g.box(signX, FLOOR1 + 22, deckZ1, signX, FLOOR1 + 24, deckZ1 + 13, PAL.iron, MAT_METAL);
  g.box(signX, FLOOR1 + 12, deckZ1 + 3, signX, FLOOR1 + 21, deckZ1 + 12, PAL.timberDark);
  g.box(signX - 1, FLOOR1 + 14, deckZ1 + 5, signX + 1, FLOOR1 + 19, deckZ1 + 10, PAL.grainGold);
  g.box(signX, FLOOR1 + 13, deckZ1 + 4, signX, FLOOR1 + 20, deckZ1 + 11, PAL.brass, MAT_METAL);

  // 2F Front Cantilevered Sack-Hoist Balcony, Double Hoist Doors & Overhead Cathead Boom
  g.box(MID_X - 16, FLOOR2 - 1, JD + 1, MID_X + 16, FLOOR2, JD + 12, PAL.plank);
  g.box(MID_X - 16, FLOOR2 - 3, JD + 1, MID_X - 14, FLOOR2 - 1, JD + 11, PAL.timberDark);
  g.box(MID_X + 14, FLOOR2 - 3, JD + 1, MID_X + 16, FLOOR2 - 1, JD + 11, PAL.timberDark);
  g.box(MID_X - 16, FLOOR2 + 1, JD + 10, MID_X - 10, FLOOR2 + 11, JD + 12, PAL.timber);
  g.box(MID_X + 10, FLOOR2 + 1, JD + 10, MID_X + 16, FLOOR2 + 11, JD + 12, PAL.timber);
  g.clear(MID_X - 10, FLOOR2 + 1, JD - 4, MID_X + 10, FLOOR2 + 30, JD + 2);
  g.box(MID_X - 12, FLOOR2 + 1, JD, MID_X - 11, FLOOR2 + 32, JD + 2, PAL.timberDark);
  g.box(MID_X + 11, FLOOR2 + 1, JD, MID_X + 12, FLOOR2 + 32, JD + 2, PAL.timberDark);
  g.box(MID_X - 12, FLOOR2 + 31, JD, MID_X + 12, FLOOR2 + 33, JD + 2, PAL.timberDark);
  g.box(MID_X - 18, FLOOR2 + 2, JD + 2, MID_X - 13, FLOOR2 + 29, JD + 3, PAL.shutter);
  g.box(MID_X + 13, FLOOR2 + 2, JD + 2, MID_X + 18, FLOOR2 + 29, JD + 3, PAL.shutter);
  // Cantilevered Overhead Hoist Cathead Beam + Iron Pulley + Hanging Grain Sack
  g.box(MID_X - 2, PLATE + 4, JD - 6, MID_X + 2, PLATE + 8, JD + 22, PAL.timberDark);
  for (let k = 0; k < 8; k += 1) {
    g.box(MID_X - 1, PLATE - 4 + k, JD + 2 + k, MID_X + 1, PLATE - 3 + k, JD + 3 + k, PAL.timber);
  }
  g.box(MID_X - 2, PLATE - 3, JD + 15, MID_X + 2, PLATE + 3, JD + 20, PAL.iron, MAT_METAL);
  g.box(MID_X, FLOOR2 + 16, JD + 17, MID_X, PLATE - 4, JD + 17, PAL.iron, MAT_METAL);
  drawBurlapSack(g, MID_X, FLOOR2 + 8, JD + 17, 9);

  // 4 Harvest Canvas Banners / Grain Guild Pennants (`pin: 'top'` strictly!)
  const bannerDefs = [
    { vx: deckX0 + 11, vy: FLOOR2 - 8, vz: deckZ1 + 1.2, w: 0.65, h: 0.95, tint: 0x9e3e2c, ph: 0.2 },
    { vx: deckX1 - 11, vy: FLOOR2 - 8, vz: deckZ1 + 1.2, w: 0.65, h: 0.95, tint: 0x3b5e46, ph: 1.1 },
    { vx: MID_X - 23, vy: PLATE - 10, vz: JD + 3.2, w: 0.52, h: 1.15, tint: 0xd8a842, ph: 2.0 },
    { vx: MID_X + 23, vy: PLATE - 10, vz: JD + 3.2, w: 0.52, h: 1.15, tint: 0xd8a842, ph: 2.9 },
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
  // 5. WEST (-X) COVERED WINNOWING PORCH & GRAIN-DRYING BRICK STOVE (TRUE FLUE)
  // =========================================================================
  const wpX0 = 14;
  const wpZ0 = 44;
  const wpZ1 = 108;
  g.box(wpX0, 0, 26, A - 1, GRADE - 1, wpZ1, PAL.plinth);
  g.box(wpX0 + 1, GRADE - 1, wpZ0, A - 1, GRADE - 1, wpZ1, PAL.cobble);
  for (const pz of [wpZ0 + 4, 76, wpZ1 - 4]) {
    drawMushroomStiltPier(g, wpX0 + 4, pz, GRADE, GRADE + 10);
    g.box(wpX0 + 3, GRADE + 11, pz - 1, wpX0 + 5, FLOOR2 - 10, pz + 1, PAL.timberDark);
  }
  for (let j = 0; j <= A - wpX0 + 2; j += 1) {
    const ry = FLOOR2 - 11 + Math.floor(j / 2);
    g.box(wpX0 - 1 + j, ry, wpZ0 - 2, wpX0 - 1 + j, ry + 2, wpZ1 + 2, PAL.roofAlt);
  }
  g.box(wpX0 + 8, GRADE, wpZ0 + 16, A - 6, GRADE + 10, wpZ1 - 16, PAL.plank);
  g.box(wpX0 + 9, GRADE + 10, wpZ0 + 18, A - 7, GRADE + 13, wpZ1 - 18, PAL.grainGold);
  drawBurlapSack(g, wpX0 + 12, GRADE, wpZ1 - 10, 9);

  // Rear-West Warm-Brick Grain-Drying Stove & Tall Chimney with True Hollow Through-Flue
  // Stove footprint: x = 18..A, z = 26..42; flue center x = 26, z = 34
  g.box(18, 0, 26, A, GRADE + 26, 42, PAL.brick);
  g.box(17, GRADE, 25, A, GRADE + 6, 43, PAL.wainscot);
  g.box(20, GRADE + 27, 28, A - 1, FLOOR2 + 10, 40, PAL.brick);
  g.box(21, FLOOR2 + 11, 29, 31, 170, 39, PAL.brick);
  g.box(20, 169, 28, 32, 171, 40, PAL.quoin);
  // Arched firebox opening on West face + glowing drying embers
  g.clear(18, GRADE + 8, 30, 29, GRADE + 20, 38);
  g.box(21, GRADE + 8, 31, 28, GRADE + 10, 37, PAL.hearthGlow, MAT_LAMP);
  // TRUE UNINTERRUPTED HOLLOW VERTICAL THROUGH-FLUE from firebox straight to open crown!
  g.clear(23, GRADE + 11, 31, 29, 172, 37);

  // =========================================================================
  // 6. EAST (+X) CART UNLOADING PORCH & DRY-MASONRY RAINWATER TROUGH (0 WATER)
  // =========================================================================
  const epX1 = 186;
  const epZ0 = 42;
  const epZ1 = 108;
  g.box(B + 1, 0, epZ0, epX1, GRADE - 1, epZ1, PAL.plinth);
  g.box(B + 1, GRADE - 1, epZ0, epX1 - 1, GRADE - 1, epZ1, PAL.cobble);
  for (const pz of [epZ0 + 4, 75, epZ1 - 4]) {
    drawMushroomStiltPier(g, epX1 - 4, pz, GRADE, GRADE + 10);
    g.box(epX1 - 5, GRADE + 11, pz - 1, epX1 - 3, FLOOR2 - 10, pz + 1, PAL.timberDark);
  }
  for (let j = 0; j <= epX1 - B + 2; j += 1) {
    const ry = FLOOR2 - 11 + Math.floor(j / 2);
    g.box(epX1 + 1 - j, ry, epZ0 - 2, epX1 + 1 - j, ry + 2, epZ1 + 2, PAL.roofAlt);
  }
  g.box(B + 5, GRADE, epZ0 + 10, B + 17, GRADE + 11, epZ0 + 24, PAL.plank);
  g.box(B + 6, GRADE + 12, epZ0 + 12, B + 15, GRADE + 20, epZ0 + 22, PAL.timber);
  drawBurlapSack(g, B + 10, GRADE, epZ0 + 32, 9);

  // Dry-Masonry Rainwater Drainage Stone Trough (ZERO baked water voxels!)
  // Outer stone rim: x = 171..181, y = 16..25, z = 84..102
  // Inner empty cavity: x = 173..179, y = 19..25, z = 86..100
  g.box(171, GRADE, 84, 181, GRADE + 9, 102, PAL.wainscot);
  g.box(170, GRADE + 8, 83, 182, GRADE + 9, 103, PAL.quoin);
  g.clear(173, GRADE + 3, 86, 179, GRADE + 11, 100);
  g.box(175, FLOOR2 - 12, 92, 177, FLOOR2 - 10, 94, PAL.iron, MAT_METAL);

  // =========================================================================
  // 7. REAR (-Z) STEPPED STONE BUTTRESS & COVERED GRAIN-BAGGING CHUTE
  // =========================================================================
  for (const bx of [A + 10, MID_X, B - 10]) {
    steppedPier(rearStamp, {
      center: bx,
      base: GRADE,
      spring: PLATE - 4,
      half: 4,
      stone: PAL.wainscot,
      trim: PAL.quoin,
    });
  }
  // Symmetric Rear (-Z) covered grain-bagging chute (East-Rear) & seed-sorting trough (West-Rear)
  for (const ox of [MID_X - 36, MID_X + 18]) {
    g.box(ox, FLOOR1 + 2, C - 10, ox + 18, FLOOR1 + 8, C - 1, PAL.plank);
    g.box(ox - 1, FLOOR1 + 1, C - 11, ox, FLOOR1 + 10, C - 1, PAL.timberDark);
    g.box(ox + 18, FLOOR1 + 1, C - 11, ox + 19, FLOOR1 + 10, C - 1, PAL.timberDark);
    g.box(ox + 1, FLOOR1 + 8, C - 9, ox + 17, FLOOR1 + 10, C - 2, PAL.grainGold);
    g.box(ox - 1, GRADE, C - 10, ox + 1, FLOOR1 + 22, C - 8, PAL.timberDark);
    g.box(ox + 17, GRADE, C - 10, ox + 19, FLOOR1 + 22, C - 8, PAL.timberDark);
    for (let j = 0; j <= 10; j += 1) {
      const ry = FLOOR1 + 22 + Math.floor(j / 2);
      g.box(ox - 3, ry, C - 12 + j, ox + 21, ry + 2, C - 12 + j, PAL.roofAlt);
    }
  }
  // Rear 2F Cantilevered Seed-Airing Balcony & Shingle Rain-Hood for deep North (-Z) relief
  g.box(MID_X - 24, FLOOR2 - 1, JC - 8, MID_X + 24, FLOOR2, JC - 1, PAL.plank);
  for (const cx of [MID_X - 22, MID_X - 8, MID_X + 8, MID_X + 22]) {
    g.box(cx - 1, FLOOR2 - 5, JC - 6, cx + 1, FLOOR2 - 2, JC - 1, PAL.timberDark);
    g.box(cx - 1, FLOOR2 + 1, JC - 8, cx + 1, FLOOR2 + 11, JC - 7, PAL.timberDark);
  }
  g.box(MID_X - 24, FLOOR2 + 10, JC - 8, MID_X + 24, FLOOR2 + 12, JC - 7, PAL.timberDark);
  for (let bx = MID_X - 20; bx <= MID_X + 20; bx += 6) {
    g.box(bx, FLOOR2 + 1, JC - 8, bx + 1, FLOOR2 + 10, JC - 7, PAL.plank);
  }
  for (let j = 0; j <= 8; j += 1) {
    const ry = PLATE - 10 + Math.floor(j / 2);
    g.box(MID_X - 26, ry, JC - 10 + j, MID_X + 26, ry + 2, JC - 10 + j, PAL.roofAlt);
  }
  addLantern(g, MID_X, FLOOR2 + 18, JC - 6);

  // =========================================================================
  // 8. TERRACOTTA-CEDAR GABLE ROOF & VENTILATED RIDGE CUPOLA LANTERN
  // =========================================================================
  lockRoof(g, {
    x0: JA,
    x1: JB,
    z0: JC,
    z1: JD,
    plate: PLATE,
    rise: RISE,
    hip: false,
    cover: PAL.roof,
    wall: PAL.wallUpper,
    over: 6,
  });
  for (let rx = JA - 2; rx <= JB + 2; rx += 8) {
    g.box(rx - 1, PLATE - 4, JC - 5, rx + 1, PLATE - 2, JC - 1, PAL.timberDark);
    g.box(rx - 1, PLATE - 4, JD + 1, rx + 1, PLATE - 2, JD + 5, PAL.timberDark);
  }
  const cupX0 = MID_X - 18;
  const cupX1 = MID_X + 18;
  const cupZ0 = Math.floor((C + D) / 2) - 12;
  const cupZ1 = Math.floor((C + D) / 2) + 12;
  g.box(cupX0, RIDGE_Y - 6, cupZ0, cupX1, RIDGE_Y + 8, cupZ1, PAL.timberDark);
  g.clear(cupX0 + 3, RIDGE_Y - 2, cupZ0 + 3, cupX1 - 3, RIDGE_Y + 6, cupZ1 - 3);
  drawVentLouversZ(g, cupX0 + 4, cupX1 - 4, RIDGE_Y - 1, RIDGE_Y + 6, cupZ1, 1);
  drawVentLouversZ(g, cupX0 + 4, cupX1 - 4, RIDGE_Y - 1, RIDGE_Y + 6, cupZ0, -1);
  lockRoof(g, {
    x0: cupX0,
    x1: cupX1,
    z0: cupZ0,
    z1: cupZ1,
    plate: RIDGE_Y + 8,
    rise: 10,
    hip: true,
    cover: PAL.roofAlt,
    wall: PAL.timberDark,
    over: 4,
  });
  g.box(MID_X, RIDGE_Y + 18, Math.floor((C + D) / 2), MID_X, RIDGE_Y + 26, Math.floor((C + D) / 2), PAL.iron, MAT_METAL);
  g.box(MID_X - 4, RIDGE_Y + 23, Math.floor((C + D) / 2), MID_X + 4, RIDGE_Y + 24, Math.floor((C + D) / 2), PAL.brass, MAT_METAL);

  // =========================================================================
  // 9. RECESSED SHUTTERED WINDOWS (glassPanes) & 2-STORY WALKABLE INTERIOR
  // =========================================================================
  addGranaryWindowZ(g, JA + 28, JA + 42, FLOOR2 + 10, FLOOR2 + 28, JD, 1, glassPanes);
  addGranaryWindowZ(g, JB - 42, JB - 28, FLOOR2 + 10, FLOOR2 + 28, JD, 1, glassPanes);
  addGranaryWindowZ(g, JA + 28, JA + 42, FLOOR2 + 10, FLOOR2 + 28, JC, -1, glassPanes);
  addGranaryWindowZ(g, MID_X - 7, MID_X + 7, FLOOR2 + 10, FLOOR2 + 28, JC, -1, glassPanes);
  addGranaryWindowZ(g, JB - 42, JB - 28, FLOOR2 + 10, FLOOR2 + 28, JC, -1, glassPanes);
  addGranaryWindowX(g, JC + 14, JC + 28, FLOOR2 + 10, FLOOR2 + 28, JA, -1, glassPanes);
  addGranaryWindowX(g, JD - 28, JD - 14, FLOOR2 + 10, FLOOR2 + 28, JA, -1, glassPanes);
  addGranaryWindowX(g, JC + 14, JC + 28, FLOOR2 + 10, FLOOR2 + 28, JB, 1, glassPanes);
  addGranaryWindowX(g, JD - 28, JD - 14, FLOOR2 + 10, FLOOR2 + 28, JB, 1, glassPanes);
  addGranaryWindowX(g, Math.floor((C + D) / 2) - 6, Math.floor((C + D) / 2) + 6, PLATE + 8, PLATE + 20, JA, -1, glassPanes);
  addGranaryWindowX(g, Math.floor((C + D) / 2) - 6, Math.floor((C + D) / 2) + 6, PLATE + 8, PLATE + 20, JB, 1, glassPanes);

  // 1F Interior Divided Timber Grain Cribs & Heaped Golden Wheat
  g.box(A + 8, FLOOR1 + 1, C + 8, A + 42, FLOOR1 + 14, C + 34, PAL.plank);
  g.clear(A + 10, FLOOR1 + 2, C + 10, A + 40, FLOOR1 + 15, C + 32);
  g.box(A + 10, FLOOR1 + 2, C + 10, A + 40, FLOOR1 + 11, C + 32, PAL.grainGold);
  g.box(B - 42, FLOOR1 + 1, C + 8, B - 8, FLOOR1 + 14, C + 34, PAL.plank);
  g.clear(B - 40, FLOOR1 + 2, C + 10, B - 10, FLOOR1 + 15, C + 32);
  g.box(B - 40, FLOOR1 + 2, C + 10, B - 10, FLOOR1 + 11, C + 32, PAL.grainGold);

  // 15-Step Solid Oak Interior Staircase (East-South interior bay, rising FLOOR1 -> FLOOR2)
  const stX0 = B - 22;
  const stX1 = B - 8;
  g.clear(stX0 - 1, FLOOR2 - 1, C + 40, stX1 + 1, FLOOR2 + 2, D - 10);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + Math.floor(((i + 1) * (FLOOR2 - FLOOR1)) / 15);
    const sz0 = D - 14 - i * 2;
    g.box(stX0, FLOOR1 + 1, sz0, stX1, sy, sz0 + 1, PAL.plank);
  }

  // 2F Seed Drying Racks & Warm Hanging Lantern
  g.box(JA + 12, FLOOR2 + 1, JC + 12, JA + 44, FLOOR2 + 14, JC + 24, PAL.timber);
  g.box(JA + 14, FLOOR2 + 14, JC + 14, JA + 42, FLOOR2 + 16, JC + 22, PAL.grainGold);
  addLantern(g, MID_X, PLATE - 10, Math.floor((C + D) / 2));

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildStiltedTimberGranaryVoxels();
  // Assign canonical semantic materials to slot-1 voxels (zero geometry/RGB change)
  if (g?.cells && g._matIndexByKey && Array.isArray(g.materialKeys)) {
    const _pal = [
      [0x5c554c, 'stone'], [0x787065, 'ashlar'], [0x8e8578, 'ashlar'], [0x3d3832, 'stone'], [0x6d665c, 'stone'],
      [0x824936, 'tile'], [0x653525, 'tile'], [0xa4562a, 'tile'], [0x7c3f1d, 'tile'],
      [0xc29563, 'timber'], [0xd6ad79, 'timber'], [0x462d1b, 'timber'], [0x332012, 'timber'],
      [0x8f623d, 'timber'], [0x694528, 'timber'], [0x3b5e46, 'timber'],
      [0xe5b94c, 'thatch'],
      [0xc5aa7e, 'fabric'],
      [0x2c3036, 'iron'], [0xc99c3c, 'brass'],
      [0xff7e26, 'emissive_rune'], [0xffcf78, 'emissive_rune'],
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
        let best = 'timber', bestD = 1e12;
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
    kineticMetadata: [],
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
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.0625},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1625},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.0625},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1484,"y":0,"z":0.1031},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1484,"y":0,"z":-0.6469},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1484,"y":0,"z":0.1031},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1484,"y":0,"z":1.1381},"yaw":3.1416},"contactLocal":{"position":{"x":1.1484,"y":0,"z":0.3881},"yaw":3.1416},"exitLocal":{"position":{"x":1.1484,"y":0,"z":1.1381},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1484,"y":0,"z":-0.0763},"yaw":3.1416},"contactLocal":{"position":{"x":1.1484,"y":0,"z":-0.7762},"yaw":3.1416},"exitLocal":{"position":{"x":1.1484,"y":0,"z":-0.0763},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.9625},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.1125},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.9625},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1625]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1484,0,-0.6469],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1484,0,0.3881]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1484,0,-0.7762],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.1125]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.7376,11.8625,9.425],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3275,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-1.995,"z":0,"hx":2.1613,"hz":3.2775,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.2013,"z":0,"hx":1.955,"hz":3.2775,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.9143,0,0],[1.2238,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-1.995,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.2013,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.3275,"z":0,"hx":1.8288,"hz":3.2775,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.8688,"z":0,"hx":2.2876,"hz":3.2775,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.4131,0,0],[0.725,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.3275,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.8688,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c5_rur_stilted_timber_granary_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_stilted_timber_granary_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
function __arch46OrigBuild(...args) {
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
