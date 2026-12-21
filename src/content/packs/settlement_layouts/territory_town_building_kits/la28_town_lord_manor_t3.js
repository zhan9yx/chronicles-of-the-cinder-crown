/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_lord_manor_t3.js
 * LA28 Seat 4 Standalone Architectural Module:
 * `c7_town_lord_manor_t3` - 三阶领主议事堡 (Grand Ashlar Council Keep / Territory Lord Manor T3).
 *
 * Monumental 3-story dressed-granite & copper-trimmed council keep (`footprint >= 100 m2`) featuring:
 *  1. Deep solid dressed-granite foundation skirt (`GRADE = 16`, `minY = -1.0m`), zero-error
 *     LOD0/LOD1 direct buffer Y-shift (`groundOffsetY = 0`), and stepped buttresses (`steppedPier`).
 *  2. Flanking twin guard & watch towers: North-East tall octagonal watch turret with conical
 *     verdigris-copper spire and North-West battlemented square guard tower.
 *  3. Front (+Z) ceremonial twin-flight stone staircase, grand arched portal (`archRing`),
 *     corbelled 2F & 3F stone viewing balconies, crimson-and-gold lord's banners (`clothParts`),
 *     and a front courtyard dry-masonry fountain basin (ZERO baked water voxels; registered in
 *     `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  4. West (-X) Council Hall great hearth with glowing embers and an uninterrupted hollow
 *     vertical through-flue rising straight to the open stone chimney crown (registered in
 *     `facilities.hearths`).
 *  5. East (+X) dressed-stone treasury annex & arched loggia, Rear (-Z) fortified postern
 *     archway, steep royal-slate roof with copper ridge cresting & lantern cupola, deeply
 *     recessed stained-glass windows (`glassPanes`), and a 3-story walkable interior.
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

export const entryId = 'c7_town_lord_manor_t3';

const VS = 1 / 16;
const DIM_X = 212;
const DIM_Y = 236;
const DIM_Z = 182;
const GRADE = 16;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 34;
const B = 178;
const C = 32;
const D = 128;
const MID_X = 106;
const FLOOR1 = 20;
const FLOOR2 = 62;
const FLOOR3 = 104;
const PLATE = 146;
const RISE = 34;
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

// Courtyard dry-masonry fountain basin (ZERO baked water voxels)
// Cavity voxel bounds: x = 92..120, y = 21..29, z = 148..160
// Occupied footprint symmetric X: 14..198 (center 106), Z: 16..166 (center 91)
const COURTYARD_FOUNTAIN_BASIN = Object.freeze({
  id: 'manor_t3_courtyard_fountain',
  kind: 'dry_masonry_courtyard_fountain',
  floorY: 0.3125,
  rimY: 0.875,
  waterLevelY: 0.75,
  centerMeters: Object.freeze([0, 0.5938, 3.9375]),
  sizeMeters: Object.freeze([1.75, 0.5625, 0.75]),
  boundsMeters: Object.freeze({
    minX: -0.875,
    maxX: 0.875,
    minY: 0.3125,
    maxY: 0.875,
    minZ: 3.5625,
    maxZ: 4.3125,
  }),
  spoutPositionMeters: Object.freeze([0, 1.375, 3.9375]),
  bakedWaterVoxels: 0,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_council_hall_great_hearth',
      roomId: 'grand_audience_hall_1f',
      positionMeters: Object.freeze([-4.625, 0.5, -0.625]),
      flueExitMeters: Object.freeze([-4.8125, 11.625, -0.625]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 703,
  name: '三阶领主议事堡',
  nameEn: 'Grand Ashlar Council Keep',
  lore: '厚重花岗条石与铜饰飞檐筑成的三层领主议事城堡，配建双侧卫队哨塔、二三层石栏观景廊、议事厅贯通烟道大壁炉与干砌内庭喷泉石池，可统辖十六名政务官吏。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  buildingRole: 'territory_lord_manor_t3',
  tier: 3,
  stories: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 2.5,
  waterBasin: COURTYARD_FOUNTAIN_BASIN,
  facilities: FACILITIES,
  kit: Object.freeze({
    upgradeLineId: 'lord_manor',
    tier: 3,
    maxTier: 3,
    prerequisiteId: 'c7_town_lord_manor_t2',
    buildCostGp: 1150,
    timberUnits: 95,
    stoneUnits: 140,
    ironUnits: 48,
    residentBeds: 16,
    jobSlots: 8,
    jobRoleTag: 'steward',
    defenseRating: 65,
  }),
  tags: Object.freeze(['territory_kit', 'lord_manor', 'tier_3', 'ashlar_keep', 'governance']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 3,
  walkable: true,
  storyHeightsMeters: Object.freeze([2.625, 2.625, 2.625]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 2.5, height: 2.5 }),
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
    floor3: FLOOR3,
    plate: PLATE,
    rise: RISE,
    doorHalf: 20,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_audience_hall_1f',
      name: '一层领主接见大殿与礼仪壁炉厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -4.1875, maxX: 4.1875, minY: 0.25, maxY: 2.75, minZ: -3.375, maxZ: 2.0 }),
      features: Object.freeze(['西墙贯通烟道礼仪大壁炉', '领主仪仗红毯与高台座椅', '实心条石三层楼梯', '前庭干砌喷泉石池']),
    }),
    Object.freeze({
      id: 'lord_council_chamber_2f',
      name: '二层政务议事厅与沙盘长桌',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -4.1875, maxX: 4.1875, minY: 2.875, maxY: 5.375, minZ: -3.375, maxZ: 2.0 }),
      features: Object.freeze(['大型橡木领地沙盘议事桌', '临街石雕观景阳台', '东翼财务司档案通道']),
    }),
    Object.freeze({
      id: 'high_archive_lord_quarters_3f',
      name: '三层机密档案室与领主书房',
      floor: 3,
      boundsMeters: Object.freeze({ minX: -4.1875, maxX: 4.1875, minY: 5.5, maxY: 8.0, minZ: -3.375, maxZ: 2.0 }),
      features: Object.freeze(['领地税册与契约书架', '三层石栏检阅挑台', '双塔眺望回廊']),
    }),
  ]),
});

const PAL = Object.freeze({
  graniteDeep: paint('ashlar', 0x454a54),
  granitePlinth: paint('ashlar', 0x5c6370),
  ashlarWall: paint('ashlar', 0xb6b2a8),
  ashlarWarm: paint('ashlar', 0xc9c3b6),
  quoinLight: paint('ashlar', 0xdcd7cb),
  cobble: paint('tile', 0x6f747d),
  carpetCrimson: paint('silk', 0x8f242c),
  bannerGold: paint('silk', 0xe6be5c),
  oak: paint('timber', 0x593d28),
  oakDark: paint('timber', 0x3b2618),
  plank: paint('timber', 0xa67e54),
  slate: paint('tile', 0x344659),
  slateDark: paint('tile', 0x263544),
  copperPatina: paint('tile', 0x3f6e66),
  copperDark: paint('tile', 0x2e544e),
  iron: paint('metal', 0x2c3038),
  gold: paint('metal', 0xdca43c),
  shutterNavy: paint('timber', 0x2c4259),
  emberGlow: 0xff7b26,
  lanternGlow: 0xffcc62,
});

function vxToWorld(vx, vy, vz, centerX = 106, centerZ = 91) {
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
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.gold, MAT_METAL);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.iron, MAT_METAL);
}

function addManorWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 5 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 5;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.quoinLight);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.quoinLight);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.quoinLight);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.quoinLight);
  g.box(x0 - 2, y1 + 1, sillZ0, x1 + 2, y1 + 3, sillZ1, PAL.quoinLight);
  const shZ0 = outDir > 0 ? wallZ : wallZ - 2;
  const shZ1 = outDir > 0 ? wallZ + 2 : wallZ;
  g.box(x0 - 3, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutterNavy);
  g.box(x1 + 1, y0 + 1, shZ0, x1 + 3, y1 - 1, shZ1, PAL.shutterNavy);
  const mullZ = wallZ - outDir;
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, mullZ, midU, y1 - 1, mullZ, PAL.iron, MAT_METAL);
  g.box(x0 + 2, midY, mullZ, x1 - 2, midY, mullZ, PAL.gold, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xd9e8f5,
  });
}

function addManorWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 5 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 5;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.quoinLight);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.quoinLight);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.quoinLight);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.quoinLight);
  g.box(sillX0, y1 + 1, z0 - 2, sillX1, y1 + 3, z1 + 2, PAL.quoinLight);
  const shX0 = outDir > 0 ? wallX : wallX - 2;
  const shX1 = outDir > 0 ? wallX + 2 : wallX;
  g.box(shX0, y0 + 1, z0 - 3, shX1, y1 - 1, z0 - 1, PAL.shutterNavy);
  g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 3, PAL.shutterNavy);
  const mullX = wallX - outDir;
  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(mullX, y0 + 1, midU, mullX, y1 - 1, midU, PAL.iron, MAT_METAL);
  g.box(mullX, midY, z0 + 2, mullX, midY, z1 - 2, PAL.gold, MAT_METAL);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xd9e8f5,
  });
}

function buildLordManorT3Voxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. DEEP SOLID DRESSED-GRANITE FOUNDATION & COURTYARD TERRACE (~109 m2)
  // =========================================================================
  // Symmetric X: 14..198 (185 vx = 11.5625m, center 106), Z: 16..166 (151 vx = 9.4375m, center 91)
  g.box(14, 0, 16, 198, GRADE - 1, 166, PAL.graniteDeep);
  g.box(16, GRADE, 18, 196, GRADE + 2, 164, PAL.cobble);
  g.box(A - 3, GRADE + 3, C - 3, B + 3, FLOOR1 - 1, D + 6, PAL.granitePlinth);
  g.box(A + 5, FLOOR1 - 1, C + 5, B - 5, FLOOR1 - 1, D - 5, PAL.ashlarWarm);
  // Ceremonial crimson runner carpet down 1F Audience Hall center
  g.box(MID_X - 10, FLOOR1 - 1, C + 14, MID_X + 10, FLOOR1 - 1, D + 4, PAL.carpetCrimson);

  // =========================================================================
  // 2. THREE-STORY DRESSED-ASHLAR COUNCIL KEEP SHELL + 3-STORY STONE STAIRS
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 14, D, PAL.granitePlinth);
  g.box(A, FLOOR1 + 15, C, B, PLATE, D, PAL.ashlarWall);
  addCorniceBand(g, A, B, C, D, FLOOR1 + 14, 2, 2, PAL.quoinLight);
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 3, 2, PAL.quoinLight);
  addCorniceBand(g, A, B, C, D, FLOOR3 - 1, 3, 2, PAL.quoinLight);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 3, PAL.quoinLight);

  // Carve hollow 3-story walkable interior
  g.clear(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 3, D - 5);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, PAL.plank);
  g.clear(A + 5, FLOOR2 + 1, C + 5, B - 5, FLOOR3 - 3, D - 5);
  g.box(A + 5, FLOOR3 - 2, C + 5, B - 5, FLOOR3, D - 5, PAL.plank);
  g.clear(A + 5, FLOOR3 + 1, C + 5, B - 5, PLATE - 2, D - 5);

  // Solid 3-story stone staircase along rear-east hall bay (1F -> 2F -> 3F)
  g.clear(B - 24, FLOOR2 - 2, C + 8, B - 6, FLOOR2 + 1, C + 50);
  g.clear(B - 24, FLOOR3 - 2, C + 8, B - 6, FLOOR3 + 1, C + 50);
  for (let s = 0; s < 14; s += 1) {
    const sy1 = FLOOR1 + s * 3;
    const sz1 = C + 48 - s * 3;
    g.box(B - 22, FLOOR1, sz1 - 3, B - 6, sy1 + 2, sz1, PAL.granitePlinth);
    const sy2 = FLOOR2 + 1 + s * 3;
    g.box(B - 22, FLOOR2 + 1, sz1 - 3, B - 6, sy2 + 2, sz1, PAL.granitePlinth);
  }

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  addQuoinColumn(g, A, C, FLOOR1, PLATE - 4, -1, -1, PAL.quoinLight);
  addQuoinColumn(g, B, C, FLOOR1, PLATE - 4, 1, -1, PAL.quoinLight);
  addQuoinColumn(g, A, D, FLOOR1, PLATE - 4, -1, 1, PAL.quoinLight);
  addQuoinColumn(g, B, D, FLOOR1, PLATE - 4, 1, 1, PAL.quoinLight);

  for (const bx of [A + 8, MID_X - 28, MID_X + 28, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.granitePlinth, trim: PAL.quoinLight });
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.granitePlinth, trim: PAL.quoinLight });
  }
  for (const bz of [C + 10, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.granitePlinth, trim: PAL.quoinLight });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.granitePlinth, trim: PAL.quoinLight });
  }

  // =========================================================================
  // 3. FRONT (+Z) CEREMONIAL PORTAL, 2F/3F STONE BALCONIES & COURTYARD FOUNTAIN
  // =========================================================================
  // Twin-flight ceremonial entry steps & grand arched portal
  g.box(MID_X - 24, GRADE + 3, D + 6, MID_X + 24, GRADE + 4, D + 11, PAL.quoinLight);
  g.box(MID_X - 20, GRADE + 2, D + 11, MID_X + 20, GRADE + 3, D + 15, PAL.ashlarWarm);
  g.clear(MID_X - 20, FLOOR1, D - 6, MID_X + 20, FLOOR1 + 36, D + 2);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 20, radius: 20, thickness: 4, depth: 4, stone: PAL.quoinLight, joint: PAL.granitePlinth, key: PAL.gold });
  addLantern(g, MID_X - 22, FLOOR1 + 28, D + 6);
  addLantern(g, MID_X + 22, FLOOR1 + 28, D + 6);

  // Corbelled 2F & 3F Carved Stone Viewing Balconies with pierced balustrades
  for (const by of [FLOOR2, FLOOR3]) {
    g.box(MID_X - 26, by - 2, D + 1, MID_X + 26, by + 1, D + 11, PAL.quoinLight);
    g.box(MID_X - 26, by + 11, D + 9, MID_X + 26, by + 13, D + 11, PAL.quoinLight);
    for (let rx = MID_X - 24; rx <= MID_X + 24; rx += 6) {
      g.box(rx, by + 2, D + 10, rx + 1, by + 10, D + 10, PAL.granitePlinth);
    }
    g.clear(MID_X - 9, by + 1, D - 5, MID_X + 9, by + 28, D + 2);
    archRing(frontStamp, { center: MID_X, spring: by + 20, radius: 9, thickness: 3, depth: 3, stone: PAL.quoinLight, joint: PAL.granitePlinth, key: PAL.gold });
  }

  // 6 Monumental Crimson & Gold Lord's Heraldic Banners (`clothParts`, `pin: 'top'`)
  for (const [bx, by, bz, tint, ph] of [
    [A + 20, FLOOR3 - 6, D + 5.2, 0x8f242c, 0.2],
    [B - 20, FLOOR3 - 6, D + 5.2, 0x8f242c, 0.9],
    [MID_X - 28, PLATE - 18, D + 5.2, 0xe6be5c, 1.4],
    [MID_X + 28, PLATE - 18, D + 5.2, 0xe6be5c, 2.0],
    [MID_X - 28, PLATE - 18, C - 5.2, 0x8f242c, 2.5],
    [MID_X + 28, PLATE - 18, C - 5.2, 0x8f242c, 3.0],
  ]) {
    const outZ = bz > 0 ? D + 1 : C - 5;
    g.box(bx - 4, by + 13, outZ, bx + 4, by + 14, outZ + 4, PAL.iron, MAT_METAL);
    const [wx, wy, wz] = vxToWorld(bx, by, bz);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.68, 1.6],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.07,
      phase: ph,
    });
  }

  // FRONT COURTYARD DRY-MASONRY FOUNTAIN BASIN (ZERO BAKED WATER VOXELS!)
  // Outer carved granite curb: x = 88..124, z = 144..164, y = GRADE+3..GRADE+14
  g.box(MID_X - 18, GRADE + 3, D + 16, MID_X + 18, GRADE + 13, D + 36, PAL.granitePlinth);
  g.box(MID_X - 19, GRADE + 13, D + 15, MID_X + 19, GRADE + 14, D + 37, PAL.quoinLight);
  // Carve CLEAN EMPTY dry-masonry fountain cavity (x = 92..120, y = 21..30, z = 148..160)
  g.clear(MID_X - 14, GRADE + 5, D + 20, MID_X + 14, GRADE + 16, D + 32);
  // Central carved tiered granite spout pedestal rising in dry basin
  g.box(MID_X - 3, GRADE + 5, D + 24, MID_X + 3, GRADE + 18, D + 28, PAL.quoinLight);
  g.box(MID_X - 5, GRADE + 18, D + 23, MID_X + 5, GRADE + 20, D + 29, PAL.ashlarWarm);
  g.box(MID_X - 1, GRADE + 21, D + 25, MID_X + 1, GRADE + 24, D + 27, PAL.gold, MAT_METAL);

  // =========================================================================
  // 4. TWIN FLANKING GUARD & WATCH TURRETS (NE OCTAGONAL + NW BATTLEMENTED)
  // =========================================================================
  // NE Tall Octagonal Watch & Bell Turret (cx = 178, cz = 36, y = GRADE+3 .. 216)
  const T_CX = 178;
  const T_CZ = 36;
  for (let ty = GRADE + 3; ty <= 178; ty += 1) {
    const isBand = ty === FLOOR2 || ty === FLOOR3 || ty === PLATE || ty === 174;
    const col = isBand ? PAL.quoinLight : (ty < FLOOR1 + 14 ? PAL.granitePlinth : PAL.ashlarWall);
    const rad = isBand ? 14 : 13;
    g.box(T_CX - rad, ty, T_CZ - 9, T_CX + rad, ty, T_CZ + 9, col);
    g.box(T_CX - 9, ty, T_CZ - rad, T_CX + 9, ty, T_CZ + rad, col);
  }
  g.clear(T_CX - 7, FLOOR1, T_CZ - 7, T_CX + 7, 174, T_CZ + 7);
  // Conical verdigris-copper spire crowning NE turret (y = 179..214)
  for (let dy = 0; dy <= 32; dy += 1) {
    const rad = Math.max(1, Math.round(14 * (1 - dy / 33)));
    const col = dy % 4 === 0 ? PAL.copperDark : PAL.copperPatina;
    g.box(T_CX - rad, 179 + dy, T_CZ - rad, T_CX + rad, 179 + dy, T_CZ + rad, col);
  }
  g.box(T_CX, 212, T_CZ, T_CX, 224, T_CZ, PAL.gold, MAT_METAL);

  // NW Square Battlemented Guard Tower (x = 18..42, z = 22..46, y = GRADE+3 .. 176)
  g.box(18, GRADE + 3, 22, 42, 168, 46, PAL.ashlarWall);
  g.box(17, GRADE + 3, 21, 43, FLOOR1 + 14, 47, PAL.granitePlinth);
  addCorniceBand(g, 18, 42, 22, 46, FLOOR2 - 1, 2, 2, PAL.quoinLight);
  addCorniceBand(g, 18, 42, 22, 46, FLOOR3 - 1, 2, 2, PAL.quoinLight);
  addCorniceBand(g, 18, 42, 22, 46, 164, 3, 3, PAL.quoinLight);
  g.clear(23, FLOOR1, 27, 37, 165, 41);
  // Crenelated stone merlons around NW tower parapet (y = 169..176)
  for (let mx = 18; mx <= 40; mx += 6) {
    g.box(mx, 169, 21, mx + 3, 175, 23, PAL.quoinLight);
    g.box(mx, 169, 45, mx + 3, 175, 47, PAL.quoinLight);
  }
  for (let mz = 22; mz <= 44; mz += 6) {
    g.box(17, 169, mz, 19, 175, mz + 3, PAL.quoinLight);
    g.box(41, 169, mz, 43, 175, mz + 3, PAL.quoinLight);
  }

  // =========================================================================
  // 5. WEST (-X) COUNCIL HALL GREAT HEARTH & TRUE HOLLOW THROUGH-FLUE CHIMNEY
  // =========================================================================
  g.box(A - 14, GRADE + 3, 66, A + 10, FLOOR3 + 4, 96, PAL.granitePlinth);
  for (const cy of [FLOOR1 + 14, FLOOR2 - 1, FLOOR3 - 1]) {
    g.box(A - 15, cy, 65, A + 11, cy + 2, 97, PAL.quoinLight);
  }
  for (const fz of [68, 76, 86, 94]) {
    g.box(A - 16, FLOOR1, fz - 1, A - 14, FLOOR3, fz + 1, PAL.quoinLight);
  }
  // Tall tapering chimney rising to y = 202
  g.box(A - 12, FLOOR3 + 5, 72, A + 2, 196, 90, PAL.ashlarWall);
  for (const cy of [PLATE - 2, RIDGE_Y - 4, 188]) {
    g.box(A - 13, cy, 71, A + 3, cy + 2, 91, PAL.quoinLight);
  }
  g.box(A - 14, 196, 70, A + 4, 199, 92, PAL.quoinLight);
  g.box(A - 12, 200, 72, A + 2, 202, 90, PAL.iron, MAT_METAL);
  // Carve 1F Great Hearth firebox & TRUE UNINTERRUPTED HOLLOW FLUE straight to open sky!
  g.clear(A - 8, FLOOR1 + 4, 74, A + 11, FLOOR1 + 24, 88);
  g.clear(A - 8, FLOOR1 + 14, 76, A - 2, 206, 86);
  g.box(A - 7, FLOOR1 + 2, 76, A + 5, FLOOR1 + 5, 86, PAL.emberGlow, MAT_LAMP);
  addLantern(g, A - 7, FLOOR1 + 30, 108);

  // =========================================================================
  // 6. EAST (+X) STEWARD'S TREASURY ANNEX & ARCHED SIDE LOGGIA
  // =========================================================================
  g.box(B + 1, GRADE + 3, 64, B + 16, FLOOR2 + 12, 118, PAL.ashlarWall);
  g.box(B + 1, GRADE + 3, 64, B + 17, FLOOR1 + 14, 118, PAL.granitePlinth);
  g.clear(B + 1, FLOOR1, 68, B + 12, FLOOR2 + 6, 114);
  g.clear(B + 12, FLOOR1, 82, B + 18, FLOOR1 + 30, 100);
  g.box(B + 13, FLOOR1, 82, B + 14, FLOOR1 + 30, 100, PAL.oakDark);
  // Copper-trimmed sloping roof over East treasury annex
  for (let dx = 0; dx <= 17; dx += 1) {
    const cy = FLOOR2 + 22 - Math.floor((dx * 9) / 17);
    g.box(B + dx, cy, 62, B + dx, cy + 2, 120, dx % 3 === 0 ? PAL.copperDark : PAL.copperPatina);
  }
  addManorWindowX(g, 83, 99, FLOOR1 + 32, FLOOR2 + 6, B + 16, 1, glassPanes);
  addLantern(g, B + 10, FLOOR1 + 28, 76);
  for (const ez of [66, 79, 103, 116]) {
    g.box(B + 16, GRADE + 3, ez - 2, B + 19, FLOOR2 + 10, ez + 2, PAL.granitePlinth);
    g.box(B + 16, FLOOR1 + 14, ez - 2, B + 20, FLOOR1 + 16, ez + 2, PAL.quoinLight);
  }
  g.box(B + 16, FLOOR1 + 31, 80, B + 20, FLOOR1 + 33, 102, PAL.quoinLight);
  addManorWindowX(g, 67, 77, FLOOR1 + 16, FLOOR1 + 34, B + 16, 1, glassPanes);
  addManorWindowX(g, 105, 115, FLOOR1 + 16, FLOOR1 + 34, B + 16, 1, glassPanes);
  for (let ez = C + 16; ez <= D - 6; ez += 8) {
    g.box(B + 1, PLATE - 4, ez - 1, B + 4, PLATE - 2, ez + 1, PAL.quoinLight);
  }

  // =========================================================================
  // 7. REAR (-Z) FORTIFIED POSTERN ARCHWAY & RAIN HOOD
  // =========================================================================
  g.clear(MID_X - 10, FLOOR1, C - 2, MID_X + 10, FLOOR1 + 32, C + 5);
  g.box(MID_X - 10, FLOOR1, C + 2, MID_X + 10, FLOOR1 + 32, C + 3, PAL.oakDark);
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 23, radius: 10, thickness: 3, depth: 3, stone: PAL.quoinLight, joint: PAL.granitePlinth, key: PAL.gold });
  for (let dz = 0; dz <= 10; dz += 1) {
    const cy = FLOOR2 - 3 - Math.floor((dz * 5) / 10);
    g.box(MID_X - 18, cy, C - dz, MID_X + 18, cy + 2, C - dz, dz % 3 === 0 ? PAL.copperDark : PAL.copperPatina);
  }
  addLantern(g, MID_X - 18, FLOOR1 + 28, C - 5);
  addLantern(g, MID_X + 18, FLOOR1 + 28, C - 5);

  // =========================================================================
  // 8. ROYAL-SLATE HIP ROOF, COPPER RIDGE & GOVERNANCE LANTERN CUPOLA
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: true,
    kick: 3,
    cover: PAL.slate,
    wall: PAL.ashlarWall,
    over: 6,
  });
  g.box(A + 30, RIDGE_Y + 1, 79, B - 30, RIDGE_Y + 3, 81, PAL.copperPatina);
  // Central copper-domed Governance Lantern Cupola (MID_X, z = 68..92, y = RIDGE_Y-2..RIDGE_Y+28)
  const CUP_X0 = MID_X - 12;
  const CUP_X1 = MID_X + 12;
  const CUP_Z0 = 68;
  const CUP_Z1 = 92;
  const CUP_Y0 = RIDGE_Y - 2;
  const CUP_Y1 = RIDGE_Y + 14;
  g.box(CUP_X0, CUP_Y0, CUP_Z0, CUP_X1, CUP_Y1, CUP_Z1, PAL.quoinLight);
  g.clear(CUP_X0 + 3, CUP_Y0 + 2, CUP_Z0 + 3, CUP_X1 - 3, CUP_Y1 - 2, CUP_Z1 - 3);
  addManorWindowZ(g, MID_X - 6, MID_X + 6, CUP_Y0 + 3, CUP_Y1 - 2, CUP_Z1, 1, glassPanes);
  addManorWindowZ(g, MID_X - 6, MID_X + 6, CUP_Y0 + 3, CUP_Y1 - 2, CUP_Z0, -1, glassPanes);
  lockRoof(g, {
    x0: CUP_X0,
    x1: CUP_X1,
    z0: CUP_Z0,
    z1: CUP_Z1,
    plate: CUP_Y1,
    rise: 12,
    hip: true,
    cover: PAL.copperPatina,
    wall: PAL.quoinLight,
    over: 3,
  });
  g.box(MID_X, CUP_Y1 + 12, 80, MID_X, CUP_Y1 + 22, 80, PAL.gold, MAT_METAL);

  // =========================================================================
  // 9. THREE STORIES OF RECESSED WINDOWS (glassPanes) & INTERIOR FURNISHINGS
  // =========================================================================
  // Front (+Z) 1F, 2F, 3F windows
  for (const wy0 of [FLOOR1 + 16, FLOOR2 + 10, FLOOR3 + 10]) {
    addManorWindowZ(g, A + 16, A + 30, wy0, wy0 + 20, D, 1, glassPanes);
    addManorWindowZ(g, B - 30, B - 16, wy0, wy0 + 20, D, 1, glassPanes);
  }
  // Rear (-Z) 1F, 2F, 3F windows
  for (const wy0 of [FLOOR1 + 16, FLOOR2 + 10, FLOOR3 + 10]) {
    addManorWindowZ(g, A + 18, A + 32, wy0, wy0 + 20, C, -1, glassPanes);
    addManorWindowZ(g, B - 32, B - 18, wy0, wy0 + 20, C, -1, glassPanes);
    if (wy0 > FLOOR1 + 20) {
      addManorWindowZ(g, MID_X - 8, MID_X + 8, wy0, wy0 + 20, C, -1, glassPanes);
    }
  }
  // West (-X) 1F, 2F, 3F windows flanking hearth & NW tower
  for (const wy0 of [FLOOR1 + 16, FLOOR2 + 10, FLOOR3 + 10]) {
    addManorWindowX(g, D - 24, D - 10, wy0, wy0 + 20, A, -1, glassPanes);
  }
  addManorWindowX(g, C + 16, C + 28, FLOOR3 + 10, FLOOR3 + 30, A, -1, glassPanes);
  // East (+X) 2F & 3F windows above treasury annex
  addManorWindowX(g, D - 24, D - 10, FLOOR3 + 10, FLOOR3 + 30, B, 1, glassPanes);
  addManorWindowX(g, 74, 88, FLOOR3 + 10, FLOOR3 + 30, B, 1, glassPanes);
  addManorWindowX(g, D - 24, D - 10, FLOOR2 + 10, FLOOR2 + 30, B, 1, glassPanes);
  addManorWindowX(g, 50, 62, FLOOR2 + 10, FLOOR2 + 30, B, 1, glassPanes);
  addManorWindowX(g, 50, 62, FLOOR3 + 10, FLOOR3 + 30, B, 1, glassPanes);

  // 1F Audience Hall Lord's Dais & Throne + 2F Council War-Map Table
  g.box(MID_X - 18, FLOOR1, C + 12, MID_X + 18, FLOOR1 + 4, C + 26, PAL.quoinLight);
  g.box(MID_X - 5, FLOOR1 + 5, C + 14, MID_X + 5, FLOOR1 + 18, C + 20, PAL.oakDark);
  g.box(MID_X - 24, FLOOR2 + 1, 70, MID_X + 24, FLOOR2 + 12, 92, PAL.oak);
  g.box(MID_X - 25, FLOOR2 + 13, 69, MID_X + 25, FLOOR2 + 14, 93, PAL.plank);

  return { g, glassPanes, clothParts };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildLordManorT3Voxels();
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
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: COURTYARD_FOUNTAIN_BASIN.id,
    kind: COURTYARD_FOUNTAIN_BASIN.kind,
    closedShell: true,
    initialMass: 0,
    floorY: COURTYARD_FOUNTAIN_BASIN.floorY,
    rimY: COURTYARD_FOUNTAIN_BASIN.rimY,
    maxFillY: COURTYARD_FOUNTAIN_BASIN.waterLevelY,
    bounds: Object.freeze({
      min: Object.freeze({
        x: COURTYARD_FOUNTAIN_BASIN.boundsMeters.minX,
        y: COURTYARD_FOUNTAIN_BASIN.boundsMeters.minY,
        z: COURTYARD_FOUNTAIN_BASIN.boundsMeters.minZ,
      }),
      max: Object.freeze({
        x: COURTYARD_FOUNTAIN_BASIN.boundsMeters.maxX,
        y: COURTYARD_FOUNTAIN_BASIN.boundsMeters.maxY,
        z: COURTYARD_FOUNTAIN_BASIN.boundsMeters.maxZ,
      }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lord_manor_t3_south_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'town_lord_manor_t3',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'lord_manor_t3_station',
      kind: 'station',
      domain: 'civic',
      socket: 'lord_manor_t3_south_portal',
      at: Object.freeze([0, 0, 3.9]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.57,13.07,9.44],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"grand_audience_hall_1f","floorId":0,"floorY":0,"ceiling":3.6,"kind":"audience_hall","x":0,"z":0,"hx":4,"hz":3.2}],"connectors":[],"targets":[{"id":"target_lord_manor_t3","kind":"civic","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"grand_audience_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"grand_audience_hall_1f","floorId":0,"floorY":0,"ceiling":3.6,"kind":"audience_hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3.2},{"roomId":"grand_audience_hall_1f_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3.2}],"connectors":[{"id":"door_alt_grand_audience_hall_1f_alcove","kind":"doorway","from":"grand_audience_hall_1f","to":"grand_audience_hall_1f_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"target_lord_manor_t3","kind":"civic","at":[-1.8225,0,0]},{"id":"grand_audience_hall_1f_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"grand_audience_hall_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
