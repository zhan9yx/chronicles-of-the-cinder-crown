/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la17_town_tavern_t2.js
 * LA17 Seat 9 Dedicated Mastercraft Architecture Module:
 * `c7_town_tavern_t2` (Warm-Hearth Timber Inn / 暖炉大酒馆)
 *
 * Signature Tier-2 Prosperous Masonry and Half-Timber Inn Architecture:
 *  1. Grounded Cut-Bluestone Plinth & Dry-Carved Horse Watering Trough: 16-cell (-1.00m) solid
 *     bluestone foundation skirt with zero ground-offset drift (`bufMinY = bounds.min.y = -1.00m`,
 *     `groundOffsetY = 0`), cobbled front tavern apron, and a clean dry-carved stone horse trough
 *     by the front-east hitching post (zero baked water voxels; exact `floorY`, `rimY`, inlet
 *     and outlet registered in `spec.waterBasin` and `interiorMeta.waterBasins`).
 *  2. Great West Tavern Hearth & Tall Red-Brick Chimney with Continuous Hollow Flue: battered
 *     bluestone chimney breast with stepped stone offsets transitioning to an iron-banded red-brick
 *     chimney shaft carrying an unobstructed hollow smoke bore from the 1F roasting hearth straight
 *     out the open corbelled crown at +10.25m.
 *  3. Front Stepped Inn Porch, Wrought-Iron Tankard Signboard & Pitched Roof Dormers: vaulted
 *     bluestone tavern portal with open oak doors, cantilevered wrought-iron tankard signboard,
 *     four-way jettied 2F half-timber lodging story on carved oak corbels, terracotta-and-slate
 *     pitched gable roof with twin front and rear roof dormers, East ale-barrel porch and 2F guest
 *     balcony, and West/East gable louver bays.
 *  4. Four-Facade True 3D Relief & Passable Two-Story Inn Interior: stepped bluestone piers,
 *     deeply recessed shuttered mullioned windows (`glassPanes`), striped tavern banners and porch
 *     canopy (`clothParts`), 1F taproom bar counter, hearth, and banquet tables connected via a
 *     solid oak staircase to the 2F six-bed craftsman lodging hall.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * Mithril, zero smooth Three.js primitives, zero baked water voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_tavern_t2';

const VS = 1 / 16; // 0.0625m architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid bluestone foundation skirt -> minY = -1.00m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 216;
const DIM_Y = 188;
const DIM_Z = 176;

const PLAN_A = 36;
const PLAN_B = 180;
const PLAN_C = 32;
const PLAN_D = 136;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const PLAN_ZMID = Math.floor((PLAN_C + PLAN_D) / 2); // 84

const FLOOR1_Y = 18; // +0.125m flagged tavern floor
const FLOOR2_Y = 70; // +3.375m 2F guest lodging deck
const PLATE_Y = 116; // +6.25m eave plate
const RIDGE_Y = 152; // +8.50m terracotta gable ridge
const CHIMNEY_TOP_Y = 180; // +10.25m red-brick tavern chimney crown

// West (-X) tavern hearth & chimney stack with continuous hollow flue
const CHIM = Object.freeze({
  cx: 28,
  cz: 84,
  flueHalf: 3, // 7x7 clear unobstructed hollow smoke bore
});

// Front-east dry-carved stone horse watering trough (zero baked water voxels)
const TROUGH = Object.freeze({
  x0: 146,
  x1: 170,
  z0: 144,
  z1: 154,
  floorY: 19, // +0.1875m
  rimY: 25, // +0.5625m
});

// Tier-2 Prosperous Masonry & Half-Timber palette (aligned with townVoxelEngine.js Tier 2)
const PAL = Object.freeze({
  plinthA: 0x5d646e,
  plinthB: 0x4b5159,
  plinthTrim: 0x7a828f,
  cobbleA: 0x6e7175,
  cobbleB: 0x5b5e63,
  wallPrimary: 0xdcd4c4,
  wallSecondary: 0xb8b0a0,
  wallQuoin: 0x767d87,
  timberDark: 0x4a3423,
  timberLight: 0x6e4f37,
  crateWood: 0x8a6646,
  roofMain: 0x8c4734,
  roofAlt: 0x733828,
  roofWeather: 0x495866,
  roofRidge: 0x454e59,
  chimneyBrick: 0x824a3a,
  chimneyBrickAlt: 0x6b3a2d,
  shutterHex: 0x3b596e,
  awningA: 0x3f647a,
  awningB: 0xe3dccb,
  metalIron: 0x3d434d,
  metalBronze: 0xb88f46,
  windowGlow: 0xffca73,
  hearthGlow: 0xff621f,
  quiltBlue: 0x3f647a,
  quiltCream: 0xe3dccb,
});

function toGridLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toGridLocalY(gy) {
  return +((gy - GRADE) * VS).toFixed(4);
}
function toGridLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const waterBasinDescriptor = Object.freeze({
  id: 'tavern_front_stone_horse_trough',
  bakedWaterVoxels: false,
  minX: toGridLocalX(TROUGH.x0 + 2),
  maxX: toGridLocalX(TROUGH.x1 - 1),
  minZ: toGridLocalZ(TROUGH.z0 + 2),
  maxZ: toGridLocalZ(TROUGH.z1 - 1),
  floorY: toGridLocalY(TROUGH.floorY),
  rimY: toGridLocalY(TROUGH.rimY),
  suggestedWaterSurfaceY: toGridLocalY(TROUGH.rimY - 1),
  inlet: Object.freeze({
    x: toGridLocalX(TROUGH.x0 + 3),
    y: toGridLocalY(TROUGH.rimY + 1),
    z: toGridLocalZ(Math.floor((TROUGH.z0 + TROUGH.z1) / 2)),
  }),
  outlet: Object.freeze({
    x: toGridLocalX(TROUGH.x1 - 2),
    y: toGridLocalY(TROUGH.floorY + 1),
    z: toGridLocalZ(Math.floor((TROUGH.z0 + TROUGH.z1) / 2)),
  }),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: PLAN_MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 714,
  name: '暖炉大酒馆',
  nameEn: 'Warm-Hearth Timber Inn',
  buildingRole: 'territory_tavern_t2',
  upgradeLineId: 'town_tavern',
  tier: 2,
  stories: 2,
  residentBeds: 6,
  doorClearWidthM: 2.0,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE_Y,
  ridge: RIDGE_Y,
  chimneyTop: CHIMNEY_TOP_Y,
  voxelSize: VS,
  waterBasin: waterBasinDescriptor,
  flueSpec: Object.freeze({
    hollowContinuous: true,
    centerX: toGridLocalX(CHIM.cx),
    centerZ: toGridLocalZ(CHIM.cz),
    intakeY: toGridLocalY(24),
    exhaustY: toGridLocalY(CHIMNEY_TOP_Y),
    boreWidthMeters: +((CHIM.flueHalf * 2 + 1) * VS).toFixed(4),
  }),
});

