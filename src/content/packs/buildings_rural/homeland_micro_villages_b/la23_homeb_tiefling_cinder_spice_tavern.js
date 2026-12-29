/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la23_homeb_tiefling_cinder_spice_tavern.js
 * LA23 Seat 9 Standalone Architectural Module:
 * `c7_homeb_tiefling_cinder_spice_tavern` - 提夫林余烬香料酒馆 (Tiefling Cinder-Spice Tavern).
 *
 * Two-story dark-basalt & forged-iron spicy tavern featuring:
 *  1. Solid cinder-basalt foundation skirt & flagstone apron (`GRADE = 14`, `minY = -0.875m`),
 *     stepped buttresses (`steppedPier`), quoined corners, and iron-framed terracotta walls.
 *  2. Front (+Z) pointed-arch tavern colonnade porch, cantilevered 2F timber-and-iron
 *     viewing balcony, crimson-and-gold striped drapery & banners (`clothParts`),
 *     cantilevered wrought-iron ember-chalice tavern signpost, and brass tea samovars.
 *  3. West (-X) indoor-outdoor charcoal spice-grilling hearth with glowing embers and a
 *     tall iron-banded chimney featuring an uninterrupted hollow vertical through-flue
 *     straight to the open horned iron crown.
 *  4. East (+X) covered spice-jar display terrace, fire-wine casks, and a dry-masonry
 *     stone rinse trough (ZERO baked water voxels; empty stone basin registered in
 *     `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  5. Horned obsidian-tile hip roof (`kick: 5`) crowned by a crimson-amber glazed lantern
 *     cupola, tall stained-glass windows (`glassPanes`) on all 4 facades, and a connected
 *     2-story interior with bar counter, spice shelves, and solid oak staircase.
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

export const entryId = 'c7_homeb_tiefling_cinder_spice_tavern';

const VS = 1 / 16;
const DIM_X = 216;
const DIM_Y = 208;
const DIM_Z = 188;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 36;
const B = 180;
const C = 34;
const D = 132;
const MID_X = 108;
const FLOOR1 = GRADE + 4;
const FLOOR2 = GRADE + 52;
const PLATE = GRADE + 98;
const RISE = 38;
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

// Dry-masonry stone cup-rinse / horse trough on East terrace (ZERO baked water voxels)
// Cavity voxel bounds: x = B+4..B+10 (184..190), y = 21..27, z = 110..124
// Occupied footprint symmetric X: 18..198 (center 108), Z: 22..158 (center 90)
const TAVERN_RINSE_BASIN = Object.freeze({
  id: 'tiefling_tavern_rinse_trough',
  kind: 'dry_masonry_stone_trough',
  floorY: 0.4375,
  rimY: 0.8125,
  waterLevelY: 0.75,
  centerMeters: Object.freeze([4.9375, 0.625, 1.6875]),
  sizeMeters: Object.freeze([0.375, 0.375, 0.875]),
  boundsMeters: Object.freeze({
    minX: 4.75,
    maxX: 5.125,
    minY: 0.4375,
    maxY: 0.8125,
    minZ: 1.25,
    maxZ: 2.125,
  }),
  bakedWaterVoxels: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '提夫林余烬香料酒馆',
  nameEn: 'Tiefling Cinder-Spice Tavern',
  lore: '暗玄武岩与锻铁尖拱廊柱构筑的热辣香料酒肆，猩红与琥珀彩绘高窗映出室内炽炭炙烤炉火与铁箍高烟囱，二层挑出观景木铁连廊，檐下红金布幔间陈列各色辛香陶罐与火酒橡木桶。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  homelandGroup: 'tiefling_cindervein',
  premisesCategory: 'riverside_tavern',
  weeklyRentGp: 76,
  landlordNpcId: 'npc_tiefling_tea_vintner',
  polityId: 'marches_ironthorn',
  stories: 2,
  doorClearWidthM: 1.5,
  waterBasin: TAVERN_RINSE_BASIN,
  tags: Object.freeze(['buildings_rural', 'homeland', 'tiefling', 'tea_tavern', 'leasable']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 2,
  storyHeightsMeters: Object.freeze([3.0, 2.875]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 1.5, height: 2.25 }),
  waterBasins: Object.freeze([TAVERN_RINSE_BASIN]),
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
    doorHalf: 12,
    doorH: 36,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'cinder_spice_taproom_1f',
      name: '一层炽椒酒肆大堂与炭烤吧台',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -4.1875, maxX: 4.1875, minY: 0.25, maxY: 3.125, minZ: -3.1875, maxZ: 2.3125 }),
      features: Object.freeze(['西墙内外双面炽炭炙烤香炉与贯通烟道', '橡木吧台与辛香陶罐陈列架', '火酒桶阵与散座长桌', '实心橡木楼梯']),
    }),
    Object.freeze({
      id: 'ember_balcony_lounge_2f',
      name: '二层观景茶酒雅座与挑廊',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -4.1875, maxX: 4.1875, minY: 3.25, maxY: 6.0, minZ: -3.1875, maxZ: 2.3125 }),
      features: Object.freeze(['临街挑出木铁观景长廊', '黄铜茶釜雅座', '屋顶八面彩绘气窗采光井']),
    }),
  ]),
});

const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x292123),
  plinth: paint('ashlar', 0x382e30),
  quoin: paint('ashlar', 0x664b4e),
  cobble: paint('tile', 0x524447),
  wallTerracotta: paint('plaster', 0xc99f87),
  wallShade: paint('plaster', 0xa87e68),
  iron: paint('metal', 0x211f26),
  ironPlate: paint('metal', 0x34313b),
  brass: paint('metal', 0xe6ad45),
  timberDark: paint('timber', 0x30292e),
  plank: paint('timber', 0x8c6552),
  plankDark: paint('timber', 0x6b4c3d),
  shutterCrimson: paint('timber', 0x732932),
  awningCrimson: paint('silk', 0x992b36),
  awningGold: paint('silk', 0xf0cf8d),
  obsidianRoof: paint('tile', 0x2c2a32),
  obsidianAlt: paint('tile', 0x3d3a45),
  ridgeCrimson: paint('tile', 0xad3b42),
  spiceSaffron: paint('glaze', 0xe69f32),
  spiceChili: paint('glaze', 0xb82d32),
  spiceClove: paint('glaze', 0x6a3c2e),
  emberGlow: 0xff7324,
  lanternGlow: 0xffa638,
});

function vxToWorld(vx, vy, vz, centerX = 108, centerZ = 90) {
  return [
    Number(((vx - centerX) * VS).toFixed(4)),
    Number(((vy - GRADE) * VS).toFixed(4)),
    Number(((vz - centerZ) * VS).toFixed(4)),
  ];
}

function addCorniceBand(g, x0, x1, z0, z1, y, h, proj, col, mat) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + h - 1, z0, col, mat);
  g.box(x0 - proj, y, z1, x1 + proj, y + h - 1, z1 + proj, col, mat);
  g.box(x0 - proj, y, z0, x0, y + h - 1, z1, col, mat);
  g.box(x1, y, z0, x1 + proj, y + h - 1, z1, col, mat);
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

function addTavernLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PAL.iron, MAT_METAL);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.brass, MAT_METAL);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.iron, MAT_METAL);
}

function addPointedWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes, tint = 0xffb852) {
  const zIn = outDir > 0 ? wallZ - 4 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 4;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.iron, MAT_METAL);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.iron, MAT_METAL);
  // Pointed gothic-tiefling iron gable head above window
  const midU = Math.floor((x0 + x1) * 0.5);
  const half = Math.max(2, Math.floor((x1 - x0) * 0.5));
  for (let k = 0; k <= 4; k += 1) {
    g.box(midU - half + k, y1 + k, wallZ + outDir, midU + half - k, y1 + k, wallZ + outDir * 2, PAL.iron, MAT_METAL);
  }
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.quoin);
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 4, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutterCrimson);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 4, y1 - 1, shZ1, PAL.shutterCrimson);
  const mullZ = wallZ - outDir;
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.iron, MAT_METAL);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.brass, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint,
  });
}

function addPointedWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes, tint = 0xffb852) {
  const xIn = outDir > 0 ? wallX - 4 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 4;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.iron, MAT_METAL);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.iron, MAT_METAL);
  const midU = Math.floor((z0 + z1) * 0.5);
  const half = Math.max(2, Math.floor((z1 - z0) * 0.5));
  for (let k = 0; k <= 4; k += 1) {
    g.box(wallX + outDir, y1 + k, midU - half + k, wallX + outDir * 2, y1 + k, midU + half - k, PAL.iron, MAT_METAL);
  }
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.quoin);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 4, shX1, y1 - 1, z0 - 1, PAL.shutterCrimson);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 4, PAL.shutterCrimson);
  const mullX = wallX - outDir;
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.iron, MAT_METAL);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.brass, MAT_METAL);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint,
  });
}

function buildTieflingTavernVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  {
    const matByFn = new Map([
      [PAL.stoneDeep, 'ashlar'], [PAL.plinth, 'ashlar'], [PAL.quoin, 'ashlar'],
      [PAL.cobble, 'tile'],
      [PAL.wallTerracotta, 'plaster'], [PAL.wallShade, 'plaster'],
      [PAL.iron, 'iron'], [PAL.ironPlate, 'forged_metal'], [PAL.brass, 'brass'],
      [PAL.timberDark, 'timber'], [PAL.plank, 'timber'], [PAL.plankDark, 'timber'], [PAL.shutterCrimson, 'timber'],
      [PAL.awningCrimson, 'silk'], [PAL.awningGold, 'silk'],
      [PAL.obsidianRoof, 'tile'], [PAL.obsidianAlt, 'tile'], [PAL.ridgeCrimson, 'tile'],
      [PAL.spiceSaffron, 'glaze'], [PAL.spiceChili, 'glaze'], [PAL.spiceClove, 'glaze'],
    ]);
    const matByHex = new Map([
      [PAL.emberGlow, 'emissive_rune'],
      [PAL.lanternGlow, 'emissive_rune'],
    ]);
    const isDefaultMat = (m) => m == null || m === 1;
    const origBox = g.box.bind(g);
    const origSet = g.set.bind(g);
    let activeMat = null;
    g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
      if (isDefaultMat(matKey)) {
        const resolved = typeof colorHex === 'function' ? (matByFn.get(colorHex) || 'ashlar') : (matByHex.get(colorHex & 0xffffff) || 'stone');
        const prev = activeMat;
        activeMat = resolved;
        try { return origBox(x0, y0, z0, x1, y1, z1, colorHex, resolved); } finally { activeMat = prev; }
      }
      return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
    };
    g.set = (x, y, z, colorHex, matKey = 1) => {
      if (isDefaultMat(matKey)) {
        return origSet(x, y, z, colorHex, activeMat || matByHex.get(colorHex & 0xffffff) || 'stone');
      }
      return origSet(x, y, z, colorHex, matKey);
    };
  }
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. SYMMETRIC CINDER-BASALT FOUNDATION SKIRT & STREET APRON
  // =========================================================================
  // Symmetric X: 18..198 (center 108), Z: 22..158 (center 90)
  g.box(18, 0, 22, 198, GRADE - 1, 158, PAL.stoneDeep);
  g.box(20, GRADE, 24, 196, GRADE + 2, 156, PAL.cobble);
  g.box(A - 2, GRADE + 3, C - 2, B + 2, FLOOR1 - 1, D + 6, PAL.plinth);
  g.box(A + 5, FLOOR1 - 1, C + 5, B - 5, FLOOR1 - 1, D - 5, PAL.plankDark);
  // Wide tavern entry steps
  g.box(MID_X - 18, GRADE + 3, D + 6, MID_X + 18, GRADE + 4, D + 12, PAL.quoin);
  g.box(MID_X - 15, GRADE + 2, D + 12, MID_X + 15, GRADE + 3, D + 17, PAL.quoin);

  // =========================================================================
  // 2. TWO-STORY DARK-BASALT & TERRACOTTA TAVERN SHELL + SOLID OAK STAIRS
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 16, D, PAL.plinth);
  g.box(A, FLOOR1 + 17, C, B, PLATE, D, PAL.wallTerracotta);
  addCorniceBand(g, A, B, C, D, FLOOR1 + 16, 2, 2, PAL.iron, MAT_METAL);
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 3, 2, PAL.ironPlate, MAT_METAL);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 3, PAL.iron, MAT_METAL);

  // Hollow 1F Taproom & 2F Viewing Lounge
  g.clear(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 3, D - 5);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, PAL.plank);
  g.clear(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 2, D - 5);

  // Solid 16-step oak staircase in rear-east corner (1F -> 2F)
  g.clear(B - 24, FLOOR2 - 2, C + 8, B - 6, FLOOR2 + 1, C + 54);
  for (let s = 0; s < 16; s += 1) {
    const sy = FLOOR1 + s * 3;
    const sz1 = C + 52 - s * 3;
    const sz0 = Math.max(C + 6, sz1 - 3);
    g.box(B - 22, FLOOR1, sz0, B - 6, sy + 2, sz1, PAL.timberDark);
    g.box(B - 23, sy + 2, sz0, B - 6, sy + 2, sz1, PAL.plank);
  }
  g.box(B - 25, FLOOR2 + 1, C + 8, B - 24, FLOOR2 + 14, C + 54, PAL.iron, MAT_METAL);

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  addQuoinColumn(g, A, C, FLOOR1, PLATE - 4, -1, -1, PAL.quoin);
  addQuoinColumn(g, B, C, FLOOR1, PLATE - 4, 1, -1, PAL.quoin);
  addQuoinColumn(g, A, D, FLOOR1, PLATE - 4, -1, 1, PAL.quoin);
  addQuoinColumn(g, B, D, FLOOR1, PLATE - 4, 1, 1, PAL.quoin);

  for (const bx of [A + 8, MID_X - 24, MID_X + 24, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.ironPlate });
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.ironPlate });
  }
  for (const bz of [C + 10, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.ironPlate });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.plinth, trim: PAL.ironPlate });
  }

  // =========================================================================
  // 3. FRONT (+Z) ARCHED PORCH, CANTILEVERED 2F VIEWING BALCONY & IRON SIGN
  // =========================================================================
  g.clear(MID_X - 12, FLOOR1, D - 6, MID_X + 12, FLOOR1 + 36, D + 2);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 25, radius: 12, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.iron, key: PAL.brass });
  addTavernLantern(g, MID_X, FLOOR1 + 30, D + 6);

  // Cantilevered 2F Timber-and-Iron Viewing Balcony across front (x = A+14..B-14, z = D+1..D+16)
  g.box(A + 14, FLOOR2 - 2, D + 1, B - 14, FLOOR2 + 1, D + 16, PAL.timberDark);
  g.box(A + 14, FLOOR2 + 1, D + 1, B - 14, FLOOR2 + 1, D + 15, PAL.plank);
  // 4 Tall forged-iron colonnade columns supporting the 2F balcony
  for (const px of [A + 18, MID_X - 24, MID_X + 24, B - 18]) {
    g.box(px - 2, GRADE + 3, D + 12, px + 2, GRADE + 11, D + 16, PAL.plinth);
    g.box(px - 1, GRADE + 12, D + 13, px + 1, FLOOR2 - 2, D + 15, PAL.iron, MAT_METAL);
    g.box(px - 1, FLOOR2 + 2, D + 14, px + 1, PLATE - 6, D + 15, PAL.iron, MAT_METAL);
  }
  // Open wrought-iron balcony railing & handrail (y = FLOOR2+2..FLOOR2+14)
  g.box(A + 14, FLOOR2 + 13, D + 14, B - 14, FLOOR2 + 15, D + 16, PAL.timberDark);
  for (let rx = A + 16; rx <= B - 16; rx += 6) {
    g.box(rx, FLOOR2 + 2, D + 15, rx + 1, FLOOR2 + 13, D + 15, PAL.iron, MAT_METAL);
  }
  // 2F Balcony doorway opening from 2F lounge
  g.clear(MID_X - 9, FLOOR2 + 1, D - 5, MID_X + 9, FLOOR2 + 32, D + 2);
  archRing(frontStamp, { center: MID_X, spring: FLOOR2 + 23, radius: 9, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.iron, key: PAL.brass });
  // Brass tea samovars & spiced wine amphorae on front porch
  for (const sx of [MID_X - 36, MID_X + 36]) {
    g.box(sx - 3, GRADE + 3, D + 4, sx + 3, FLOOR1 + 8, D + 10, PAL.plankDark);
    g.box(sx - 2, FLOOR1 + 9, D + 5, sx + 2, FLOOR1 + 17, D + 9, PAL.brass, MAT_METAL);
  }
  addTavernLantern(g, MID_X - 24, FLOOR2 + 24, D + 16);
  addTavernLantern(g, MID_X + 24, FLOOR2 + 24, D + 16);

  // Cantilevered Forged-Iron Ember-Chalice & Chili Tavern Signpost on Front-West corner
  g.box(A + 4, FLOOR2 + 28, D + 1, A + 6, FLOOR2 + 30, D + 22, PAL.iron, MAT_METAL);
  g.box(A + 4, FLOOR2 + 14, D + 10, A + 6, FLOOR2 + 26, D + 21, PAL.brass, MAT_METAL);
  g.box(A + 4, FLOOR2 + 16, D + 12, A + 6, FLOOR2 + 24, D + 19, PAL.spiceChili);
  // Crimson-and-Gold Tavern Canopy Valances & Banners (`clothParts`)
  for (const [cx, tint, ph] of [
    [A + 34, 0x992b36, 0.2],
    [MID_X, 0xf0cf8d, 0.9],
    [B - 34, 0x992b36, 1.5],
  ]) {
    const [wx, wy, wz] = vxToWorld(cx, FLOOR2 - 5.5, D + 16.5);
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
  // Front-East vertical Crimson Tavern Guild Flag
  g.box(B - 8, PLATE - 10, D + 1, B - 2, PLATE - 9, D + 7, PAL.iron, MAT_METAL);
  {
    const [wx, wy, wz] = vxToWorld(B - 5, PLATE - 24, D + 7.2);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.64, 1.5],
      rotation: [0, 0, 0],
      tint: 0x992b36,
      pin: 'top',
      amplitude: 0.08,
      phase: 2.2,
    });
  }

  // =========================================================================
  // 4. WEST (-X) INDOOR-OUTDOOR CHARCOAL SPICE HEARTH & TRUE HOLLOW FLUE
  // =========================================================================
  g.box(A - 16, GRADE + 3, 60, A + 12, FLOOR2 + 8, 104, PAL.plinth);
  for (const cy of [FLOOR1 + 14, FLOOR1 + 32, FLOOR2 + 4]) {
    g.box(A - 17, cy, 59, A + 13, cy + 2, 105, PAL.iron, MAT_METAL);
  }
  // Vertical iron stiffening ribs on outer West hearth breast
  for (const fz of [62, 72, 92, 102]) {
    g.box(A - 18, FLOOR1, fz - 1, A - 16, FLOOR2 + 6, fz + 1, PAL.ironPlate, MAT_METAL);
  }
  // Tall tapering iron-banded chimney stack rising to y = 176
  g.box(A - 12, FLOOR2 + 9, 70, A + 4, 172, 94, PAL.plinth);
  for (const cy of [FLOOR2 + 24, PLATE - 2, RIDGE_Y - 4, 162]) {
    g.box(A - 13, cy, 69, A + 5, cy + 2, 95, PAL.iron, MAT_METAL);
  }
  // Corbelled crown & horned iron spark cap (y = 172..178)
  g.box(A - 14, 172, 68, A + 6, 175, 96, PAL.quoin);
  g.box(A - 13, 176, 69, A + 5, 178, 95, PAL.iron, MAT_METAL);

  // Indoor hearth firebox facing +X & Outdoor street-side charcoal skewer grill facing -X
  // + TRUE UNINTERRUPTED HOLLOW VERTICAL FLUE straight to open chimney crown!
  g.clear(A - 8, FLOOR1 + 6, 74, A + 13, FLOOR1 + 26, 90);
  g.clear(A - 16, FLOOR1 + 9, 75, A - 12, FLOOR1 + 21, 89);
  g.clear(A - 7, FLOOR1 + 14, 78, A - 1, 182, 86);
  g.box(A - 14, FLOOR1 + 6, 76, A + 6, FLOOR1 + 9, 88, PAL.emberGlow, MAT_LAMP);
  for (let bz = 77; bz <= 87; bz += 2) {
    g.box(A - 16, FLOOR1 + 10, bz, A - 14, FLOOR1 + 11, bz, PAL.iron, MAT_METAL);
  }
  g.box(A - 18, FLOOR1 + 22, 73, A - 13, FLOOR1 + 24, 91, PAL.brass, MAT_METAL);

  // North-West covered spice-charcoal woodbin (x = A-14..A, z = C+4..58)
  g.box(A - 14, GRADE + 3, C + 4, A - 1, FLOOR1 + 14, 58, PAL.timberDark);
  for (let dx = 0; dx <= 14; dx += 1) {
    const cy = FLOOR1 + 32 - Math.floor((dx * 6) / 14);
    g.box(A - dx, cy, C + 2, A - dx, cy + 1, 59, dx % 3 === 0 ? PAL.obsidianAlt : PAL.obsidianRoof);
  }
  // South-West covered spice-grill counter & brass lantern (x = A-12..A, z = 106..D-4)
  g.box(A - 11, GRADE + 3, 108, A - 1, FLOOR1 + 11, D - 6, PAL.timberDark);
  g.box(A - 12, FLOOR1 + 12, 107, A - 1, FLOOR1 + 13, D - 5, PAL.plank);
  for (let dx = 0; dx <= 12; dx += 1) {
    const cy = FLOOR1 + 34 - Math.floor((dx * 6) / 12);
    g.box(A - dx, cy, 106, A - dx, cy + 1, D - 4, dx % 3 === 0 ? PAL.obsidianAlt : PAL.obsidianRoof);
  }
  addTavernLantern(g, A - 7, FLOOR1 + 36, 118);
  for (let tz = C + 6; tz <= D - 6; tz += 8) {
    g.box(A - 4, PLATE - 4, tz - 1, A - 1, PLATE - 2, tz + 1, PAL.iron, MAT_METAL);
  }

  // =========================================================================
  // 5. EAST (+X) SPICE-JAR MARKET TERRACE & DRY-MASONRY RINSE TROUGH (NO WATER!)
  // =========================================================================
  g.box(B + 1, GRADE + 3, 54, B + 14, FLOOR1 - 1, 104, PAL.plinth);
  for (const pz of [56, 102]) {
    g.box(B + 11, FLOOR1, pz - 1, B + 13, FLOOR2 - 8, pz + 1, PAL.iron, MAT_METAL);
  }
  // Crimson-and-gold sloping market terrace awning on East flank
  for (let dx = 0; dx <= 14; dx += 1) {
    const cy = FLOOR2 - 3 - Math.floor((dx * 6) / 14);
    for (let sz = 54; sz <= 104; sz += 6) {
      const col = Math.floor((sz - 54) / 6) % 2 === 0 ? PAL.awningCrimson : PAL.awningGold;
      g.box(B + dx, cy, sz, B + dx, cy + 1, Math.min(sz + 5, 104), col);
    }
  }
  // Tiered oak spice-jar racks stocked with saffron, chili & clove ceramic jars
  const spiceCols = [PAL.spiceSaffron, PAL.spiceChili, PAL.spiceClove];
  g.box(B + 2, FLOOR1, 60, B + 10, FLOOR1 + 10, 98, PAL.timberDark);
  g.box(B + 2, FLOOR1 + 11, 60, B + 10, FLOOR1 + 12, 98, PAL.plank);
  let spIdx = 0;
  for (let sz = 63; sz <= 93; sz += 6) {
    g.box(B + 4, FLOOR1 + 13, sz, B + 8, FLOOR1 + 18, sz + 3, spiceCols[spIdx % 3]);
    spIdx += 1;
  }
  // DRY-MASONRY STONE RINSE TROUGH (ZERO BAKED WATER VOXELS!)
  // Outer stone curb: x = B+2..B+12 (182..192), z = 108..126, y = GRADE+3..GRADE+13
  g.box(B + 2, GRADE + 3, 108, B + 12, GRADE + 12, 126, PAL.plinth);
  g.box(B + 1, GRADE + 12, 107, B + 13, GRADE + 13, 127, PAL.quoin);
  // Carve CLEAN EMPTY dry-masonry stone basin cavity (x = 184..190, y = 21..27, z = 110..124)
  g.clear(B + 4, GRADE + 7, 110, B + 10, GRADE + 15, 124);
  addTavernLantern(g, B + 8, FLOOR2 - 14, 78);

  // =========================================================================
  // 6. REAR (-Z) ARCHED CELLAR SERVICE GATE, OBSIDIAN AWNING & WINE CASKS
  // =========================================================================
  g.clear(MID_X - 10, FLOOR1, C - 2, MID_X + 10, FLOOR1 + 32, C + 5);
  g.box(MID_X - 10, FLOOR1, C + 2, MID_X + 10, FLOOR1 + 32, C + 3, PAL.timberDark);
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 23, radius: 10, thickness: 3, depth: 3, stone: PAL.quoin, joint: PAL.iron, key: PAL.brass });
  for (let dz = 0; dz <= 10; dz += 1) {
    const cy = FLOOR2 - 3 - Math.floor((dz * 5) / 10);
    g.box(MID_X - 18, cy, C - dz, MID_X + 18, cy + 1, C - dz, dz % 3 === 0 ? PAL.obsidianAlt : PAL.obsidianRoof);
  }
  for (const bx of [MID_X - 16, MID_X + 16]) {
    for (let k = 0; k < 7; k += 1) {
      g.box(bx - 1, FLOOR2 - 14 + k, C - 1 - k, bx + 1, FLOOR2 - 13 + k, C - k, PAL.iron, MAT_METAL);
    }
  }
  // Rear fire-wine oak casks & spice crates
  for (const bx of [A + 22, B - 22]) {
    g.box(bx - 5, GRADE + 3, C - 9, bx + 5, GRADE + 16, C - 2, PAL.plankDark);
    g.box(bx - 5, GRADE + 7, C - 10, bx + 5, GRADE + 8, C - 2, PAL.iron, MAT_METAL);
    g.box(bx - 5, GRADE + 13, C - 10, bx + 5, GRADE + 14, C - 2, PAL.brass, MAT_METAL);
  }
  addTavernLantern(g, MID_X - 20, FLOOR1 + 34, C - 5);
  addTavernLantern(g, MID_X + 20, FLOOR1 + 34, C - 5);

  // =========================================================================
  // 7. HORNED OBSIDIAN-TILE HIP ROOF & ROOFTOP CRIMSON-AMBER LANTERN CUPOLA
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: true,
    kick: 5,
    cover: PAL.obsidianRoof,
    wall: PAL.wallTerracotta,
    over: 6,
  });
  // Crimson ridge cresting & iron eaves rafter tails
  g.box(A + 28, RIDGE_Y + 1, 82, B - 28, RIDGE_Y + 3, 84, PAL.ridgeCrimson);
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 4, C - 5, rx + 1, PLATE - 2, C - 1, PAL.iron, MAT_METAL);
    g.box(rx - 1, PLATE - 4, D + 1, rx + 1, PLATE - 2, D + 5, PAL.iron, MAT_METAL);
  }

  // Rooftop Glazed Ember-Lantern Cupola (MID_X, z = 68..96, y = RIDGE_Y-4..RIDGE_Y+18)
  const CUP_X0 = MID_X - 14;
  const CUP_X1 = MID_X + 14;
  const CUP_Z0 = 68;
  const CUP_Z1 = 96;
  const CUP_Y0 = RIDGE_Y - 4;
  const CUP_Y1 = RIDGE_Y + 16;
  g.box(CUP_X0, CUP_Y0, CUP_Z0, CUP_X1, CUP_Y1, CUP_Z1, PAL.iron, MAT_METAL);
  g.clear(CUP_X0 + 3, CUP_Y0 + 2, CUP_Z0 + 3, CUP_X1 - 3, CUP_Y1 - 2, CUP_Z1 - 3);
  addPointedWindowZ(g, MID_X - 8, MID_X + 8, CUP_Y0 + 3, CUP_Y1 - 3, CUP_Z1, 1, glassPanes, 0xff7b38);
  addPointedWindowZ(g, MID_X - 8, MID_X + 8, CUP_Y0 + 3, CUP_Y1 - 3, CUP_Z0, -1, glassPanes, 0xff7b38);
  addPointedWindowX(g, 74, 90, CUP_Y0 + 3, CUP_Y1 - 3, CUP_X0, -1, glassPanes, 0xffb852);
  addPointedWindowX(g, 74, 90, CUP_Y0 + 3, CUP_Y1 - 3, CUP_X1, 1, glassPanes, 0xffb852);
  lockRoof(g, {
    x0: CUP_X0,
    x1: CUP_X1,
    z0: CUP_Z0,
    z1: CUP_Z1,
    plate: CUP_Y1,
    rise: 12,
    hip: true,
    kick: 2,
    cover: PAL.ridgeCrimson,
    wall: PAL.ironPlate,
    over: 4,
  });
  g.box(MID_X - 1, CUP_Y1 + 12, 81, MID_X + 1, CUP_Y1 + 24, 83, PAL.brass, MAT_METAL);

  // =========================================================================
  // 8. TALL CRIMSON-AMBER POINTED WINDOWS (glassPanes) & INTERIOR TAPROOM
  // =========================================================================
  // Front (+Z) 1F & 2F stained windows
  addPointedWindowZ(g, A + 16, A + 32, FLOOR1 + 16, FLOOR1 + 36, D, 1, glassPanes, 0xffb852);
  addPointedWindowZ(g, B - 32, B - 16, FLOOR1 + 16, FLOOR1 + 36, D, 1, glassPanes, 0xffb852);
  addPointedWindowZ(g, A + 16, A + 32, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassPanes, 0xff7b38);
  addPointedWindowZ(g, B - 32, B - 16, FLOOR2 + 10, FLOOR2 + 32, D, 1, glassPanes, 0xff7b38);
  // Rear (-Z) 1F & 2F balanced stained windows
  addPointedWindowZ(g, A + 16, A + 32, FLOOR1 + 16, FLOOR1 + 36, C, -1, glassPanes, 0xffb852);
  addPointedWindowZ(g, B - 32, B - 16, FLOOR1 + 16, FLOOR1 + 36, C, -1, glassPanes, 0xffb852);
  addPointedWindowZ(g, A + 16, A + 32, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes, 0xff7b38);
  addPointedWindowZ(g, MID_X - 8, MID_X + 8, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes, 0xffb852);
  addPointedWindowZ(g, B - 32, B - 16, FLOOR2 + 10, FLOOR2 + 32, C, -1, glassPanes, 0xff7b38);
  // West (-X) 2F windows flanking the iron-banded chimney
  addPointedWindowX(g, C + 12, C + 26, FLOOR2 + 10, FLOOR2 + 32, A, -1, glassPanes, 0xffb852);
  addPointedWindowX(g, D - 26, D - 12, FLOOR2 + 10, FLOOR2 + 32, A, -1, glassPanes, 0xff7b38);
  // East (+X) 1F & 2F windows
  addPointedWindowX(g, C + 12, C + 26, FLOOR1 + 16, FLOOR1 + 36, B, 1, glassPanes, 0xffb852);
  addPointedWindowX(g, D - 26, D - 12, FLOOR1 + 16, FLOOR1 + 36, B, 1, glassPanes, 0xff7b38);
  addPointedWindowX(g, C + 12, C + 26, FLOOR2 + 10, FLOOR2 + 32, B, 1, glassPanes, 0xff7b38);
  addPointedWindowX(g, D - 26, D - 12, FLOOR2 + 10, FLOOR2 + 32, B, 1, glassPanes, 0xffb852);

  // 1F Interior Long Oak Taproom Bar Counter, Spice Shelves, Fire-Wine Barrels & Dining Tables
  g.box(A + 20, FLOOR1, C + 22, MID_X + 26, FLOOR1 + 14, C + 32, PAL.timberDark);
  g.box(A + 19, FLOOR1 + 15, C + 21, MID_X + 27, FLOOR1 + 16, C + 33, PAL.plank);
  for (let bx = A + 24; bx <= MID_X + 20; bx += 12) {
    g.box(bx, FLOOR1, C + 10, bx + 7, FLOOR1 + 14, C + 17, PAL.plankDark);
    g.box(bx + 1, FLOOR1 + 17, C + 24, bx + 4, FLOOR1 + 21, C + 28, spiceCols[bx % 3]);
  }
  // 1F Tavern dining tables
  g.box(MID_X - 10, FLOOR1, D - 36, MID_X + 16, FLOOR1 + 11, D - 22, PAL.plankDark);
  g.box(MID_X + 24, FLOOR1, D - 36, B - 16, FLOOR1 + 11, D - 22, PAL.plankDark);
  // 2F Lounge tea-samovar tables
  g.box(MID_X - 20, FLOOR2 + 1, 74, MID_X + 20, FLOOR2 + 12, 92, PAL.plankDark);
  g.box(MID_X - 4, FLOOR2 + 13, 80, MID_X + 4, FLOOR2 + 21, 86, PAL.brass, MAT_METAL);

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildTieflingTavernVoxels();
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.0313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.1313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.0313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1878,"y":0,"z":0.1078},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1878,"y":0,"z":-0.6422},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1878,"y":0,"z":0.1078},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1878,"y":0,"z":1.1353},"yaw":3.1416},"contactLocal":{"position":{"x":1.1878,"y":0,"z":0.3853},"yaw":3.1416},"exitLocal":{"position":{"x":1.1878,"y":0,"z":1.1353},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1878,"y":0,"z":-0.0706},"yaw":3.1416},"contactLocal":{"position":{"x":1.1878,"y":0,"z":-0.7706},"yaw":3.1416},"exitLocal":{"position":{"x":1.1878,"y":0,"z":-0.0706},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.9313},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.0813},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.9313},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.1313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1878,0,-0.6422],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1878,0,0.3853]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1878,0,-0.7706],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.0813]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.1126,12.7375,9.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.4073,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.0634,"z":0,"hx":2.2354,"hz":3.2538,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.2754,"z":0,"hx":2.0234,"hz":3.2538,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-0.9457,0,0],[1.2637,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.0634,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.2754,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.4073,"z":0,"hx":1.8915,"hz":3.2538,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":1.9315,"z":0,"hx":2.3674,"hz":3.2538,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.4616,0,0],[0.7478,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.4073,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[1.9315,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c7_homeb_tiefling_cinder_spice_tavern_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c7_homeb_tiefling_cinder_spice_tavern_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
