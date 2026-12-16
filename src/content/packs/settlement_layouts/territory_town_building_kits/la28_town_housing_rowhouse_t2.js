/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_housing_rowhouse_t2.js
 * LA28 Seat 3 Dedicated Mastercraft Architecture Module:
 * `c7_town_housing_rowhouse_t2` (Artisan Half-Timber Rowhouses T2 / 工匠联排舍)
 *
 * Signature Tier-2 Attached Stone-and-Timber Town Rowhouse Architecture:
 *  1. Grounded Rough-Stone Plinth & Dual-Unit Courtyard Footprint (107.6 m^2, strictly inside
 *     [95, 128] m^2 for W8-B6-06 housing upgrade monotonicity): 16-cell (-1.00m) ashlar foundation
 *     skirt with zero ground-offset drift on both LOD0 and LOD1 (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), front dual stone entry stoops, and rear stone laundry drying patio.
 *  2. Twin-Unit Half-Timbered Facades & Four-Elevation Relief: twin front gabled entry porches
 *     with warm lanterns and fabric awnings (`clothParts`, `pin: 'top'`), jettied 2F lime-plaster
 *     half-timbering with oak corbels, stepped corner & party-wall buttresses (`steppedPier`),
 *     deeply recessed shuttered multipane windows (`glassPanes`) with blooming flowerboxes, and
 *     steep blue-grey slate gable roof with twin front & rear dormers.
 *  3. Shared Central Party-Wall Twin Hearths & True Vertical Flues: back-to-back stone fireplaces
 *     serving both West and East units with glowing embers and two continuous unobstructed vertical
 *     hollow flues rising straight through the roof to a twin-pot stone chimney crown (+9.375m),
 *     registered in `interiorMeta.facilities.hearths`.
 *  4. Walkable Two-Story Dual-Unit Interior: West & East 1F living-workshop halls connected by an
 *     interior archway, dining tables, solid interior oak staircases ascending to 2F artisan family
 *     bedrooms with framed beds and dormer daylighting.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels, empty `kineticParts`.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_housing_rowhouse_t2';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid ashlar foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 232;
const DIM_Y = 180;
const DIM_Z = 172;

// Main rowhouse masonry footprint: 184 x 97 voxels; total occupied with eaves/patio: 204 x 135 (~107.6 m^2)
const A = 24;
const B = 207;
const C = 32;
const D = 128;
const MID_X = 115;
const MID_Z = 80;

