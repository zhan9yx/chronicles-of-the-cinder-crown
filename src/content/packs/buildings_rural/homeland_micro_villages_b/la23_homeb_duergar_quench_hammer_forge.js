/**
 * @file src/content/packs/buildings_rural/homeland_micro_villages_b/la23_homeb_duergar_quench_hammer_forge.js
 * LA23 Seat 1 Standalone Architectural Module:
 * `c7_homeb_duergar_quench_hammer_forge` - 灰矮人淬火重锤锻造厂 (Duergar Quench-Hammer Forge).
 *
 * Dark-basalt & riveted-iron industrial heavy forge featuring:
 *  1. Solid basalt foundation skirt & flagstone apron (`GRADE = 14`, `minY = -0.875m`),
 *     stepped basalt buttresses (`steppedPier`), riveted iron strapping, and forged banners (`clothParts`).
 *  2. Front (+Z) wide arched hot-forging bay housing a giant mechanical trip-hammer rig
 *     and heavy forged-iron anvil with glowing ingot, flanked by grated warm-lit forge
 *     windows (`glassPanes`) and tool racks.
 *  3. Front-East large dry-masonry black-stone quenching basin (ZERO baked water voxels;
 *     carved empty stone cavity with `floorY`, `rimY`, `waterLevelY`, bounds, and drain
 *     outlet registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  4. West (-X) roaring main blast furnace with glowing coal bed and a tall iron-banded
 *     chimney stack featuring an uninterrupted hollow vertical through-flue straight to
 *     the open crown, flanked by a coal/coke bunker and heavy bellows housing.
 *  5. East (+X) stone-and-iron ore storage hopper & crane hoist; Rear (-Z) arched riveted
 *     iron service gate, rain hood, and ingot stacks; raised ventilated roof monitor ridge.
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

export const entryId = 'c7_homeb_duergar_quench_hammer_forge';

const VS = 1 / 16;
const DIM_X = 208;
const DIM_Y = 200;
const DIM_Z = 180;
const GRADE = 14;
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const A = 36;
const B = 172;
const C = 32;
const D = 126;
const MID_X = 104;
const FLOOR1 = GRADE + 4;
const PLATE = GRADE + 80;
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

// Dry-masonry black-stone quenching basin (ZERO baked water voxels)
// Cavity voxel bounds: x = 144..176, y = 21..30 (rim at 30), z = 134..146
// Occupied footprint symmetric X: 18..190 (center 104), Z: 22..154 (center 88)
const QUENCH_BASIN = Object.freeze({
  id: 'duergar_quench_basin',
  kind: 'dry_masonry_quench_trough',
  floorY: 0.4375,
  rimY: 1.0,
  waterLevelY: 0.875,
  centerMeters: Object.freeze([3.5, 0.7188, 3.25]),
  sizeMeters: Object.freeze([2.0, 0.5625, 0.75]),
  boundsMeters: Object.freeze({
    minX: 2.5,
    maxX: 4.5,
    minY: 0.4375,
    maxY: 1.0,
    minZ: 2.875,
    maxZ: 3.625,
  }),
  outlet: Object.freeze({
    positionMeters: Object.freeze([3.5, 0.875, 3.75]),
    direction: Object.freeze([0, 0, 1]),
    widthMeters: 0.25,
  }),
  bakedWaterVoxels: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '灰矮人淬火重锤锻造厂',
  nameEn: 'Duergar Quench-Hammer Forge',
  lore: '暗黑玄武岩与铆接铁板筑成的灰矮人工业重锻厂，前厅立有巨型机械落锤架与厚重铁砧，西翼炽热锻造主炉直连铁箍高烟囱贯通烟道，东侧配铁矿料仓与干砌黑石大型淬火池，日夜回荡重锤落铁轰鸣。',
  category: 'building',
  baseClass: 'LeasablePremisesArchetypeBase',
  homelandGroup: 'duergar_deepforge',
  premisesCategory: 'smithy_workshop',
  weeklyRentGp: 72,
  landlordNpcId: 'npc_duergar_hammer_thane',
  polityId: 'commonwealth_copperanvil',
  stories: 1,
  doorClearWidthM: 3.0,
  waterBasin: QUENCH_BASIN,
  tags: Object.freeze(['buildings_rural', 'homeland', 'duergar', 'smithy', 'leasable']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: 1,
  storyHeightsMeters: Object.freeze([4.75]),
  doorBaseY: 0,
  doorClearanceMeters: Object.freeze({ width: 3.0, height: 3.0 }),
  waterBasins: Object.freeze([QUENCH_BASIN]),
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
    doorHalf: 24,
    doorH: 48,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'duergar_hot_forging_hall_1f',
      name: '主热锻车间与重锤砧台',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.9375, maxX: 3.9375, minY: 0.25, maxY: 5.0, minZ: -3.1875, maxZ: 2.0625 }),
      features: Object.freeze(['巨型机械落锤架与厚重铁砧', '西墙贯通烟道炽热锻造主炉', '东侧铁矿料仓投料口', '前东干砌黑石大型淬火池']),
    }),
  ]),
});

const PAL = Object.freeze({
  basaltDeep: paint('ashlar', 0x222328),
  basaltDark: paint('ashlar', 0x303136),
  basaltWall: paint('ashlar', 0x484b54),
  basaltTrim: paint('ashlar', 0x5c5f69),
  cobble: paint('tile', 0x3e4047),
  firebrick: paint('ashlar', 0x6f3b2c),
  ironDark: paint('metal', 0x23252b),
  ironPlate: paint('metal', 0x3b3f4a),
  steelBright: paint('metal', 0x9aa4b0),
  copperTrim: paint('metal', 0x8c5a35),
  timber: paint('timber', 0x5b422d),
  timberDark: paint('timber', 0x3d2b1c),
  slate: paint('tile', 0x353841),
  slateAlt: paint('tile', 0x454954),
  oreChunk: paint('ashlar', 0x6e5446),
  bannerRust: paint('silk', 0x8f3e24),
  bannerAsh: paint('silk', 0x9e9a93),
  forgeGlow: 0xff6e1f,
  lanternGlow: 0xff8c2b,
});

function vxToWorld(vx, vy, vz, centerX = 104, centerZ = 88) {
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

function addForgeBrazier(g, cx, cy, cz) {
  g.box(cx - 2, cy, cz - 2, cx + 2, cy + 1, cz + 2, PAL.ironDark, MAT_METAL);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 4, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.ironDark, MAT_METAL);
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PAL.ironDark, MAT_METAL);
}

function addForgeWindowZ(g, x0, x1, y0, y1, wallZ, outDir, glassPanes) {
  const zIn = outDir > 0 ? wallZ - 5 : wallZ;
  const zOut = outDir > 0 ? wallZ : wallZ - 5;
  g.clear(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut + (outDir > 0 ? 1 : -1));
  g.box(x0, y0, zIn, x0 + 1, y1, wallZ + outDir, PAL.ironDark, MAT_METAL);
  g.box(x1 - 1, y0, zIn, x1, y1, wallZ + outDir, PAL.ironDark, MAT_METAL);
  g.box(x0, y1 - 1, zIn, x1, y1, wallZ + outDir, PAL.ironDark, MAT_METAL);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.basaltTrim);
  g.box(x0 - 3, y1 + 1, sillZ0, x1 + 3, y1 + 3, sillZ1, PAL.ironPlate, MAT_METAL);
  // Heavy vertical iron security bars across forge window
  const barZ = wallZ + outDir;
  for (let bx = x0 + 4; bx <= x1 - 4; bx += 4) {
    g.box(bx, y0 + 1, barZ, bx, y1 - 1, barZ, PAL.ironDark, MAT_METAL);
  }
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(x0 + 1, midY, barZ, x1 - 1, midY, barZ, PAL.ironDark, MAT_METAL);
  const paneZ = wallZ - outDir * 2;
  const [px, py, pz] = vxToWorld((x0 + x1) * 0.5, (y0 + y1) * 0.5, paneZ);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((x1 - x0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 0, 0],
    tint: 0xf27d2e,
  });
}

function addForgeWindowX(g, z0, z1, y0, y1, wallX, outDir, glassPanes) {
  const xIn = outDir > 0 ? wallX - 5 : wallX;
  const xOut = outDir > 0 ? wallX : wallX - 5;
  g.clear(xIn, y0 + 1, z0 + 1, xOut + (outDir > 0 ? 1 : -1), y1 - 1, z1 - 1);
  g.box(xIn, y0, z0, wallX + outDir, y1, z0 + 1, PAL.ironDark, MAT_METAL);
  g.box(xIn, y0, z1 - 1, wallX + outDir, y1, z1, PAL.ironDark, MAT_METAL);
  g.box(xIn, y1 - 1, z0, wallX + outDir, y1, z1, PAL.ironDark, MAT_METAL);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.basaltTrim);
  g.box(sillX0, y1 + 1, z0 - 3, sillX1, y1 + 3, z1 + 3, PAL.ironPlate, MAT_METAL);
  const barX = wallX + outDir;
  for (let bz = z0 + 4; bz <= z1 - 4; bz += 4) {
    g.box(barX, y0 + 1, bz, barX, y1 - 1, bz, PAL.ironDark, MAT_METAL);
  }
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(barX, midY, z0 + 1, barX, midY, z1 - 1, PAL.ironDark, MAT_METAL);
  const paneX = wallX - outDir * 2;
  const [px, py, pz] = vxToWorld(paneX, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  glassPanes.push({
    position: [px, py, pz],
    size: [Number(((z1 - z0 - 2) * VS).toFixed(4)), Number(((y1 - y0 - 2) * VS).toFixed(4))],
    rotation: [0, 1.570796, 0],
    tint: 0xf27d2e,
  });
}

function buildDuergarForgeVoxels() {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  // =========================================================================
  // 1. SYMMETRIC SOLID BASALT FOUNDATION SKIRT & HEAVY STONE FORGE APRON
  // =========================================================================
  // Symmetric X: 18..190 (center 104), Z: 22..154 (center 88)
  g.box(18, 0, 22, 190, GRADE - 1, 154, PAL.basaltDeep);
  g.box(20, GRADE, 24, 188, GRADE + 2, 152, PAL.cobble);
  g.box(A - 3, GRADE + 3, C - 3, B + 3, FLOOR1 - 1, D + 5, PAL.basaltDark);
  g.box(A + 5, FLOOR1 - 1, C + 5, B - 5, FLOOR1 - 1, D - 5, PAL.cobble);
  // Heavy front forged-iron entry threshold ramp
  g.box(MID_X - 26, GRADE + 3, D + 5, MID_X + 26, GRADE + 4, D + 12, PAL.basaltTrim);
  g.box(MID_X - 24, GRADE + 2, D + 12, MID_X + 24, GRADE + 3, D + 17, PAL.ironPlate, MAT_METAL);

  // =========================================================================
  // 2. INDUSTRIAL BASALT & RIVETED-IRON FORGE HALL SHELL (4-FACADE RELIEF)
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 20, D, PAL.basaltDark);
  g.box(A, FLOOR1 + 21, C, B, PLATE, D, PAL.basaltWall);
  // Riveted iron armor plating bands around hall perimeter
  addCorniceBand(g, A, B, C, D, FLOOR1 + 20, 3, 2, PAL.ironPlate, MAT_METAL);
  addCorniceBand(g, A, B, C, D, FLOOR1 + 48, 3, 2, PAL.ironDark, MAT_METAL);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 3, PAL.ironPlate, MAT_METAL);

  // Carve lofty hollow hot-forging hall interior
  g.clear(A + 6, FLOOR1, C + 6, B - 6, PLATE - 2, D - 6);

  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // Heavy corner quoins & stepped iron-shod basalt buttresses on all 4 facades
  addQuoinColumn(g, A, C, FLOOR1, PLATE - 4, -1, -1, PAL.basaltTrim);
  addQuoinColumn(g, B, C, FLOOR1, PLATE - 4, 1, -1, PAL.basaltTrim);
  addQuoinColumn(g, A, D, FLOOR1, PLATE - 4, -1, 1, PAL.basaltTrim);
  addQuoinColumn(g, B, D, FLOOR1, PLATE - 4, 1, 1, PAL.basaltTrim);

  for (const bx of [A + 8, MID_X - 30, MID_X + 30, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 4, stone: PAL.basaltDark, trim: PAL.ironPlate });
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 4, stone: PAL.basaltDark, trim: PAL.ironPlate });
  }
  for (const bz of [C + 10, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 4, stone: PAL.basaltDark, trim: PAL.ironPlate });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 4, stone: PAL.basaltDark, trim: PAL.ironPlate });
  }

  // =========================================================================
  // 3. FRONT (+Z) WIDE ARCHED FORGE BAY, MECHANICAL TRIP-HAMMER & ANVIL
  // =========================================================================
  g.clear(MID_X - 24, FLOOR1, D - 7, MID_X + 24, FLOOR1 + 48, D + 3);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 26, radius: 24, thickness: 4, depth: 4, stone: PAL.basaltTrim, joint: PAL.ironDark, key: PAL.copperTrim });
  // Riveted iron lintel canopy hood above front forge archway
  for (let dz = 0; dz <= 12; dz += 1) {
    const cy = FLOOR1 + 60 - Math.floor((dz * 5) / 12);
    g.box(MID_X - 32, cy, D + dz, MID_X + 32, cy + 2, D + dz, dz % 3 === 0 ? PAL.ironDark : PAL.ironPlate, MAT_METAL);
  }
  addForgeBrazier(g, MID_X - 28, FLOOR1 + 42, D + 6);
  addForgeBrazier(g, MID_X + 28, FLOOR1 + 42, D + 6);

  // Heavy Rust-Red & Ash Clan Forge Banners flanking archway (`clothParts`)
  for (const [bx, tint, ph] of [
    [A + 20, 0x8f3e24, 0.3],
    [B - 20, 0x8f3e24, 1.1],
    [MID_X - 28, 0x9e9a93, 1.8],
    [MID_X + 28, 0x9e9a93, 2.4],
  ]) {
    g.box(bx - 4, PLATE - 10, D + 1, bx + 4, PLATE - 9, D + 6, PAL.ironDark, MAT_METAL);
    const [wx, wy, wz] = vxToWorld(bx, PLATE - 24, D + 6.2);
    clothParts.push({
      position: [wx, wy, wz],
      size: [0.68, 1.55],
      rotation: [0, 0, 0],
      tint,
      pin: 'top',
      amplitude: 0.07,
      phase: ph,
    });
  }

  // GIANT MECHANICAL TRIP-HAMMER RIG & HEAVY FORGED-IRON ANVIL inside front-center bay
  // Twin A-frame riveted iron stanchions (x = MID_X-16 & MID_X+4, z = D-32..D-14)
  for (const sx of [MID_X - 16, MID_X + 4]) {
    g.box(sx - 2, FLOOR1, D - 28, sx + 2, FLOOR1 + 42, D - 22, PAL.ironDark, MAT_METAL);
    g.box(sx - 3, FLOOR1 + 14, D - 29, sx + 3, FLOOR1 + 17, D - 21, PAL.copperTrim, MAT_METAL);
  }
  g.box(MID_X - 18, FLOOR1 + 40, D - 29, MID_X + 6, FLOOR1 + 44, D - 21, PAL.ironPlate, MAT_METAL);
  // Horizontal oak-and-iron trip-hammer lever arm & massive iron drop-hammer head
  g.box(MID_X - 24, FLOOR1 + 26, D - 26, MID_X + 18, FLOOR1 + 31, D - 24, PAL.timberDark);
  g.box(MID_X - 12, FLOOR1 + 25, D - 27, MID_X + 12, FLOOR1 + 32, D - 23, PAL.ironPlate, MAT_METAL);
  g.box(MID_X + 8, FLOOR1 + 16, D - 29, MID_X + 20, FLOOR1 + 28, D - 21, PAL.ironDark, MAT_METAL);
  // Heavy basalt anvil pedestal + forged steel anvil + glowing hot steel billet
  g.box(MID_X + 7, FLOOR1, D - 30, MID_X + 21, FLOOR1 + 7, D - 20, PAL.basaltDark);
  g.box(MID_X + 9, FLOOR1 + 8, D - 29, MID_X + 19, FLOOR1 + 13, D - 21, PAL.steelBright, MAT_METAL);
  g.box(MID_X + 11, FLOOR1 + 14, D - 27, MID_X + 17, FLOOR1 + 15, D - 23, PAL.forgeGlow, MAT_LAMP);

  // =========================================================================
  // 4. FRONT-EAST DRY-MASONRY BLACK-STONE QUENCHING BASIN (ZERO BAKED WATER!)
  // =========================================================================
  // Outer heavy basalt curb: x = B-32..B+8 (140..180), z = D+4..D+24 (130..150), y = GRADE+3..GRADE+16
  g.box(B - 32, GRADE + 3, D + 4, B + 8, GRADE + 15, D + 24, PAL.basaltDark);
  g.box(B - 33, GRADE + 15, D + 3, B + 9, GRADE + 16, D + 25, PAL.basaltTrim);
  // Forged-iron corner tension straps around basin curb
  for (const [cx, cz] of [[B - 33, D + 3], [B + 8, D + 3], [B - 33, D + 24], [B + 8, D + 24]]) {
    g.box(cx, GRADE + 4, cz, cx + 1, GRADE + 16, cz + 1, PAL.ironDark, MAT_METAL);
  }
  // Carve CLEAN EMPTY dry-masonry stone basin cavity (x = 144..176, y = 21..30, z = 134..146)
  g.clear(B - 28, GRADE + 7, D + 8, B + 4, GRADE + 18, D + 20);
  // Carved drainage spout notch on +Z rim lip (x = B-14..B-10, z = D+20..D+26)
  g.clear(B - 14, GRADE + 14, D + 20, B - 10, GRADE + 17, D + 26);
  g.box(B - 15, GRADE + 13, D + 24, B - 9, GRADE + 14, D + 27, PAL.ironDark, MAT_METAL);

  // =========================================================================
  // 5. WEST (-X) MAIN BLAST FURNACE, IRON-BANDED CHIMNEY & TRUE HOLLOW FLUE
  // =========================================================================
  g.box(A - 16, GRADE + 3, 54, A + 14, PLATE - 8, 96, PAL.basaltDark);
  g.box(A - 14, FLOOR1 + 4, 58, A + 12, FLOOR1 + 46, 92, PAL.firebrick);
  // Iron tension bands strapping the blast furnace body
  for (const cy of [FLOOR1 + 14, FLOOR1 + 30, FLOOR1 + 46, PLATE - 10]) {
    g.box(A - 17, cy, 53, A + 15, cy + 2, 97, PAL.ironDark, MAT_METAL);
  }
  // Tall tapering iron-banded chimney stack rising to y = 176
  g.box(A - 14, PLATE - 7, 62, A + 6, 172, 88, PAL.basaltWall);
  for (const cy of [PLATE + 8, PLATE + 28, PLATE + 48, PLATE + 68]) {
    g.box(A - 15, cy, 61, A + 7, cy + 2, 89, PAL.ironDark, MAT_METAL);
  }
  // Corbelled iron-and-basalt spark crown (y = 172..178)
  g.box(A - 16, 172, 60, A + 8, 175, 90, PAL.basaltTrim);
  g.box(A - 15, 176, 61, A + 7, 178, 89, PAL.ironDark, MAT_METAL);

  // Carve roaring firebox mouth facing +X into hall & TRUE UNINTERRUPTED HOLLOW FLUE straight to sky!
  g.clear(A - 8, FLOOR1 + 4, 66, A + 15, FLOOR1 + 28, 84);
  g.clear(A - 8, FLOOR1 + 14, 70, A, 182, 80);
  g.box(A - 7, FLOOR1 + 2, 68, A + 8, FLOOR1 + 6, 82, PAL.forgeGlow, MAT_LAMP);

  // North-West covered coal & coke bunker (x = A-16..A, z = C+2..52)
  g.box(A - 16, GRADE + 3, C + 2, A - 1, FLOOR1 + 16, 52, PAL.basaltDark);
  g.box(A - 14, FLOOR1 + 16, C + 4, A - 2, FLOOR1 + 22, 50, PAL.basaltDeep);
  for (let dx = 0; dx <= 16; dx += 1) {
    const cy = FLOOR1 + 38 - Math.floor((dx * 8) / 16);
    g.box(A - dx, cy, C, A - dx, cy + 1, 53, dx % 3 === 0 ? PAL.ironDark : PAL.slate);
  }
  // South-West heavy mechanical forge bellows & iron canopy (x = A-14..A, z = 98..D-4)
  g.box(A - 12, GRADE + 3, 100, A - 1, FLOOR1 + 18, D - 6, PAL.timberDark);
  g.box(A - 13, FLOOR1 + 18, 99, A - 1, FLOOR1 + 21, D - 5, PAL.ironPlate, MAT_METAL);
  for (let dx = 0; dx <= 14; dx += 1) {
    const cy = FLOOR1 + 38 - Math.floor((dx * 7) / 14);
    g.box(A - dx, cy, 98, A - dx, cy + 1, D - 4, dx % 3 === 0 ? PAL.ironDark : PAL.slate);
  }
  addForgeBrazier(g, A - 7, FLOOR1 + 42, 110);
  for (const fz of [56, 68, 82, 94]) {
    g.box(A - 18, FLOOR1, fz - 1, A - 16, PLATE - 10, fz + 1, PAL.ironPlate, MAT_METAL);
  }
  g.clear(A - 16, FLOOR1 + 5, 70, A - 13, FLOOR1 + 20, 80);
  g.box(A - 14, FLOOR1 + 6, 71, A - 13, FLOOR1 + 12, 79, PAL.forgeGlow, MAT_LAMP);
  for (let bz = 72; bz <= 78; bz += 2) {
    g.box(A - 16, FLOOR1 + 5, bz, A - 16, FLOOR1 + 20, bz, PAL.ironDark, MAT_METAL);
  }
  g.box(A - 17, FLOOR1 + 21, 68, A - 14, FLOOR1 + 23, 82, PAL.copperTrim, MAT_METAL);
  for (let lz = C + 6; lz <= D - 6; lz += 8) {
    g.box(A - 4, PLATE - 4, lz - 1, A - 1, PLATE - 2, lz + 1, PAL.ironDark, MAT_METAL);
  }

  // =========================================================================
  // 6. EAST (+X) HEAVY IRON ORE HOPPER, CHUTE & OVERHEAD CRANE HOIST
  // =========================================================================
  g.box(B + 1, GRADE + 3, 46, B + 16, FLOOR1 + 32, 92, PAL.basaltDark);
  g.clear(B + 3, FLOOR1 + 10, 50, B + 14, FLOOR1 + 34, 88);
  // Raw iron ore & dark coal mound heaped inside hopper
  g.box(B + 3, FLOOR1 + 10, 50, B + 14, FLOOR1 + 26, 88, PAL.oreChunk);
  g.box(B + 5, FLOOR1 + 27, 54, B + 12, FLOOR1 + 33, 84, PAL.basaltDeep);
  // Iron reinforcement ribs along East ore hopper wall
  for (const hz of [48, 62, 76, 90]) {
    g.box(B + 15, FLOOR1, hz - 1, B + 17, FLOOR1 + 34, hz + 1, PAL.ironDark, MAT_METAL);
  }
  // Sloping iron-slate rain awning & overhead projecting hoist crane beam
  for (let dx = 0; dx <= 16; dx += 1) {
    const cy = PLATE - 12 - Math.floor((dx * 7) / 16);
    g.box(B + dx, cy, 44, B + dx, cy + 1, 94, dx % 3 === 0 ? PAL.ironDark : PAL.slate);
  }
  g.box(B, PLATE - 6, 68, B + 18, PLATE - 3, 72, PAL.ironDark, MAT_METAL);
  g.box(B + 14, PLATE - 14, 69, B + 16, PLATE - 7, 71, PAL.copperTrim, MAT_METAL);
  addForgeBrazier(g, B + 8, FLOOR1 + 40, 106);
  g.clear(B + 14, FLOOR1 + 4, 62, B + 17, FLOOR1 + 18, 76);
  g.box(B + 15, FLOOR1 + 18, 60, B + 18, FLOOR1 + 20, 78, PAL.copperTrim, MAT_METAL);
  g.box(B + 16, FLOOR1 + 3, 62, B + 18, FLOOR1 + 8, 76, PAL.ironPlate, MAT_METAL);
  for (let rz = C + 6; rz <= D - 6; rz += 8) {
    g.box(B + 1, PLATE - 4, rz - 1, B + 4, PLATE - 2, rz + 1, PAL.ironDark, MAT_METAL);
  }

  // =========================================================================
  // 7. REAR (-Z) ARCHED RIVETED-IRON SERVICE GATE, AWNING & INGOT STACKS
  // =========================================================================
  g.clear(MID_X - 12, FLOOR1, C - 2, MID_X + 12, FLOOR1 + 38, C + 6);
  g.box(MID_X - 12, FLOOR1, C + 2, MID_X + 12, FLOOR1 + 38, C + 4, PAL.ironDark, MAT_METAL);
  g.box(MID_X - 10, FLOOR1 + 10, C + 1, MID_X + 10, FLOOR1 + 12, C + 2, PAL.ironPlate, MAT_METAL);
  g.box(MID_X - 10, FLOOR1 + 24, C + 1, MID_X + 10, FLOOR1 + 26, C + 2, PAL.ironPlate, MAT_METAL);
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 26, radius: 12, thickness: 3, depth: 3, stone: PAL.basaltTrim, joint: PAL.ironDark, key: PAL.copperTrim });
  for (let dz = 0; dz <= 10; dz += 1) {
    const cy = FLOOR1 + 48 - Math.floor((dz * 5) / 10);
    g.box(MID_X - 20, cy, C - dz, MID_X + 20, cy + 1, C - dz, dz % 3 === 0 ? PAL.ironDark : PAL.slate);
  }
  // Rear stacked iron ingots & heavy cooling armor racks
  for (const bx of [A + 20, B - 20]) {
    g.box(bx - 8, GRADE + 3, C - 9, bx + 8, GRADE + 12, C - 2, PAL.ironPlate, MAT_METAL);
    g.box(bx - 6, GRADE + 13, C - 8, bx + 6, GRADE + 18, C - 3, PAL.steelBright, MAT_METAL);
  }
  addForgeBrazier(g, MID_X - 22, FLOOR1 + 36, C - 5);
  addForgeBrazier(g, MID_X + 22, FLOOR1 + 36, C - 5);

  // =========================================================================
  // 8. STEPPED DARK-SLATE ROOF & RAISED HEAT-EXHAUST CLERESTORY MONITOR
  // =========================================================================
  lockRoof(g, {
    x0: A,
    x1: B,
    z0: C,
    z1: D,
    plate: PLATE,
    rise: RISE,
    hip: false,
    cover: PAL.slate,
    wall: PAL.basaltWall,
    over: 6,
  });
  for (let rx = A - 2; rx <= B + 2; rx += 8) {
    g.box(rx - 1, PLATE - 4, C - 5, rx + 1, PLATE - 2, C - 1, PAL.ironDark, MAT_METAL);
    g.box(rx - 1, PLATE - 4, D + 1, rx + 1, PLATE - 2, D + 5, PAL.ironDark, MAT_METAL);
  }

  // Raised Roof Monitor Clerestory Vent Ridge (x = MID_X-36..MID_X+36, z = 68..90)
  const MON_X0 = MID_X - 36;
  const MON_X1 = MID_X + 36;
  const MON_Z0 = 68;
  const MON_Z1 = 90;
  const MON_Y0 = RIDGE_Y - 4;
  const MON_Y1 = RIDGE_Y + 14;
  g.box(MON_X0, MON_Y0, MON_Z0, MON_X1, MON_Y1, MON_Z1, PAL.ironDark, MAT_METAL);
  g.clear(MON_X0 + 3, MON_Y0 + 2, MON_Z0 + 3, MON_X1 - 3, MON_Y1 - 2, MON_Z1 - 3);
  addForgeWindowZ(g, MID_X - 28, MID_X - 8, MON_Y0 + 3, MON_Y1 - 2, MON_Z1, 1, glassPanes);
  addForgeWindowZ(g, MID_X + 8, MID_X + 28, MON_Y0 + 3, MON_Y1 - 2, MON_Z1, 1, glassPanes);
  addForgeWindowZ(g, MID_X - 28, MID_X - 8, MON_Y0 + 3, MON_Y1 - 2, MON_Z0, -1, glassPanes);
  addForgeWindowZ(g, MID_X + 8, MID_X + 28, MON_Y0 + 3, MON_Y1 - 2, MON_Z0, -1, glassPanes);
  lockRoof(g, {
    x0: MON_X0,
    x1: MON_X1,
    z0: MON_Z0,
    z1: MON_Z1,
    plate: MON_Y1,
    rise: 10,
    hip: false,
    cover: PAL.copperTrim,
    wall: PAL.ironPlate,
    over: 4,
  });

  // =========================================================================
  // 9. RECESSED GRATED FORGE WINDOWS ON ALL 4 FACADES (glassPanes) & PROPS
  // =========================================================================
  // Front (+Z) flanking grated forge windows
  addForgeWindowZ(g, A + 14, A + 28, FLOOR1 + 22, FLOOR1 + 44, D, 1, glassPanes);
  addForgeWindowZ(g, B - 28, B - 14, FLOOR1 + 22, FLOOR1 + 44, D, 1, glassPanes);
  // Rear (-Z) 4 balanced grated windows (lower + upper clerestory)
  addForgeWindowZ(g, A + 14, A + 30, FLOOR1 + 22, FLOOR1 + 42, C, -1, glassPanes);
  addForgeWindowZ(g, B - 30, B - 14, FLOOR1 + 22, FLOOR1 + 42, C, -1, glassPanes);
  addForgeWindowZ(g, A + 14, A + 30, FLOOR1 + 52, FLOOR1 + 68, C, -1, glassPanes);
  addForgeWindowZ(g, B - 30, B - 14, FLOOR1 + 52, FLOOR1 + 68, C, -1, glassPanes);
  // West (-X) upper clerestory windows flanking blast-furnace chimney
  addForgeWindowX(g, C + 10, C + 24, FLOOR1 + 50, FLOOR1 + 68, A, -1, glassPanes);
  addForgeWindowX(g, D - 24, D - 10, FLOOR1 + 50, FLOOR1 + 68, A, -1, glassPanes);
  // East (+X) lower & upper grated forge windows
  addForgeWindowX(g, C + 10, C + 24, FLOOR1 + 22, FLOOR1 + 42, B, 1, glassPanes);
  addForgeWindowX(g, D - 24, D - 10, FLOOR1 + 22, FLOOR1 + 42, B, 1, glassPanes);
  addForgeWindowX(g, C + 10, C + 24, FLOOR1 + 50, FLOOR1 + 68, B, 1, glassPanes);
  addForgeWindowX(g, D - 24, D - 10, FLOOR1 + 50, FLOOR1 + 68, B, 1, glassPanes);

  // Interior heavy weapon & plate-armor workbench along rear-east hall wall
  g.box(MID_X + 20, FLOOR1, C + 14, B - 16, FLOOR1 + 14, C + 28, PAL.timberDark);
  g.box(MID_X + 19, FLOOR1 + 15, C + 13, B - 15, FLOOR1 + 16, C + 29, PAL.ironPlate, MAT_METAL);

  return { g, glassPanes, clothParts };
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const { g, glassPanes, clothParts } = buildDuergarForgeVoxels();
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":4.9063},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.0063},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":4.9063},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1353,"y":0,"z":0.1266},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1353,"y":0,"z":-0.6234},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1353,"y":0,"z":0.1266},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1353,"y":0,"z":-0.0481},"yaw":3.1416},"contactLocal":{"position":{"x":1.1353,"y":0,"z":-0.7481},"yaw":3.1416},"exitLocal":{"position":{"x":1.1353,"y":0,"z":-0.0481},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":3.8063},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":2.9563},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":3.8063},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.0063]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1353,0,-0.6234],"domain":"smithing"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1353,0,-0.7481],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,2.9563]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.6126,11.9875,9.1126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3009,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-1.9722,"z":0,"hx":2.1366,"hz":3.1588,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":2.1766,"z":0,"hx":1.9322,"hz":3.1588,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-0.9039,0,0],[1.2105,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-1.9722,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[2.1766,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_forge_hall","floorId":0,"kind":"hall","x":-2.3009,"z":0,"hx":1.8079,"hz":3.1588,"floorY":0,"ceiling":3.25},{"roomId":"f0_quench_bay","floorId":0,"kind":"storage","x":1.8478,"z":0,"hx":2.2609,"hz":3.1588,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_forge_hall","to":"f0_quench_bay","points":[[-1.3969,0,0],[0.7174,0,0]]}],"targets":[{"id":"target_f0_forge_hall","kind":"room","at":[-2.3009,0,0]},{"id":"target_f0_quench_bay","kind":"room","at":[1.8478,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_forge_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c7_homeb_duergar_quench_hammer_forge_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c7_homeb_duergar_quench_hammer_forge_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
