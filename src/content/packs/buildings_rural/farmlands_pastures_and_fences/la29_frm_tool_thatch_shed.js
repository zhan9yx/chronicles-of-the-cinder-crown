/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/la29_frm_tool_thatch_shed.js
 * LA29 Seat 7 / 10: c10_frm_tool_thatch_shed
 * Thick-Thatched Heavy-Timber Farm Tool and Forage Shed (农田茅草农具棚 / 农具茅草棚)
 *
 * Voxel V3 Mastercraft standalone module (1/16m = 0.0625m):
 * - Deep hollow bluestone slope plinth (-1.0m below grade, zero-drift LOD0/LOD1 Y-alignment)
 * - Heavy cedar half-timbered barn with warm mud-plaster bays, bluestone corner quoins,
 *   recessed mullioned windows with plank shutters, and thick golden-straw thatched hipped
 *   roof with ridge pole, brass tie-pegs, and dual hayloft dormers
 * - Wide open South cart-bay double doorway with overhanging thatch porch hood, warm
 *   wrought-iron lantern, wooden wheelbarrow, burlap seed sacks, and wall tool racks
 * - East open lean-to tool-repair porch with cedar posts, oak-stump blacksmith anvil,
 *   and compact bluestone-and-brick tool-mending forge with continuous unobstructed
 *   vertical hollow through-flue straight out the chimney crown
 * - West carved dry-masonry bluestone rainwater tool-washing trough (zero baked water
 *   voxels) under an overhanging thatched tool-rack hood with hanging hoes and sickles
 * - North rear hayloft hoist gable beam, forged-iron pulley hook, and loading double-door
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c10_frm_tool_thatch_shed';

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.0m solid bluestone slope plinth
const ORIGIN_Y = -(GRADE * VS); // -1.0m

const GX = 208;
const GY = 172;
const GZ = 158;

const HALF_X = GX * 0.5;
const HALF_Z = GZ * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main barn footprint (144 x 106 vox = 9.0m x 6.625m)
const A = 22;
const B = 166;
const C = 22;
const D = 128;
const WALL_T = 5;
const FL1_Y = GRADE + 50; // y = 66 (walkable hayloft deck at 69)
const PLATE_Y = 112; // roof eaves plate
const RIDGE_Y = 150; // thick thatched roof ridge

// Wide South cart-bay doorway (36 vox = 2.25m wide, 42 vox = 2.625m high)
const DOOR_X0 = 76;
const DOOR_X1 = 112;
const DOOR_Y1 = GRADE + 42;

// East open lean-to tool-repair porch & tool-mending forge
const PORCH_X0 = B + 1; // 167
const PORCH_X1 = 198;
const PORCH_Z0 = 28;
const PORCH_Z1 = 122;

const FORGE_X0 = 168;
const FORGE_X1 = 180;
const FORGE_Z0 = 36;
const FORGE_Z1 = 54;
const FLUE_X0 = 172;
const FLUE_X1 = 176;
const FLUE_Z0 = 42;
const FLUE_Z1 = 48;
const CHIM_TOP_Y = 148;

// West dry-masonry carved bluestone rainwater tool-washing trough (zero baked water voxels)
const BASIN_X0 = 8;
const BASIN_X1 = 21;
const BASIN_Z0 = 56;
const BASIN_Z1 = 92;
const BASIN_FLOOR_Y = GRADE + 4; // 20 -> +0.25m
const BASIN_RIM_Y = GRADE + 14; // 30 -> +0.875m
const BASIN_WATER_Y = GRADE + 11; // 27 -> +0.6875m

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: Math.round((A + B) * 0.5),
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '农田茅草农具棚',
  nameEn: 'Thick-Thatched Heavy-Timber Farm Tool and Forage Shed',
  polityId: 'kingdom_morningstar',
  buildingRole: 'farm_tool_shed',
  massingTopology: 'lean_to_barn',
  defaultConditionGrade: 'weathered_commoner',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([A, B, C, D]),
  grade: GRADE,
  plate: PLATE_Y,
  span: Object.freeze([GX, GY, GZ]),
  minY: ORIGIN_Y,
  primaryWidthM: 9.0,
  primaryDepthM: 6.625,
  primaryWallHeightM: 6.0,
  doorClearWidthM: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
  doorClearHeightM: +((DOOR_Y1 - GRADE) * VS).toFixed(4),
  waterBasin: Object.freeze({
    id: 'west_rainwater_tool_trough',
    kind: 'bluestone_rainwater_trough',
    dryMasonryBakedWaterVoxels: 0,
    floorY: toY(BASIN_FLOOR_Y),
    rimY: toY(BASIN_RIM_Y),
    waterLevelY: toY(BASIN_WATER_Y),
    bounds: Object.freeze({
      minX: toX(BASIN_X0 + 2),
      maxX: toX(BASIN_X1 - 2),
      minZ: toZ(BASIN_Z0 + 2),
      maxZ: toZ(BASIN_Z1 - 2),
    }),
  }),
  tags: Object.freeze(['c10', 'rural_building', 'tool_shed', 'thatch_roof', 'slow_life']),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([A, B, C, D]),
  grade: GRADE,
  plate: PLATE_Y,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FL1_Y - GRADE) * VS).toFixed(4),
    +((PLATE_Y - FL1_Y) * VS).toFixed(4),
  ]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_cart_double_door',
      face: 'south',
      center: Object.freeze([toX((DOOR_X0 + DOOR_X1) * 0.5), 0, toZ(D)]),
      clearWidthM: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
      clearHeightM: +((DOOR_Y1 - GRADE) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_repair_porch_door',
      face: 'east',
      center: Object.freeze([toX(B), 0, toZ(92)]),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tool_barn',
      name: '农具整备通堂',
      kind: 'farm_tool_smithy_barn',
      floor: 0,
      floorY: 0,
      ceilingY: toY(FL1_Y),
    }),
    Object.freeze({
      id: 'upper_forage_hayloft',
      name: '干草谷物阁楼',
      kind: 'forage_hay_loft',
      floor: 1,
      floorY: toY(FL1_Y + 3),
      ceilingY: toY(PLATE_Y),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'barn_hayloft_stair',
      fromFloor: 0,
      toFloor: 1,
      treads: 16,
      start: Object.freeze({ x: toX(42), y: 0, z: toZ(96) }),
      end: Object.freeze({ x: toX(42), y: toY(FL1_Y + 2), z: toZ(58) }),
      widthM: +(16 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'wheelbarrow_bay', floor: 0, x: toX(124), y: 0, z: toZ(98), tag: 'wooden_wheelbarrow_bay' }),
    Object.freeze({ id: 'tool_sharpening_bench', floor: 0, x: toX(92), y: 0, z: toZ(38), tag: 'farm_tool_rack_bench' }),
    Object.freeze({ id: 'east_repair_anvil', floor: 0, x: toX(182), y: 0, z: toZ(76), tag: 'outdoor_repair_anvil' }),
    Object.freeze({ id: 'hay_bale_storage', floor: 1, x: toX(118), y: toY(FL1_Y + 3), z: toZ(56), tag: 'forage_hay_bales' }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'east_tool_mending_forge',
        kind: 'tool_repair_hearth_forge',
        floor: 0,
        continuousFlue: true,
        position: Object.freeze([toX(174), 0.5, toZ(45)]),
        flueBounds: Object.freeze({
          minX: toX(FLUE_X0),
          maxX: toX(FLUE_X1 + 1),
          minZ: toZ(FLUE_Z0),
          maxZ: toZ(FLUE_Z1 + 1),
          minY: toY(GRADE + 8),
          maxY: toY(CHIM_TOP_Y),
        }),
        flueTopY: toY(CHIM_TOP_Y),
      }),
    ]),
  }),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'west_rainwater_tool_trough',
      kind: 'bluestone_rainwater_trough',
      floorY: toY(BASIN_FLOOR_Y),
      rimY: toY(BASIN_RIM_Y),
      waterLevelY: toY(BASIN_WATER_Y),
      bounds: Object.freeze({
        minX: toX(BASIN_X0 + 2),
        maxX: toX(BASIN_X1 - 2),
        minZ: toZ(BASIN_Z0 + 2),
        maxZ: toZ(BASIN_Z1 - 2),
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  plinth: 0x55606e,
  wainscot: 0x6c7886,
  quoin: 0x83909e,
  cobble: 0x7b7870,
  cobbleAlt: 0x67655e,
  wall: 0xd8c6a4,
  wallUpper: 0xcfb993,
  timber: 0x4e301c,
  timberDark: 0x3b2314,
  plank: 0x825836,
  plankLight: 0x9b6b43,
  shutter: 0x6c4628,
  roof: 0xc6923c,
  roofAlt: 0xa37429,
  roofLight: 0xdaa851,
  ridgeCap: 0x7c541b,
  brick: 0x8c4d3b,
  hay: 0xdca840,
  hayDark: 0xb98526,
  sack: 0xc7b185,
  terracotta: 0xb55d38,
  iron: 0x2b313a,
  brass: 0xc8993c,
  lampGlow: 0xffd27a,
  emberGlow: 0xff7626,
  canvas: 0xb89f74,
  canvasTrim: 0x6b4a2b,
  moss: 0x4d7438,
});