export const interiorMeta = Object.freeze({
  stories: 2,
  storyHeightsMeters: Object.freeze([3.25, 2.875]),
  plan: Object.freeze({
    minX: toGridLocalX(PLAN_A + 4),
    maxX: toGridLocalX(PLAN_B - 4),
    minZ: toGridLocalZ(PLAN_C + 4),
    maxZ: toGridLocalZ(PLAN_D - 4),
  }),
  waterBasins: Object.freeze([waterBasinDescriptor]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'tavern_common_room_1f',
      name: '一层暖炉酒馆大堂',
      floor: 1,
      floorY: toGridLocalY(FLOOR1_Y),
      ceilingY: toGridLocalY(FLOOR2_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'west_stone_roasting_hearth',
        'oak_taproom_bar_and_ale_casks',
        'banquet_tables_and_benches',
        'interior_oak_staircase',
      ]),
    }),
    Object.freeze({
      id: 'guest_lodging_hall_2f',
      name: '二层六床旅舍客房',
      floor: 2,
      floorY: toGridLocalY(FLOOR2_Y),
      ceilingY: toGridLocalY(PLATE_Y - 2),
      bounds: Object.freeze({
        minX: toGridLocalX(PLAN_A + 4),
        maxX: toGridLocalX(PLAN_B - 4),
        minZ: toGridLocalZ(PLAN_C + 4),
        maxZ: toGridLocalZ(PLAN_D - 4),
      }),
      passable: true,
      features: Object.freeze([
        'six_craftsman_guest_bunks',
        'central_walkable_corridor',
        'east_guest_balcony_door',
        'stairwell_balustrade',
      ]),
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

const _ashlarCache = new Map();
function ashlarTone(x, y, z, base) {
  let fn = _ashlarCache.get(base);
  if (!fn) { fn = paint('ashlar', base); _ashlarCache.set(base, fn); }
  return fn(x, y, z);
}

const brickTone = paint('ashlar', PAL.chimneyBrick);
const roofTileTone = paint('tile', PAL.roofMain);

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

function buildFoundationAndHorseTrough(g) {
  // 1. Deep solid cut-bluestone foundation skirt (y = 0 .. FLOOR1_Y) under main inn, front porch, and East barrel deck
  for (let y = 0; y <= FLOOR1_Y; y += 1) {
    for (let z = PLAN_C - 8; z <= PLAN_D + 22; z += 1) {
      for (let x = PLAN_A - 12; x <= PLAN_B + 18; x += 1) {
        const inMain = x >= PLAN_A - 3 && x <= PLAN_B + 14 && z >= PLAN_C - 3 && z <= PLAN_D + 3;
        const inApron = y <= GRADE && x >= PLAN_A - 6 && x <= PLAN_B + 14 && z >= PLAN_C - 6 && z <= PLAN_D + 20;
        if (!inMain && !inApron) continue;
        const isCobble = y === GRADE && !inMain;
        const col = isCobble
          ? ((Math.floor(x / 4) + Math.floor(z / 4)) % 2 === 0 ? PAL.cobbleA : PAL.cobbleB)
          : ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim);
        g.set(x, y, z, col);
      }
    }
  }

  // Stepped bluestone plinth & water-table molding around main tavern walls
  box(g, PLAN_A - 3, PLAN_B + 3, GRADE, GRADE + 14, PLAN_C - 3, PLAN_C + 2, PAL.plinthA);
  box(g, PLAN_A - 3, PLAN_B + 3, GRADE, GRADE + 14, PLAN_D - 2, PLAN_D + 3, PAL.plinthA);
  box(g, PLAN_A - 3, PLAN_A + 2, GRADE, GRADE + 14, PLAN_C - 3, PLAN_D + 3, PAL.plinthA);
  box(g, PLAN_B - 2, PLAN_B + 3, GRADE, GRADE + 14, PLAN_C - 3, PLAN_D + 3, PAL.plinthA);
  box(g, PLAN_A - 4, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_C + 1, PAL.plinthTrim);
  box(g, PLAN_A - 4, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_D - 1, PLAN_D + 4, PAL.plinthTrim);
  box(g, PLAN_A - 4, PLAN_A + 1, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_D + 4, PAL.plinthTrim);
  box(g, PLAN_B - 1, PLAN_B + 4, GRADE + 14, GRADE + 16, PLAN_C - 4, PLAN_D + 4, PAL.plinthTrim);

  // 2. Dry-carved bluestone horse watering trough + oak hitching rail (zero baked water voxels)
  box(g, TROUGH.x0, TROUGH.x1, GRADE + 1, TROUGH.rimY, TROUGH.z0, TROUGH.z1, PAL.plinthA);
  box(g, TROUGH.x0, TROUGH.x1, TROUGH.rimY, TROUGH.rimY, TROUGH.z0, TROUGH.z1, PAL.plinthTrim);
  // Clean dry recessed stone cavity (strictly air above TROUGH.floorY)
  clearBox(g, TROUGH.x0 + 2, TROUGH.x1 - 2, TROUGH.floorY + 1, TROUGH.rimY + 2, TROUGH.z0 + 2, TROUGH.z1 - 2);
  // Bronze filler spout post on West end of trough + oak hitching rail
  box(g, TROUGH.x0 - 2, TROUGH.x0, GRADE + 1, TROUGH.rimY + 5, TROUGH.z0 + 4, TROUGH.z0 + 6, PAL.timberDark);
  box(g, TROUGH.x0, TROUGH.x0 + 3, TROUGH.rimY + 1, TROUGH.rimY + 2, TROUGH.z0 + 4, TROUGH.z0 + 6, PAL.metalBronze, MAT_METAL);
  // Hitching posts on front-west lawn
  box(g, PLAN_A + 10, PLAN_A + 12, GRADE + 1, GRADE + 15, PLAN_D + 14, PLAN_D + 16, PAL.timberDark);
  box(g, PLAN_A + 34, PLAN_A + 36, GRADE + 1, GRADE + 15, PLAN_D + 14, PLAN_D + 16, PAL.timberDark);
  box(g, PLAN_A + 10, PLAN_A + 36, GRADE + 12, GRADE + 14, PLAN_D + 14, PLAN_D + 16, PAL.timberLight);
}

function buildTavernShellAndEastPorch(g) {
  // 1F Stone & Plaster Walls (y = GRADE + 16 .. FLOOR2_Y)
  for (let y = GRADE + 16; y <= FLOOR2_Y; y += 1) {
    const isTimberBelt = y === GRADE + 17 || y === FLOOR2_Y - 1;
    for (let x = PLAN_A; x <= PLAN_B; x += 1) {
      const isCornerQuoin = x <= PLAN_A + 4 || x >= PLAN_B - 4;
      for (let t = 0; t < 5; t += 1) {
        const baseN = isCornerQuoin ? PAL.wallQuoin : isTimberBelt ? PAL.timberDark : PAL.wallPrimary;
        const colN = t === 0 ? baseN : PAL.wallSecondary;
        g.set(x, y, PLAN_C + t, colN);
        g.set(x, y, PLAN_D - t, colN);
      }
    }
    for (let z = PLAN_C; z <= PLAN_D; z += 1) {
      const isCornerQuoin = z <= PLAN_C + 4 || z >= PLAN_D - 4;
      for (let t = 0; t < 5; t += 1) {
        const baseW = isCornerQuoin ? PAL.wallQuoin : isTimberBelt ? PAL.timberDark : PAL.wallPrimary;
        const colW = t === 0 ? baseW : PAL.wallSecondary;
        g.set(PLAN_A + t, y, z, colW);
        g.set(PLAN_B - t, y, z, colW);
      }
    }
  }

  // 2F 4-Way Jettied Overhang Timber Deck & Carved Oak Corbels (projects 4 voxels on all 4 sides)
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  box(g, jA, jB, FLOOR2_Y - 3, FLOOR2_Y, jC, jD, PAL.timberDark);
  for (let z = PLAN_C + 5; z <= PLAN_D - 5; z += 1) {
    for (let x = PLAN_A + 5; x <= PLAN_B - 5; x += 1) {
      g.set(x, FLOOR2_Y, z, z % 4 === 0 ? PAL.timberDark : PAL.timberLight);
    }
  }

  // Carved oak corbel brackets supporting the 4-way 2F jetty
  for (let x = PLAN_A + 4; x <= PLAN_B - 4; x += 16) {
    for (const side of [-1, 1]) {
      const zBase = side < 0 ? PLAN_C : PLAN_D;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, x - 1, x + 1, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, zBase, zBase + side * proj, PAL.timberDark);
      }
    }
  }
  for (let z = PLAN_C + 6; z <= PLAN_D - 6; z += 15) {
    for (const side of [-1, 1]) {
      const xBase = side < 0 ? PLAN_A : PLAN_B;
      for (let k = 0; k < 5; k += 1) {
        const proj = Math.min(4, Math.floor((k + 1) * 0.9));
        box(g, xBase, xBase + side * proj, FLOOR2_Y - 8 + k, FLOOR2_Y - 8 + k, z - 1, z + 1, PAL.timberDark);
      }
    }
  }

  // 2F Half-Timbered Walls (y = FLOOR2_Y + 1 .. PLATE_Y)
  for (let y = FLOOR2_Y + 1; y <= PLATE_Y; y += 1) {
    const isRail = y <= FLOOR2_Y + 2 || y === FLOOR2_Y + 22 || y === FLOOR2_Y + 23 || y >= PLATE_Y - 2;
    for (let x = jA; x <= jB; x += 1) {
      const isPost = Math.abs((x - jA) % 18) <= 1 || x <= jA + 3 || x >= jB - 3;
      const isBrace = y > FLOOR2_Y + 23 && y < PLATE_Y - 2 && Math.abs(((x - jA) % 18) - Math.floor((y - FLOOR2_Y - 23) * 0.72)) <= 1;
      const col = isRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(x, y, jC + t, t === 0 ? col : PAL.wallSecondary);
        g.set(x, y, jD - t, t === 0 ? col : PAL.wallSecondary);
      }
    }
    for (let z = jC; z <= jD; z += 1) {
      const isPost = Math.abs((z - jC) % 16) <= 1 || z <= jC + 3 || z >= jD - 3;
      const isBrace = y > FLOOR2_Y + 23 && y < PLATE_Y - 2 && Math.abs(((z - jC) % 16) - Math.floor((y - FLOOR2_Y - 23) * 0.72)) <= 1;
      const col = isRail || isPost || isBrace ? PAL.timberDark : PAL.wallPrimary;
      for (let t = 0; t < 4; t += 1) {
        g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary);
        g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary);
      }
    }
  }

  // Clear interior air volumes for 1F taproom and 2F guest lodging hall
  clearBox(g, PLAN_A + 5, PLAN_B - 5, FLOOR1_Y + 1, FLOOR2_Y - 4, PLAN_C + 5, PLAN_D - 5);
  clearBox(g, jA + 4, jB - 4, FLOOR2_Y + 1, PLATE_Y - 2, jC + 4, jD - 4);

  // Heavy oak ceiling beams on 1F
  for (let z = PLAN_C + 16; z <= PLAN_D - 16; z += 22) {
    box(g, PLAN_A + 5, PLAN_B - 5, FLOOR2_Y - 5, FLOOR2_Y - 3, z - 1, z + 1, PAL.timberDark);
  }

  // East (+X) Ale-Cellar Barrel Porch (1F) & Projecting Guest Balcony (2F) (x = PLAN_B .. PLAN_B + 14, z = 54 .. 114)
  const ex1 = PLAN_B + 14;
  // 2F balcony deck supported by heavy oak posts on stone plinths
  box(g, PLAN_B + 1, ex1, FLOOR2_Y - 2, FLOOR2_Y + 1, 54, 114, PAL.timberDark);
  for (const pz of [56, 84, 112]) {
    box(g, ex1 - 3, ex1, FLOOR1_Y + 1, FLOOR2_Y - 2, pz - 2, pz + 2, PAL.timberDark);
    box(g, ex1 - 4, ex1 + 1, FLOOR1_Y + 1, FLOOR1_Y + 6, pz - 3, pz + 3, PAL.plinthTrim);
  }
  // 2F balcony timber balustrade & sloped slate canopy roof
  for (let bz = 56; bz <= 112; bz += 4) {
    box(g, ex1 - 1, ex1, FLOOR2_Y + 2, FLOOR2_Y + 12, bz, bz + 1, PAL.timberLight);
  }
  box(g, ex1 - 2, ex1, FLOOR2_Y + 12, FLOOR2_Y + 14, 54, 114, PAL.timberDark);
  box(g, PLAN_B + 1, ex1, FLOOR2_Y + 12, FLOOR2_Y + 14, 54, 56, PAL.timberDark);
  box(g, PLAN_B + 1, ex1, FLOOR2_Y + 12, FLOOR2_Y + 14, 112, 114, PAL.timberDark);
  // Balcony roof posts & pitched slate shelter
  for (const pz of [56, 84, 112]) {
    box(g, ex1 - 2, ex1, FLOOR2_Y + 14, PLATE_Y - 8, pz - 1, pz + 1, PAL.timberDark);
  }
  for (let step = 0; step <= 14; step += 1) {
    const ry = PLATE_Y - 2 - Math.floor(step * 0.6);
    box(g, jB + step, jB + step, ry, ry + 1, 51, 117, roofTileTone(jB + step, ry, 84));
  }
  // Stacked oak ale casks resting on timber stillage under the East 1F porch
  for (const cz of [64, 78, 94, 106]) {
    box(g, PLAN_B + 3, PLAN_B + 10, FLOOR1_Y + 2, FLOOR1_Y + 10, cz - 4, cz + 4, PAL.crateWood);
    box(g, PLAN_B + 3, PLAN_B + 10, FLOOR1_Y + 4, FLOOR1_Y + 5, cz - 4, cz + 4, PAL.metalIron, MAT_METAL);
    box(g, PLAN_B + 3, PLAN_B + 10, FLOOR1_Y + 8, FLOOR1_Y + 9, cz - 4, cz + 4, PAL.metalIron, MAT_METAL);
  }
}

