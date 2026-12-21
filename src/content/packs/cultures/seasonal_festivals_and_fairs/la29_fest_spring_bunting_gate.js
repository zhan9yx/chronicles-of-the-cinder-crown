/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/la29_fest_spring_bunting_gate.js
 * LA29 Seat 9 Dedicated Mastercraft Architecture Module:
 * `c8_fest_spring_bunting_gate` (Vernal Plowing Bunting Archway / 春日彩旗花环庆典牌楼)
 *
 * Signature Spring Festival Ceremonial Gatehouse & Garland Archway Architecture:
 *  1. Grounded Dressed-Limestone Plinth & Dry-Carved Welcoming Basins: 16-cell (-1.00m) solid
 *     limestone foundation skirt with zero ground-offset drift on both LOD0 and LOD1 (`bufMinY =
 *     bounds.min.y = -1.00m`, `groundOffsetY = 0`), cobbled ceremonial boulevard, and twin front
 *     dry-carved limestone welcoming flower basins (strictly zero baked water voxels; exact `floorY`,
 *     `rimY`, inlet and outlet registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. Grand Triumphal Carriage Archway & Sculpted Spring Blossom Garlands: wide passable central
 *     ceremonial arch (3.0m clear width, 3.9m clear height) framed by dressed limestone voussoirs,
 *     stepped corner buttress piers (`steppedPier`), lush 3D green-vine and pink-gold blossom
 *     garlands draping both front and rear arch faces, and flanking pedestrian blessing alcoves.
 *  3. Upper Lantern Garland Gallery & Four-Color Spring Bunting: carved oak-and-limestone upper
 *     festival gallery illuminated by warm amber glass lanterns (`glassPanes` + `MAT_LAMP`) and
 *     festooned with four-color spring prayer bunting and ribbons (`12 clothParts`, `pin: 'top'`).
 *  4. Festive Two-Tier Pavilion Roof & Gilded Vernal Sunburst Crest: sage-and-terracotta pitched
 *     ceremonial gatehouse roof with gilded bronze ridge trim, front and rear gabled blossom
 *     pediments, and a sculpted golden sunburst finial at +9.50m.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels, empty `kineticParts`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, timber, tile, silk, brass via 1-voxel paint()
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c8_fest_spring_bunting_gate';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid limestone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 200;
const DIM_Y = 172;
const DIM_Z = 128;

const A = 24;
const B = 176;
const C = 36;
const D = 92;
const MID_X = 100;
const MID_Z = 64;

const FLOOR1_Y = 19; // +0.1875m cobbled ceremonial boulevard
const GALLERY_Y = 86; // +4.375m upper garland & lantern gallery floor
const PLATE_Y = 114; // +6.125m festive pavilion eave plate
const RIDGE_Y = 148; // +8.25m ceremonial gatehouse ridge

// Twin front dry-carved limestone welcoming basins (strictly zero baked water voxels)
const WEST_BASIN = Object.freeze({
  x0: 22,
  x1: 44,
  z0: 94,
  z1: 104,
  floorY: 19, // +0.1875m
  rimY: 25, // +0.5625m
});
const EAST_BASIN = Object.freeze({
  x0: 156,
  x1: 178,
  z0: 94,
  z1: 104,
  floorY: 19, // +0.1875m
  rimY: 25, // +0.5625m
});

// Vernal Spring Festival limestone, warm oak, blossom & four-color bunting palette
const PAL = Object.freeze({
  stoneDeep: 0x7c786e,
  limestoneA: 0xd8d0be,
  limestoneB: 0xc4baa4,
  limestoneTrim: 0xebe5d5,
  cobbleA: 0x9c9689,
  cobbleB: 0x878175,
  oakDark: 0x5c3e26,
  oakWarm: 0x8a613c,
  roofSage: 0x4b7862,
  roofSageDark: 0x395e4c,
  roofTerracotta: 0xb85942,
  goldBronze: 0xd9a841,
  iron: 0x3b4047,
  vineGreen: 0x4c8a42,
  vineLight: 0x6ba854,
  blossomPink: 0xf07da0,
  marigoldGold: 0xf5c242,
  daisyCream: 0xfaf5e6,
  buntingRose: 0xd94c68,
  buntingGold: 0xf0be3c,
  buntingEmerald: 0x459c62,
  buntingAzure: 0x4a8fc9,
  lanternGlow: 0xffd275,
});

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

function makeBasinDescriptor(id, b) {
  return Object.freeze({
    id,
    bakedWaterVoxels: false,
    minX: toLocalX(b.x0 + 2),
    maxX: toLocalX(b.x1 - 1),
    minZ: toLocalZ(b.z0 + 2),
    maxZ: toLocalZ(b.z1 - 1),
    floorY: toLocalY(b.floorY),
    rimY: toLocalY(b.rimY),
    suggestedWaterSurfaceY: toLocalY(b.rimY - 1),
    inlet: Object.freeze({
      x: toLocalX(Math.floor((b.x0 + b.x1) / 2)),
      y: toLocalY(b.rimY + 1),
      z: toLocalZ(b.z0 + 2),
    }),
    outlet: Object.freeze({
      x: toLocalX(Math.floor((b.x0 + b.x1) / 2)),
      y: toLocalY(b.floorY + 1),
      z: toLocalZ(b.z1 - 2),
    }),
  });
}

const westBasinDesc = makeBasinDescriptor('spring_gate_west_welcoming_basin', WEST_BASIN);
const eastBasinDesc = makeBasinDescriptor('spring_gate_east_welcoming_basin', EAST_BASIN);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 801,
  name: '春耕彩旗门',
  nameEn: 'Vernal Plowing Bunting Archway',
  lore: '开春破土首日立于镇口大道的灰岩橡木牌坊，檐下悬四色祈丰彩绸、繁花藤蔓花环与暖灯，农人牵耕牛穿门讨个风调雨顺的好彩头。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'festival_ceremonial_arch',
  season: 'spring',
  stories: 2,
  doorClearWidthM: 3.0,
  doorClearHeightM: 3.9375,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: RIDGE_Y + 16,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: westBasinDesc,
  tags: Object.freeze(['culture', 'festival', 'spring_fair', 'archway', 'c8']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([4.1875, 1.75]),
  plan: Object.freeze({
    minX: toLocalX(A + 4),
    maxX: toLocalX(B - 4),
    minZ: toLocalZ(C + 4),
    maxZ: toLocalZ(D - 4),
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    plate: PLATE_Y,
  }),
  waterBasins: Object.freeze([westBasinDesc, eastBasinDesc]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_blessing_archway_passage',
      name: '中央春耕祈丰主拱道',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(GALLERY_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(MID_X - 24),
        maxX: toLocalX(MID_X + 24),
        minZ: toLocalZ(C),
        maxZ: toLocalZ(D),
      }),
      passable: true,
      features: Object.freeze(['triumphal_carriage_archway', 'overhead_blossom_garland_vault', 'hanging_spring_lanterns']),
    }),
    Object.freeze({
      id: 'west_blossom_blessing_alcove',
      name: '西侧花环祈福穿廊',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(GALLERY_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 8),
        maxX: toLocalX(MID_X - 36),
        minZ: toLocalZ(C + 4),
        maxZ: toLocalZ(D - 4),
      }),
      passable: true,
      features: Object.freeze(['pedestrian_side_arch', 'spring_offering_table']),
    }),
    Object.freeze({
      id: 'east_blossom_blessing_alcove',
      name: '东侧花环祈福穿廊',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(GALLERY_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(MID_X + 36),
        maxX: toLocalX(B - 8),
        minZ: toLocalZ(C + 4),
        maxZ: toLocalZ(D - 4),
      }),
      passable: true,
      features: Object.freeze(['pedestrian_side_arch', 'spring_offering_table']),
    }),
    Object.freeze({
      id: 'upper_lantern_garland_gallery',
      name: '二层彩绸灯笼庆典花廊',
      floor: 2,
      floorY: toLocalY(GALLERY_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 4),
        maxX: toLocalX(B - 4),
        minZ: toLocalZ(C + 4),
        maxZ: toLocalZ(D - 4),
      }),
      passable: true,
      features: Object.freeze(['four_color_prayer_bunting', 'carved_oak_gallery_balustrade', 'amber_festival_lanterns']),
    }),
  ]),
});

