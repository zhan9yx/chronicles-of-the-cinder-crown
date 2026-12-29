/**
 * @file src/content/packs/buildings_rural/la28_rur_carpenter_sawhorse_joinery.js
 * LA28 Seat 9 Standalone Architectural Module:
 * `c5_rur_carpenter_sawhorse_joinery` - 木匠锯马细木工坊 (Carpenter Sawhorse Joinery).
 *
 * Pine-and-cedar timber joinery workshop featuring:
 *  1. Deep solid fieldstone foundation skirt (`GRADE = 16`, `minY = -1.0m`), zero-error
 *     LOD0/LOD1 direct buffer Y-shift (`groundOffsetY = 0`), stepped buttresses (`steppedPier`),
 *     and half-timber cream plaster walls.
 *  2. Front (+Z) wide cantilevered timber work-porch canopy supported by diagonal knee-braces,
 *     housing twin X-frame sawhorses cradling a peeled pine log, planed lumber stacks, tool
 *     chests, a wrought-iron handsaw signpost, and canvas dust curtains (`clothParts`, `pin: 'top'`).
 *  3. West (-X) warm-brick glue-pot & workshop warming stove with glowing embers and an
 *     uninterrupted hollow vertical through-flue rising straight to the open chimney crown
 *     (registered in `facilities.hearths`), flanked by a seasoned lumber drying rack.
 *  4. East (+X) covered beam-storage porch with a dry-masonry grindstone sharpening trough
 *     (ZERO baked water voxels; empty stone cavity registered in `spec.waterBasin` and
 *     `interiorMeta.waterBasins`) and 2F timber hoist beam.
 *  5. Rear (-Z) arched lumber-cart doorway & shingle hood, steep cedar-shingle gable roof
 *     with front hoist dormer, deeply recessed shuttered windows (`glassPanes`), and a
 *     2-story walkable workshop with solid oak staircase to the drying loft.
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

export const entryId = 'c5_rur_carpenter_sawhorse_joinery';

const VS = 1 / 16;
const DIM_X = 208;
const DIM_Y = 196;
const DIM_Z = 184;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 34;
const B = 168;
const C = 32;
const D = 122;
const MID_X = 101;
const FLOOR1 = 20;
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

// Dry-masonry chisel-sharpening grindstone stone trough on East porch (ZERO baked water voxels)
// Cavity voxel bounds: x = 173..179, y = 21..27, z = 90..104
// Occupied footprint symmetric X: 16..192 (center 104), Z: 20..160 (center 90)
const GRINDSTONE_TROUGH_BASIN = Object.freeze({
  id: 'carpenter_grindstone_trough',
  kind: 'dry_masonry_sharpening_trough',
  floorY: 0.3125,
  rimY: 0.8125,
  waterLevelY: 0.6875,
  centerMeters: Object.freeze([4.5, 0.5625, 0.4375]),
  sizeMeters: Object.freeze([0.375, 0.375, 0.875]),
  boundsMeters: Object.freeze({
    minX: 4.3125,
    maxX: 4.6875,
    minY: 0.3125,
    maxY: 0.8125,
    minZ: 0.0,
    maxZ: 0.875,
  }),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_glue_pot_workshop_hearth',
      roomId: 'carpenter_joinery_floor_1f',
      positionMeters: Object.freeze([-4.375, 0.5, -1.0]),
      flueExitMeters: Object.freeze([-4.6875, 9.375, -1.0]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '木匠锯马细木工坊',
  nameEn: 'Cantilever-Canopy Timber Carpenter Sawhorse Joinery',
  lore: '散发松杉刨花清香的木匠细木工坊，前檐由成排斜撑木托梁外挑宽大作业雨棚，廊下安放双人锯木马架、剥皮松木原木、刨削木垛与手锯锻铁招牌，西翼设贯通烟道热胶取暖砖灶，东廊置干砌磨刀石水槽。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_clockwork_relic_expedition',
  buildingRole: 'carpenter_sawhorse_joinery',
  massingTopology: 'T_junction',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 1.75,
  waterBasin: GRINDSTONE_TROUGH_BASIN,
  facilities: FACILITIES,
  tags: Object.freeze(['rural', 'c5_rework', 'carpenter_joinery', 'T_junction', 'weathered_commoner']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([2.875, 2.375]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 1.75, height: 2.375 }),
  waterBasins: Object.freeze([GRINDSTONE_TROUGH_BASIN]),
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
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'carpenter_joinery_floor_1f',
      name: '一层细木榫卯工坊与锯木廊',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -4.0625, maxX: 3.6875, minY: 0.25, maxY: 3.0, minZ: -3.3125, maxZ: 1.6875 }),
      features: Object.freeze(['西墙贯通烟道热胶取暖砖灶', '双人锯木马架与剥皮松木', '榫卯细木刨削长案与车床', '实心橡木楼梯']),
    }),
    Object.freeze({
      id: 'seasoned_lumber_loft_2f',
      name: '二层阴干板材与木料阁楼',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -4.0625, maxX: 3.6875, minY: 3.125, maxY: 5.375, minZ: -3.3125, maxZ: 1.6875 }),
      features: Object.freeze(['阴干松杉长板垛', '前檐与东翼吊木滑轮口']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x4a4640),
  plinth: paint('ashlar', 0x5c5750),
  wainscot: paint('ashlar', 0x736e66),
  quoin: paint('ashlar', 0x878178),
  cobble: paint('tile', 0x6b645c),
  wall: paint('plaster', 0xd6c7b0),
  wallUpper: paint('plaster', 0xdfd1bb),
  timber: paint('timber', 0x4a2f1d),
  timberDark: paint('timber', 0x342013),
  pinePlank: paint('timber', 0x8e613c),
  endgrain: paint('timber', 0xc28a58),
  shingle: paint('tile', 0x784d33),
  shingleDark: paint('tile', 0x5c3924),
  shutter: paint('timber', 0x6e3416),
  brick: paint('ashlar', 0x824634),
  brickDark: paint('ashlar', 0x663526),
  canvas: paint('silk', 0xd8c8aa),
  bannerOchre: paint('silk', 0xb87634),
  iron: paint('metal', 0x2d3138),
  brass: paint('metal', 0xcfa044),
  emberGlow: 0xff7b26,
  lanternGlow: 0xffc85e,
});

function vxToWorld(vx, vy, vz, centerX = 104, centerZ = 90) {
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
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.iron, MAT_METAL);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.iron, MAT_METAL);
}

function addJoineryWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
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
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 3, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutter);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 3, y1 - 1, shZ1, PAL.shutter);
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

function addJoineryWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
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

function buildCarpenterJoineryVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const joineryMatMap = new Map([
    [PAL.stoneDeep, 'stone'],
    [PAL.plinth, 'ashlar'],
    [PAL.wainscot, 'ashlar'],
    [PAL.quoin, 'ashlar'],
    [PAL.cobble, 'stone'],
    [PAL.wall, 'plaster'],
    [PAL.wallUpper, 'plaster'],
    [PAL.timber, 'timber'],
    [PAL.timberDark, 'timber'],
    [PAL.pinePlank, 'timber'],
    [PAL.endgrain, 'endgrain'],
    [PAL.shingle, 'tile'],
    [PAL.shingleDark, 'tile'],
    [PAL.shutter, 'timber'],
    [PAL.brick, 'ashlar'],
    [PAL.brickDark, 'ashlar'],
    [PAL.canvas, 'fabric'],
    [PAL.bannerOchre, 'fabric'],
    [PAL.iron, 'iron'],
    [PAL.brass, 'brass'],
    [PAL.emberGlow, 'emissive_rune'],
    [PAL.lanternGlow, 'emissive_rune'],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const resolvedMat = mat === 'emissive_lamp' ? 'emissive_rune' : (mat ?? joineryMatMap.get(colorOrFn) ?? 'timber');
    return _origBox(x0, y0, z0, x1, y1, z1, colorOrFn, resolvedMat);
  };
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. DEEP SOLID FIELDSTONE FOUNDATION SKIRT & TIMBER WORKYARD APRON
  // =========================================================================
  // Symmetric X: 16..192 (center 104), Z: 20..160 (center 90)
  g.box(16, 0, 20, 192, GRADE - 1, 160, PAL.stoneDeep);
  g.box(18, GRADE, 22, 190, GRADE + 2, 158, PAL.cobble);
  g.box(A - 2, GRADE + 3, C - 2, B + 2, FLOOR1 - 1, D + 4, PAL.plinth);
  g.box(A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, PAL.pinePlank);

  // =========================================================================
  // 2. HALF-TIMBER JOINERY SHELL + SOLID OAK STAIRCASE TO 2F DRYING LOFT
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 14, D, PAL.wainscot);
  g.box(A, FLOOR1 + 15, C, B, FLOOR2 - 1, D, PAL.wall);
  g.box(A, FLOOR2, C, B, PLATE, D, PAL.wallUpper);
  addCorniceBand(g, A, B, C, D, FLOOR1 + 14, 2, 2, PAL.timber);
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 3, 2, PAL.timberDark);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 3, PAL.timberDark);

  // Hollow 1F Joinery Workshop & 2F Seasoned Lumber Loft
  g.clear(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 3, D - 5);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, PAL.pinePlank);
  g.clear(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 2, D - 5);

  // Solid 15-step oak staircase in rear-east corner (1F -> 2F)
  g.clear(B - 24, FLOOR2 - 2, C + 8, B - 6, FLOOR2 + 1, C + 50);
  for (let s = 0; s < 15; s += 1) {
    const sy = FLOOR1 + s * 3;
    const sz1 = C + 48 - s * 3;
    g.box(B - 22, FLOOR1, sz1 - 3, B - 6, sy + 2, sz1, PAL.timber);
    g.box(B - 23, sy + 2, sz1 - 3, B - 6, sy + 2, sz1, PAL.pinePlank);
  }
  g.box(B - 25, FLOOR2 + 1, C + 8, B - 24, FLOOR2 + 13, C + 50, PAL.timberDark);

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

  // Projecting half-timber framing posts & diagonal braces on rear & flanks
  for (const tx of [A + 34, MID_X, B - 34]) {
    g.box(tx - 1, FLOOR1 + 15, C - 2, tx + 1, PLATE - 3, C, PAL.timber);
  }

  // =========================================================================
  // 3. FRONT (+Z) CANTILEVERED SAWHORSE CANOPY, TWIN SAWHORSES & HANDSAW SIGN
  // =========================================================================
  g.clear(MID_X - 14, FLOOR1, D - 5, MID_X + 14, FLOOR1 + 38, D + 2);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 25, radius: 14, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.plinth, key: PAL.brass });
  addLantern(g, MID_X, FLOOR1 + 32, D + 8);

  // Wide cantilevered timber work-porch canopy with diagonal knee-braces (z = D+1..D+32)
  for (const px of [A + 12, MID_X - 22, MID_X + 22, B - 12]) {
    g.box(px - 2, GRADE + 3, D + 28, px + 2, GRADE + 11, D + 32, PAL.plinth);
    g.box(px - 1, GRADE + 12, D + 29, px + 1, FLOOR2 - 10, D + 31, PAL.timberDark);
    for (let k = 0; k < 8; k += 1) {
      g.box(px - 1, FLOOR2 - 18 + k, D + 28 - k, px + 1, FLOOR2 - 17 + k, D + 29 - k, PAL.timber);
    }
  }
  g.box(A + 8, FLOOR2 - 11, D + 28, B - 8, FLOOR2 - 8, D + 32, PAL.timberDark);
  for (let dz = 0; dz <= 34; dz += 1) {
    const cy = FLOOR2 + 2 - Math.floor((dz * 10) / 34);
    g.box(A + 6, cy, D + dz, B - 6, cy + 2, D + dz, dz % 3 === 0 ? PAL.shingleDark : PAL.shingle);
  }
  addLantern(g, A + 32, FLOOR2 - 17, D + 22);
  addLantern(g, B - 32, FLOOR2 - 17, D + 22);

  // Twin X-Frame Sawhorses cradling a long Peeled Pine Log (front-east yard under canopy)
  for (const sx of [MID_X + 18, MID_X + 46]) {
    g.box(sx - 1, GRADE + 3, D + 14, sx + 1, GRADE + 15, D + 16, PAL.timberDark);
    g.box(sx - 1, GRADE + 3, D + 22, sx + 1, GRADE + 15, D + 24, PAL.timberDark);
    g.box(sx - 1, GRADE + 13, D + 14, sx + 1, GRADE + 16, D + 24, PAL.timber);
  }
  g.box(MID_X + 10, GRADE + 16, D + 16, MID_X + 54, GRADE + 22, D + 22, PAL.pinePlank);
  g.box(MID_X + 10, GRADE + 17, D + 17, MID_X + 11, GRADE + 21, D + 21, PAL.endgrain);
  g.box(MID_X + 53, GRADE + 17, D + 17, MID_X + 54, GRADE + 21, D + 21, PAL.endgrain);

  // Seasoned planed lumber stack & joiner's wooden tool chest (front-west yard)
  g.box(A + 16, GRADE + 3, D + 12, A + 48, GRADE + 13, D + 22, PAL.pinePlank);
  g.box(A + 16, GRADE + 4, D + 13, A + 17, GRADE + 12, D + 21, PAL.endgrain);
  g.box(A + 18, GRADE + 14, D + 14, A + 44, GRADE + 20, D + 20, PAL.timber);
  g.box(A + 52, GRADE + 3, D + 14, A + 64, GRADE + 12, D + 22, PAL.timberDark);
  g.box(A + 52, GRADE + 11, D + 14, A + 64, GRADE + 12, D + 22, PAL.iron, MAT_METAL);

  // Cantilevered Wrought-Iron Handsaw Signpost on front-west corner
  g.box(A + 8, FLOOR2 - 12, D + 29, A - 8, FLOOR2 - 10, D + 31, PAL.iron, MAT_METAL);
  g.box(A - 6, FLOOR2 - 22, D + 30, A + 6, FLOOR2 - 14, D + 30, PAL.iron, MAT_METAL);
  g.box(A - 6, FLOOR2 - 23, D + 29, A - 3, FLOOR2 - 13, D + 31, PAL.timber);

  // Workshop Canvas Dust Curtains & Guild Banners (`clothParts`, `pin: 'top'`)
  for (const [cx, tint, ph] of [
    [A + 28, 0xd8c8aa, 0.2],
    [MID_X, 0xb87634, 0.8],
    [B - 28, 0xd8c8aa, 1.4],
  ]) {
    const [wx, wy, wz] = vxToWorld(cx, FLOOR2 - 13.5, D + 34.2);
    clothParts.push({
      position: [wx, wy, wz],
      size: [2.1, 0.48],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.05,
      phase: ph,
    });
  }
  g.box(B - 8, PLATE - 10, D + 1, B - 2, PLATE - 9, D + 6, PAL.iron, MAT_METAL);
  {
    const [wx, wy, wz] = vxToWorld(B - 5, PLATE - 24, D + 6.2);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.62, 1.45],
      rotation: [0, 0, 0],
      tint: 0xb87634,
      pin: 'top',
      amplitude: 0.07,
      phase: 2.0,
    });
  }

  // =========================================================================
  // 4. WEST (-X) GLUE-POT WARMING STOVE, TRUE HOLLOW FLUE & LUMBER RACK
  // =========================================================================
  g.box(A - 14, GRADE + 3, 56, A + 10, FLOOR2 + 6, 92, PAL.brick);
  for (const cy of [FLOOR1 + 14, FLOOR1 + 32, FLOOR2 + 4]) {
    g.box(A - 15, cy, 55, A + 11, cy + 2, 93, PAL.quoin);
  }
  for (const fz of [58, 68, 80, 90]) {
    g.box(A - 16, FLOOR1, fz - 1, A - 14, FLOOR2 + 4, fz + 1, PAL.brickDark);
  }
  // Tall brick chimney rising to y = 166 + corbelled crown & iron spark cap
  g.box(A - 12, FLOOR2 + 7, 64, A + 2, 162, 84, PAL.brick);
  for (const cy of [PLATE - 2, RIDGE_Y - 4, 154]) {
    g.box(A - 13, cy, 63, A + 3, cy + 2, 85, PAL.quoin);
  }
  g.box(A - 14, 162, 62, A + 4, 165, 86, PAL.brickDark);
  g.box(A - 12, 166, 64, A + 2, 168, 84, PAL.iron, MAT_METAL);

  // Carve glue-pot stove firebox facing +X & TRUE UNINTERRUPTED HOLLOW FLUE straight to sky!
  g.clear(A - 8, FLOOR1 + 5, 66, A + 11, FLOOR1 + 24, 82);
  g.clear(A - 8, FLOOR1 + 14, 68, A - 2, 172, 78);
  g.box(A - 7, FLOOR1 + 3, 68, A + 4, FLOOR1 + 6, 80, PAL.emberGlow, MAT_LAMP);
  g.box(A + 1, FLOOR1 + 7, 70, A + 7, FLOOR1 + 13, 78, PAL.iron, MAT_METAL);

  // North-West seasoned cedar lumber drying rack (x = A-14..A, z = C+4..54)
  g.box(A - 14, GRADE + 3, C + 4, A - 12, FLOOR1 + 26, C + 6, PAL.timberDark);
  g.box(A - 14, GRADE + 3, 52, A - 12, FLOOR1 + 26, 54, PAL.timberDark);
  for (const ly of [FLOOR1 + 4, FLOOR1 + 12, FLOOR1 + 20]) {
    g.box(A - 13, ly, C + 7, A - 2, ly + 3, 51, PAL.pinePlank);
  }
  for (let dx = 0; dx <= 14; dx += 1) {
    const cy = FLOOR1 + 34 - Math.floor((dx * 6) / 14);
    g.box(A - dx, cy, C + 2, A - dx, cy + 1, 55, dx % 3 === 0 ? PAL.shingleDark : PAL.shingle);
  }
  // South-West wood-shaving bin & bench (x = A-12..A, z = 94..D-4)
  g.box(A - 11, GRADE + 3, 96, A - 1, FLOOR1 + 12, D - 6, PAL.timberDark);
  g.box(A - 10, FLOOR1 + 13, 98, A - 2, FLOOR1 + 15, D - 8, PAL.endgrain);
  for (let dx = 0; dx <= 12; dx += 1) {
    const cy = FLOOR1 + 34 - Math.floor((dx * 6) / 12);
    g.box(A - dx, cy, 94, A - dx, cy + 1, D - 4, dx % 3 === 0 ? PAL.shingleDark : PAL.shingle);
  }
  addLantern(g, A - 7, FLOOR1 + 36, 106);

  // =========================================================================
  // 5. EAST (+X) COVERED LUMBER PORCH, GRINDSTONE TROUGH (NO WATER!) & HOIST
  // =========================================================================
  g.box(B + 1, GRADE + 3, 46, B + 16, FLOOR1 - 1, 108, PAL.plinth);
  for (const pz of [48, 106]) {
    g.box(B + 13, FLOOR1, pz - 1, B + 15, FLOOR2 - 8, pz + 1, PAL.timberDark);
  }
  for (let dx = 0; dx <= 16; dx += 1) {
    const cy = FLOOR2 - 2 - Math.floor((dx * 7) / 16);
    g.box(B + dx, cy, 44, B + dx, cy + 2, 110, dx % 3 === 0 ? PAL.shingleDark : PAL.shingle);
  }
  // Stacked long cedar beams on North side of East porch (z = 50..82)
  for (const ly of [FLOOR1 + 1, FLOOR1 + 8, FLOOR1 + 15]) {
    g.box(B + 3, ly, 50, B + 12, ly + 4, 82, PAL.pinePlank);
    g.box(B + 4, ly + 1, 82, B + 11, ly + 3, 83, PAL.endgrain);
  }
  // DRY-MASONRY GRINDSTONE SHARPENING TROUGH (ZERO BAKED WATER VOXELS!)
  // Outer stone curb: x = B+3..B+13 (171..181), z = 88..106, y = GRADE+3..GRADE+13
  g.box(B + 3, GRADE + 3, 88, B + 13, GRADE + 12, 106, PAL.plinth);
  g.box(B + 2, GRADE + 12, 87, B + 14, GRADE + 13, 107, PAL.quoin);
  // Carve CLEAN EMPTY dry-masonry trough cavity (x = 173..179, y = 21..27, z = 90..104)
  g.clear(B + 5, GRADE + 5, 90, B + 11, GRADE + 15, 104);
  // Stone grindstone wheel mounted above trough edge
  g.box(B + 7, GRADE + 10, 95, B + 9, GRADE + 19, 101, PAL.quoin);
  g.box(B + 6, GRADE + 14, 98, B + 11, GRADE + 15, 99, PAL.iron, MAT_METAL);
  // 2F East lumber-hoist shutter & projecting hoist beam
  g.clear(B - 4, FLOOR2 + 6, 70, B + 3, FLOOR2 + 30, 86);
  g.box(B - 2, FLOOR2 + 6, 70, B - 1, FLOOR2 + 30, 86, PAL.shutter);
  g.box(B, FLOOR2 + 32, 77, B + 16, FLOOR2 + 35, 79, PAL.timberDark);
  g.box(B + 12, FLOOR2 + 26, 77, B + 14, FLOOR2 + 31, 79, PAL.iron, MAT_METAL);
  addLantern(g, B + 8, FLOOR2 - 14, 78);

  // =========================================================================
  // 6. REAR (-Z) ARCHED CART LOADING GATE, SHINGLE AWNING & BARRELS
  // =========================================================================
  g.clear(MID_X - 10, FLOOR1, C - 2, MID_X + 10, FLOOR1 + 32, C + 5);
  g.box(MID_X - 10, FLOOR1, C + 2, MID_X + 10, FLOOR1 + 32, C + 3, PAL.timberDark);
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 23, radius: 10, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.plinth, key: PAL.brass });
  for (let dz = 0; dz <= 10; dz += 1) {
    const cy = FLOOR2 - 3 - Math.floor((dz * 5) / 10);
    g.box(MID_X - 18, cy, C - dz, MID_X + 18, cy + 2, C - dz, dz % 3 === 0 ? PAL.shingleDark : PAL.shingle);
  }
  for (const bx of [MID_X - 16, MID_X + 16]) {
    for (let k = 0; k < 7; k += 1) {
      g.box(bx - 1, FLOOR2 - 14 + k, C - 1 - k, bx + 1, FLOOR2 - 13 + k, C - k, PAL.timberDark);
    }
  }
  for (const bx of [A + 22, B - 22]) {
    g.box(bx - 5, GRADE + 3, C - 9, bx + 5, GRADE + 15, C - 2, PAL.pinePlank);
    g.box(bx - 5, GRADE + 7, C - 10, bx + 5, GRADE + 8, C - 2, PAL.iron, MAT_METAL);
  }
  addLantern(g, MID_X - 20, FLOOR1 + 34, C - 5);
  addLantern(g, MID_X + 20, FLOOR1 + 34, C - 5);

  // =========================================================================
  // 7. CEDAR-SHINGLE GABLE ROOF & CENTRAL FRONT LUMBER-HOIST DORMER
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: false,
    cover: PAL.shingle,
    wall: PAL.wallUpper,
    over: 6,
  });
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 4, C - 5, rx + 1, PLATE - 2, C - 1, PAL.timberDark);
    g.box(rx - 1, PLATE - 4, D + 1, rx + 1, PLATE - 2, D + 5, PAL.timberDark);
  }
  // Front central 2F-attic lumber-hoist dormer
  g.box(MID_X - 14, PLATE - 2, D - 14, MID_X + 14, PLATE + 18, D + 4, PAL.wallUpper);
  g.clear(MID_X - 10, PLATE, D - 10, MID_X + 10, PLATE + 15, D + 1);
  addJoineryWindowZ(g, MID_X - 8, MID_X + 8, PLATE + 2, PLATE + 15, D + 4, 1, glassPanes);
  lockRoof(g, {
    x0: MID_X - 14,
    x1: MID_X + 14,
    z0: D - 14,
    z1: D + 4,
    plate: PLATE + 18,
    rise: 12,
    hip: false,
    cover: PAL.shingleDark,
    wall: PAL.timber,
    over: 4,
  });
  g.box(MID_X - 1, PLATE + 24, D + 4, MID_X + 1, PLATE + 26, D + 14, PAL.timberDark);
  g.box(MID_X - 1, PLATE + 19, D + 11, MID_X + 1, PLATE + 23, D + 13, PAL.iron, MAT_METAL);

  // =========================================================================
  // 8. RECESSED SHUTTERED WINDOWS (glassPanes) & INTERIOR JOINERY BENCHES
  // =========================================================================
  // Front (+Z) 1F & 2F windows
  addJoineryWindowZ(g, A + 16, A + 30, FLOOR1 + 16, FLOOR1 + 36, D, 1, glassPanes);
  addJoineryWindowZ(g, B - 30, B - 16, FLOOR1 + 16, FLOOR1 + 36, D, 1, glassPanes);
  addJoineryWindowZ(g, A + 16, A + 30, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);
  addJoineryWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);
  addJoineryWindowZ(g, B - 30, B - 16, FLOOR2 + 8, FLOOR2 + 28, D, 1, glassPanes);
  // Rear (-Z) 1F & 2F windows
  addJoineryWindowZ(g, A + 16, A + 30, FLOOR1 + 16, FLOOR1 + 36, C, -1, glassPanes);
  addJoineryWindowZ(g, B - 30, B - 16, FLOOR1 + 16, FLOOR1 + 36, C, -1, glassPanes);
  addJoineryWindowZ(g, A + 16, A + 30, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);
  addJoineryWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);
  addJoineryWindowZ(g, B - 30, B - 16, FLOOR2 + 8, FLOOR2 + 28, C, -1, glassPanes);
  // West (-X) 2F windows flanking brick chimney
  addJoineryWindowX(g, C + 12, C + 26, FLOOR2 + 8, FLOOR2 + 28, A, -1, glassPanes);
  addJoineryWindowX(g, D - 26, D - 12, FLOOR2 + 8, FLOOR2 + 28, A, -1, glassPanes);
  // East (+X) 2F windows flanking lumber hoist shutter
  addJoineryWindowX(g, C + 12, C + 26, FLOOR2 + 8, FLOOR2 + 28, B, 1, glassPanes);
  addJoineryWindowX(g, D - 26, D - 12, FLOOR2 + 8, FLOOR2 + 28, B, 1, glassPanes);

  // 1F Interior Long Carpenter's Planing Workbench & 2F Dried Timber Stacks
  g.box(A + 20, FLOOR1, C + 18, MID_X + 18, FLOOR1 + 13, C + 32, PAL.timber);
  g.box(A + 19, FLOOR1 + 14, C + 17, MID_X + 19, FLOOR1 + 15, C + 33, PAL.pinePlank);
  g.box(A + 16, FLOOR2 + 1, C + 16, A + 58, FLOOR2 + 12, C + 32, PAL.pinePlank);

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildCarpenterJoineryVoxels();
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.1563},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.2563},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.1563},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1616,"y":0,"z":0.0891},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1616,"y":0,"z":-0.6609},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1616,"y":0,"z":0.0891},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1616,"y":0,"z":1.1466},"yaw":3.1416},"contactLocal":{"position":{"x":1.1616,"y":0,"z":0.3966},"yaw":3.1416},"exitLocal":{"position":{"x":1.1616,"y":0,"z":1.1466},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1616,"y":0,"z":-0.0931},"yaw":3.1416},"contactLocal":{"position":{"x":1.1616,"y":0,"z":-0.7931},"yaw":3.1416},"exitLocal":{"position":{"x":1.1616,"y":0,"z":-0.0931},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.0563},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.2063},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.0563},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.2563]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1616,0,-0.6609],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1616,0,0.3966]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1616,0,-0.7931],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.2063]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.8626,11.3625,9.6126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3542,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.0178,"z":0,"hx":2.186,"hz":3.3488,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":2.226,"z":0,"hx":1.9778,"hz":3.3488,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-0.9248,0,0],[1.2371,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.0178,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[2.226,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_loading_bay","floorId":0,"kind":"hall","x":-2.3542,"z":0,"hx":1.8497,"hz":3.3488,"floorY":0,"ceiling":3.25},{"roomId":"f0_cargo_store","floorId":0,"kind":"storage","x":1.8897,"z":0,"hx":2.3142,"hz":3.3488,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_loading_bay","to":"f0_cargo_store","points":[[-1.4294,0,0],[0.7326,0,0]]}],"targets":[{"id":"target_f0_loading_bay","kind":"room","at":[-2.3542,0,0]},{"id":"target_f0_cargo_store","kind":"room","at":[1.8897,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_loading_bay"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c5_rur_carpenter_sawhorse_joinery_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_carpenter_sawhorse_joinery_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