function buildWestHearthChimneyWithHollowFlue(g) {
  // Battered cut-bluestone tavern hearth breast on West wall (cx = 28, cz = 84)
  const cx = CHIM.cx;
  const cz = CHIM.cz;
  for (let y = 0; y <= 72; y += 1) {
    const halfX = y < 34 ? 11 : y < 56 ? 10 : 9;
    const halfZ = y < 34 ? 14 : y < 56 ? 12 : 10;
    const isStepCap = y === 34 || y === 56 || y === 72;
    for (let z = cz - halfZ; z <= cz + halfZ; z += 1) {
      for (let x = cx - halfX; x <= cx + halfX; x += 1) {
        const col = isStepCap
          ? PAL.plinthTrim
          : ashlarTone(x, y, z, PAL.plinthA, PAL.plinthB, PAL.plinthTrim);
        g.set(x, y, z, col);
      }
    }
  }

  // Tapered iron-banded red-brick chimney shaft rising to CHIMNEY_TOP_Y = 180 (+10.25m)
  for (let y = 73; y <= CHIMNEY_TOP_Y; y += 1) {
    const half = y < 120 ? 8 : y < 172 ? 7 : 8; // corbelled top crown
    const isBand = y === 96 || y === 128 || y === 156;
    const isCrown = y >= CHIMNEY_TOP_Y - 3;
    for (let z = cz - half; z <= cz + half; z += 1) {
      for (let x = cx - half; x <= cx + half; x += 1) {
        const onOuter = Math.abs(x - cx) === half || Math.abs(z - cz) === half;
        if (isBand && onOuter) {
          g.set(x, y, z, PAL.metalIron, MAT_METAL);
        } else if (isCrown && onOuter) {
          g.set(x, y, z, y === CHIMNEY_TOP_Y ? PAL.plinthTrim : PAL.chimneyBrickAlt);
        } else {
          g.set(x, y, z, brickTone(x, y, z));
        }
      }
    }
  }

  // TRUE CONTINUOUS UNOBSTRUCTED HOLLOW SMOKE FLUE from 1F roaring hearth (y = 24) out open crown (y = CHIMNEY_TOP_Y)
  clearBox(g, cx - CHIM.flueHalf, cx + CHIM.flueHalf, 24, CHIMNEY_TOP_Y + 2, cz - CHIM.flueHalf, cz + CHIM.flueHalf);

  // 1F Interior roasting hearth opening on East face of chimney breast (opening into 1F taproom)
  clearBox(g, cx + 2, PLAN_A + 8, FLOOR1_Y + 2, FLOOR1_Y + 22, cz - 8, cz + 8);
  // Glowing roasting hearth firebed & iron spit inside firebox
  box(g, cx - 2, cx + 5, FLOOR1_Y + 2, FLOOR1_Y + 5, cz - 5, cz + 5, PAL.hearthGlow, MAT_LAMP);
  box(g, cx + 4, cx + 5, FLOOR1_Y + 9, FLOOR1_Y + 10, cz - 7, cz + 7, PAL.metalIron, MAT_METAL);
  // Heavy carved oak mantelpiece beam above interior hearth
  box(g, PLAN_A + 4, PLAN_A + 9, FLOOR1_Y + 23, FLOOR1_Y + 26, cz - 11, cz + 11, PAL.timberDark);
  box(g, PLAN_A + 4, PLAN_A + 10, FLOOR1_Y + 26, FLOOR1_Y + 27, cz - 12, cz + 12, PAL.timberLight);
}