function box(g, x0, x1, y0, y1, z0, z1, col, mat) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, x1, y0, y1, z0, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(g.dimY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

const PAINT_LIMESTONE = paint('ashlar', PAL.limestoneA);

function limestoneTone(x, y, z) {
  return PAINT_LIMESTONE(x, y, z);
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildFoundationAndWelcomingBasins(g) {
  // 1. Dressed limestone foundation skirt (y = 0 .. GRADE) -> minY = -1.00m
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = 24; z <= 106; z += 1) {
      for (let x = 16; x <= 184; x += 1) {
        g.set(x, y, z, y < GRADE - 4 ? PAL.stoneDeep : limestoneTone(x, y, z));
      }
    }
  }
  // Ceremonial cobbled boulevard deck (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = 28; z <= 102; z += 1) {
      for (let x = 20; x <= 180; x += 1) {
        const checker = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
        g.set(x, y, z, y === FLOOR1_Y ? (checker ? PAL.cobbleA : PAL.cobbleB) : limestoneTone(x, y, z));
      }
    }
  }

  // 2. Twin Front (+Z) Dry-Carved Limestone Welcoming Basins (STRICTLY ZERO BAKED WATER VOXELS)
  for (const b of [WEST_BASIN, EAST_BASIN]) {
    box(g, b.x0, b.x1, GRADE + 1, b.rimY, b.z0, b.z1, PAL.limestoneB);
    box(g, b.x0, b.x1, b.rimY, b.rimY, b.z0, b.z1, PAL.limestoneTrim);
    clearBox(g, b.x0 + 2, b.x1 - 2, b.floorY + 1, b.rimY + 2, b.z0 + 2, b.z1 - 2);
  }
  // Rear (-Z) Twin Lush Blossom Urn Planters
  for (const px of [33, 167]) {
    box(g, px - 8, px + 8, GRADE + 1, GRADE + 8, 24, 32, PAL.limestoneB);
    box(g, px - 6, px + 6, GRADE + 9, GRADE + 12, 25, 31, PAL.vineGreen);
    box(g, px - 4, px - 1, GRADE + 13, GRADE + 14, 26, 29, PAL.blossomPink);
    box(g, px + 1, px + 4, GRADE + 13, GRADE + 14, 27, 30, PAL.marigoldGold);
  }
}