function blockTone(base, x, y, z, amp = 0.055, sx = 8, sy = 6, sz = 8) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const h = (((bx * 374761393) ^ (by * 668265263) ^ (bz * 2147483647)) >>> 0) % 5;
  const delta = (h - 2) * (amp * 0.5);
  return shadeColorHex(base, 1 + delta);
}

function setVox(g, x, y, z, col, mat = null) {
  if (x < 0 || x >= GX || y < 0 || y >= GY || z < 0 || z >= GZ) return;
  g.set(x, y, z, col, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colOrFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(GX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(GY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(GZ - 1, Math.max(z0, z1));
  const isFn = typeof colOrFn === 'function';
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, isFn ? colOrFn(x, y, z) : colOrFn, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(GX - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(GY - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(GZ - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function stoneFn(base) {
  return paint('ashlar', base); // bluestone_farm_masonry
}

function plasterFn(base) {
  return paint('plaster', base); // mud_plaster_barn_wall
}

function timberFn(base) {
  return paint('timber', base); // heavy_cedar_timber
}

function thatchFn(x, y, z) {
  const course = Math.floor(y / 6);
  const base = course % 3 === 0 ? PAL.roofAlt : course % 3 === 1 ? PAL.roof : PAL.roofLight;
  return blockTone(base, x, y, z, 0.05, 10, 6, 10);
}

function cobbleFn(x, y, z) {
  const tx = Math.floor(x / 6);
  const tz = Math.floor(z / 6);
  const base = (tx + tz) % 2 === 0 ? PAL.cobble : PAL.cobbleAlt;
  return blockTone(base, x, y, z, 0.045, 6, 4, 6);
}

function plankFloorFn(x, y, z) {
  const strip = Math.floor(z / 6);
  const base = strip % 2 === 0 ? PAL.plank : PAL.plankLight;
  return blockTone(base, x, y, z, 0.04, 12, 4, 6);
}

function hayFn(x, y, z) {
  const band = Math.floor(y / 4);
  const base = band % 2 === 0 ? PAL.hay : PAL.hayDark;
  return blockTone(base, x, y, z, 0.05, 8, 4, 8);
}

const sPlinth = stoneFn(PAL.plinth, 10, 6, 10);
const sWainscot = stoneFn(PAL.wainscot, 8, 6, 8);
const sQuoin = stoneFn(PAL.quoin, 8, 6, 8);
const sBrick = stoneFn(PAL.brick, 8, 5, 8);
const sPlasterLow = plasterFn(PAL.wall);
const sPlasterHigh = plasterFn(PAL.wallUpper);
const sTimber = timberFn(PAL.timber);
const sTimberDark = timberFn(PAL.timberDark);
const sPlank = timberFn(PAL.plank);
const sShutter = timberFn(PAL.shutter);
const sMoss = stoneFn(PAL.moss, 6, 6, 6);

function buildFoundationAndAprons(g) {
  // Main barn hollow bluestone slope plinth (y = 0..GRADE-1)
  fillBox(g, A - 2, 0, C - 2, B + 2, GRADE - 1, D + 2, sPlinth);
  clearBox(g, A + 5, 3, C + 5, B - 5, GRADE - 3, D - 5);
  fillBox(g, A - 3, 0, C - 3, B + 3, 5, D + 3, sPlinth);
  clearBox(g, A + 5, 3, C + 5, B - 5, 5, D - 5);
  fillBox(g, A - 1, GRADE - 2, C - 1, B + 1, GRADE - 1, D + 1, sQuoin);
  // Interior compacted cobble & timber floor
  fillBox(g, A + WALL_T, GRADE - 2, C + WALL_T, B - WALL_T, GRADE - 1, D - WALL_T, cobbleFn);

  // South cart-bay apron & wide stone threshold ramp (x = 64..124, z = D+1..146)
  fillBox(g, 64, 0, D + 1, 124, GRADE - 1, 144, sPlinth);
  clearBox(g, 70, 3, D + 5, 118, GRADE - 3, 138);
  fillBox(g, 64, GRADE - 2, D + 1, 124, GRADE - 1, 144, cobbleFn);
  fillBox(g, 72, 0, 145, 116, GRADE - 4, 150, sWainscot);
  fillBox(g, 74, 0, 151, 114, GRADE - 8, 154, sPlinth);

  // East open lean-to tool-repair porch foundation
  fillBox(g, PORCH_X0, 0, PORCH_Z0, PORCH_X1, GRADE - 1, PORCH_Z1, sPlinth);
  clearBox(g, PORCH_X0 + 5, 3, PORCH_Z0 + 6, PORCH_X1 - 6, GRADE - 3, PORCH_Z1 - 6);
  fillBox(g, PORCH_X0, GRADE - 2, PORCH_Z0, PORCH_X1, GRADE - 1, PORCH_Z1, cobbleFn);

  // West rainwater trough & tool-rack yard plinth
  fillBox(g, 6, 0, 46, A - 1, GRADE - 1, 104, sPlinth);
  fillBox(g, 6, GRADE - 2, 46, A - 1, GRADE - 1, 104, cobbleFn);

  // North rear hayloft service pad & buttress footing
  fillBox(g, 60, 0, 10, 128, GRADE - 1, C - 1, sPlinth);
  fillBox(g, 60, GRADE - 2, 10, 128, GRADE - 1, C - 1, cobbleFn);
}

function buildBarnWindow(g, face, cx, y0, y1, halfW, glassList, opts = {}) {
  const { shutters = true, sillBrackets = true } = opts;
  const zOrX = face === 'south' ? D : face === 'north' ? C : face === 'west' ? A : B;
  const dir = face === 'south' || face === 'east' ? 1 : -1;

  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? D - WALL_T + 1 : C;
    const zOut = face === 'south' ? D : C + WALL_T - 1;
    clearBox(g, cx - halfW, y0, zIn, cx + halfW, y1, zOut);
    fillBox(g, cx - halfW - 2, y0 - 2, zOrX - (dir > 0 ? 1 : 0), cx + halfW + 2, y0 - 1, zOrX + dir * 2, sTimber);
    fillBox(g, cx - halfW - 2, y1 + 1, zOrX - (dir > 0 ? 1 : 0), cx + halfW + 2, y1 + 3, zOrX + dir * 2, sTimber);
    fillBox(g, cx - halfW - 2, y0, zOrX - (dir > 0 ? 1 : 0), cx - halfW - 1, y1, zOrX + dir, sTimber);
    fillBox(g, cx + halfW + 1, y0, zOrX - (dir > 0 ? 1 : 0), cx + halfW + 2, y1, zOrX + dir, sTimber);
    if (sillBrackets) {
      fillBox(g, cx - halfW, y0 - 5, zOrX + dir, cx - halfW + 1, y0 - 3, zOrX + dir * 2, sTimberDark);
      fillBox(g, cx + halfW - 1, y0 - 5, zOrX + dir, cx + halfW, y0 - 3, zOrX + dir * 2, sTimberDark);
    }
    const zMid = face === 'south' ? D - 2 : C + 2;
    fillBox(g, cx, y0, zMid, cx, y1, zMid, sTimberDark);
    const yMid = Math.floor((y0 + y1) / 2);
    fillBox(g, cx - halfW, yMid, zMid, cx + halfW, yMid, zMid, sTimberDark);

    if (shutters) {
      const shW = Math.max(4, Math.floor(halfW * 0.8));
      const zSh = zOrX + dir;
      fillBox(g, cx - halfW - 2 - shW, y0, zSh, cx - halfW - 3, y1, zSh + dir, sShutter);
      fillBox(g, cx + halfW + 3, y0, zSh, cx + halfW + 2 + shW, y1, zSh + dir, sShutter);
      for (const hy of [y0 + 3, y1 - 3]) {
        fillBox(g, cx - halfW - 2 - shW, hy, zSh + dir, cx - halfW - 3, hy, zSh + dir, PAL.iron, MAT_METAL);
        fillBox(g, cx + halfW + 3, hy, zSh + dir, cx + halfW + 2 + shW, hy, zSh + dir, PAL.iron, MAT_METAL);
      }
    }

    glassList.push({
      center: [toX(cx), toY((y0 + y1) * 0.5), toZ(zMid)],
      size: [+(halfW * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4), 0.04],
      normal: [0, 0, dir],
      tint: 0xdbe3d8,
      opacity: 0.4,
    });
  } else {
    const xIn = face === 'east' ? B - WALL_T + 1 : A;
    const xOut = face === 'east' ? B : A + WALL_T - 1;
    clearBox(g, xIn, y0, cx - halfW, xOut, y1, cx + halfW);
    fillBox(g, zOrX - (dir > 0 ? 1 : 0), y0 - 2, cx - halfW - 2, zOrX + dir * 2, y0 - 1, cx + halfW + 2, sTimber);
    fillBox(g, zOrX - (dir > 0 ? 1 : 0), y1 + 1, cx - halfW - 2, zOrX + dir * 2, y1 + 3, cx + halfW + 2, sTimber);
    fillBox(g, zOrX - (dir > 0 ? 1 : 0), y0, cx - halfW - 2, zOrX + dir, y1, cx - halfW - 1, sTimber);
    fillBox(g, zOrX - (dir > 0 ? 1 : 0), y0, cx + halfW + 1, zOrX + dir, y1, cx + halfW + 2, sTimber);
    if (sillBrackets) {
      fillBox(g, zOrX + dir, y0 - 5, cx - halfW, zOrX + dir * 2, y0 - 3, cx - halfW + 1, sTimberDark);
      fillBox(g, zOrX + dir, y0 - 5, cx + halfW - 1, zOrX + dir * 2, y0 - 3, cx + halfW, sTimberDark);
    }
    const xMid = face === 'east' ? B - 2 : A + 2;
    fillBox(g, xMid, y0, cx, xMid, y1, cx, sTimberDark);
    const yMid = Math.floor((y0 + y1) / 2);
    fillBox(g, xMid, yMid, cx - halfW, xMid, yMid, cx + halfW, sTimberDark);

    if (shutters) {
      const shW = Math.max(4, Math.floor(halfW * 0.8));
      const xSh = zOrX + dir;
      fillBox(g, xSh, y0, cx - halfW - 2 - shW, xSh + dir, y1, cx - halfW - 3, sShutter);
      fillBox(g, xSh, y0, cx + halfW + 3, xSh + dir, y1, cx + halfW + 2 + shW, sShutter);
      for (const hy of [y0 + 3, y1 - 3]) {
        fillBox(g, xSh + dir, hy, cx - halfW - 2 - shW, xSh + dir, hy, cx - halfW - 3, PAL.iron, MAT_METAL);
        fillBox(g, xSh + dir, hy, cx + halfW + 3, xSh + dir, hy, cx + halfW + 2 + shW, PAL.iron, MAT_METAL);
      }
    }

    glassList.push({
      center: [toX(xMid), toY((y0 + y1) * 0.5), toZ(cx)],
      size: [0.04, +((y1 - y0) * VS).toFixed(4), +(halfW * 2 * VS).toFixed(4)],
      normal: [dir, 0, 0],
      tint: 0xdbe3d8,
      opacity: 0.4,
    });
  }
}

function buildMainTimberBarnWalls(g, glassList) {
  const wainscotTop = GRADE + 16; // y = 32
  // 4 outer walls: bluestone wainscot + warm mud-plaster upper courses
  fillBox(g, A, GRADE, D - WALL_T + 1, B, wainscotTop, D, sWainscot);
  fillBox(g, A, wainscotTop + 1, D - WALL_T + 1, B, FL1_Y, D, sPlasterLow);
  fillBox(g, A, FL1_Y + 1, D - WALL_T + 1, B, PLATE_Y, D, sPlasterHigh);

  fillBox(g, A, GRADE, C, B, wainscotTop, C + WALL_T - 1, sWainscot);
  fillBox(g, A, wainscotTop + 1, C, B, FL1_Y, C + WALL_T - 1, sPlasterLow);
  fillBox(g, A, FL1_Y + 1, C, B, PLATE_Y, C + WALL_T - 1, sPlasterHigh);

  fillBox(g, A, GRADE, C, A + WALL_T - 1, wainscotTop, D, sWainscot);
  fillBox(g, A, wainscotTop + 1, C, A + WALL_T - 1, FL1_Y, D, sPlasterLow);
  fillBox(g, A, FL1_Y + 1, C, A + WALL_T - 1, PLATE_Y, D, sPlasterHigh);

  fillBox(g, B - WALL_T + 1, GRADE, C, B, wainscotTop, D, sWainscot);
  fillBox(g, B - WALL_T + 1, wainscotTop + 1, C, B, FL1_Y, D, sPlasterLow);
  fillBox(g, B - WALL_T + 1, FL1_Y + 1, C, B, PLATE_Y, D, sPlasterHigh);

  // Dressed bluestone corner quoins
  const corners = [
    [A, C, -1, -1],
    [B, C, 1, -1],
    [A, D, -1, 1],
    [B, D, 1, 1],
  ];
  for (const [cx, cz, dx, dz] of corners) {
    for (let y = GRADE; y <= FL1_Y; y += 6) {
      const longX = ((y - GRADE) / 6) % 2 === 0;
      const lenX = longX ? 7 : 4;
      const lenZ = longX ? 4 : 7;
      const x0 = dx < 0 ? cx - 2 : cx - lenX + 2;
      const x1 = dx < 0 ? cx + lenX - 2 : cx + 2;
      const z0 = dz < 0 ? cz - 2 : cz - lenZ + 2;
      const z1 = dz < 0 ? cz + lenZ - 2 : cz + 2;
      fillBox(g, x0, y, z0, x1, Math.min(FL1_Y, y + 4), z1, sQuoin);
    }
  }

  // Four-sided ArchitecturalRelief bluestone stepped pilasters & south cart-bay relieving arch
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [DOOR_X0 - 4, DOOR_X1 + 4]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FL1_Y - 2, half: 2, stone: sQuoin, trim: sWainscot });
  }
  for (const px of [A + 34, B - 34]) {
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FL1_Y - 2, half: 2, stone: sQuoin, trim: sWainscot });
  }
  steppedPier(leftStamp, { center: 75, base: GRADE, spring: FL1_Y - 2, half: 2, stone: sQuoin, trim: sWainscot });
  steppedPier(rightStamp, { center: 56, base: GRADE, spring: FL1_Y - 2, half: 2, stone: sQuoin, trim: sWainscot });
  archRing(frontStamp, {
    center: Math.floor((DOOR_X0 + DOOR_X1) * 0.5),
    spring: DOOR_Y1 + 2,
    radius: 14,
    thickness: 2,
    depth: 2,
    stone: sQuoin,
    joint: sTimberDark,
  });

  // Projecting horizontal belt courses (stone drip ledge + heavy cedar floor/eave beams)
  for (const by of [wainscotTop, FL1_Y, PLATE_Y - 2]) {
    const col = by === wainscotTop ? sQuoin : sTimber;
    const thick = by === FL1_Y ? 3 : 2;
    fillBox(g, A - 2, by, C - 2, B + 2, by + thick - 1, C, col);
    fillBox(g, A - 2, by, D, B + 2, by + thick - 1, D + 2, col);
    fillBox(g, A - 2, by, C - 2, A, by + thick - 1, D + 2, col);
    fillBox(g, B, by, C - 2, B + 2, by + thick - 1, D + 2, col);
  }

  // Timber corbel brackets under second-story belt course
  for (let x = A + 12; x <= B - 12; x += 14) {
    fillBox(g, x - 1, FL1_Y - 4, D + 1, x + 1, FL1_Y - 1, D + 3, sTimberDark);
    fillBox(g, x - 1, FL1_Y - 4, C - 3, x + 1, FL1_Y - 1, C - 1, sTimberDark);
  }
  for (let z = C + 12; z <= D - 12; z += 14) {
    fillBox(g, A - 3, FL1_Y - 4, z - 1, A - 1, FL1_Y - 1, z + 1, sTimberDark);
    fillBox(g, B + 1, FL1_Y - 4, z - 1, B + 3, FL1_Y - 1, z + 1, sTimberDark);
  }

  // Heavy half-timber vertical studs + recessed plaster bays + diagonal barn braces
  const xStuds = [A + 2, A + 26, A + 50, A + 94, A + 118, B - 2];
  for (const sx of xStuds) {
    fillBox(g, sx - 1, wainscotTop + 1, D - 1, sx + 1, PLATE_Y - 1, D + 1, sTimber);
    fillBox(g, sx - 1, wainscotTop + 1, C - 1, sx + 1, PLATE_Y - 1, C + 1, sTimber);
  }
  for (let i = 0; i < xStuds.length - 1; i += 1) {
    const x0 = xStuds[i] + 2;
    const x1 = xStuds[i + 1] - 2;
    if (x1 - x0 < 12) continue;
    clearBox(g, x0 + 1, FL1_Y + 4, D, x1 - 1, PLATE_Y - 4, D);
    clearBox(g, x0 + 1, FL1_Y + 4, C, x1 - 1, PLATE_Y - 4, C);
    for (let k = 0; k < 8; k += 1) {
      setVox(g, x0 + k, PLATE_Y - 3 - k, D, PAL.timber);
      setVox(g, x1 - k, PLATE_Y - 3 - k, D, PAL.timber);
      setVox(g, x0 + k, PLATE_Y - 3 - k, C, PAL.timber);
      setVox(g, x1 - k, PLATE_Y - 3 - k, C, PAL.timber);
    }
  }

  const zStuds = [C + 2, C + 28, C + 54, C + 80, D - 2];
  for (const sz of zStuds) {
    fillBox(g, A - 1, wainscotTop + 1, sz - 1, A + 1, PLATE_Y - 1, sz + 1, sTimber);
    fillBox(g, B - 1, wainscotTop + 1, sz - 1, B + 1, PLATE_Y - 1, sz + 1, sTimber);
  }
  for (let i = 0; i < zStuds.length - 1; i += 1) {
    const z0 = zStuds[i] + 2;
    const z1 = zStuds[i + 1] - 2;
    clearBox(g, A, FL1_Y + 4, z0 + 1, A, PLATE_Y - 4, z1 - 1);
    clearBox(g, B, FL1_Y + 4, z0 + 1, B, PLATE_Y - 4, z1 - 1);
    for (let k = 0; k < 8; k += 1) {
      setVox(g, A, PLATE_Y - 3 - k, z0 + k, PAL.timber);
      setVox(g, A, PLATE_Y - 3 - k, z1 - k, PAL.timber);
      setVox(g, B, PLATE_Y - 3 - k, z0 + k, PAL.timber);
      setVox(g, B, PLATE_Y - 3 - k, z1 - k, PAL.timber);
    }
  }

  // Wide open South cart-bay double doorway
  clearBox(g, DOOR_X0, GRADE, D - WALL_T + 1, DOOR_X1, DOOR_Y1, D + 1);
  fillBox(g, DOOR_X0 - 3, GRADE, D - 1, DOOR_X0 - 1, DOOR_Y1 + 2, D + 2, sTimberDark);
  fillBox(g, DOOR_X1 + 1, GRADE, D - 1, DOOR_X1 + 3, DOOR_Y1 + 2, D + 2, sTimberDark);
  fillBox(g, DOOR_X0 - 4, DOOR_Y1 + 1, D - 1, DOOR_X1 + 4, DOOR_Y1 + 4, D + 2, sTimberDark);
  // Twin plank barn doors swung open outward against south wall
  fillBox(g, DOOR_X0 - 16, GRADE + 1, D + 1, DOOR_X0 - 4, DOOR_Y1, D + 3, sPlank);
  fillBox(g, DOOR_X1 + 4, GRADE + 1, D + 1, DOOR_X1 + 16, DOOR_Y1, D + 3, sPlank);
  for (const hy of [GRADE + 10, DOOR_Y1 - 10]) {
    fillBox(g, DOOR_X0 - 15, hy, D + 3, DOOR_X0 - 4, hy + 1, D + 3, PAL.iron, MAT_METAL);
    fillBox(g, DOOR_X1 + 4, hy, D + 3, DOOR_X1 + 15, hy + 1, D + 3, PAL.iron, MAT_METAL);
  }

  // East side passage door into tool-repair porch
  clearBox(g, B - WALL_T + 1, GRADE, 80, B + 1, GRADE + 38, 104);
  fillBox(g, B - 1, GRADE, 78, B + 2, GRADE + 40, 79, sTimberDark);
  fillBox(g, B - 1, GRADE, 105, B + 2, GRADE + 40, 106, sTimberDark);
  fillBox(g, B - 1, GRADE + 39, 77, B + 2, GRADE + 41, 107, sTimberDark);

  // Recessed shuttered windows across all 4 facades
  buildBarnWindow(g, 'south', 46, GRADE + 20, GRADE + 38, 6, glassList);
  buildBarnWindow(g, 'south', 142, GRADE + 20, GRADE + 38, 6, glassList);
  buildBarnWindow(g, 'south', 46, FL1_Y + 12, FL1_Y + 30, 6, glassList);
  buildBarnWindow(g, 'south', 94, FL1_Y + 14, FL1_Y + 34, 8, glassList);
  buildBarnWindow(g, 'south', 142, FL1_Y + 12, FL1_Y + 30, 6, glassList);

  buildBarnWindow(g, 'north', 48, GRADE + 20, GRADE + 38, 7, glassList);
  buildBarnWindow(g, 'north', 94, GRADE + 20, GRADE + 38, 7, glassList);
  buildBarnWindow(g, 'north', 140, GRADE + 20, GRADE + 38, 7, glassList);
  buildBarnWindow(g, 'north', 48, FL1_Y + 12, FL1_Y + 30, 6, glassList);
  buildBarnWindow(g, 'north', 140, FL1_Y + 12, FL1_Y + 30, 6, glassList);

  buildBarnWindow(g, 'west', 40, GRADE + 20, GRADE + 38, 6, glassList);
  buildBarnWindow(g, 'west', 110, GRADE + 20, GRADE + 38, 6, glassList);
  buildBarnWindow(g, 'west', 40, FL1_Y + 12, FL1_Y + 30, 6, glassList);
  buildBarnWindow(g, 'west', 75, FL1_Y + 12, FL1_Y + 30, 7, glassList);
  buildBarnWindow(g, 'west', 110, FL1_Y + 12, FL1_Y + 30, 6, glassList);

  buildBarnWindow(g, 'east', 44, FL1_Y + 12, FL1_Y + 30, 6, glassList);
  buildBarnWindow(g, 'east', 76, FL1_Y + 12, FL1_Y + 30, 7, glassList);
  buildBarnWindow(g, 'east', 108, FL1_Y + 12, FL1_Y + 30, 6, glassList);
}

function buildThatchedRoofAndDormers(g, glassList) {
  const over = 7;
  const rx0 = A - over;
  const rx1 = B + over;
  const rz0 = C - over;
  const rz1 = D + over;
  const halfZ = (rz1 - rz0) * 0.5;
  const zCenter = (rz0 + rz1) * 0.5;
  const rise = RIDGE_Y - PLATE_Y;

  for (let y = PLATE_Y - 2; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE_Y) / rise);
    const insetZ = Math.round(t * (halfZ - 3));
    const insetX = Math.round(t * 26);
    const xa = rx0 + insetX;
    const xb = rx1 - insetX;
    const za = rz0 + insetZ;
    const zb = rz1 - insetZ;
    if (xa >= xb || za >= zb) break;

    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        const isEdge = z <= za + 4 || z >= zb - 4 || x <= xa + 4 || x >= xb - 4 || y >= RIDGE_Y - 3;
        if (!isEdge) continue;
        const dxNorm = Math.abs((x - (A + B) * 0.5) / ((B - A) * 0.5));
        const sagDrop = y > PLATE_Y + 4 && y < RIDGE_Y - 2 ? Math.round((1 - dxNorm * dxNorm) * 2) : 0;
        setVox(g, x, y - sagDrop, z, thatchFn(x, y, z));
      }
    }
  }

  // Heavy thatched ridge pole & brass crossed finial tie-pegs
  const ridgeX0 = rx0 + 24;
  const ridgeX1 = rx1 - 24;
  fillBox(g, ridgeX0, RIDGE_Y - 2, Math.round(zCenter) - 3, ridgeX1, RIDGE_Y + 2, Math.round(zCenter) + 3, timberFn(PAL.ridgeCap));
  for (let rx = ridgeX0 + 6; rx <= ridgeX1 - 6; rx += 16) {
    fillBox(g, rx, RIDGE_Y + 1, Math.round(zCenter) - 4, rx + 2, RIDGE_Y + 5, Math.round(zCenter) + 4, PAL.brass, MAT_METAL);
  }

  // Exposed cedar rafter tails under overhanging thatch eaves
  for (let x = A - 2; x <= B + 2; x += 10) {
    fillBox(g, x, PLATE_Y - 4, D + 1, x + 1, PLATE_Y - 2, D + over - 1, sTimberDark);
    fillBox(g, x, PLATE_Y - 4, C - over + 1, x + 1, PLATE_Y - 2, C - 1, sTimberDark);
  }

  // South & North hayloft dormers
  const dormers = [
    { cx: 94, zFront: D - 2, zBack: D - 20, dir: 1 },
    { cx: 94, zFront: C + 2, zBack: C + 20, dir: -1 },
  ];
  for (const dm of dormers) {
    const dx0 = dm.cx - 12;
    const dx1 = dm.cx + 12;
    const dy0 = PLATE_Y + 4;
    const dy1 = PLATE_Y + 22;
    const zMin = Math.min(dm.zFront, dm.zBack);
    const zMax = Math.max(dm.zFront, dm.zBack);
    fillBox(g, dx0, dy0, zMin, dx1, dy1, zMax, sPlasterHigh);
    clearBox(g, dx0 + 3, dy0 + 2, zMin + (dm.dir > 0 ? 0 : 3), dx1 - 3, dy1 - 3, zMax - (dm.dir > 0 ? 3 : 0));
    clearBox(g, dm.cx - 6, dy0 + 3, dm.zFront - 2, dm.cx + 6, dy1 - 4, dm.zFront + 2);
    fillBox(g, dm.cx - 7, dy0 + 2, dm.zFront, dm.cx + 7, dy0 + 2, dm.zFront + dm.dir, sTimber);
    fillBox(g, dm.cx - 7, dy0 + 2, dm.zFront, dm.cx - 7, dy1 - 3, dm.zFront + dm.dir, sTimber);
    fillBox(g, dm.cx + 7, dy0 + 2, dm.zFront, dm.cx + 7, dy1 - 3, dm.zFront + dm.dir, sTimber);
    fillBox(g, dm.cx, dy0 + 3, dm.zFront, dm.cx, dy1 - 4, dm.zFront, sTimberDark);
    for (let k = 0; k <= 9; k += 1) {
      fillBox(g, dx0 - 3 + k, dy1 + k, zMin - 2, dx1 + 3 - k, dy1 + k + 1, zMax + 2, thatchFn);
    }
    glassList.push({
      center: [toX(dm.cx), toY((dy0 + 3 + dy1 - 4) * 0.5), toZ(dm.zFront)],
      size: [+(12 * VS).toFixed(4), +(11 * VS).toFixed(4), 0.04],
      normal: [0, 0, dm.dir],
      tint: 0xdbe3d8,
      opacity: 0.4,
    });
  }
}