function buildTerracottaRoofAndDormers(g, glassRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;
  const eaveA = jA - 7;
  const eaveB = jB + 7;
  const eaveC = jC - 7;
  const eaveD = jD + 7;

  const halfSpanZ = (eaveD - eaveC) * 0.5;
  const rise = RIDGE_Y - PLATE_Y;

  for (let z = eaveC; z <= eaveD; z += 1) {
    const dist = Math.abs(z - PLAN_ZMID);
    const roofY = Math.round(RIDGE_Y - (dist / halfSpanZ) * rise);
    for (let x = eaveA; x <= eaveB; x += 1) {
      // Leave clean passage for West chimney shaft
      if (x >= CHIM.cx - 9 && x <= CHIM.cx + 9 && z >= CHIM.cz - 9 && z <= CHIM.cz + 9) continue;
      for (let t = 0; t < 3; t += 1) {
        const y = roofY - t;
        g.set(x, y, z, t === 0 ? roofTileTone(x, y, z) : PAL.timberDark);
      }
    }
    // Fill West and East half-timber gable triangles
    if (z >= jC && z <= jD) {
      for (let y = PLATE_Y + 1; y < roofY - 1; y += 1) {
        const isPost = Math.abs((z - PLAN_ZMID) % 14) <= 1;
        const isCollar = y === PLATE_Y + 14 || y === PLATE_Y + 15;
        const col = isPost || isCollar ? PAL.timberDark : PAL.wallPrimary;
        for (let t = 0; t < 3; t += 1) {
          g.set(jA + t, y, z, t === 0 ? col : PAL.wallSecondary);
          g.set(jB - t, y, z, t === 0 ? col : PAL.wallSecondary);
        }
      }
    }
  }

  // Blue-slate ridge cap beam & wrought-iron roof finials
  box(g, eaveA - 1, eaveB + 1, RIDGE_Y, RIDGE_Y + 2, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.roofRidge);
  for (const fx of [eaveA, eaveB]) {
    box(g, fx - 1, fx + 1, RIDGE_Y + 3, RIDGE_Y + 9, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.metalIron, MAT_METAL);
    box(g, fx, fx, RIDGE_Y + 9, RIDGE_Y + 11, PLAN_ZMID, PLAN_ZMID, PAL.metalBronze, MAT_METAL);
  }

  // Twin Front (+Z) and Twin Rear (-Z) Pitched Roof Dormer Windows for rich upper silhouette
  for (const side of [-1, 1]) {
    const faceZ = side > 0 ? jD - 2 : jC + 2;
    const innerZ = side > 0 ? jD - 18 : jC + 18;
    for (const dx of [PLAN_MID - 32, PLAN_MID + 32]) {
      const yBase = PLATE_Y + 4;
      const yTop = PLATE_Y + 20;
      box(g, dx - 9, dx + 9, yBase, yTop, Math.min(faceZ, innerZ), Math.max(faceZ, innerZ), PAL.wallPrimary);
      // Dormer timber corner posts & recessed window opening
      box(g, dx - 9, dx - 8, yBase, yTop, faceZ, faceZ + side, PAL.timberDark);
      box(g, dx + 8, dx + 9, yBase, yTop, faceZ, faceZ + side, PAL.timberDark);
      clearBox(g, dx - 5, dx + 5, yBase + 3, yTop - 3, faceZ - side * 2, faceZ + side * 2);
      box(g, dx, dx, yBase + 3, yTop - 3, faceZ - side, faceZ, PAL.timberDark);
      box(g, dx - 7, dx + 7, yBase + 1, yBase + 2, faceZ, faceZ + side * 2, PAL.plinthTrim);
      // Mini pitched terracotta dormer roof
      for (let rx = -11; rx <= 11; rx += 1) {
        const dy = yTop + 8 - Math.round(Math.abs(rx) * 0.65);
        box(g, dx + rx, dx + rx, dy, dy + 1, Math.min(faceZ + side * 3, innerZ), Math.max(faceZ + side * 3, innerZ), PAL.roofMain);
      }
      glassRaw.push({
        gx: dx,
        gy: (yBase + yTop) * 0.5,
        gz: faceZ - side * 0.5,
        rot: [0, side > 0 ? 0 : Math.PI, 0],
        size: [+(10 * VS).toFixed(4), +(10 * VS).toFixed(4)],
        tint: 0xffd98a,
      });
    }
  }
}