function buildGatehousePiersArchwaysAndGarlands(g, glassRaw, clothRaw) {
  // 1. Solid Dressed-Limestone Gatehouse Body (y = FLOOR1_Y + 1 .. GALLERY_Y)
  for (let y = FLOOR1_Y + 1; y <= GALLERY_Y; y += 1) {
    const isCornice = y >= GALLERY_Y - 3;
    for (let z = C; z <= D; z += 1) {
      for (let x = A; x <= B; x += 1) {
        g.set(x, y, z, isCornice ? PAL.limestoneTrim : limestoneTone(x, y, z));
      }
    }
  }

  // Carve Grand Central Triumphal Carriage Archway (clear width 48 vox = 3.0m, x = 76..124, spring = 58, apex = 82)
  for (let d = -24; d <= 24; d += 1) {
    const archH = Math.round(24 * Math.sqrt(Math.max(0, 1 - (d / 24) * (d / 24))));
    clearBox(g, MID_X + d, MID_X + d, FLOOR1_Y + 1, 58 + archH, C - 3, D + 3);
  }
  // Carved limestone arch voussoir rings & 3D Spring Blossom Garlands on BOTH Front (+Z) & Rear (-Z)
  for (let d = -27; d <= 27; d += 1) {
    const archH = Math.round(27 * Math.sqrt(Math.max(0, 1 - (d / 27) * (d / 27))));
    const y = 58 + archH;
    for (const zFace of [C - 2, D + 1]) {
      box(g, MID_X + d, MID_X + d, y - 1, y + 2, zFace, zFace + 1, Math.abs(d) % 6 < 3 ? PAL.limestoneTrim : PAL.goldBronze);
    }
  }
  // Sculpted 3D Green-Vine & Blossom Garland Swags draping across Front & Rear arch crowns
  for (let d = -30; d <= 30; d += 2) {
    const sag = Math.round(6 * (1 - (d / 30) * (d / 30)));
    const gy = 84 - sag;
    for (const zFace of [C - 3, D + 2]) {
      box(g, MID_X + d - 1, MID_X + d + 1, gy - 1, gy + 1, zFace, zFace + 1, d % 4 === 0 ? PAL.vineLight : PAL.vineGreen);
      if (Math.abs(d) % 6 === 0) {
        const flowerCol = Math.abs(d) % 12 === 0 ? PAL.blossomPink : PAL.marigoldGold;
        box(g, MID_X + d, MID_X + d + 1, gy, gy + 1, zFace + (zFace > MID_Z ? 1 : -1), zFace + (zFace > MID_Z ? 1 : -1), flowerCol);
      }
    }
  }

  // Carve Flanking West & East Pedestrian Blessing Alcoves (x = 38..60 and x = 140..162)
  for (const ax of [49, 151]) {
    for (let d = -11; d <= 11; d += 1) {
      const archH = Math.round(11 * Math.sqrt(Math.max(0, 1 - (d / 11) * (d / 11))));
      clearBox(g, ax + d, ax + d, FLOOR1_Y + 1, 52 + archH, C - 3, D + 3);
    }
    // Side-wall arched blessing niche windows opening on West (-X) and East (+X) outer flanks
    const sideX = ax < MID_X ? A : B;
    const dir = ax < MID_X ? -1 : 1;
    clearBox(g, sideX - 6, sideX + 6, FLOOR1_Y + 16, FLOOR1_Y + 42, MID_Z - 11, MID_Z + 11);
    box(g, sideX + dir, sideX + dir * 2, FLOOR1_Y + 14, FLOOR1_Y + 16, MID_Z - 13, MID_Z + 13, PAL.limestoneTrim);
    box(g, sideX + dir, sideX + dir * 2, FLOOR1_Y + 42, FLOOR1_Y + 44, MID_Z - 13, MID_Z + 13, PAL.goldBronze, MAT_METAL);
    box(g, sideX, sideX, FLOOR1_Y + 16, FLOOR1_Y + 42, MID_Z, MID_Z, PAL.oakWarm);
    glassRaw.push({
      gx: sideX + dir * 0.5,
      gy: FLOOR1_Y + 29,
      gz: MID_Z,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [1.375, 1.625],
      tint: 0xffd275,
    });
    // Spring blossom offering bench inside each pedestrian alcove
    box(g, ax - 6, ax + 6, FLOOR1_Y + 1, FLOOR1_Y + 8, MID_Z - 18, MID_Z - 12, PAL.oakWarm);
    box(g, ax - 4, ax + 4, FLOOR1_Y + 9, FLOOR1_Y + 11, MID_Z - 17, MID_Z - 13, PAL.blossomPink);
  }

  // Hanging Warm Amber Festival Lanterns inside Central Arch & Flanking Piers
  for (const [lx, ly, lz] of [
    [MID_X, 74, D - 4],
    [MID_X, 74, C + 4],
    [70, 56, D + 3],
    [130, 56, D + 3],
    [70, 56, C - 3],
    [130, 56, C - 3],
  ]) {
    box(g, lx - 1, lx + 1, ly + 3, ly + 8, lz - 1, lz + 1, PAL.iron, MAT_METAL);
    box(g, lx - 2, lx + 2, ly - 2, ly + 2, lz - 2, lz + 2, PAL.lanternGlow, MAT_LAMP);
    box(g, lx - 2, lx + 2, ly + 3, ly + 4, lz - 2, lz + 2, PAL.goldBronze, MAT_METAL);
    glassRaw.push({ gx: lx, gy: ly, gz: lz + (lz > MID_Z ? 2.5 : -2.5), rot: [0, lz > MID_Z ? 0 : Math.PI, 0], size: [0.3125, 0.3125], tint: 0xffd275 });
  }

  // 2. Stepped Limestone Buttress Piers on all 4 Elevations
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [A + 4, 68, 132, B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: GALLERY_Y - 2, half: 4, stone: PAL.limestoneB, trim: PAL.limestoneTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: GALLERY_Y - 2, half: 4, stone: PAL.limestoneB, trim: PAL.limestoneTrim });
  }
  for (const pz of [C + 5, D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: GALLERY_Y - 2, half: 4, stone: PAL.limestoneB, trim: PAL.limestoneTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: GALLERY_Y - 2, half: 4, stone: PAL.limestoneB, trim: PAL.limestoneTrim });
  }

  // 3. Upper Ceremonial Oak-and-Limestone Garland Gallery (y = GALLERY_Y .. PLATE_Y)
  const gA = A - 3;
  const gB = B + 3;
  const gC = C - 3;
  const gD = D + 3;
  box(g, gA, gB, GALLERY_Y - 2, GALLERY_Y + 1, gC, gD, PAL.oakDark);
  // Open colonnaded festival gallery posts & carved oak balustrades on all 4 sides
  for (const px of [gA + 2, 46, 72, 100, 128, 154, gB - 2]) {
    box(g, px - 2, px + 2, GALLERY_Y + 2, PLATE_Y, gC, gC + 3, PAL.oakWarm);
    box(g, px - 2, px + 2, GALLERY_Y + 2, PLATE_Y, gD - 3, gD, PAL.oakWarm);
  }
  for (const pz of [gC + 16, MID_Z, gD - 16]) {
    box(g, gA, gA + 3, GALLERY_Y + 2, PLATE_Y, pz - 2, pz + 2, PAL.oakWarm);
    box(g, gB - 3, gB, GALLERY_Y + 2, PLATE_Y, pz - 2, pz + 2, PAL.oakWarm);
  }
  // Carved wooden gallery rail & glowing amber glass gallery panels
  box(g, gA, gB, GALLERY_Y + 10, GALLERY_Y + 12, gC, gC + 2, PAL.oakDark);
  box(g, gA, gB, GALLERY_Y + 10, GALLERY_Y + 12, gD - 2, gD, PAL.oakDark);
  box(g, gA, gA + 2, GALLERY_Y + 10, GALLERY_Y + 12, gC, gD, PAL.oakDark);
  box(g, gB - 2, gB, GALLERY_Y + 10, GALLERY_Y + 12, gC, gD, PAL.oakDark);
  box(g, gA, gB, PLATE_Y - 3, PLATE_Y, gC - 1, gD + 1, PAL.oakDark);
  // Upper frieze vine & blossom garland band
  for (let x = gA + 4; x <= gB - 4; x += 6) {
    box(g, x - 2, x + 2, GALLERY_Y + 12, GALLERY_Y + 14, gD + 1, gD + 2, PAL.vineGreen);
    box(g, x - 2, x + 2, GALLERY_Y + 12, GALLERY_Y + 14, gC - 2, gC - 1, PAL.vineGreen);
    if (x % 12 === 0) {
      box(g, x, x + 1, GALLERY_Y + 13, GALLERY_Y + 14, gD + 2, gD + 3, PAL.blossomPink);
      box(g, x, x + 1, GALLERY_Y + 13, GALLERY_Y + 14, gC - 3, gC - 2, PAL.marigoldGold);
    }
  }
  for (const lx of [59, 86, 114, 141]) {
    box(g, lx - 1, lx + 1, GALLERY_Y + 18, GALLERY_Y + 22, gD - 1, gD + 1, PAL.lanternGlow, MAT_LAMP);
    box(g, lx - 1, lx + 1, GALLERY_Y + 18, GALLERY_Y + 22, gC - 1, gC + 1, PAL.lanternGlow, MAT_LAMP);
    glassRaw.push({ gx: lx, gy: GALLERY_Y + 20, gz: gD + 1.5, rot: [0, 0, 0], size: [0.3125, 0.3125], tint: 0xffd275 });
    glassRaw.push({ gx: lx, gy: GALLERY_Y + 20, gz: gC - 1.5, rot: [0, Math.PI, 0], size: [0.3125, 0.3125], tint: 0xffd275 });
  }

  // 4. Four-Color Spring Prayer Bunting & Festival Ribbons (`12 clothParts`, strictly `pin: 'top'`)
  const cloths = [
    { gx: 48, gy: PLATE_Y - 2, gz: gD + 3, rot: [0, 0, 0], size: [0.875, 1.375], tint: PAL.buntingRose, pin: 'top' },
    { gx: 74, gy: PLATE_Y - 2, gz: gD + 3, rot: [0, 0, 0], size: [0.875, 1.5], tint: PAL.buntingGold, pin: 'top' },
    { gx: 100, gy: PLATE_Y - 2, gz: gD + 3, rot: [0, 0, 0], size: [1.0, 1.625], tint: PAL.buntingEmerald, pin: 'top' },
    { gx: 126, gy: PLATE_Y - 2, gz: gD + 3, rot: [0, 0, 0], size: [0.875, 1.5], tint: PAL.buntingAzure, pin: 'top' },
    { gx: 152, gy: PLATE_Y - 2, gz: gD + 3, rot: [0, 0, 0], size: [0.875, 1.375], tint: PAL.buntingRose, pin: 'top' },
    { gx: 48, gy: PLATE_Y - 2, gz: gC - 3, rot: [0, Math.PI, 0], size: [0.875, 1.375], tint: PAL.buntingAzure, pin: 'top' },
    { gx: 74, gy: PLATE_Y - 2, gz: gC - 3, rot: [0, Math.PI, 0], size: [0.875, 1.5], tint: PAL.buntingEmerald, pin: 'top' },
    { gx: 100, gy: PLATE_Y - 2, gz: gC - 3, rot: [0, Math.PI, 0], size: [1.0, 1.625], tint: PAL.buntingGold, pin: 'top' },
    { gx: 126, gy: PLATE_Y - 2, gz: gC - 3, rot: [0, Math.PI, 0], size: [0.875, 1.5], tint: PAL.buntingRose, pin: 'top' },
    { gx: 152, gy: PLATE_Y - 2, gz: gC - 3, rot: [0, Math.PI, 0], size: [0.875, 1.375], tint: PAL.buntingAzure, pin: 'top' },
    { gx: gA - 3, gy: PLATE_Y - 2, gz: MID_Z, rot: [0, -Math.PI * 0.5, 0], size: [1.125, 1.5], tint: PAL.buntingGold, pin: 'top' },
    { gx: gB + 3, gy: PLATE_Y - 2, gz: MID_Z, rot: [0, Math.PI * 0.5, 0], size: [1.125, 1.5], tint: PAL.buntingEmerald, pin: 'top' },
  ];
  for (const c of cloths) clothRaw.push(c);
}

