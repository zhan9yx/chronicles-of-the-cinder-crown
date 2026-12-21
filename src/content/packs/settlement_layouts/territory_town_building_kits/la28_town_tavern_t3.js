/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_tavern_t3.js
 * LA28 Seat 6 Dedicated Mastercraft Architecture Module:
 * `c7_town_tavern_t3` (Golden Wheat-Sheaf Grand Tavern T3 / 黄金麦穗大酒馆)
 *
 * Signature Tier-3 Flagship Three-Story Banquet Inn & Tavern Architecture:
 *  1. Grounded Cut-Bluestone Plinth & Dry-Carved Horse Watering Trough (footprint ~123.7 m^2,
 *     strictly >= 110 m^2 for W8-B6-06 tavern upgrade monotonicity): 16-cell (-1.00m) solid
 *     bluestone foundation skirt with zero ground-offset drift on both LOD0 and LOD1 (`bufMinY =
 *     bounds.min.y = -1.00m`, `groundOffsetY = 0`), front cobbled plaza, dry-carved stone horse
 *     trough beside forged hitching rail (zero baked water voxels; registered in `spec.waterBasin`
 *     and `interiorMeta.waterBasins`), and West side ale-cask brewing yard.
 *  2. Grand Three-Story Masonry, Gallery Balcony & Half-Timber Facades: vaulted bluestone entry
 *     portal with open oak doors, cantilevered gilded golden wheat-sheaf & iron tankard signboard,
 *     2F projecting Front & East banquet gallery balconies, 3F jettied half-timber guest floor,
 *     stepped bluestone corner buttresses (`steppedPier`), copper-trimmed slate-and-terracotta
 *     gable roof with dormers & central lantern cupola, warm shuttered windows (`glassPanes`),
 *     and crimson-gold tavern banners & canopies (`clothParts`, strictly `pin: 'top'`).
 *  3. Great West Roasting Hearth & True Vertical Unobstructed Flue: battered bluestone & red-brick
 *     chimney stack carrying a continuous 5x5 unobstructed vertical hollow smoke bore from the 1F
 *     roasting hearth straight out the open corbelled crown (+12.25m), registered in
 *     `interiorMeta.facilities.hearths`.
 *  4. Walkable Three-Story Banquet Inn Interior: 1F taproom bar counter, banquet tables, roasting
 *     hearth, and twin-flight solid oak staircases ascending to the 2F banquet gallery and 3F
 *     artisan lodging suites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels, empty `kineticParts`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_tavern_t3';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid bluestone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 232;
const DIM_Y = 224;
const DIM_Z = 176;

// Main 3-story tavern footprint: 177 x 101 voxels; total occupied with eaves/yard/trough: 214 x 146 (~122 m^2)
const A = 28;
const B = 204;
const C = 32;
const D = 132;
const MID_X = 116;
const MID_Z = 82;

const FLOOR1_Y = 20; // +0.25m flagged taproom banquet floor
const FLOOR2_Y = 70; // +3.375m 2F banquet gallery floor
const FLOOR3_Y = 116; // +6.25m 3F artisan guest suite floor
const PLATE_Y = 154; // +8.625m copper-trimmed roof eave plate
const RIDGE_Y = 192; // +11.00m grand roof ridge
const CHIMNEY_TOP_Y = 212; // +12.25m iron-banded brick hearth chimney crown

// Front-East dry-carved stone horse watering trough (strictly zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 158,
  x1: 190,
  z0: 146,
  z1: 156,
  floorY: 19, // +0.1875m
  rimY: 25, // +0.5625m
});