function buildSouthPorchAndProps(g, clothList) {
  // Overhanging South cart-bay thatch porch hood (x = 66..122, z = D+1..145)
  const pyTop = GRADE + 44;
  for (const px of [68, 120]) {
    fillBox(g, px - 1, GRADE, 140, px + 1, GRADE + 5, 142, sQuoin);
    fillBox(g, px - 1, GRADE + 6, 140, px + 1, pyTop, 142, sTimber);
    for (let k = 0; k < 5; k += 1) {
      setVox(g, px, pyTop - 5 + k, 139 - k, PAL.timberDark);
    }
  }
  fillBox(g, 66, pyTop, 139, 122, pyTop + 3, 143, sTimberDark);
  for (let z = D + 1; z <= 147; z += 1) {
    const drop = Math.floor((z - D) / 3);
    fillBox(g, 64, pyTop + 11 - drop, z, 124, pyTop + 14 - drop, z, thatchFn);
  }

  // Hanging wrought-iron stable lantern at South porch west post
  fillBox(g, 60, pyTop - 2, 141, 67, pyTop - 1, 141, PAL.iron, MAT_METAL);
  fillBox(g, 61, pyTop - 9, 140, 64, pyTop - 4, 142, PAL.iron, MAT_METAL);
  fillBox(g, 62, pyTop - 8, 141, 63, pyTop - 5, 141, PAL.lampGlow, MAT_LAMP);

  // Canvas sunshade valance on south porch beam (pin: 'top')
  clothList.push(
    {
      id: 'south_porch_sunshade_west',
      origin: [toX(74), toY(pyTop - 1), toZ(143.5)],
      width: 0.85,
      height: 0.4,
      color: PAL.canvas,
      accentColor: PAL.canvasTrim,
      pin: 'top',
    },
    {
      id: 'south_porch_sunshade_east',
      origin: [toX(114), toY(pyTop - 1), toZ(143.5)],
      width: 0.85,
      height: 0.4,
      color: PAL.canvas,
      accentColor: PAL.canvasTrim,
      pin: 'top',
    },
  );
}