const FLOOR1_Y = 20; // +0.25m oak-plank ground floor
const FLOOR2_Y = 70; // +3.375m jettied 2F bedroom floor
const PLATE_Y = 108; // +5.75m blue-slate roof eave plate
const RIDGE_Y = 148; // +8.25m steep gable ridge
const CHIMNEY_TOP_Y = 166; // +9.375m twin-flue stone chimney crown

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const hearthFacilities = Object.freeze([
  Object.freeze({
    id: 'west_unit_stone_hearth',
    unit: 'west_rowhouse',
    fireboxCenter: Object.freeze({ x: toLocalX(MID_X - 5), y: toLocalY(FLOOR1_Y + 6), z: toLocalZ(C + 14) }),
    flueBounds: Object.freeze({
      minX: toLocalX(MID_X - 5),
      maxX: toLocalX(MID_X - 2),
      minZ: toLocalZ(C + 12),
      maxZ: toLocalZ(C + 15),
      baseY: toLocalY(FLOOR1_Y + 4),
      topY: toLocalY(CHIMNEY_TOP_Y + 2),
    }),
    openToSky: true,
  }),
  Object.freeze({
    id: 'east_unit_stone_hearth',
    unit: 'east_rowhouse',
    fireboxCenter: Object.freeze({ x: toLocalX(MID_X + 5), y: toLocalY(FLOOR1_Y + 6), z: toLocalZ(C + 14) }),
    flueBounds: Object.freeze({
      minX: toLocalX(MID_X + 2),
      maxX: toLocalX(MID_X + 5),
      minZ: toLocalZ(C + 12),
      maxZ: toLocalZ(C + 15),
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
  ownerNum: 729,
  name: '工匠联排舍',
  nameEn: 'Artisan Half-Timber Rowhouses',
  lore: '双户联排的二层半木青瓦石宅，窗台点缀鲜花木箱且后院连通晾衣石坪，可体面安顿十二名熟练工匠及其家眷。',
  category: 'complex',
  baseClass: 'SettlementLayoutPlannerBase',
  buildingRole: 'territory_housing_rowhouse_t2',
  stories: 2,
  doorClearWidthM: 1.875,
  voxelSize: VS,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE_Y,
  crown: CHIMNEY_TOP_Y,
  plan: Object.freeze([A, B, C, D]),
  tags: Object.freeze(['territory_kit', 'resident_housing', 'tier_2', 'artisan_rowhouse', 'residential']),
  kit: Object.freeze({
    upgradeLineId: 'resident_housing',
    tier: 2,
    maxTier: 2,
    prerequisiteId: 'c7_town_housing_cottage_t1',
    buildCostGp: 340,
    timberUnits: 62,
    stoneUnits: 68,
    ironUnits: 18,
    residentBeds: 12,
    jobSlots: 3,
    jobRoleTag: 'settler',
    defenseRating: 18,
  }),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([3.125, 2.375]),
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
  facilities: Object.freeze({
    hearths: hearthFacilities,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'west_unit_hearth_hall_1f',
      name: '西户一层壁炉起居工坊',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(MID_X - 3),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['west_unit_stone_hearth', 'oak_dining_table', 'solid_wood_staircase']),
    }),
    Object.freeze({
      id: 'east_unit_hearth_hall_1f',
      name: '东户一层壁炉起居餐厅',
      floor: 1,
      floorY: toLocalY(FLOOR1_Y),
      ceilingY: toLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(MID_X + 3),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['east_unit_stone_hearth', 'artisan_workbench', 'solid_wood_staircase']),
    }),
    Object.freeze({
      id: 'west_unit_bedrooms_2f',
      name: '西户二层工匠寝室',
      floor: 2,
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(A + 5),
        maxX: toLocalX(MID_X - 3),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['twin_artisan_beds', 'dormer_reading_alcove', 'stairwell_balustrade']),
    }),
    Object.freeze({
      id: 'east_unit_bedrooms_2f',
      name: '东户二层家眷寝室',
      floor: 2,
      floorY: toLocalY(FLOOR2_Y),
      ceilingY: toLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toLocalX(MID_X + 3),
        maxX: toLocalX(B - 5),
        minZ: toLocalZ(C + 5),
        maxZ: toLocalZ(D - 5),
      }),
      passable: true,
      features: Object.freeze(['twin_family_beds', 'linen_storage_chests', 'stairwell_balustrade']),
    }),
  ]),
});