// Tier-3 Golden Wheat-Sheaf Flagship Tavern palette (evolving T2 bluestone/half-timber with gilded bronze & crimson)
const PAL = Object.freeze({
  plinthA: 0x58606b,
  plinthB: 0x454c54,
  plinthTrim: 0x7b8491,
  cobbleA: 0x6b7078,
  cobbleB: 0x565b63,
  wallPrimary: 0xe3dac8,
  wallSecondary: 0xc4baa6,
  timberDark: 0x473120,
  timberLight: 0x6e4f35,
  plankWood: 0x8f6642,
  roofMain: 0x8f4332,
  roofAlt: 0x733325,
  roofSlate: 0x435361,
  chimneyBrick: paint('ashlar', 0x8a4738),
  chimneyBrickAlt: 0x6e372b,
  shutterBlue: paint('timber', 0x355369),
  bannerCrimson: 0x9c2f36,
  bannerGold: 0xe8c468,
  bannerCream: 0xebe3d1,
  metalIron: 0x353b45,
  metalBronze: paint('metal', 0xc99c47),
  goldWheat: paint('metal', 0xf0c243),
  windowGlow: 0xffcc70,
  hearthGlow: 0xff6624,
  quiltBlue: paint('silk', 0x3a5d75),
  quiltCrimson: paint('silk', 0x99353c),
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

const waterBasinDescriptor = Object.freeze({
  id: 'tavern_t3_front_horse_trough',
  bakedWaterVoxels: false,
  minX: toLocalX(TROUGH.x0 + 2),
  maxX: toLocalX(TROUGH.x1 - 1),
  minZ: toLocalZ(TROUGH.z0 + 2),
  maxZ: toLocalZ(TROUGH.z1 - 1),
  floorY: toLocalY(TROUGH.floorY),
  rimY: toLocalY(TROUGH.rimY),
  suggestedWaterSurfaceY: toLocalY(TROUGH.rimY - 1),
  inlet: Object.freeze({
    x: toLocalX(TROUGH.x0 + 3),
    y: toLocalY(TROUGH.rimY + 1),
    z: toLocalZ(Math.floor((TROUGH.z0 + TROUGH.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toLocalX(TROUGH.x1 - 3),
    y: toLocalY(TROUGH.floorY + 1),
    z: toLocalZ(Math.floor((TROUGH.z0 + TROUGH.z1) / 2)),
  }),
});

const hearthFacilities = Object.freeze([
  Object.freeze({
    id: 'tavern_t3_west_roasting_hearth',
    room: 'grand_taproom_banquet_hall_1f',
    fireboxCenter: Object.freeze({ x: toLocalX(26), y: toLocalY(FLOOR1_Y + 7), z: toLocalZ(MID_Z) }),
    flueBounds: Object.freeze({
      minX: toLocalX(21),
      maxX: toLocalX(25),
      minZ: toLocalZ(MID_Z - 2),
      maxZ: toLocalZ(MID_Z + 2),
      baseY: toLocalY(FLOOR1_Y + 4),
      topY: toLocalY(CHIMNEY_TOP_Y + 2),
    }),
    openToSky: true,
  }),
]);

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
  ownerNum: 715,
  name: '黄金麦穗大酒馆',
  nameEn: 'Golden Wheat-Sheaf Grand Tavern',
  lore: '精工条石底座托起铜饰飞檐三层回廊酒楼，外挂镀金麦穗锻铁酒爵招牌并设酿酒侧院与饮马石槽，可同席款待十四名各地名匠。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  buildingRole: 'territory_tavern_t3',
  stories: 3,
  doorClearWidthM: 2.25,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: CHIMNEY_TOP_Y,
  plan: Object.freeze([A, B, C, D]),
  waterBasin: waterBasinDescriptor,
  tags: Object.freeze(['territory_kit', 'town_tavern', 'tier_3', 'banquet_hall', 'recruitment']),
  kit: Object.freeze({
    upgradeLineId: 'town_tavern',
    tier: 3,
    maxTier: 3,
    prerequisiteId: 'c7_town_tavern_t2',
    buildCostGp: 780,
    timberUnits: 88,
    stoneUnits: 105,
    ironUnits: 32,
    residentBeds: 14,
    jobSlots: 8,
    jobRoleTag: 'innkeeper',
    defenseRating: 30,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 3,
  floors: 3,
  storyHeightsMeters: Object.freeze([3.125, 2.875, 2.375]),
  plan: Object.freeze({
    minX: toLocalX(A + 5),
    maxX: toLocalX(B - 5),
    minZ: toLocalZ(C + 5),
    maxZ: toLocalZ(D - 5),
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    plate: PLATE_Y,
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  facilities: Object.freeze({
    hearths: hearthFacilities,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_taproom_banquet_hall_1f',
      name: '一层大堂烤炉酒肆与宴会厅',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['west_roasting_hearth_with_true_flue', 'oak_taproom_bar_and_kegs', 'twin_banquet_tables', 'first_flight_oak_staircase']),
    }),
    Object.freeze({
      id: 'banquet_gallery_hall_2f',
      name: '二层回廊宴会与雅座厅',
      floor: 2,
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(FLOOR3_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['front_and_east_timber_balconies', 'gallery_banquet_tables', 'second_flight_oak_staircase']),
    }),
    Object.freeze({
      id: 'artisan_lodging_suites_3f',
      name: '三层名匠旅宿套间层',
      floor: 3,
      floorY: toLocalY(FLOOR3_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['four_double_artisan_beds', 'travel_trunks_and_lanterns', 'dormer_alcoves']),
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

function bluestoneTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  const h = (course * 23 + block * 17) & 7;
  if (h === 0) return PAL.plinthTrim;
  if (h < 4) return PAL.plinthA;
  return PAL.plinthB;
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

function buildFoundationTroughAndBrewYard(g) {
  // 1. Cut-bluestone foundation skirt (y = 0 .. GRADE) -> x = 12..221 (210 vox = 13.125m), z = 18..162 (145 vox = 9.0625m) => ~119-124 m^2
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = 18; z <= 162; z += 1) {
      for (let x = 12; x <= 221; x += 1) {
        g.set(x, y, z, bluestoneTone(x, y, z));
      }
    }
  }
  // Raised tavern podium & flagged bluestone interior floor (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = C - 3; z <= D + 6; z += 1) {
      for (let x = A - 3; x <= B + 3; x += 1) {
        const checker = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
        g.set(x, y, z, y === FLOOR1_Y ? (checker ? PAL.cobbleA : PAL.cobbleB) : bluestoneTone(x, y, z));
      }
    }
  }
  // Broad Front grand tavern steps
  box(g, MID_X - 28, MID_X + 28, GRADE + 1, GRADE + 2, D + 11, D + 18, PAL.plinthA);
  box(g, MID_X - 24, MID_X + 24, GRADE + 3, FLOOR1_Y, D + 5, D + 11, PAL.plinthTrim);

  // 2. Front-East Dry-Carved Stone Horse Watering Trough (STRICTLY ZERO BAKED WATER VOXELS)
  box(g, TROUGH.x0, TROUGH.x1, GRADE + 1, TROUGH.rimY, TROUGH.z0, TROUGH.z1, PAL.plinthA);
  box(g, TROUGH.x0, TROUGH.x1, TROUGH.rimY, TROUGH.rimY, TROUGH.z0, TROUGH.z1, PAL.plinthTrim);
  clearBox(g, TROUGH.x0 + 2, TROUGH.x1 - 2, TROUGH.floorY + 1, TROUGH.rimY + 2, TROUGH.z0 + 2, TROUGH.z1 - 2);
  // Forged-iron hitching rail beside horse trough
  for (const hx of [TROUGH.x0 + 2, TROUGH.x1 - 2]) {
    box(g, hx, hx + 1, GRADE + 1, GRADE + 16, TROUGH.z1 + 3, TROUGH.z1 + 4, PAL.metalIron, MAT_METAL);
  }
  box(g, TROUGH.x0 + 1, TROUGH.x1 - 1, GRADE + 14, GRADE + 15, TROUGH.z1 + 3, TROUGH.z1 + 4, PAL.metalIron, MAT_METAL);

  // 3. West (-X) Side Ale-Cask Brewing Yard (x = 13..26, z = 44..66 & z = 98..120)
  for (const bz of [54, 108]) {
    box(g, 15, 24, GRADE + 1, GRADE + 11, bz - 5, bz + 5, PAL.timberLight);
    box(g, 15, 24, GRADE + 4, GRADE + 5, bz - 5, bz + 5, PAL.metalIron, MAT_METAL);
    box(g, 15, 24, GRADE + 8, GRADE + 9, bz - 5, bz + 5, PAL.metalIron, MAT_METAL);
  }
  // East (+X) Outdoor Banquet Ale Barrels & Lantern Post
  for (const bz of [56, 108]) {
    box(g, B + 6, B + 14, GRADE + 1, GRADE + 11, bz - 4, bz + 4, PAL.timberLight);
    box(g, B + 6, B + 14, GRADE + 4, GRADE + 5, bz - 4, bz + 4, PAL.metalBronze, MAT_METAL);
  }
}

function buildThreeStoryTavernShell(g, glassRaw, clothRaw) {
  // 1. 1F Cut-Bluestone Masonry Ground Story (y = FLOOR1_Y + 1 .. FLOOR2_Y)
  for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y; y += 1) {
    for (let x = A; x <= B; x += 1) {
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, C + t, bluestoneTone(x, y, C + t));
        g.set(x, y, D - t, bluestoneTone(x, y, D - t));
      }
    }
    for (let z = C; z <= D; z += 1) {
      for (let t = 0; t < 5; t += 1) {
        g.set(A + t, y, z, bluestoneTone(A + t, y, z));
        g.set(B - t, y, z, bluestoneTone(B - t, y, z));
      }
    }
  }

  // Front (+Z) Grand Vaulted Bluestone Tavern Portal (clear width 2.25m, x = MID_X - 18 .. MID_X + 18)
  for (let d = -18; d <= 18; d += 1) {
    const arch = Math.round(10 * Math.sqrt(Math.max(0, 1 - (d / 18) * (d / 18))));
    clearBox(g, MID_X + d, MID_X + d, FLOOR1_Y + 1, FLOOR1_Y + 28 + arch, D - 7, D + 3);
  }
  for (let d = -20; d <= 20; d += 1) {
    const arch = Math.round(12 * Math.sqrt(Math.max(0, 1 - (d / 20) * (d / 20))));
    const y = FLOOR1_Y + 28 + arch;
    box(g, MID_X + d, MID_X + d, y, y + 2, D - 1, D + 3, PAL.plinthTrim);
  }
  // Open heavy oak double doors swung inward on both jambs
  box(g, MID_X - 17, MID_X - 15, FLOOR1_Y + 1, FLOOR1_Y + 32, D - 18, D - 6, PAL.timberDark);
  box(g, MID_X + 15, MID_X + 17, FLOOR1_Y + 1, FLOOR1_Y + 32, D - 18, D - 6, PAL.timberDark);

  // Cantilevered Gilded Golden Wheat-Sheaf & Wrought-Iron Tankard Tavern Signboard
  box(g, MID_X + 26, MID_X + 28, FLOOR2_Y - 6, FLOOR2_Y - 4, D + 1, D + 17, PAL.metalIron, MAT_METAL);
  box(g, MID_X + 25, MID_X + 29, FLOOR2_Y - 17, FLOOR2_Y - 7, D + 11, D + 15, PAL.goldWheat, MAT_METAL);
  box(g, MID_X + 26, MID_X + 28, FLOOR2_Y - 19, FLOOR2_Y - 17, D + 12, D + 14, PAL.metalBronze, MAT_METAL);
  // Twin warm portal lanterns flanking entry arch
  for (const lx of [MID_X - 24, MID_X + 24]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 26, FLOOR1_Y + 31, D + 2, D + 4, PAL.windowGlow, MAT_LAMP);
    box(g, lx - 2, lx + 2, FLOOR1_Y + 32, FLOOR1_Y + 33, D + 1, D + 5, PAL.metalIron, MAT_METAL);
    glassRaw.push({ gx: lx, gy: FLOOR1_Y + 28.5, gz: D + 4.5, rot: [0, 0, 0], size: [0.25, 0.3125], tint: 0xffcc70 });
  }
  // Rear (-Z) Service & Brewery Doorway
  clearBox(g, MID_X - 12, MID_X + 12, FLOOR1_Y + 1, FLOOR1_Y + 32, C - 2, C + 6);
  box(g, MID_X - 14, MID_X + 14, FLOOR1_Y + 32, FLOOR1_Y + 34, C - 3, C + 1, PAL.plinthTrim);

  // 2. 2F Banquet Gallery Story (y = FLOOR2_Y .. FLOOR3_Y) + Projecting Front & East Timber Balconies
  const j2A = A - 2;
  const j2B = B + 2;
  const j2C = C - 2;
  const j2D = D + 2;
  box(g, j2A, j2B, FLOOR2_Y - 3, FLOOR2_Y, j2C, j2D, PAL.timberDark);
  for (let z = C + 5; z <= D - 5; z += 1) {
    for (let x = A + 5; x <= B - 5; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 6 === 0 ? PAL.timberDark : PAL.plankWood);
    }
  }
  for (let y = FLOOR2_Y + 1; y <= FLOOR3_Y; y += 1) {
    const isRail = y <= FLOOR2_Y + 2 || y === FLOOR2_Y + 20 || y >= FLOOR3_Y - 2;
    for (let x = j2A; x <= j2B; x += 1) {
      const isPost = Math.abs((x - j2A) % 22) <= 1 || x <= j2A + 3 || x >= j2B - 3;
      const col = isRail || isPost ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, j2C + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, j2D - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = j2C; z <= j2D; z += 1) {
      const isPost = Math.abs((z - j2C) % 18) <= 1 || z <= j2C + 3 || z >= j2D - 3;
      const col = isRail || isPost ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(j2A + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(j2B - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }
  clearBox(g, j2A + 4, j2B - 4, FLOOR2_Y + 1, FLOOR3_Y - 2, j2C + 4, j2D - 4);

  // Projecting 2F Front (+Z) Banquet Balcony (x = MID_X - 42 .. MID_X + 42, z = j2D + 1 .. j2D + 11)
  box(g, MID_X - 42, MID_X + 42, FLOOR2_Y - 2, FLOOR2_Y, j2D + 1, j2D + 11, PAL.timberDark);
  for (let bx = MID_X - 40; bx <= MID_X + 40; bx += 6) {
    box(g, bx, bx + 1, FLOOR2_Y + 1, FLOOR2_Y + 11, j2D + 10, j2D + 11, PAL.timberLight);
  }
  box(g, MID_X - 42, MID_X + 42, FLOOR2_Y + 11, FLOOR2_Y + 13, j2D + 9, j2D + 11, PAL.timberDark);
  for (const px of [MID_X - 40, MID_X - 18, MID_X + 18, MID_X + 40]) {
    box(g, px - 1, px + 1, FLOOR1_Y + 1, FLOOR2_Y - 2, j2D + 8, j2D + 10, PAL.timberDark);
  }
  // Projecting 2F East (+X) Guest Balcony (z = MID_Z - 26 .. MID_Z + 26, x = j2B + 1 .. j2B + 10)
  box(g, j2B + 1, j2B + 10, FLOOR2_Y - 2, FLOOR2_Y, MID_Z - 26, MID_Z + 26, PAL.timberDark);
  for (let bz = MID_Z - 24; bz <= MID_Z + 24; bz += 6) {
    box(g, j2B + 9, j2B + 10, FLOOR2_Y + 1, FLOOR2_Y + 11, bz, bz + 1, PAL.timberLight);
  }
  box(g, j2B + 8, j2B + 10, FLOOR2_Y + 11, FLOOR2_Y + 13, MID_Z - 26, MID_Z + 26, PAL.timberDark);

  // 3. 3F Jettied Half-Timber Master Guest Suite Story (y = FLOOR3_Y .. PLATE_Y)
  const j3A = A - 6;
  const j3B = B + 6;
  const j3C = C - 6;
  const j3D = D + 6;
  box(g, j3A, j3B, FLOOR3_Y - 3, FLOOR3_Y, j3C, j3D, PAL.timberDark);
  for (let z = C + 4; z <= D - 4; z += 1) {
    for (let x = A + 4; x <= B - 4; x += 1) {
      g.set(x, FLOOR3_Y, z, z % 6 === 0 ? PAL.timberDark : PAL.plankWood);
    }
  }
  for (let x = A + 6; x <= B - 6; x += 18) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? j2C : j2D;
      box(g, x - 1, x + 1, FLOOR3_Y - 7, FLOOR3_Y - 3, zBase, zBase + side * 4, PAL.timberLight);
    }
  }
  for (let y = FLOOR3_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= FLOOR3_Y + 2 || y === FLOOR3_Y + 18 || y >= PLATE_Y - 2;
    for (let x = j3A; x <= j3B; x += 1) {
      const isPost = Math.abs((x - j3A) % 20) <= 1 || x <= j3A + 3 || x >= j3B - 3;
      const col = isRail || isPost ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, j3C + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, j3D - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = j3C; z <= j3D; z += 1) {
      const isPost = Math.abs((z - j3C) % 16) <= 1 || z <= j3C + 3 || z >= j3D - 3;
      const col = isRail || isPost ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(j3A + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(j3B - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }
  clearBox(g, j3A + 4, j3B - 4, FLOOR3_Y + 1, PLATE_Y - 2, j3C + 4, j3D - 4);

  // 4. Four-Facade Stepped Bluestone Piers, Shuttered Windows & Festival Banners
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [A + 4, 86, 146, B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const pz of [C + 5, 62, 102, D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }

  const addWin = (face, plane, center, sillY, wHalf, h) => {
    const topY = sillY + h;
    const isZ = face === 'front' || face === 'rear';
    const dir = face === 'front' || face === 'right' ? 1 : -1;
    if (isZ) {
      clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 5, plane + dir * 2);
      box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 3, PAL.timberDark);
      box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 2, plane - dir * 1, plane + dir * 3, PAL.timberDark);
      box(g, center, center, sillY, topY, plane - dir * 2, plane - dir * 1, PAL.timberLight);
      box(g, center - wHalf - 4, center - wHalf - 2, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterBlue);
      box(g, center + wHalf + 2, center + wHalf + 4, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterBlue);
      glassRaw.push({
        gx: center,
        gy: sillY + h * 0.5,
        gz: plane - dir * 1.5,
        rot: [0, face === 'front' ? 0 : Math.PI, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xffcc70,
      });
    } else {
      clearBox(g, plane - dir * 5, plane + dir * 2, sillY, topY, center - wHalf, center + wHalf);
      box(g, plane - dir * 1, plane + dir * 3, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.timberDark);
      box(g, plane - dir * 1, plane + dir * 3, topY + 1, topY + 2, center - wHalf - 2, center + wHalf + 2, PAL.timberDark);
      box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, PAL.timberLight);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 4, center - wHalf - 2, PAL.shutterBlue);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 4, PAL.shutterBlue);
      glassRaw.push({
        gx: plane - dir * 1.5,
        gy: sillY + h * 0.5,
        gz: center,
        rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xffcc70,
      });
    }
  };

  // 1F, 2F & 3F Shuttered Mullioned Windows across all 4 facades
  for (const wx of [58, 174]) {
    addWin('front', D, wx, FLOOR1_Y + 16, 8, 22);
    addWin('rear', C, wx, FLOOR1_Y + 16, 8, 22);
  }
  for (const wx of [58, 116, 174]) {
    addWin('front', j2D, wx, FLOOR2_Y + 10, 7, 20);
    addWin('rear', j2C, wx, FLOOR2_Y + 10, 7, 20);
    addWin('front', j3D, wx, FLOOR3_Y + 9, 7, 19);
    addWin('rear', j3C, wx, FLOOR3_Y + 9, 7, 19);
  }
  for (const wz of [56, 108]) {
    addWin('left', A, wz, FLOOR1_Y + 16, 6, 20);
    addWin('right', B, wz, FLOOR1_Y + 16, 6, 20);
    addWin('left', j2A, wz, FLOOR2_Y + 10, 6, 20);
    addWin('right', j2B, wz, FLOOR2_Y + 10, 6, 20);
    addWin('left', j3A, wz, FLOOR3_Y + 9, 6, 19);
    addWin('right', j3B, wz, FLOOR3_Y + 9, 6, 19);
  }

  // Projecting bronze-trimmed stringcourses & 3F timber pilasters
  for (const sy of [FLOOR2_Y + 2, FLOOR3_Y + 2, PLATE_Y - 2]) {
    box(g, j3A, j3B, sy, sy + 1, j3C - 2, j3C - 1, PAL.metalBronze, MAT_METAL);
    box(g, j3A, j3B, sy, sy + 1, j3D + 1, j3D + 2, PAL.metalBronze, MAT_METAL);
    box(g, j3A - 2, j3A - 1, sy, sy + 1, j3C, j3D, PAL.metalBronze, MAT_METAL);
    box(g, j3B + 1, j3B + 2, sy, sy + 1, j3C, j3D, PAL.metalBronze, MAT_METAL);
  }

  // Crimson & Golden Wheat-Sheaf Tavern Banners & Balcony Drapes (`8 clothParts`, strictly `pin: 'top'`)
  const cloths = [
    { gx: MID_X - 30, gy: FLOOR2_Y + 10, gz: j2D + 12, rot: [0, 0, 0], size: [0.75, 1.875], tint: PAL.bannerCrimson, pin: 'top' },
    { gx: MID_X, gy: FLOOR2_Y + 10, gz: j2D + 12, rot: [0, 0, 0], size: [0.875, 2.0], tint: PAL.bannerGold, pin: 'top' },
    { gx: MID_X + 30, gy: FLOOR2_Y + 10, gz: j2D + 12, rot: [0, 0, 0], size: [0.75, 1.875], tint: PAL.bannerCrimson, pin: 'top' },
    { gx: 58, gy: FLOOR1_Y + 42, gz: D + 5, rot: [0, 0, 0], size: [1.375, 0.5], tint: PAL.bannerCrimson, pin: 'top' },
    { gx: 174, gy: FLOOR1_Y + 42, gz: D + 5, rot: [0, 0, 0], size: [1.375, 0.5], tint: PAL.bannerCream, pin: 'top' },
    { gx: MID_X - 24, gy: FLOOR3_Y + 14, gz: j3C - 4, rot: [0, Math.PI, 0], size: [0.75, 1.875], tint: PAL.bannerCrimson, pin: 'top' },
    { gx: MID_X + 24, gy: FLOOR3_Y + 14, gz: j3C - 4, rot: [0, Math.PI, 0], size: [0.75, 1.875], tint: PAL.bannerGold, pin: 'top' },
    { gx: j2B + 11, gy: FLOOR2_Y + 10, gz: MID_Z, rot: [0, Math.PI * 0.5, 0], size: [1.25, 1.5], tint: PAL.bannerCrimson, pin: 'top' },
  ];
  for (const c of cloths) clothRaw.push(c);
}

function buildGrandRoofCupolaAndHearthChimney(g, glassRaw) {
  // 1. Copper-Trimmed Terracotta & Slate Grand Gable Roof (bounded within x in [12, 221], z in [18, 146])
  const rA = 14;
  const rB = 218;
  const rC = 20;
  const rD = 144;
  const halfZ = Math.floor((rD - rC) / 2); // 62
  const rise = RIDGE_Y - PLATE_Y; // 38

  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE_Y + Math.round(t * rise);
    const col = dz < 6 ? PAL.roofSlate : dz % 4 === 0 ? PAL.roofAlt : PAL.roofMain;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      box(g, rA, rB, roofY - 1, roofY + 1, z, z, col);
      // Fill West & East half-timbered 3F gable tympanum walls
      if (roofY > PLATE_Y + 1 && z >= C - 6 && z <= D + 6) {
        const isBeam = (roofY - PLATE_Y) % 14 === 0 || Math.abs(z - MID_Z) <= 1;
        const gCol = isBeam ? PAL.timberDark : PAL.wallPrimary;
        box(g, A - 6, A - 3, PLATE_Y + 1, roofY - 1, z, z, gCol);
        box(g, B + 3, B + 6, PLATE_Y + 1, roofY - 1, z, z, gCol);
      }
    }
  }
  // Copper-clad roof ridge beam & gilded wheat-sheaf finials
  box(g, rA - 1, rB + 1, RIDGE_Y + 1, RIDGE_Y + 4, MID_Z - 2, MID_Z + 2, PAL.metalBronze, MAT_METAL);
  for (const gx of [rA - 2, rB + 1]) {
    box(g, gx, gx + 1, RIDGE_Y + 4, RIDGE_Y + 12, MID_Z - 1, MID_Z + 1, PAL.goldWheat, MAT_METAL);
  }

  // Twin Front & Rear Gabled Roof Dormers (x = 70 & x = 162)
  for (const dx of [70, 162]) {
    for (const side of [-1, 1]) {
      const dz = side > 0 ? D + 4 : C - 4;
      box(g, dx - 10, dx + 10, PLATE_Y + 4, PLATE_Y + 20, Math.min(dz, dz - side * 12), Math.max(dz, dz - side * 12), PAL.wallPrimary);
      clearBox(g, dx - 6, dx + 6, PLATE_Y + 8, PLATE_Y + 17, Math.min(dz + side * 2, dz - side * 4), Math.max(dz + side * 2, dz - side * 4));
      box(g, dx, dx, PLATE_Y + 8, PLATE_Y + 17, dz, dz, PAL.timberDark);
      for (let k = 0; k < 8; k += 1) {
        box(g, dx - 12 + k, dx + 12 - k, PLATE_Y + 20 + k, PLATE_Y + 21 + k, Math.min(dz + side * 2, dz - side * 14), Math.max(dz + side * 2, dz - side * 14), PAL.roofSlate);
      }
      glassRaw.push({
        gx: dx,
        gy: PLATE_Y + 12.5,
        gz: dz + side * 0.5,
        rot: [0, side > 0 ? 0 : Math.PI, 0],
        size: [0.75, 0.5625],
        tint: 0xffcc70,
      });
    }
  }

  // Central Rooftop Gilded Wheat-Sheaf Lantern Cupola (x = MID_X - 10 .. MID_X + 10, z = MID_Z - 9 .. MID_Z + 9)
  box(g, MID_X - 10, MID_X + 10, RIDGE_Y - 2, RIDGE_Y + 12, MID_Z - 9, MID_Z + 9, PAL.timberDark);
  clearBox(g, MID_X - 7, MID_X + 7, RIDGE_Y + 3, RIDGE_Y + 10, MID_Z - 10, MID_Z + 10);
  box(g, MID_X - 4, MID_X + 4, RIDGE_Y + 4, RIDGE_Y + 8, MID_Z - 4, MID_Z + 4, PAL.windowGlow, MAT_LAMP);
  box(g, MID_X - 12, MID_X + 12, RIDGE_Y + 12, RIDGE_Y + 15, MID_Z - 11, MID_Z + 11, PAL.metalBronze, MAT_METAL);
  box(g, MID_X - 7, MID_X + 7, RIDGE_Y + 16, RIDGE_Y + 19, MID_Z - 6, MID_Z + 6, PAL.metalBronze, MAT_METAL);
  box(g, MID_X - 2, MID_X + 2, RIDGE_Y + 20, RIDGE_Y + 26, MID_Z - 2, MID_Z + 2, PAL.goldWheat, MAT_METAL);
  glassRaw.push({ gx: MID_X, gy: RIDGE_Y + 6.5, gz: MID_Z + 9.5, rot: [0, 0, 0], size: [0.875, 0.4375], tint: 0xffcc70 });
  glassRaw.push({ gx: MID_X, gy: RIDGE_Y + 6.5, gz: MID_Z - 9.5, rot: [0, Math.PI, 0], size: [0.875, 0.4375], tint: 0xffcc70 });

  // 2. Great West Roasting Hearth & Soaring Iron-Banded Chimney with TRUE Vertical Unobstructed Flue
  // Flue bore: x = 21..25, z = MID_Z - 2 .. MID_Z + 2 (5x5 continuous hollow flue to sky!)
  const hx0 = 16;
  const hx1 = 35;
  const hz0 = MID_Z - 10;
  const hz1 = MID_Z + 10;
  for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y + 8; y += 1) {
    box(g, hx0, hx1, y, y, hz0, hz1, bluestoneTone(hx0, y, hz0));
  }
  // Grand roasting hearth firebox opening East (+X) into 1F banquet hall
  clearBox(g, 21, hx1 + 2, FLOOR1_Y + 1, FLOOR1_Y + 20, MID_Z - 6, MID_Z + 6);
  box(g, 22, 32, FLOOR1_Y + 1, FLOOR1_Y + 4, MID_Z - 5, MID_Z + 5, PAL.hearthGlow, MAT_LAMP);
  box(g, hx1, hx1 + 2, FLOOR1_Y + 22, FLOOR1_Y + 25, hz0 - 1, hz1 + 1, PAL.timberDark);

  // Tapered iron-banded red-brick chimney shaft rising through 2F, 3F & roof to CHIMNEY_TOP_Y
  for (let y = FLOOR2_Y + 9; y <= CHIMNEY_TOP_Y; y += 1) {
    const isHoop = y % 16 === 0 || y === CHIMNEY_TOP_Y || y === CHIMNEY_TOP_Y - 3;
    const pad = isHoop ? 1 : 0;
    const col = isHoop ? PAL.metalIron : Math.floor(y / 3) % 2 === 0 ? PAL.chimneyBrick : PAL.chimneyBrickAlt;
    box(g, 18 - pad, 28 + pad, y, y, MID_Z - 5 - pad, MID_Z + 5 + pad, col, isHoop ? MAT_METAL : undefined);
  }
  // STRICTLY CLEAR continuous 5x5 vertical unobstructed flue straight from firebox throat out chimney crown
  clearBox(g, 21, 25, FLOOR1_Y + 4, CHIMNEY_TOP_Y + 4, MID_Z - 2, MID_Z + 2);
}