function buildFrontPorchAndSignboard(g, clothRaw) {
  // Vaulted front tavern portal (x = PLAN_MID - 16 .. PLAN_MID + 16, y = FLOOR1_Y + 1 .. FLOOR1_Y + 34)
  clearBox(g, PLAN_MID - 16, PLAN_MID + 16, FLOOR1_Y + 1, FLOOR1_Y + 28, PLAN_D - 6, PLAN_D + 5);
  for (let dx = -16; dx <= 16; dx += 1) {
    const ah = Math.round(Math.sqrt(Math.max(0, 16 * 16 - dx * dx)) * 0.5);
    clearBox(g, PLAN_MID + dx, PLAN_MID + dx, FLOOR1_Y + 28, FLOOR1_Y + 28 + ah, PLAN_D - 6, PLAN_D + 5);
  }
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  steppedPier(frontStamp, { center: PLAN_MID - 19, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  steppedPier(frontStamp, { center: PLAN_MID + 19, base: GRADE, spring: FLOOR2_Y - 2, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  archRing(frontStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 27,
    radius: 16,
    thickness: 4,
    depth: 5,
    stone: PAL.plinthTrim,
    joint: PAL.plinthB,
    key: PAL.metalBronze,
  });

  // Open heavy oak tavern double doors with iron straps
  box(g, PLAN_MID - 16, PLAN_MID - 14, FLOOR1_Y + 2, FLOOR1_Y + 27, PLAN_D + 1, PLAN_D + 10, PAL.timberDark);
  box(g, PLAN_MID + 14, PLAN_MID + 16, FLOOR1_Y + 2, FLOOR1_Y + 27, PLAN_D + 1, PLAN_D + 10, PAL.timberDark);

  // Projecting stone-stepped timber porch portico (z = PLAN_D .. PLAN_D + 16)
  box(g, PLAN_MID - 24, PLAN_MID + 24, GRADE + 1, FLOOR1_Y, PLAN_D + 1, PLAN_D + 14, PAL.plinthA);
  box(g, PLAN_MID - 20, PLAN_MID + 20, GRADE, GRADE + 1, PLAN_D + 15, PLAN_D + 18, PAL.plinthTrim);
  // Porch corner posts
  for (const px of [PLAN_MID - 22, PLAN_MID + 22]) {
    box(g, px - 2, px + 2, FLOOR1_Y + 1, FLOOR2_Y - 12, PLAN_D + 11, PLAN_D + 15, PAL.timberDark);
    box(g, px - 3, px + 3, FLOOR1_Y + 1, FLOOR1_Y + 6, PLAN_D + 10, PLAN_D + 16, PAL.plinthTrim);
  }
  // Gabled timber porch roof over entrance
  for (let dx = -26; dx <= 26; dx += 1) {
    const py = FLOOR2_Y + 2 - Math.round(Math.abs(dx) * 0.52);
    for (let z = PLAN_D; z <= PLAN_D + 18; z += 1) {
      g.set(PLAN_MID + dx, py, z, roofTileTone(PLAN_MID + dx, py, z));
      g.set(PLAN_MID + dx, py - 1, z, PAL.timberDark);
    }
  }
  box(g, PLAN_MID - 1, PLAN_MID + 1, FLOOR2_Y + 2, FLOOR2_Y + 4, PLAN_D, PLAN_D + 19, PAL.roofRidge);

  // Cantilevered wrought-iron tavern tankard signboard projecting from front-west corner of porch
  const sx = PLAN_MID - 26;
  const sy = FLOOR2_Y - 6;
  box(g, sx - 12, sx + 2, sy, sy + 1, PLAN_D + 13, PLAN_D + 14, PAL.metalIron, MAT_METAL);
  box(g, sx - 10, sx - 2, sy - 10, sy - 2, PLAN_D + 13, PLAN_D + 14, PAL.timberDark);
  box(g, sx - 8, sx - 4, sy - 8, sy - 4, PLAN_D + 12, PLAN_D + 15, PAL.metalBronze, MAT_METAL);

  // Warm porch wall lanterns flanking entrance
  for (const lx of [PLAN_MID - 22, PLAN_MID + 22]) {
    box(g, lx - 1, lx + 1, FLOOR1_Y + 22, FLOOR1_Y + 26, PLAN_D + 15, PLAN_D + 17, PAL.windowGlow, MAT_LAMP);
    box(g, lx - 2, lx + 2, FLOOR1_Y + 26, FLOOR1_Y + 27, PLAN_D + 14, PLAN_D + 18, PAL.metalIron, MAT_METAL);
  }

  // Rear (-Z) service doorway to kitchen yard
  clearBox(g, PLAN_MID - 10, PLAN_MID + 10, FLOOR1_Y + 1, FLOOR1_Y + 26, PLAN_C - 5, PLAN_C + 6);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  archRing(rearStamp, {
    center: PLAN_MID,
    spring: FLOOR1_Y + 22,
    radius: 10,
    thickness: 3,
    depth: 4,
    stone: PAL.plinthTrim,
    joint: PAL.plinthB,
    key: PAL.metalBronze,
  });

  // Striped tavern banners (`clothParts`) mounted on iron brackets across Front & Rear
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;
  const bannerSpecs = [
    { gx: PLAN_MID - 32, gy: FLOOR2_Y + 22, gz: jD + 4, rot: [0, 0, 0], size: [0.875, 2.0], tint: PAL.awningA },
    { gx: PLAN_MID + 32, gy: FLOOR2_Y + 22, gz: jD + 4, rot: [0, 0, 0], size: [0.875, 2.0], tint: PAL.awningB },
    { gx: PLAN_MID - 28, gy: FLOOR2_Y + 22, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.875, 1.875], tint: PAL.awningA },
    { gx: PLAN_MID + 28, gy: FLOOR2_Y + 22, gz: jC - 4, rot: [0, Math.PI, 0], size: [0.875, 1.875], tint: PAL.awningB },
  ];
  for (const b of bannerSpecs) {
    const zSign = b.gz > PLAN_ZMID ? 1 : -1;
    box(g, Math.round(b.gx) - 7, Math.round(b.gx) + 7, FLOOR2_Y + 36, FLOOR2_Y + 37, Math.round(b.gz), Math.round(b.gz), PAL.metalBronze, MAT_METAL);
    box(g, Math.round(b.gx), Math.round(b.gx), FLOOR2_Y + 36, FLOOR2_Y + 37, Math.round(b.gz) - zSign * 4, Math.round(b.gz), PAL.metalIron, MAT_METAL);
    clothRaw.push(b);
  }
}

function carveRecessedWindow(g, face, plane, center, sillY, wHalf, h, glassRaw) {
  const topY = sillY + h;
  if (face === 'front' || face === 'rear') {
    const dir = face === 'front' ? 1 : -1;
    clearBox(g, center - wHalf, center + wHalf, sillY, topY, plane - dir * 5, plane + dir * 1);
    box(g, center - wHalf - 2, center + wHalf + 2, sillY - 2, sillY - 1, plane - dir * 1, plane + dir * 2, PAL.plinthTrim);
    box(g, center - wHalf - 2, center + wHalf + 2, topY + 1, topY + 2, plane - dir * 1, plane + dir * 2, PAL.plinthTrim);
    box(g, center - wHalf - 1, center - wHalf, sillY, topY, plane - dir * 1, plane + dir * 1, PAL.timberDark);
    box(g, center + wHalf, center + wHalf + 1, sillY, topY, plane - dir * 1, plane + dir * 1, PAL.timberDark);
    box(g, center, center, sillY, topY, plane - dir * 2, plane - dir * 1, PAL.timberDark);
    box(g, center - wHalf, center + wHalf, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), plane - dir * 2, plane - dir * 1, PAL.timberDark);
    box(g, center - wHalf - 5, center - wHalf - 2, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterHex);
    box(g, center + wHalf + 2, center + wHalf + 5, sillY, topY, plane + dir * 1, plane + dir * 2, PAL.shutterHex);
    glassRaw.push({
      gx: center,
      gy: sillY + h * 0.5,
      gz: plane - dir * 1.5,
      rot: [0, face === 'front' ? 0 : Math.PI, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffd98a,
    });
  } else {
    const dir = face === 'right' ? 1 : -1;
    clearBox(g, plane - dir * 5, plane + dir * 1, sillY, topY, center - wHalf, center + wHalf);
    box(g, plane - dir * 1, plane + dir * 2, sillY - 2, sillY - 1, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim);
    box(g, plane - dir * 1, plane + dir * 2, topY + 1, topY + 2, center - wHalf - 2, center + wHalf + 2, PAL.plinthTrim);
    box(g, plane - dir * 1, plane + dir * 1, sillY, topY, center - wHalf - 1, center - wHalf, PAL.timberDark);
    box(g, plane - dir * 1, plane + dir * 1, sillY, topY, center + wHalf, center + wHalf + 1, PAL.timberDark);
    box(g, plane - dir * 2, plane - dir * 1, sillY, topY, center, center, PAL.timberDark);
    box(g, plane - dir * 2, plane - dir * 1, sillY + Math.floor(h * 0.5), sillY + Math.floor(h * 0.5), center - wHalf, center + wHalf, PAL.timberDark);
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center - wHalf - 5, center - wHalf - 2, PAL.shutterHex);
    box(g, plane + dir * 1, plane + dir * 2, sillY, topY, center + wHalf + 2, center + wHalf + 5, PAL.shutterHex);
    glassRaw.push({
      gx: plane - dir * 1.5,
      gy: sillY + h * 0.5,
      gz: center,
      rot: [0, face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+((wHalf * 2) * VS).toFixed(4), +(h * VS).toFixed(4)],
      tint: 0xffd98a,
    });
  }
}

function buildFourFacadeRelief(g, glassRaw) {
  const jA = PLAN_A - 4;
  const jB = PLAN_B + 4;
  const jC = PLAN_C - 4;
  const jD = PLAN_D + 4;

  // Stepped corner stone piers on all 4 facades (1F)
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  for (const px of [PLAN_A + 4, PLAN_B - 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const px of [PLAN_A + 38, PLAN_B - 38]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FLOOR2_Y - 3, half: 3, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }
  for (const pz of [PLAN_C + 5, PLAN_D - 5]) {
    steppedPier(leftStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
    steppedPier(rightStamp, { center: pz, base: GRADE, spring: FLOOR2_Y - 3, half: 4, stone: PAL.plinthA, trim: PAL.plinthTrim });
  }

  // Front (+Z) 1F & 2F shuttered mullioned windows
  for (const wx of [PLAN_A + 26, PLAN_B - 26]) {
    carveRecessedWindow(g, 'front', PLAN_D, wx, GRADE + 20, 7, 20, glassRaw);
    carveRecessedWindow(g, 'front', jD, wx, FLOOR2_Y + 10, 7, 22, glassRaw);
  }
  // Front 2F central bay window over entrance porch
  carveRecessedWindow(g, 'front', jD, PLAN_MID, FLOOR2_Y + 10, 9, 22, glassRaw);

  // Rear (-Z) 1F & 2F shuttered mullioned windows
  for (const wx of [PLAN_A + 24, PLAN_B - 24]) {
    carveRecessedWindow(g, 'rear', PLAN_C, wx, GRADE + 20, 7, 20, glassRaw);
    carveRecessedWindow(g, 'rear', jC, wx, FLOOR2_Y + 10, 7, 22, glassRaw);
  }
  carveRecessedWindow(g, 'rear', jC, PLAN_MID, FLOOR2_Y + 10, 8, 22, glassRaw);

  // Rear (-Z) projecting kitchen-yard porch hood, 2F timber pilasters, stringcourses & central bay balcony
  for (const px of [PLAN_A + 4, PLAN_A + 44, PLAN_MID - 16, PLAN_MID + 16, PLAN_B - 44, PLAN_B - 4]) {
    box(g, px - 2, px + 2, FLOOR2_Y + 1, PLATE_Y, jC - 3, jC - 1, PAL.timberDark);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 36, PLATE_Y - 2]) {
    box(g, jA, jB, sy, sy + 1, jC - 2, jC - 1, PAL.timberLight);
  }
  // Rear 1F kitchen-yard timber porch canopy over rear service doorway
  for (const px of [PLAN_MID - 16, PLAN_MID + 16]) {
    box(g, px - 2, px + 2, FLOOR1_Y + 1, FLOOR2_Y - 12, PLAN_C - 12, PLAN_C - 9, PAL.timberDark);
    box(g, px - 3, px + 3, FLOOR1_Y + 1, FLOOR1_Y + 6, PLAN_C - 13, PLAN_C - 8, PAL.plinthTrim);
  }
  for (let step = 0; step <= 13; step += 1) {
    const py = FLOOR2_Y - 4 - Math.floor(step * 0.55);
    box(g, PLAN_MID - 20, PLAN_MID + 20, py, py + 1, PLAN_C - step, PLAN_C - step, roofTileTone(PLAN_MID, py, PLAN_C - step));
  }
  // Rear 2F projecting timber guest-corridor balcony box above service porch
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y - 1, FLOOR2_Y + 1, jC - 8, jC - 1, PAL.timberDark);
  for (let bx = PLAN_MID - 16; bx <= PLAN_MID + 16; bx += 4) {
    box(g, bx, bx + 1, FLOOR2_Y + 2, FLOOR2_Y + 11, jC - 8, jC - 7, PAL.timberLight);
  }
  box(g, PLAN_MID - 18, PLAN_MID + 18, FLOOR2_Y + 11, FLOOR2_Y + 13, jC - 8, jC - 6, PAL.timberDark);

  // West (-X) 1F & 2F shuttered mullioned windows flanking the great chimney breast
  for (const wz of [54, 114]) {
    carveRecessedWindow(g, 'left', PLAN_A, wz, GRADE + 20, 6, 20, glassRaw);
    carveRecessedWindow(g, 'left', jA, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
  }
  // East (+X) 1F & 2F shuttered windows + 2F balcony doorway
  for (const wz of [54, 114]) {
    carveRecessedWindow(g, 'right', PLAN_B, wz, GRADE + 20, 6, 20, glassRaw);
    carveRecessedWindow(g, 'right', jB, wz, FLOOR2_Y + 10, 6, 22, glassRaw);
  }
  // 2F East balcony glazed double doorway at wz = PLAN_ZMID
  clearBox(g, jB - 4, jB + 2, FLOOR2_Y + 1, FLOOR2_Y + 32, PLAN_ZMID - 8, PLAN_ZMID + 8);
  box(g, jB - 1, jB + 1, FLOOR2_Y + 32, FLOOR2_Y + 34, PLAN_ZMID - 10, PLAN_ZMID + 10, PAL.timberDark);

  // Projecting 2F oak half-timber pilasters & horizontal stringcourses on West & East facades
  for (const pz of [34, 68, 100, 134]) {
    box(g, jA - 3, jA - 1, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
    box(g, jB + 1, jB + 3, FLOOR2_Y + 1, PLATE_Y, pz - 2, pz + 2, PAL.timberDark);
  }
  for (const sy of [FLOOR2_Y + 8, FLOOR2_Y + 36, PLATE_Y - 2]) {
    box(g, jA - 2, jA - 1, sy, sy + 1, jC, jD, PAL.timberLight);
    box(g, jB + 1, jB + 2, sy, sy + 1, jC, jD, PAL.timberLight);
  }

  // Projecting West & East gable louver dormers for strong side-facade relief
  for (const side of [-1, 1]) {
    const gx0 = side < 0 ? jA - 6 : jB + 1;
    const gx1 = side < 0 ? jA - 1 : jB + 6;
    const zMid = side < 0 ? PLAN_ZMID + 18 : PLAN_ZMID; // offset slightly on West to clear chimney shaft
    box(g, gx0, gx1, PLATE_Y + 2, PLATE_Y + 16, zMid - 10, zMid + 10, PAL.timberDark);
    clearBox(g, side < 0 ? gx0 : gx0 + 1, side < 0 ? gx1 - 1 : gx1, PLATE_Y + 5, PLATE_Y + 13, zMid - 7, zMid + 7);
    for (let ly = PLATE_Y + 6; ly <= PLATE_Y + 12; ly += 3) {
      box(g, gx0 + 1, gx1 - 1, ly, ly, zMid - 7, zMid + 7, PAL.timberLight);
    }
    for (let dz = -12; dz <= 12; dz += 1) {
      const hy = PLATE_Y + 23 - Math.round(Math.abs(dz) * 0.58);
      box(g, gx0 - (side < 0 ? 1 : 0), gx1 + (side > 0 ? 1 : 0), hy, hy + 1, zMid + dz, zMid + dz, PAL.roofMain);
    }
  }
}

function buildInteriorTaproomAndLodging(g) {
  // 1. 1F Taproom Bar Counter along North wall (x = 58 .. 116, z = 44 .. 56)
  box(g, 58, 116, FLOOR1_Y + 1, FLOOR1_Y + 13, 52, 56, PAL.timberDark);
  box(g, 56, 118, FLOOR1_Y + 13, FLOOR1_Y + 15, 50, 58, PAL.timberLight);
  // Ale casks racked behind bar
  for (const bx of [66, 82, 98]) {
    box(g, bx - 4, bx + 4, FLOOR1_Y + 2, FLOOR1_Y + 10, 40, 47, PAL.crateWood);
    box(g, bx - 4, bx + 4, FLOOR1_Y + 5, FLOOR1_Y + 6, 40, 47, PAL.metalIron, MAT_METAL);
  }

  // Two oak banquet tables & benches in 1F common hall
  for (const tx of [74, 126]) {
    box(g, tx - 12, tx + 12, FLOOR1_Y + 1, FLOOR1_Y + 10, 86, 98, PAL.timberDark);
    box(g, tx - 14, tx + 14, FLOOR1_Y + 10, FLOOR1_Y + 11, 84, 100, PAL.timberLight);
    // Benches flanking table
    box(g, tx - 11, tx + 11, FLOOR1_Y + 1, FLOOR1_Y + 6, 76, 80, PAL.crateWood);
    box(g, tx - 11, tx + 11, FLOOR1_Y + 1, FLOOR1_Y + 6, 104, 108, PAL.crateWood);
    // Tabletop brass candle lamp
    box(g, tx - 1, tx + 1, FLOOR1_Y + 12, FLOOR1_Y + 15, 91, 93, PAL.windowGlow, MAT_LAMP);
  }

  // 2. Solid interior oak staircase along North-East wall (x = 148 .. 170, z = 40 .. 84)
  clearBox(g, 146, 172, FLOOR2_Y - 4, FLOOR2_Y + 2, 40, 84);
  const steps = 26;
  for (let s = 0; s < steps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 82 - Math.floor(s * 1.5);
    box(g, 150, 170, FLOOR1_Y + 1, sy, sz - 2, sz, s % 2 === 0 ? PAL.timberLight : PAL.timberDark);
  }
  // 2F stairwell protective oak balustrade
  for (let bz = 40; bz <= 84; bz += 4) {
    box(g, 145, 146, FLOOR2_Y + 1, FLOOR2_Y + 11, bz, bz, PAL.timberDark);
  }
  box(g, 145, 147, FLOOR2_Y + 11, FLOOR2_Y + 12, 40, 84, PAL.timberLight);

  // 3. 2F Six-Bed Craftsman Guest Lodging Hall (3 North bunks + 3 South bunks flanking walkable central hall)
  const bunkXs = [54, 86, 118];
  for (const bx of bunkXs) {
    // North-side guest bed
    box(g, bx - 9, bx + 9, FLOOR2_Y + 1, FLOOR2_Y + 7, PLAN_C + 6, PLAN_C + 24, PAL.timberDark);
    box(g, bx - 7, bx + 7, FLOOR2_Y + 7, FLOOR2_Y + 9, PLAN_C + 8, PLAN_C + 22, PAL.quiltBlue);
    box(g, bx - 6, bx + 6, FLOOR2_Y + 9, FLOOR2_Y + 10, PLAN_C + 8, PLAN_C + 13, PAL.quiltCream);
    // South-side guest bed
    box(g, bx - 9, bx + 9, FLOOR2_Y + 1, FLOOR2_Y + 7, PLAN_D - 24, PLAN_D - 6, PAL.timberDark);
    box(g, bx - 7, bx + 7, FLOOR2_Y + 7, FLOOR2_Y + 9, PLAN_D - 22, PLAN_D - 8, PAL.quiltBlue);
    box(g, bx - 6, bx + 6, FLOOR2_Y + 9, FLOOR2_Y + 10, PLAN_D - 13, PLAN_D - 8, PAL.quiltCream);
  }
  // Warm hallway lantern on 2F central timber post
  box(g, PLAN_MID - 1, PLAN_MID + 1, FLOOR2_Y + 16, FLOOR2_Y + 20, PLAN_ZMID - 1, PLAN_ZMID + 1, PAL.windowGlow, MAT_LAMP);
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'tavern_horse_watering_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 380,
    bounds: Object.freeze({
      min: Object.freeze({ x: waterBasinDescriptor.minX, y: waterBasinDescriptor.floorY, z: waterBasinDescriptor.minZ }),
      max: Object.freeze({ x: waterBasinDescriptor.maxX, y: waterBasinDescriptor.rimY, z: waterBasinDescriptor.maxZ }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'tavern_t2_taproom_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toGridLocalY(FLOOR1_Y), z: toGridLocalZ(PLAN_D) + 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toGridLocalY(FLOOR1_Y), z: toGridLocalZ(PLAN_D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: toGridLocalY(FLOOR1_Y), z: toGridLocalZ(PLAN_D) + 1.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tavern_lodging_rest',
      kind: 'station',
      domain: 'rest',
      socket: 'tavern_t2_taproom_station',
      at: Object.freeze([0, toGridLocalY(FLOOR1_Y), toGridLocalZ(PLAN_D)]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,10,10],"options":["plan_primary","plan_alt"]},{"id":"tavern_oak_stair","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,6.5,4],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0.125,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]},{"id":"tavern_oak_stair_alt","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,6.5,4],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"tavern_common_room_1f","floorId":0,"kind":"hall","x":0,"z":-0.25,"hx":4.25,"hz":3,"floorY":0.125,"ceiling":3.125},{"roomId":"guest_lodging_hall_2f","floorId":1,"kind":"gallery","x":0,"z":-0.25,"hx":4.25,"hz":3,"floorY":3.375,"ceiling":2.75}],"connectors":[{"id":"tavern_oak_stair","kind":"stair","from":"tavern_common_room_1f","to":"guest_lodging_hall_2f"}],"targets":[{"id":"common_room_focus","kind":"room","at":[0,0.125,0]},{"id":"lodging_hall_focus","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"finish_trim","roomId":"tavern_common_room_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"tavern_common_room_1f","floorId":0,"kind":"hall","x":0,"z":0.25,"hx":4.25,"hz":3,"floorY":0.125,"ceiling":3.125},{"roomId":"guest_lodging_hall_2f","floorId":1,"kind":"gallery","x":0,"z":0.25,"hx":4.25,"hz":3,"floorY":3.375,"ceiling":2.75}],"connectors":[{"id":"tavern_oak_stair_alt","kind":"stair","from":"tavern_common_room_1f","to":"guest_lodging_hall_2f"}],"targets":[{"id":"common_room_focus","kind":"room","at":[0,0.125,0]},{"id":"lodging_hall_focus","kind":"room","at":[0,3.375,0]}],"parts":[{"id":"finish_trim","roomId":"tavern_common_room_1f"}]},{"id":"stair_oak","kind":"stair","widthM":0.75,"points":[[0,0.125,-1.4],[0,3.375,1.4]]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":0.75,"points":[[0,0.125,1.4],[0,3.375,-1.4]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassRaw = [];
  const clothRaw = [];

  buildFoundationAndHorseTrough(g);
  buildTavernShellAndEastPorch(g);
  buildWestHearthChimneyWithHollowFlue(g);
  buildTerracottaRoofAndDormers(g, glassRaw);
  buildFrontPorchAndSignboard(g, clothRaw);
  buildFourFacadeRelief(g, glassRaw);
  buildInteriorTaproomAndLodging(g);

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
        tint: p.tint ?? 0xffd98a,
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
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.055,
        phase: +(idx * 0.85).toFixed(2),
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
  });

  // Directly shift h.object3D.buffers[bi].positions[k + 1] by ORIGIN_Y (-GRADE * VS) for zero-drift ground alignment
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.paletteAccentHex = shadeColorHex(PAL.roofMain, 0.94);
  h.fluidContainers = fluidContainers;
  h.kineticParts = kineticParts;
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