function buildEastRepairPorchAndForge(g, clothList) {
  // Heavy cedar posts supporting East open lean-to tool-repair porch
  const eaveY = GRADE + 44;
  for (const pz of [32, 76, 118]) {
    fillBox(g, 193, GRADE, pz - 2, 196, GRADE + 5, pz + 2, sQuoin);
    fillBox(g, 194, GRADE + 6, pz - 1, 196, eaveY, pz + 1, sTimber);
    for (let k = 0; k < 6; k += 1) {
      setVox(g, 193 - k, eaveY - 6 + k, pz, PAL.timberDark);
    }
  }
  fillBox(g, 193, eaveY, 30, 196, eaveY + 3, 120, sTimberDark);

  // Sloped thatched lean-to roof over East porch (x = B+1..199, z = 27..123)
  for (let dx = 0; dx <= 32; dx += 1) {
    const ry = GRADE + 58 - Math.floor(dx * 0.45);
    fillBox(g, B + 1 + dx, ry, 27, B + 1 + dx, ry + 3, 123, thatchFn);
  }

  // Compact bluestone & brick tool-mending hearth forge (x = FORGE_X0..FORGE_X1, z = FORGE_Z0..FORGE_Z1)
  fillBox(g, FORGE_X0, GRADE, FORGE_Z0, FORGE_X1, GRADE + 12, FORGE_Z1, sWainscot);
  fillBox(g, FORGE_X0 + 1, GRADE + 13, FORGE_Z0 + 2, FORGE_X1 - 1, GRADE + 26, FORGE_Z1 - 2, sBrick);
  // Chimney hood & tapered brick stack rising clear above lean-to roof to CHIM_TOP_Y
  fillBox(g, FORGE_X0 + 1, GRADE + 27, FORGE_Z0 + 3, FORGE_X1 - 1, CHIM_TOP_Y, FORGE_Z1 - 3, sBrick);
  fillBox(g, FORGE_X0, CHIM_TOP_Y - 4, FORGE_Z0 + 2, FORGE_X1, CHIM_TOP_Y - 2, FORGE_Z1 - 2, sQuoin);
  fillBox(g, FORGE_X0, CHIM_TOP_Y - 1, FORGE_Z0 + 2, FORGE_X1, CHIM_TOP_Y, FORGE_Z1 - 2, sBrick);
  // Open firebox front facing East (+X) + glowing ember bed
  clearBox(g, FLUE_X0, GRADE + 8, FORGE_Z0 + 5, FORGE_X1 + 2, GRADE + 20, FORGE_Z1 - 5);
  fillBox(g, FLUE_X0 + 1, GRADE + 8, FORGE_Z0 + 6, FORGE_X1 - 1, GRADE + 9, FORGE_Z1 - 6, PAL.emberGlow, MAT_LAMP);
  // CRITICAL: True continuous unobstructed vertical hollow through-flue straight out chimney crown
  clearBox(g, FLUE_X0, GRADE + 10, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // Heavy oak-stump blacksmith anvil for sharpening hoes & ploughshares
  fillBox(g, 180, GRADE, 72, 188, GRADE + 10, 80, sTimber);
  fillBox(g, 178, GRADE + 11, 71, 190, GRADE + 16, 81, PAL.iron, MAT_METAL);
  fillBox(g, 190, GRADE + 13, 74, 194, GRADE + 15, 78, PAL.iron, MAT_METAL);

  // Hanging burlap pennant on SE porch post (pin: 'left')
  clothList.push({
    id: 'east_porch_work_pennant',
    origin: [toX(196.5), toY(eaveY - 4), toZ(118)],
    width: 0.68,
    height: 0.44,
    color: PAL.canvas,
    accentColor: PAL.terracotta,
    pin: 'left',
  });
}

function buildWestRainwaterBasinAndNorthHoist(g, clothList) {
  // West dry-masonry carved bluestone rainwater tool-washing trough (ZERO baked water voxels)
  fillBox(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, sWainscot);
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 3, BASIN_Z1 - 2);
  // Moulded bluestone rim coping
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, sQuoin);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, sQuoin);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, sQuoin);
  fillBox(g, BASIN_X1, BASIN_RIM_Y - 1, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, sQuoin);

  // Timber rainwater downspout trough from eaves to west stone trough
  fillBox(g, 15, GRADE + 20, 72, 22, GRADE + 22, 76, sPlank);
  fillBox(g, 15, GRADE + 22, 72, 16, GRADE + 44, 76, sTimber);

  // Overhanging West thatched tool-rack hood (x = 9..A-1, z = 50..98)
  for (let dx = 0; dx <= 12; dx += 1) {
    const ry = FL1_Y - 6 + Math.floor(dx / 2);
    fillBox(g, 9 + dx, ry, 50, 9 + dx, ry + 2, 98, thatchFn);
  }
  // Wall-mounted forged-iron hoes, sickles & scythes hanging under West hood
  fillBox(g, A - 2, GRADE + 34, 56, A - 1, GRADE + 35, 92, sTimberDark);
  for (const tz of [60, 70, 80, 88]) {
    fillBox(g, A - 2, GRADE + 16, tz, A - 2, GRADE + 34, tz + 1, sPlank);
    fillBox(g, A - 4, GRADE + 16, tz - 1, A - 1, GRADE + 18, tz + 2, PAL.iron, MAT_METAL);
  }

  // North Rear Hayloft Hoist Gable Beam, Forged-Iron Pulley Hook & Loading Double-Door
  const hx = 94;
  // Twin bluestone rear buttresses framing the service pad
  fillBox(g, 64, GRADE, 14, 72, FL1_Y + 8, C - 1, sQuoin);
  fillBox(g, 116, GRADE, 14, 124, FL1_Y + 8, C - 1, sQuoin);
  // Hayloft loading plank double-doors on upper North wall
  fillBox(g, hx - 12, FL1_Y + 4, C - 2, hx + 12, FL1_Y + 34, C, sShutter);
  fillBox(g, hx - 13, FL1_Y + 3, C - 2, hx + 13, FL1_Y + 5, C + 1, sTimberDark);
  fillBox(g, hx - 13, FL1_Y + 33, C - 2, hx + 13, FL1_Y + 35, C + 1, sTimberDark);
  // Protruding oak hoist beam & iron pulley chain
  fillBox(g, hx - 2, PLATE_Y - 8, 8, hx + 2, PLATE_Y - 4, C + 2, sTimberDark);
  fillBox(g, hx - 1, FL1_Y + 14, 10, hx + 1, PLATE_Y - 8, 12, PAL.iron, MAT_METAL);
  fillBox(g, hx - 3, FL1_Y + 11, 9, hx + 3, FL1_Y + 14, 13, PAL.iron, MAT_METAL);

  // Rear grain-sack lean-to shelf & hanging burlap cloth (pin: 'top')
  fillBox(g, 74, GRADE, 13, 114, GRADE + 8, 20, sPlank);
  fillBox(g, 80, GRADE + 9, 14, 88, GRADE + 16, 19, stoneFn(PAL.sack, 6, 4, 6));
  fillBox(g, 98, GRADE + 9, 14, 106, GRADE + 16, 19, stoneFn(PAL.sack, 6, 4, 6));
  clothList.push({
    id: 'north_hoist_awning_cloth',
    origin: [toX(hx), toY(PLATE_Y - 9), toZ(13)],
    width: 0.78,
    height: 0.42,
    color: PAL.canvas,
    accentColor: PAL.canvasTrim,
    pin: 'top',
  });

  // Ground moss tufts along bluestone foundation corners
  for (const [mx, mz] of [[A - 3, C - 3], [A - 3, D + 2], [B + 2, C - 3]]) {
    fillBox(g, mx, GRADE, mz, mx + 3, GRADE + 2, mz + 3, sMoss);
  }
}