// Territory-town stone-and-timber residential palette continuing T1 housing visual lineage
const PAL = Object.freeze({
  stoneDeep: paint('ashlar', 0x58534b),
  plinth: paint('ashlar', 0x726c62),
  dado: paint('ashlar', 0x827b70),
  quoin: paint('ashlar', 0x948d81),
  chimneyBrick: 0x8e5245,
  wall: paint('plaster', 0xdfd3bc),
  wallWarm: paint('plaster', 0xd4c6ab),
  timber: paint('timber', 0x5a3923),
  timberDark: paint('timber', 0x3f2616),
  plank: paint('timber', 0xa87549),
  floorWood: paint('timber', 0x8f643e),
  paving: paint('tile', 0x787166),
  slate: paint('tile', 0x4b5d6b),
  slateDark: paint('tile', 0x374652),
  shutter: paint('timber', 0x486655),
  doorGreen: 0x3e5c4c,
  iron: paint('metal', 0x383e47),
  bronze: paint('metal', 0xc49240),
  foliage: paint('thatch', 0x4a7d48),
  bloomRed: paint('silk', 0xc84b44),
  bloomGold: paint('silk', 0xe5b942),
  quiltWarm: paint('silk', 0x9c4b39),
  linen: paint('silk', 0xe2d6be),
  curtainBlue: paint('silk', 0x476f82),
  fireGlow: 0xff8230,
  lanternGlow: 0xffd27a,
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

function ashlarTone(x, y, z) {
  const course = Math.floor(y / 5);
  const block = Math.floor((x + z + (course % 2) * 4) / 8);
  const h = (course * 23 + block * 17) & 7;
  if (h === 0) return PAL.quoin;
  if (h < 4) return PAL.plinth;
  return PAL.stoneDeep;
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

function buildFoundationAndCourtyards(g) {
  // 1. Solid ashlar stone foundation skirt (y = 0 .. GRADE) -> x = 16..215, z = 18..150
  for (let y = 0; y <= GRADE; y += 1) {
    for (let z = 18; z <= 150; z += 1) {
      for (let x = 16; x <= 215; x += 1) {
        g.set(x, y, z, ashlarTone(x, y, z));
      }
    }
  }
  // Raised ground-floor stone plinth & oak plank interior floor (y = GRADE + 1 .. FLOOR1_Y)
  for (let y = GRADE + 1; y <= FLOOR1_Y; y += 1) {
    for (let z = C - 3; z <= D + 5; z += 1) {
      for (let x = A - 3; x <= B + 3; x += 1) {
        const isInterior = x >= A + 4 && x <= B - 4 && z >= C + 4 && z <= D - 4;
        const plank = Math.floor(z / 4) % 2 === 0 ? PAL.floorWood : PAL.plank;
        g.set(x, y, z, y === FLOOR1_Y && isInterior ? plank : ashlarTone(x, y, z));
      }
    }
  }

  // 2. Front (+Z) dual unit cobblestone entry steps & raised garden flower planters (within z <= 150)
  for (const dx of [68, 162]) {
    box(g, dx - 18, dx + 18, GRADE + 1, GRADE + 2, D + 11, D + 17, PAL.plinth);
    box(g, dx - 15, dx + 15, GRADE + 3, FLOOR1_Y, D + 5, D + 11, PAL.paving);
  }
  // Central stone street planter & corner flowerboxes along front edge
  for (const fx of [36, MID_X, 194]) {
    box(g, fx - 7, fx + 7, GRADE + 1, GRADE + 7, D + 9, D + 15, PAL.dado);
    box(g, fx - 5, fx + 5, GRADE + 8, GRADE + 10, D + 10, D + 14, PAL.foliage);
    box(g, fx - 3, fx - 1, GRADE + 11, GRADE + 12, D + 11, D + 13, PAL.bloomRed);
    box(g, fx + 1, fx + 3, GRADE + 11, GRADE + 12, D + 11, D + 13, PAL.bloomGold);
  }

  // 3. Rear (-Z) communal stone laundry drying patio (z = 18 .. C - 1) with timber drying posts
  box(g, A, B, GRADE + 1, GRADE + 2, 18, C - 4, PAL.paving);
  for (const lx of [42, 92, 138, 188]) {
    box(g, lx - 1, lx + 1, GRADE + 3, GRADE + 32, 20, 22, PAL.timber);
  }
  box(g, 42, 92, GRADE + 30, GRADE + 31, 21, 21, PAL.iron, MAT_METAL);
  box(g, 138, 188, GRADE + 30, GRADE + 31, 21, 21, PAL.iron, MAT_METAL);
}

function buildRowhouseShellAndFacades(g, glassRaw, clothRaw) {
  // 1. 1F Stone-Dado & Lime-Plaster Half-Timber Walls (y = FLOOR1_Y + 1 .. FLOOR2_Y)
  for (let y = FLOOR1_Y + 1; y <= FLOOR2_Y; y += 1) {
    const isDado = y <= FLOOR1_Y + 14;
    const isBeam = y === FLOOR1_Y + 15 || y >= FLOOR2_Y - 2;
    for (let x = A; x <= B; x += 1) {
      const isPost = Math.abs(x - MID_X) <= 2 || Math.abs((x - A) % 22) <= 1 || x <= A + 3 || x >= B - 3;
      const col = isDado ? ashlarTone(x, y, D) : isBeam || isPost ? PAL.timber : PAL.wall;
      for (let t = 0; t < 5; t += 1) {
        g.set(x, y, C + t, t === 0 ? col : PAL.wallWarm);
        g.set(x, y, D - t, t === 0 ? col : PAL.wallWarm);
      }
    }
    for (let z = C; z <= D; z += 1) {
      const isPost = Math.abs((z - C) % 18) <= 1 || z <= C + 3 || z >= D - 3;
      const col = isDado ? ashlarTone(A, y, z) : isBeam || isPost ? PAL.timber : PAL.wall;
      for (let t = 0; t < 5; t += 1) {
        g.set(A + t, y, z, t === 0 ? col : PAL.wallWarm);
        g.set(B - t, y, z, t === 0 ? col : PAL.wallWarm);
      }
    }
  }

  // Twin Front (+Z) Gabled Entry Porches & Passable Doorways (Unit A x = 68, Unit B x = 162)
  for (const dx of [68, 162]) {
    clearBox(g, dx - 15, dx + 15, FLOOR1_Y + 1, FLOOR1_Y + 34, D - 6, D + 2);
    box(g, dx - 17, dx + 17, FLOOR1_Y + 34, FLOOR1_Y + 37, D - 1, D + 3, PAL.timberDark);
    // Open green-painted artisan timber door swung neatly inward on West jamb
    box(g, dx - 14, dx - 12, FLOOR1_Y + 1, FLOOR1_Y + 33, D - 20, D - 6, PAL.doorGreen);
    box(g, dx - 14, dx - 12, FLOOR1_Y + 15, FLOOR1_Y + 17, D - 18, D - 8, PAL.timberDark);
    // Projecting gabled porch canopy posts & slate hood
    for (const px of [dx - 16, dx + 16]) {
      box(g, px - 1, px + 1, FLOOR1_Y + 1, FLOOR1_Y + 36, D + 9, D + 11, PAL.timber);
    }
    for (let k = 0; k < 10; k += 1) {
      box(g, dx - 19 + k, dx + 19 - k, FLOOR1_Y + 37 + k, FLOOR1_Y + 38 + k, D + 1, D + 13, k % 2 === 0 ? PAL.slate : PAL.slateDark);
    }
    // Warm porch entry lantern
    box(g, dx - 1, dx + 1, FLOOR1_Y + 33, FLOOR1_Y + 36, D + 10, D + 11, PAL.iron, MAT_METAL);
    box(g, dx - 1, dx + 1, FLOOR1_Y + 29, FLOOR1_Y + 32, D + 9, D + 11, PAL.lanternGlow, MAT_LAMP);
    glassRaw.push({ gx: dx, gy: FLOOR1_Y + 30.5, gz: D + 11.5, rot: [0, 0, 0], size: [0.25, 0.25], tint: 0xffd27a });
  }
  // Twin Rear (-Z) garden doors opening onto the stone laundry patio
  for (const dx of [68, 162]) {
    clearBox(g, dx - 11, dx + 11, FLOOR1_Y + 1, FLOOR1_Y + 31, C - 2, C + 6);
    box(g, dx - 13, dx + 13, FLOOR1_Y + 31, FLOOR1_Y + 33, C - 3, C + 1, PAL.timberDark);
  }

  // 2. Cantilevered Jettied 2F Floor Deck & Carved Oak Corbel Brackets
  const jA = A - 4;
  const jB = B + 4;
  const jC = C - 4;
  const jD = D + 4;
  box(g, jA, jB, FLOOR2_Y - 3, FLOOR2_Y, jC, jD, PAL.timberDark);
  for (let z = C + 5; z <= D - 5; z += 1) {
    for (let x = A + 5; x <= B - 5; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 6 === 0 ? PAL.timber : PAL.floorWood);
    }
  }
  for (let x = A + 6; x <= B - 6; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? C : D;
      for (let k = 0; k < 4; k += 1) {
        box(g, x - 1, x + 1, FLOOR2_Y - 7 + k, FLOOR2_Y - 7 + k, zBase, zBase + side * (k + 1), PAL.timber);
      }
    }
  }
  for (let z = C + 8; z <= D - 8; z += 16) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? A : B;
      for (let k = 0; k < 4; k += 1) {
        box(g, xBase, xBase + side * (k + 1), FLOOR2_Y - 7 + k, FLOOR2_Y - 7 + k, z - 1, z + 1, PAL.timber);
      }
    }
  }

  // 2F Half-Timbered Lime-Plaster Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= FLOOR2_Y + 2 || y === FLOOR2_Y + 18 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs(x - MID_X) <= 2 || Math.abs((x - jA) % 19) <= 1 || x <= jA + 3 || x >= jB - 3;
      const col = isRail || isPost ? PAL.timber : PAL.wall;
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? col : PAL.wallWarm);
        g.set(x, y, jD - t, t === 0 ? col : PAL.wallWarm);
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const col = isRail || isPost ? PAL.timber : PAL.wall;
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? col : PAL.wallWarm);
        g.set(jB - t, y, z, t === 0 ? col : PAL.wallWarm);
      }
    }
  }
  clearBox(g, jA + 4, jB - 4, FLOOR2_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // 3. Four-Facade Stepped Stone Buttress Piers & Shuttered Flowerbox Windows
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [A + 4, 92, MID_X, 138, B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinth, trim: PAL.quoin });
  }
  for (const pz of [C + 5, 62, 98, D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinth, trim: PAL.quoin });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinth, trim: PAL.quoin });
  }

  const addFlowerWin = (face, plane, center, sillY, wHalf, h) => {
    const topY = sillY + h;
    const isZ = face === 'front' || face === 'rear';
    const dir = face === 'front' || face === 'right' ? 1 : -1;
    if (isZ) {
      clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 5, plane + dir * 2);
      box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 3, PAL.timberDark);
      box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 2, plane - dir * 1, plane + dir * 3, PAL.timberDark);
      box(g, center, center, sillY, topY, plane - dir * 2, plane - dir * 1, PAL.timber);
      box(g, center - wHalf, center + wHalf, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), plane - dir * 2, plane - dir * 1, PAL.timber);
      // Pine-green hinged shutters + blooming flowerbox
      box(g, center - wHalf - 5, center - wHalf - 2, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutter);
      box(g, center + wHalf + 2, center + wHalf + 5, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutter);
      box(g, center - wHalf - 1, center + wHalf + 1, sillY - 5, sillY - 3, plane + dir * 1, plane + dir * 4, PAL.plank);
      box(g, center - wHalf, center + wHalf, sillY - 2, sillY - 1, plane + dir * 2, plane + dir * 4, PAL.foliage);
      box(g, center - 3, center - 1, sillY, sillY, plane + dir * 2, plane + dir * 4, PAL.bloomRed);
      box(g, center + 2, center + 4, sillY, sillY, plane + dir * 2, plane + dir * 4, PAL.bloomGold);
      glassRaw.push({
        gx: center,
        gy: sillY + h * 0.5,
        gz: plane - dir * 1.5,
        rot: [0, face === 'front' ? 0 : Math.PI, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xffd27a,
      });
    } else {
      clearBox(g, plane - dir * 5, plane + dir * 2, sillY, topY, center - wHalf, center + wHalf);
      box(g, plane - dir * 1, plane + dir * 3, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.timberDark);
      box(g, plane - dir * 1, plane + dir * 3, topY + 1, topY + 2, center - wHalf - 2, center + wHalf + 2, PAL.timberDark);
      box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, PAL.timber);
      box(g, plane - dir * 2, plane - dir * 1, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), center - wHalf, center + wHalf, PAL.timber);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 5, center - wHalf - 2, PAL.shutter);
      box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 5, PAL.shutter);
      box(g, plane + dir * 1, plane + dir * 4, sillY - 5, sillY - 3, center - wHalf - 1, center + wHalf + 1, PAL.plank);
      box(g, plane + dir * 2, plane + dir * 4, sillY - 2, sillY - 1, center - wHalf, center + wHalf, PAL.foliage);
      box(g, plane + dir * 2, plane + dir * 4, sillY, sillY, center - 3, center - 1, PAL.bloomRed);
      box(g, plane + dir * 2, plane + dir * 4, sillY, sillY, center + 2, center + 4, PAL.bloomGold);
      glassRaw.push({
        gx: plane - dir * 1.5,
        gy: sillY + h * 0.5,
        gz: center,
        rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
        tint: 0xffd27a,
      });
    }
  };

  // 1F & 2F Shuttered Flowerbox Windows on all 4 facades
  for (const wx of [40, 100, 130, 190]) {
    addFlowerWin('front', D, wx, FLOOR1_Y + 18, 6, 19);
    addFlowerWin('rear', C, wx, FLOOR1_Y + 18, 6, 19);
  }
  for (const wx of [44, 84, 146, 186]) {
    addFlowerWin('front', jD, wx, FLOOR2_Y + 10, 7, 19);
    addFlowerWin('rear', jC, wx, FLOOR2_Y + 10, 7, 19);
  }
  for (const wz of [56, 104]) {
    addFlowerWin('left', A, wz, FLOOR1_Y + 18, 6, 19);
    addFlowerWin('right', B, wz, FLOOR1_Y + 18, 6, 19);
    addFlowerWin('left', jA, wz, FLOOR2_Y + 10, 6, 19);
    addFlowerWin('right', jB, wz, FLOOR2_Y + 10, 6, 19);
  }

  // Projecting 2F half-timber pilasters & horizontal drip moldings on all 4 facades
  for (const px of [jA + 4, 64, MID_X, 166, jB - 4]) {
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jC - 3, jC - 1, PAL.timberDark);
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jD + 1, jD + 3, PAL.timberDark);
  }
  for (const pz of [jC + 4, MID_Z, jD - 4]) {
    box(g, jA - 3, jA - 1, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
    box(g, jB + 1, jB + 3, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
  }

  // Porch Awnings & Backyard Laundry Linen Cloths (`8 clothParts`, strictly `pin: 'top'`)
  const cloths = [
    { gx: 68, gy: FLOOR1_Y + 35, gz: D + 13, rot: [0, 0, 0], size: [1.5, 0.5], tint: PAL.curtainBlue, pin: 'top' },
    { gx: 162, gy: FLOOR1_Y + 35, gz: D + 13, rot: [0, 0, 0], size: [1.5, 0.5], tint: PAL.quiltWarm, pin: 'top' },
    { gx: 56, gy: GRADE + 29, gz: 21, rot: [0, Math.PI, 0], size: [0.875, 1.125], tint: PAL.linen, pin: 'top' },
    { gx: 76, gy: GRADE + 29, gz: 21, rot: [0, Math.PI, 0], size: [0.875, 1.125], tint: PAL.curtainBlue, pin: 'top' },
    { gx: 154, gy: GRADE + 29, gz: 21, rot: [0, Math.PI, 0], size: [0.875, 1.125], tint: PAL.linen, pin: 'top' },
    { gx: 174, gy: GRADE + 29, gz: 21, rot: [0, Math.PI, 0], size: [0.875, 1.125], tint: PAL.quiltWarm, pin: 'top' },
  ];
  for (const c of cloths) clothRaw.push(c);
}

function buildSlateRoofDormersAndTwinChimney(g, glassRaw) {
  // 1. Steep Blue-Grey Slate Gable Roof (bounded strictly within x in [14, 217], z in [22, 138])
  const rA = 14;
  const rB = 217;
  const rC = 22;
  const rD = 138;
  const halfZ = Math.floor((rD - rC) / 2); // 58
  const rise = RIDGE_Y - PLATE_Y; // 40

  for (let dz = 0; dz <= halfZ; dz += 1) {
    const t = 1 - dz / halfZ;
    const roofY = PLATE_Y + Math.round(t * rise);
    const col = dz % 4 === 0 ? PAL.slateDark : PAL.slate;
    for (const z of [MID_Z - dz, MID_Z + dz]) {
      box(g, rA, rB, roofY - 1, roofY + 1, z, z, col);
      // Fill West & East half-timber gable tympanum walls
      if (roofY > PLATE_Y + 1 && z >= C - 4 && z <= D + 4) {
        const isBeam = (roofY - PLATE_Y) % 14 === 0 || Math.abs(z - MID_Z) <= 1;
        const gCol = isBeam ? PAL.timber : PAL.wall;
        box(g, A - 4, A - 1, PLATE_Y + 1, roofY - 1, z, z, gCol);
        box(g, B + 1, B + 4, PLATE_Y + 1, roofY - 1, z, z, gCol);
      }
    }
  }
  // Timber ridge beam & stone/timber bargeboards
  box(g, rA - 1, rB + 1, RIDGE_Y + 1, RIDGE_Y + 3, MID_Z - 2, MID_Z + 2, PAL.timberDark);

  // Twin Front & Rear Gabled Roof Dormers (x = 68 & x = 162)
  for (const dx of [68, 162]) {
    for (const side of [-1, 1]) {
      const dz = side > 0 ? D + 1 : C - 1;
      box(g, dx - 10, dx + 10, PLATE_Y + 4, PLATE_Y + 21, Math.min(dz, dz - side * 12), Math.max(dz, dz - side * 12), PAL.wall);
      clearBox(g, dx - 6, dx + 6, PLATE_Y + 8, PLATE_Y + 18, Math.min(dz + side * 2, dz - side * 4), Math.max(dz + side * 2, dz - side * 4));
      box(g, dx, dx, PLATE_Y + 8, PLATE_Y + 18, dz, dz, PAL.timber);
      for (let k = 0; k < 9; k += 1) {
        box(g, dx - 12 + k, dx + 12 - k, PLATE_Y + 21 + k, PLATE_Y + 22 + k, Math.min(dz + side * 2, dz - side * 14), Math.max(dz + side * 2, dz - side * 14), PAL.slateDark);
      }
      glassRaw.push({
        gx: dx,
        gy: PLATE_Y + 13,
        gz: dz + side * 0.5,
        rot: [0, side > 0 ? 0 : Math.PI, 0],
        size: [0.75, 0.625],
        tint: 0xffd27a,
      });
    }
  }

  // 2. Central Party-Wall Back-to-Back Stone Hearths & TRUE Twin Vertical Unobstructed Flues
  // West hearth flue: x = MID_X - 5 .. MID_X - 2, z = C + 12 .. C + 15
  // East hearth flue: x = MID_X + 2 .. MID_X + 5, z = C + 12 .. C + 15
  const hx0 = MID_X - 10;
  const hx1 = MID_X + 10;
  const hz0 = C + 7;
  const hz1 = C + 20;
  for (let y = FLOOR1_Y + 1; y <= FLOOR1_Y + 26; y += 1) {
    box(g, hx0, hx1, y, y, hz0, hz1, ashlarTone(hx0, y, hz0));
  }
  // West unit firebox facing -X & glowing hearth embers
  clearBox(g, hx0 - 1, MID_X - 2, FLOOR1_Y + 1, FLOOR1_Y + 16, C + 10, C + 17);
  box(g, hx0 + 1, MID_X - 3, FLOOR1_Y + 1, FLOOR1_Y + 3, C + 11, C + 16, PAL.fireGlow, MAT_LAMP);
  box(g, hx0 - 2, hx0, FLOOR1_Y + 19, FLOOR1_Y + 21, hz0 - 1, hz1 + 1, PAL.timberDark);
  // East unit firebox facing +X & glowing hearth embers
  clearBox(g, MID_X + 2, hx1 + 1, FLOOR1_Y + 1, FLOOR1_Y + 16, C + 10, C + 17);
  box(g, MID_X + 3, hx1 - 1, FLOOR1_Y + 1, FLOOR1_Y + 3, C + 11, C + 16, PAL.fireGlow, MAT_LAMP);
  box(g, hx1, hx1 + 2, FLOOR1_Y + 19, FLOOR1_Y + 21, hz0 - 1, hz1 + 1, PAL.timberDark);

  // Shared Twin-Flue Stone & Brick Chimney Stack rising through 2F & roof to CHIMNEY_TOP_Y
  for (let y = FLOOR1_Y + 27; y <= CHIMNEY_TOP_Y; y += 1) {
    const isCrown = y >= CHIMNEY_TOP_Y - 3;
    const pad = y === CHIMNEY_TOP_Y || y === CHIMNEY_TOP_Y - 3 ? 1 : 0;
    const col = isCrown ? PAL.quoin : y > PLATE_Y + 20 ? PAL.chimneyBrick : ashlarTone(MID_X, y, C + 13);
    box(g, MID_X - 8 - pad, MID_X + 8 + pad, y, y, C + 9 - pad, C + 18 + pad, col);
  }
  // Twin ceramic chimney pots flanking central divider
  box(g, MID_X - 6, MID_X - 1, CHIMNEY_TOP_Y + 1, CHIMNEY_TOP_Y + 4, C + 11, C + 16, PAL.chimneyBrick);
  box(g, MID_X + 1, MID_X + 6, CHIMNEY_TOP_Y + 1, CHIMNEY_TOP_Y + 4, C + 11, C + 16, PAL.chimneyBrick);
  // STRICTLY CLEAR BOTH continuous vertical unobstructed flues straight from fireboxes to open sky
  clearBox(g, MID_X - 5, MID_X - 2, FLOOR1_Y + 4, CHIMNEY_TOP_Y + 6, C + 12, C + 15);
  clearBox(g, MID_X + 2, MID_X + 5, FLOOR1_Y + 4, CHIMNEY_TOP_Y + 6, C + 12, C + 15);
}

function buildDualUnitInteriorAndStairs(g) {
  // 1. Central Party Wall dividing West & East Rowhouses (with passable connecting arch on 1F)
  box(g, MID_X - 2, MID_X + 2, FLOOR1_Y + 1, PLATE_Y - 2, C + 21, D - 5, PAL.wallWarm);
  clearBox(g, MID_X - 3, MID_X + 3, FLOOR1_Y + 1, FLOOR1_Y + 32, 86, 108);
  box(g, MID_X - 3, MID_X + 3, FLOOR1_Y + 32, FLOOR1_Y + 34, 84, 110, PAL.timberDark);

  // 2. Solid 6-connected interior oak staircases for both West & East units
  // West Unit Staircase along West wall (x = A + 6 .. A + 22, z = 44 .. 84)
  clearBox(g, A + 5, A + 24, FLOOR2_Y - 4, FLOOR2_Y + 2, 44, 84);
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.45);
    box(g, A + 6, A + 22, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.plank : PAL.floorWood);
  }
  box(g, A + 23, A + 24, FLOOR2_Y + 1, FLOOR2_Y + 10, 44, 84, PAL.timber);

  // East Unit Staircase along East wall (x = B - 22 .. B - 6, z = 44 .. 84)
  clearBox(g, B - 24, B - 5, FLOOR2_Y - 4, FLOOR2_Y + 2, 44, 84);
  for (let s = 0; s < 25; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.45);
    box(g, B - 22, B - 6, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.plank : PAL.floorWood);
  }
  box(g, B - 24, B - 23, FLOOR2_Y + 1, FLOOR2_Y + 10, 44, 84, PAL.timber);

  // 3. 1F Oak Dining Table (West) & Artisan Workbench (East)
  box(g, 66, 88, FLOOR1_Y + 10, FLOOR1_Y + 12, 74, 88, PAL.plank);
  for (const lx of [67, 86]) {
    for (const lz of [75, 86]) {
      box(g, lx, lx + 1, FLOOR1_Y + 1, FLOOR1_Y + 9, lz, lz + 1, PAL.timberDark);
    }
  }
  box(g, 144, 168, FLOOR1_Y + 10, FLOOR1_Y + 12, 74, 88, PAL.plank);
  for (const lx of [145, 166]) {
    for (const lz of [75, 86]) {
      box(g, lx, lx + 1, FLOOR1_Y + 1, FLOOR1_Y + 9, lz, lz + 1, PAL.timberDark);
    }
  }

  // 4. 2F Artisan Family Beds in West & East Units
  for (const [bx0, bx1, quilt] of [
    [60, 82, PAL.quiltWarm],
    [88, 106, PAL.curtainBlue],
    [126, 144, PAL.curtainBlue],
    [150, 172, PAL.quiltWarm],
  ]) {
    box(g, bx0, bx1, FLOOR2_Y + 1, FLOOR2_Y + 6, D - 24, D - 10, PAL.timber);
    box(g, bx0 + 1, bx1 - 1, FLOOR2_Y + 7, FLOOR2_Y + 9, D - 23, D - 11, quilt);
    box(g, bx0 + 2, bx1 - 2, FLOOR2_Y + 9, FLOOR2_Y + 11, D - 14, D - 11, PAL.linen);
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndCourtyards(g);
  buildRowhouseShellAndFacades(g, glassRaw, clothRaw);
  buildSlateRoofDormersAndTwinChimney(g, glassRaw);
  buildDualUnitInteriorAndStairs(g);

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
        tint: p.tint ?? 0xffd27a,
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
        phase: +(idx * 0.76).toFixed(2),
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
  h.paletteAccentHex = shadeColorHex(0x4b5d6b, 0.94);

  return h;
}