function buildFestivePavilionRoofAndSunburstFinial(g) {
  // 1. Two-Tier Hipped & Gabled Festive Sage-and-Terracotta Gatehouse Roof (y = PLATE_Y .. RIDGE_Y)
  const rA = A - 10;
  const rB = B + 10;
  const rC = C - 10;
  const rD = D + 10;
  const halfZ = Math.floor((rD - rC) / 2); // 38
  const rise = RIDGE_Y - PLATE_Y; // 34

  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE_Y + Math.round(t * rise);
    const shrinkX = Math.round(t * 16);
    const col = dz < 6 ? PAL.roofTerracotta : dz % 4 === 0 ? PAL.roofSageDark : PAL.roofSage;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      box(g, rA + shrinkX, rB - shrinkX, roofY - 1, roofY + 1, z, z, col);
    }
  }
  // Upturned gilded bronze eave corner tips
  for (const cx of [rA, rB]) {
    const sx = cx === rA ? -1 : 1;
    for (const cz of [rC, rD]) {
      const sz = cz === rC ? -1 : 1;
      for (let k = 0; k < 5; k += 1) {
        box(g, cx + sx * k, cx + sx * k, PLATE_Y + k, PLATE_Y + k + 1, cz + sz * Math.floor(k * 0.5), cz + sz * Math.floor(k * 0.5) + 1, PAL.goldBronze, MAT_METAL);
      }
    }
  }

  // Front & Rear Ceremonial Gable Pediments displaying Gilded Vernal Sunburst Emblem
  for (const side of [-1, 1]) {
    const pz = side > 0 ? D + 6 : C - 6;
    for (let k = 0; k < 16; k += 1) {
      box(g, MID_X - 20 + k, MID_X + 20 - k, PLATE_Y + 2 + k, PLATE_Y + 3 + k, Math.min(pz, pz - side * 14), Math.max(pz, pz - side * 14), k % 3 === 0 ? PAL.roofTerracotta : PAL.roofSageDark);
    }
    box(g, MID_X - 12, MID_X + 12, PLATE_Y + 2, PLATE_Y + 11, pz - side * 2, pz, PAL.limestoneTrim);
    // Sculpted gilded vernal sun & blossom emblem
    box(g, MID_X - 4, MID_X + 4, PLATE_Y + 4, PLATE_Y + 9, pz + side, pz + side, PAL.goldBronze, MAT_METAL);
    box(g, MID_X - 2, MID_X + 2, PLATE_Y + 5, PLATE_Y + 8, pz + side * 2, pz + side * 2, PAL.marigoldGold);
  }

  // Gilded Bronze Ridge Crest & Central Vernal Sunburst Finial (reaches y = RIDGE_Y + 16 = +9.25m)
  box(g, rA + 14, rB - 14, RIDGE_Y + 1, RIDGE_Y + 4, MID_Z - 2, MID_Z + 2, PAL.goldBronze, MAT_METAL);
  box(g, MID_X - 4, MID_X + 4, RIDGE_Y + 4, RIDGE_Y + 8, MID_Z - 4, MID_Z + 4, PAL.goldBronze, MAT_METAL);
  box(g, MID_X - 2, MID_X + 2, RIDGE_Y + 9, RIDGE_Y + 16, MID_Z - 2, MID_Z + 2, PAL.goldBronze, MAT_METAL);
  box(g, MID_X - 3, MID_X + 3, RIDGE_Y + 11, RIDGE_Y + 14, MID_Z - 1, MID_Z + 1, PAL.lanternGlow, MAT_LAMP);
}


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: westBasinDesc.id,
    closedShell: true,
    initialMass: 0,
    capacityL: 195,
    spillRimY: westBasinDesc.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'spring_gate_west_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: +((westBasinDesc.minX + westBasinDesc.maxX) * 0.5).toFixed(4), y: westBasinDesc.rimY, z: +((westBasinDesc.minZ + westBasinDesc.maxZ) * 0.5).toFixed(4) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.2188,
      }),
    ]),
  }),
  Object.freeze({
    id: eastBasinDesc.id,
    closedShell: true,
    initialMass: 0,
    capacityL: 195,
    spillRimY: eastBasinDesc.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'spring_gate_east_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: +((eastBasinDesc.minX + eastBasinDesc.maxX) * 0.5).toFixed(4), y: eastBasinDesc.rimY, z: +((eastBasinDesc.minZ + eastBasinDesc.maxZ) * 0.5).toFixed(4) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.2188,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'spring_gate_arch_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.1875, z: 1.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spring_gate_passage',
      kind: 'station',
      domain: 'festival_gate',
      socket: 'spring_gate_arch_station',
      at: Object.freeze([0, 0.1875, 1.75]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.3125,9.3125,5.1875],"options":["plan_primary","plan_alt"]},{"id":"gallery_stair","kind":"stair","at":[-3.5,0.1875,0.5],"yaw":0,"sizeM":[1.5,4.5,3],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0.1875,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_limestone","trim_weathered"]},{"id":"gallery_stair_alt","kind":"stair","at":[3.5,0.1875,0.5],"yaw":0,"sizeM":[1.5,4.5,3],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_blessing_archway_passage","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.5,"hz":1.75,"floorY":0.1875,"ceiling":4.0625},{"roomId":"west_blossom_blessing_alcove","floorId":0,"kind":"gallery","x":-3.375,"z":0,"hx":1.125,"hz":1.5,"floorY":0.1875,"ceiling":4.0625},{"roomId":"east_blossom_blessing_alcove","floorId":0,"kind":"gallery","x":3.375,"z":0,"hx":1.125,"hz":1.5,"floorY":0.1875,"ceiling":4.0625},{"roomId":"upper_lantern_garland_gallery","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.5,"hz":1.5,"floorY":4.375,"ceiling":1.625}],"connectors":[{"id":"west_alcove_link","kind":"archway","from":"central_blessing_archway_passage","to":"west_blossom_blessing_alcove","points":[[-1.5,0.1875,0],[-2.25,0.1875,0]]},{"id":"east_alcove_link","kind":"archway","from":"central_blessing_archway_passage","to":"east_blossom_blessing_alcove","points":[[1.5,0.1875,0],[2.25,0.1875,0]]},{"id":"gallery_stair","kind":"stair","from":"west_blossom_blessing_alcove","to":"upper_lantern_garland_gallery"}],"targets":[{"id":"central_arch_focus","kind":"room","at":[0,0.1875,0]},{"id":"west_alcove_focus","kind":"room","at":[-3.375,0.1875,0]},{"id":"east_alcove_focus","kind":"room","at":[3.375,0.1875,0]},{"id":"upper_gallery_focus","kind":"room","at":[0,4.375,0]}],"parts":[{"id":"finish_trim","roomId":"central_blessing_archway_passage"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_blessing_archway_passage","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.5,"hz":1.75,"floorY":0.1875,"ceiling":4.0625},{"roomId":"west_blossom_blessing_alcove","floorId":0,"kind":"gallery","x":3.375,"z":0,"hx":1.125,"hz":1.5,"floorY":0.1875,"ceiling":4.0625},{"roomId":"east_blossom_blessing_alcove","floorId":0,"kind":"gallery","x":-3.375,"z":0,"hx":1.125,"hz":1.5,"floorY":0.1875,"ceiling":4.0625},{"roomId":"upper_lantern_garland_gallery","floorId":1,"kind":"gallery","x":0,"z":0,"hx":4.5,"hz":1.5,"floorY":4.375,"ceiling":1.625}],"connectors":[{"id":"west_alcove_link_alt","kind":"archway","from":"central_blessing_archway_passage","to":"west_blossom_blessing_alcove","points":[[1.5,0.1875,0],[2.25,0.1875,0]]},{"id":"east_alcove_link_alt","kind":"archway","from":"central_blessing_archway_passage","to":"east_blossom_blessing_alcove","points":[[-1.5,0.1875,0],[-2.25,0.1875,0]]},{"id":"gallery_stair_alt","kind":"stair","from":"west_blossom_blessing_alcove","to":"upper_lantern_garland_gallery"}],"targets":[{"id":"central_arch_focus","kind":"room","at":[0,0.1875,0]},{"id":"west_alcove_focus","kind":"room","at":[3.375,0.1875,0]},{"id":"east_alcove_focus","kind":"room","at":[-3.375,0.1875,0]},{"id":"upper_gallery_focus","kind":"room","at":[0,4.375,0]}],"parts":[{"id":"finish_trim","roomId":"central_blessing_archway_passage"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0,0],[0,4.1875,-1]]},{"id":"trim_limestone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0,0],[0,4.1875,-1]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndWelcomingBasins(g);
  buildGatehousePiersArchwaysAndGarlands(g, glassRaw, clothRaw);
  buildFestivePavilionRoofAndSunburstFinial(g);

  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const ly = (gy) => +((gy - GRADE) * VS).toFixed(4);
  const lz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffd275,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude ?? 0.06,
        phase: +(idx * 0.68).toFixed(2),
      })
    )
  );

  const halfWM = +(((occ.maxX - occ.minX + 1) * VS) * 0.5).toFixed(4);
  const halfDM = +(((occ.maxZ - occ.minZ + 1) * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
  });

  // Directly shift vertex Y buffers & per-buffer bounds by ORIGIN_Y (-GRADE * VS) for zero-drift alignment on LOD0 & LOD1
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
    if (buf.bounds && buf.bounds.min && buf.bounds.max) {
      buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.paletteAccentHex = shadeColorHex(PAL.roofSage, 0.94);

  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