function buildWalkableInteriorAndHayloft(g) {
  // Upper forage hayloft timber floor deck with stairwell cutout on SW side
  fillBox(g, A + WALL_T, FL1_Y, C + WALL_T, B - WALL_T, FL1_Y + 2, D - WALL_T, plankFloorFn);
  clearBox(g, 32, FL1_Y, 56, 52, FL1_Y + 3, 98);

  // Solid cedar staircase climbing to hayloft
  const treads = 16;
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE + Math.round(((i + 1) * (FL1_Y + 2 - GRADE)) / treads);
    const tz0 = 94 - i * 2;
    fillBox(g, 34, ty - 2, tz0, 50, ty, tz0 + 2, sPlank);
  }
  fillBox(g, 52, FL1_Y + 3, 56, 53, FL1_Y + 15, 98, sTimber);
  fillBox(g, 32, FL1_Y + 3, 97, 53, FL1_Y + 15, 98, sTimber);

  // Ground floor: wooden wheelbarrow parked near east-south bay (x = 116..134, z = 92..106)
  fillBox(g, 120, GRADE + 4, 94, 132, GRADE + 11, 104, sPlank);
  clearBox(g, 122, GRADE + 6, 96, 130, GRADE + 11, 102);
  fillBox(g, 114, GRADE + 6, 95, 120, GRADE + 7, 96, sTimber);
  fillBox(g, 114, GRADE + 6, 102, 120, GRADE + 7, 103, sTimber);
  fillBox(g, 132, GRADE, 98, 136, GRADE + 7, 100, PAL.iron, MAT_METAL);

  // Ground floor: plump burlap seed sacks & sharpening workbench along North interior wall
  fillBox(g, 74, GRADE, 30, 112, GRADE + 12, 42, sPlank);
  fillBox(g, 126, GRADE, 32, 138, GRADE + 11, 44, stoneFn(PAL.sack, 6, 4, 6));
  fillBox(g, 140, GRADE, 32, 152, GRADE + 9, 44, stoneFn(PAL.sack, 6, 4, 6));

  // Warm interior hanging iron barn lantern
  fillBox(g, 93, FL1_Y - 12, 74, 95, FL1_Y - 1, 76, PAL.iron, MAT_METAL);
  fillBox(g, 91, FL1_Y - 15, 72, 97, FL1_Y - 11, 78, PAL.iron, MAT_METAL);
  fillBox(g, 92, FL1_Y - 14, 73, 96, FL1_Y - 12, 77, PAL.lampGlow, MAT_LAMP);

  // Upper hayloft: stacked golden hay bales
  fillBox(g, 104, FL1_Y + 3, 34, 148, FL1_Y + 18, 66, hayFn);
  fillBox(g, 112, FL1_Y + 19, 38, 142, FL1_Y + 29, 58, hayFn);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(GX, GY, GZ, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndAprons(g);
  buildMainTimberBarnWalls(g, glassPanes);
  buildThatchedRoofAndDormers(g, glassPanes);
  buildSouthPorchAndProps(g, clothParts);
  buildEastRepairPorchAndForge(g, clothParts);
  buildWestRainwaterBasinAndNorthHoist(g, clothParts);
  buildWalkableInteriorAndHayloft(g);

  // Assign canonical semantic materials to slot-1 voxels (zero geometry/RGB change)
  if (g?.cells && g._matIndexByKey && Array.isArray(g.materialKeys)) {
    const _pal = [
      [0x55606e, 'stone'], [0x6c7886, 'ashlar'], [0x83909e, 'ashlar'], [0x7b7870, 'stone'], [0x67655e, 'stone'],
      [0xd8c6a4, 'plaster'], [0xcfb993, 'plaster'],
      [0x4e301c, 'timber'], [0x3b2314, 'timber'], [0x825836, 'timber'], [0x9b6b43, 'timber'], [0x6c4628, 'timber'],
      [0xc6923c, 'thatch'], [0xa37429, 'thatch'], [0xdaa851, 'thatch'], [0x7c541b, 'thatch'], [0xdca840, 'thatch'], [0xb98526, 'thatch'],
      [0x8c4d3b, 'tile'], [0xb55d38, 'tile'],
      [0xc7b185, 'fabric'], [0xb89f74, 'fabric'],
      [0x2b313a, 'iron'], [0xc8993c, 'brass'],
      [0xffd27a, 'emissive_rune'], [0xff7626, 'emissive_rune'],
      [0x4d7438, 'foliage'],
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
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts: Object.freeze([]),
  });

  // Direct buffer Y-shift and bounds sync for LOD0 & LOD1 zero-drift foundation alignment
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
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.glassPanes = Object.freeze(glassPanes);
  h.clothParts = Object.freeze(clothParts);
  h.kineticParts = Object.freeze([]);
  h.kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'north_hayloft_hoist_pulley',
      kind: 'pulley_hook_sway',
      pivot: Object.freeze([toX(94), toY(PLATE_Y - 6), toZ(11)]),
      axis: 'x',
      amplitudeRad: 0.05,
    }),
    Object.freeze({
      id: 'east_forge_chimney_smoke',
      kind: 'smoke_vent',
      position: Object.freeze([toX(174), toY(CHIM_TOP_Y + 1), toZ(45)]),
    }),
  ]);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-1.0912,"y":0.9,"z":0.1487},"yaw":3.1416},"contactLocal":{"position":{"x":-1.0912,"y":0.9,"z":-0.5513},"yaw":3.1416},"exitLocal":{"position":{"x":-1.0912,"y":0.9,"z":0.1487},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.2731,"y":0,"z":-0.1269},"yaw":3.1416},"contactLocal":{"position":{"x":1.2731,"y":0,"z":-0.8269},"yaw":3.1416},"exitLocal":{"position":{"x":1.2731,"y":0,"z":-0.1269},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.2438},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.3938},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.2438},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4438]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-1.0912,0.9,-0.5513]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.2731,0,-0.8269],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.3938]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.925,10.55,9.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.5802,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.2116,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.5802,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.2116,"z":0,"hx":2.3959,"hz":3.4913,"floorY":0,"ceiling":3.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.4359,"z":0,"hx":2.1716,"hz":3.4913,"floorY":0,"ceiling":3.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.2116,"z":0,"hx":2.3959,"hz":3.4913,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.4359,"z":0,"hx":2.1716,"hz":3.4913,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.0136,0,0],[1.3501,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.0136,3.25,0],[1.3501,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.2116,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.4359,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.2116,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.4359,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.5802,"z":0,"hx":2.0273,"hz":3.4913,"floorY":0,"ceiling":3.1},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0673,"z":0,"hx":2.5402,"hz":3.4913,"floorY":0,"ceiling":3.1},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.5802,"z":0,"hx":2.0273,"hz":3.4913,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.0673,"z":0,"hx":2.5402,"hz":3.4913,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.5666,0,0],[0.7972,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.5666,3.25,0],[0.7972,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.5802,0,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0673,0,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.5802,3.25,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.0673,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c10_frm_tool_thatch_shed_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c10_frm_tool_thatch_shed_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