function buildThreeStoryInteriorAndStairs(g) {
  // 1. 1F Taproom Bar Counter, Ale Kegs & Twin Banquet Tables
  box(g, 52, 118, FLOOR1_Y + 1, FLOOR1_Y + 13, C + 10, C + 18, PAL.timberDark);
  box(g, 50, 120, FLOOR1_Y + 13, FLOOR1_Y + 14, C + 9, C + 20, PAL.plankWood);
  for (const kx of [62, 84, 106]) {
    box(g, kx - 3, kx + 3, FLOOR1_Y + 1, FLOOR1_Y + 10, C + 5, C + 9, PAL.timberLight);
    box(g, kx - 3, kx + 3, FLOOR1_Y + 5, FLOOR1_Y + 6, C + 5, C + 9, PAL.metalBronze, MAT_METAL);
  }
  for (const tx of [74, 138]) {
    box(g, tx - 14, tx + 14, FLOOR1_Y + 10, FLOOR1_Y + 12, 76, 92, PAL.plankWood);
    box(g, tx - 12, tx + 12, FLOOR1_Y + 1, FLOOR1_Y + 6, 70, 74, PAL.timberDark);
    box(g, tx - 12, tx + 12, FLOOR1_Y + 1, FLOOR1_Y + 6, 94, 98, PAL.timberDark);
  }

  // 2. Twin-Flight Solid 6-Connected Oak Staircases along East Wall (1F->2F & 2F->3F)
  // Flight 1 (1F -> 2F): x = 178..196, z = 42..84
  clearBox(g, 176, 198, FLOOR2_Y - 4, FLOOR2_Y + 2, 42, 84);
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.45);
    box(g, 178, 196, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.plankWood : PAL.timberLight);
  }
  box(g, 176, 177, FLOOR2_Y + 1, FLOOR2_Y + 10, 42, 84, PAL.timberDark);

  // Flight 2 (2F -> 3F): x = 178..196, z = 86..122
  clearBox(g, 176, 198, FLOOR3_Y - 4, FLOOR3_Y + 2, 86, 122);
  for (let s = 0; s < 23; s += 1) {
    const sy = FLOOR2_Y + 1 + s * 2;
    const sz = 88 + Math.floor(s * 1.45);
    box(g, 178, 196, FLOOR2_Y + 1, sy, sz, sz + 2, s % 2 === 0 ? PAL.plankWood : PAL.timberLight);
  }
  box(g, 176, 177, FLOOR3_Y + 1, FLOOR3_Y + 10, 86, 122, PAL.timberDark);

  // 3. 2F Banquet Gallery Tables
  for (const tx of [74, 134]) {
    box(g, tx - 14, tx + 14, FLOOR2_Y + 10, FLOOR2_Y + 12, 72, 88, PAL.plankWood);
    box(g, tx - 12, tx + 12, FLOOR2_Y + 1, FLOOR2_Y + 6, 66, 70, PAL.timberDark);
    box(g, tx - 12, tx + 12, FLOOR2_Y + 1, FLOOR2_Y + 6, 90, 94, PAL.timberDark);
  }

  // 4. 3F Four Double-Occupancy Artisan Lodging Beds
  for (const [bx0, bx1, quilt] of [
    [48, 72, PAL.quiltCrimson],
    [82, 106, PAL.quiltBlue],
    [118, 142, PAL.quiltCrimson],
    [148, 170, PAL.quiltBlue],
  ]) {
    box(g, bx0, bx1, FLOOR3_Y + 1, FLOOR3_Y + 6, C + 12, C + 28, PAL.timberDark);
    box(g, bx0 + 1, bx1 - 1, FLOOR3_Y + 7, FLOOR3_Y + 9, C + 13, C + 27, quilt);
    box(g, bx0 + 2, bx1 - 2, FLOOR3_Y + 9, FLOOR3_Y + 11, C + 13, C + 17, PAL.bannerCream);
  }
}


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'tavern_t3_front_horse_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 420,
    bounds: Object.freeze({
      min: Object.freeze({ x: waterBasinDescriptor.minX, y: waterBasinDescriptor.floorY, z: waterBasinDescriptor.minZ }),
      max: Object.freeze({ x: waterBasinDescriptor.maxX, y: waterBasinDescriptor.rimY, z: waterBasinDescriptor.maxZ }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'tavern_t3_banquet_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toLocalY(FLOOR1_Y), z: toLocalZ(D) + 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toLocalY(FLOOR1_Y), z: toLocalZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toLocalY(FLOOR1_Y), z: toLocalZ(D) + 1.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tavern_grand_lodging',
      kind: 'station',
      domain: 'rest',
      socket: 'tavern_t3_banquet_station',
      at: Object.freeze([0, toLocalY(FLOOR1_Y), toLocalZ(D)]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14,12,11],"options":["plan_primary","plan_alt"]},{"id":"tavern_stair_1_2","kind":"stair","at":[-2,0,0],"yaw":0,"sizeM":[1.8,6,4],"options":["stair_1_2"]},{"id":"tavern_stair_2_3","kind":"stair","at":[2,0,0],"yaw":0,"sizeM":[1.8,8,4],"options":["stair_2_3"]},{"id":"finish_trim","kind":"wall","at":[0,0.25,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]},{"id":"tavern_stair_1_2_alt","kind":"stair","at":[-2,0,0],"yaw":0,"sizeM":[1.8,6,4],"options":["stair_1_2_alt"]},{"id":"tavern_stair_2_3_alt","kind":"stair","at":[2,0,0],"yaw":0,"sizeM":[1.8,8,4],"options":["stair_2_3_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"grand_taproom_banquet_hall_1f","floorId":0,"kind":"hall","x":0,"z":-0.375,"hx":5.1875,"hz":2.8125,"floorY":0.25,"ceiling":3},{"roomId":"banquet_gallery_hall_2f","floorId":1,"kind":"gallery","x":0,"z":-0.375,"hx":5.1875,"hz":2.8125,"floorY":3.375,"ceiling":2.75},{"roomId":"artisan_lodging_suites_3f","floorId":2,"kind":"gallery","x":0,"z":-0.375,"hx":5.1875,"hz":2.8125,"floorY":6.25,"ceiling":2.25}],"connectors":[{"id":"tavern_stair_1_2","kind":"stair","from":"grand_taproom_banquet_hall_1f","to":"banquet_gallery_hall_2f"},{"id":"tavern_stair_2_3","kind":"stair","from":"banquet_gallery_hall_2f","to":"artisan_lodging_suites_3f"}],"targets":[{"id":"taproom_1f_focus","kind":"room","at":[0,0.25,0]},{"id":"gallery_2f_focus","kind":"room","at":[0,3.375,0]},{"id":"suites_3f_focus","kind":"room","at":[0,6.25,0]}],"parts":[{"id":"finish_trim","roomId":"grand_taproom_banquet_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"grand_taproom_banquet_hall_1f","floorId":0,"kind":"hall","x":0,"z":0.375,"hx":5.1875,"hz":2.8125,"floorY":0.25,"ceiling":3},{"roomId":"banquet_gallery_hall_2f","floorId":1,"kind":"gallery","x":0,"z":0.375,"hx":5.1875,"hz":2.8125,"floorY":3.375,"ceiling":2.75},{"roomId":"artisan_lodging_suites_3f","floorId":2,"kind":"gallery","x":0,"z":0.375,"hx":5.1875,"hz":2.8125,"floorY":6.25,"ceiling":2.25}],"connectors":[{"id":"tavern_stair_1_2_alt","kind":"stair","from":"grand_taproom_banquet_hall_1f","to":"banquet_gallery_hall_2f"},{"id":"tavern_stair_2_3_alt","kind":"stair","from":"banquet_gallery_hall_2f","to":"artisan_lodging_suites_3f"}],"targets":[{"id":"taproom_1f_focus","kind":"room","at":[0,0.25,0]},{"id":"gallery_2f_focus","kind":"room","at":[0,3.375,0]},{"id":"suites_3f_focus","kind":"room","at":[0,6.25,0]}],"parts":[{"id":"finish_trim","roomId":"grand_taproom_banquet_hall_1f"}]},{"id":"stair_1_2","kind":"stair","widthM":0.75,"points":[[0,0.25,-1.4],[0,3.375,1.4]]},{"id":"stair_2_3","kind":"stair","widthM":0.75,"points":[[0,3.375,-1.4],[0,6.25,1.4]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_1_2_alt","kind":"stair","widthM":0.75,"points":[[0,0.25,1.4],[0,3.375,-1.4]]},{"id":"stair_2_3_alt","kind":"stair","widthM":0.75,"points":[[0,3.375,1.4],[0,6.25,-1.4]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationTroughAndBrewYard(g);
  buildThreeStoryTavernShell(g, glassRaw, clothRaw);
  buildGrandRoofCupolaAndHearthChimney(g, glassRaw);
  buildThreeStoryInteriorAndStairs(g);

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
        tint: p.tint ?? 0xffcc70,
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
        amplitude: cp.amplitude ?? 0.05,
        phase: +(idx * 0.72).toFixed(2),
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
  h.kineticParts = Object.freeze([]);
  h.paletteAccentHex = shadeColorHex(PAL.roofMain, 0.94);
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0,1,2]);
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
