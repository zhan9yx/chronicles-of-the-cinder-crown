/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/la31_gh_bld_coral_arcade_customs_house.js
 * LA31 Seat 8 / 10: c3_gh_bld_coral_arcade_customs_house
 * Greyharbor Coral-Stone Arcade Maritime Customs House (珊瑚拱廊港务税关署 / 灰港珊瑚白石拱廊海贸税关)
 *
 * Voxel V3 Mastercraft standalone module (1/16m = 0.0625m):
 * - Deep hollow coastal seawall caisson plinth (-1.0m below grade, zero-drift LOD0/LOD1
 *   Y-alignment) with weathered basalt base and warm coral-limestone coping
 * - L-wing coral-limestone customs hall featuring a recessed SW harbor-charter loggia,
 *   a projecting SE double-arch sun-shaded coral arcade supporting a 2nd-floor harbor-view
 *   balustrade terrace, and verdigris-glazed tile stringcourses
 * - Sea-blue glazed-tile hipped roof crowned on the NE corner by a tall brass-dial harbor
 *   customs clock and signal-bell tower with gilded weathervane finial
 * - East cargo-weighing quay apron with a cantilevered teak-and-bronze steelyard cargo
 *   scale jib and a dry-masonry cargo quarantine stone basin (zero baked water voxels)
 * - West duty-officer warming hearth with a continuous unobstructed vertical hollow
 *   through-flue rising straight out the verdigris-trimmed stone chimney crown
 * - Walkable two-story interior with teak tariff counter, bronze ledger scales, spice
 *   crates, teak staircase, and upper maritime chart archive hall
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic material surface alignment: docs/architecture_research/semantic_material_table.json

export const entryId = 'c3_gh_bld_coral_arcade_customs_house';

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.0m solid coastal seawall foundation skirt
const ORIGIN_Y = -(GRADE * VS); // -1.0m

const GX = 192;
const GY = 186;
const GZ = 168;

const HALF_X = GX * 0.5;
const HALF_Z = GZ * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main customs house footprint (148 x 106 vox = 9.25m x 6.625m)
const A = 18;
const B = 166;
const C = 18;
const D = 124;
const WALL_T = 5;
const FL1_Y = GRADE + 50; // y = 66 (+3.125m)
const PLATE_Y = 112; // roof eaves plate (+6.0m)
const RIDGE_Y = 144; // sea-blue glazed roof ridge (+8.0m)

// SW L-wing ground-floor setback (x = 18..58, z = 94..124)
const SW_RECESS_X = 58;
const SW_RECESS_Z = 94;

// South main customs portal under SE arcade (30 vox = 1.875m wide, 40 vox = 2.5m tall)
const DOOR_X0 = 90;
const DOOR_X1 = 120;
const DOOR_Y1 = GRADE + 40;

// West duty-officer warming hearth & continuous vertical hollow chimney flue
const CHIM_X0 = 7;
const CHIM_X1 = 19;
const CHIM_Z0 = 56;
const CHIM_Z1 = 74;
const FLUE_X0 = 11;
const FLUE_X1 = 15;
const FLUE_Z0 = 62;
const FLUE_Z1 = 68;
const CHIM_TOP_Y = 152;

// East quay dry-masonry cargo quarantine & sea-breeze stone basin (zero baked water voxels)
const BASIN_X0 = 168;
const BASIN_X1 = 184;
const BASIN_Z0 = 92;
const BASIN_Z1 = 116;
const BASIN_FLOOR_Y = GRADE + 2; // 18 -> +0.125m
const BASIN_RIM_Y = GRADE + 9; // 25 -> +0.5625m
const BASIN_WATER_Y = GRADE + 7; // 23 -> +0.4375m

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: 92,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '珊瑚拱廊港务税关署',
  nameEn: 'Greyharbor Coral-Stone Arcade Maritime Customs House',
  polityId: 'kingdom_greyharbor_south',
  buildingRole: 'maritime_customs_house',
  massingTopology: 'L_wing',
  defaultConditionGrade: 'coastal_salt_weathered',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([A, B, C, D]),
  grade: GRADE,
  plate: PLATE_Y,
  span: Object.freeze([GX, GY, GZ]),
  minY: ORIGIN_Y,
  primaryWidthM: 9.25,
  primaryDepthM: 6.625,
  primaryWallHeightM: 6.0,
  doorClearWidthM: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
  doorClearHeightM: +((DOOR_Y1 - GRADE) * VS).toFixed(4),
  waterBasin: Object.freeze({
    id: 'east_cargo_quarantine_basin',
    kind: 'coastal_quarantine_trough',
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
  tags: Object.freeze(['building', 'customs_house', 'coral_arcade', 'L_wing', 'kingdom_greyharbor_south']),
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
      id: 'south_arcade_portal',
      face: 'south',
      center: Object.freeze([toX((DOOR_X0 + DOOR_X1) * 0.5), 0, toZ(D)]),
      clearWidthM: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
      clearHeightM: +((DOOR_Y1 - GRADE) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_quay_cargo_door',
      face: 'east',
      center: Object.freeze([toX(B), 0, toZ(74)]),
      clearWidthM: +(20 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_tariff_counter_hall',
      name: '香料海贸报关大厅',
      kind: 'maritime_tariff_hall',
      floor: 0,
      floorY: 0,
      ceilingY: toY(FL1_Y),
    }),
    Object.freeze({
      id: 'upper_chart_archive_hall',
      name: '港务海图档案厅',
      kind: 'harbor_chart_archive',
      floor: 1,
      floorY: toY(FL1_Y + 3),
      ceilingY: toY(PLATE_Y),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'customs_teak_stair',
      fromFloor: 0,
      toFloor: 1,
      treads: 16,
      start: Object.freeze({ x: toX(42), y: 0, z: toZ(82) }),
      end: Object.freeze({ x: toX(42), y: toY(FL1_Y + 2), z: toZ(44) }),
      widthM: +(16 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'tariff_stamp_counter', floor: 0, x: toX(106), y: 0, z: toZ(84), tag: 'teak_tariff_counter' }),
    Object.freeze({ id: 'harbor_charter_board', floor: 0, x: toX(38), y: 0, z: toZ(106), tag: 'bronze_charter_signboard' }),
    Object.freeze({ id: 'chart_archive_table', floor: 1, x: toX(92), y: toY(FL1_Y + 3), z: toZ(66), tag: 'maritime_chart_table' }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_duty_officer_hearth',
        kind: 'customs_warming_fireplace',
        floor: 0,
        continuousFlue: true,
        position: Object.freeze([toX(16), 0.375, toZ(65)]),
        flueBounds: Object.freeze({
          minX: toX(FLUE_X0),
          maxX: toX(FLUE_X1 + 1),
          minZ: toZ(FLUE_Z0),
          maxZ: toZ(FLUE_Z1 + 1),
          minY: toY(GRADE + 6),
          maxY: toY(CHIM_TOP_Y),
        }),
        flueTopY: toY(CHIM_TOP_Y),
      }),
    ]),
  }),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'east_cargo_quarantine_basin',
      kind: 'coastal_quarantine_trough',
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
  seawall: 0x555e61,
  seawallLight: 0x6f797b,
  coping: 0xc9c0af,
  coralWall: 0xdfd7c7,
  coralUpper: 0xebe4d6,
  coralQuoin: 0xb8ae9c,
  mosaicA: 0xcfc5b3,
  mosaicB: 0xb2a590,
  roofBlueA: 0x2a5c78,
  roofBlueB: 0x367394,
  roofBlueDark: 0x1f4860,
  verdigris: 0x2d7c74,
  terracotta: 0xb86446,
  teak: 0x633f27,
  teakDark: 0x452a19,
  teakLight: 0x7e5335,
  brass: 0xd6a342,
  bronze: 0x8f6b36,
  iron: 0x293038,
  lampGlow: 0xffcb6b,
  emberGlow: 0xff7524,
  bannerAzure: 0x1d4e78,
  bannerGold: 0xe3b84f,
});

function blockTone(base, x, y, z, amp = 0.045, sx = 10, sy = 6, sz = 10) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const h = (((bx * 374761393) ^ (by * 668265263) ^ (bz * 2147483647)) >>> 0) % 5;
  const delta = (h - 2) * (amp * 0.5);
  return shadeColorHex(base, 1 + delta);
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

// 1-voxel per-voxel VoxelV3SurfaceCraft.paint() sampling (semantic_material_table.json)
const sSeawall = paint('ashlar', PAL.seawall);
const sCoping = paint('ashlar', PAL.coping);
const sCoral = paint('ashlar', PAL.coralWall);
const sCoralUpper = paint('plaster', PAL.coralUpper);
const sQuoin = paint('ashlar', PAL.coralQuoin);
const sTeak = paint('timber', PAL.teak);
const sTeakDark = paint('timber', PAL.teakDark);
const sVerdigris = paint('tile', PAL.verdigris);

function mosaicFn(x, y, z) {
  const tx = Math.floor(x / 8);
  const tz = Math.floor(z / 8);
  return (tx + tz) % 2 === 0 ? PAL.mosaicA : PAL.mosaicB;
}

function roofGlazeFn(x, y, z) {
  const band = Math.floor(y / 6);
  const base = band % 3 === 0 ? PAL.roofBlueDark : band % 3 === 1 ? PAL.roofBlueA : PAL.roofBlueB;
  return blockTone(base, x, y, z, 0.04, 12, 6, 12);
}

function buildSeawallPlinth(g) {
  // Main customs house hollow coastal seawall plinth
  fillBox(g, A - 2, 0, C - 2, B + 2, GRADE - 4, D + 2, sSeawall);
  fillBox(g, A - 3, GRADE - 3, C - 3, B + 3, GRADE - 1, D + 3, sCoping);
  clearBox(g, A + 5, 3, C + 5, B - 5, GRADE - 3, D - 5);
  fillBox(g, A, GRADE - 2, C, B, GRADE - 1, D, mosaicFn);

  // SE projecting double-arch coral arcade plinth + wide dockside steps
  fillBox(g, 74, 0, D + 1, B + 2, GRADE - 4, 152, sSeawall);
  fillBox(g, 73, GRADE - 3, D + 1, B + 3, GRADE - 1, 153, sCoping);
  clearBox(g, 80, 3, D + 5, B - 5, GRADE - 3, 146);
  fillBox(g, 75, GRADE - 2, D + 1, B, GRADE - 1, 151, mosaicFn);
  fillBox(g, 84, 0, 154, 126, GRADE - 4, 159, sCoping);
  fillBox(g, 86, 0, 160, 124, GRADE - 8, 164, sSeawall);

  // East cargo-weighing quay apron plinth
  fillBox(g, B + 1, 0, 44, 186, GRADE - 4, 122, sSeawall);
  fillBox(g, B + 1, GRADE - 3, 43, 187, GRADE - 1, 123, sCoping);
  fillBox(g, B + 1, GRADE - 2, 45, 185, GRADE - 1, 121, mosaicFn);

  // West duty-officer hearth chimney footing
  fillBox(g, CHIM_X0 - 1, 0, CHIM_Z0 - 1, A - 1, GRADE - 1, CHIM_Z1 + 1, sSeawall);
}

function buildCoastalWindow(g, face, cx, y0, y1, halfW, glassList, opts = {}) {
  const { shutters = true, archTrim = true } = opts;
  const zOrX = face === 'south' ? D : face === 'north' ? C : face === 'west' ? A : B;
  const dir = face === 'south' || face === 'east' ? 1 : -1;

  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? D - WALL_T + 1 : C;
    const zOut = face === 'south' ? D : C + WALL_T - 1;
    clearBox(g, cx - halfW, y0, zIn, cx + halfW, y1, zOut);
    fillBox(g, cx - halfW - 2, y0 - 2, zOrX, cx + halfW + 2, y0 - 1, zOrX + dir * 2, sQuoin);
    fillBox(g, cx - halfW - 2, y0, zOrX, cx - halfW - 1, y1 + 1, zOrX + dir, sQuoin);
    fillBox(g, cx + halfW + 1, y0, zOrX, cx + halfW + 2, y1 + 1, zOrX + dir, sQuoin);
    if (archTrim) {
      fillBox(g, cx - halfW - 2, y1 + 1, zOrX, cx + halfW + 2, y1 + 3, zOrX + dir * 2, sVerdigris);
    }
    const zMid = face === 'south' ? D - 2 : C + 2;
    fillBox(g, cx, y0, zMid, cx, y1, zMid, sTeakDark);
    const yMid = Math.floor((y0 + y1) / 2);
    fillBox(g, cx - halfW, yMid, zMid, cx + halfW, yMid, zMid, sTeakDark);

    if (shutters) {
      const shW = Math.max(4, Math.floor(halfW * 0.75));
      const zSh = zOrX + dir;
      fillBox(g, cx - halfW - 2 - shW, y0, zSh, cx - halfW - 3, y1, zSh + dir, sTeak);
      fillBox(g, cx + halfW + 3, y0, zSh, cx + halfW + 2 + shW, y1, zSh + dir, sTeak);
    }

    glassList.push({
      center: [toX(cx), toY((y0 + y1) * 0.5), toZ(zMid)],
      size: [+(halfW * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4), 0.04],
      normal: [0, 0, dir],
      tint: 0xcbe8f0,
      opacity: 0.42,
    });
  } else {
    const xIn = face === 'east' ? B - WALL_T + 1 : A;
    const xOut = face === 'east' ? B : A + WALL_T - 1;
    clearBox(g, xIn, y0, cx - halfW, xOut, y1, cx + halfW);
    fillBox(g, zOrX, y0 - 2, cx - halfW - 2, zOrX + dir * 2, y0 - 1, cx + halfW + 2, sQuoin);
    fillBox(g, zOrX, y0, cx - halfW - 2, zOrX + dir, y1 + 1, cx - halfW - 1, sQuoin);
    fillBox(g, zOrX, y0, cx + halfW + 1, zOrX + dir, y1 + 1, cx + halfW + 2, sQuoin);
    if (archTrim) {
      fillBox(g, zOrX, y1 + 1, cx - halfW - 2, zOrX + dir * 2, y1 + 3, cx + halfW + 2, sVerdigris);
    }
    const xMid = face === 'east' ? B - 2 : A + 2;
    fillBox(g, xMid, y0, cx, xMid, y1, cx, sTeakDark);
    const yMid = Math.floor((y0 + y1) / 2);
    fillBox(g, xMid, yMid, cx - halfW, xMid, yMid, cx + halfW, sTeakDark);

    if (shutters) {
      const shW = Math.max(4, Math.floor(halfW * 0.75));
      const xSh = zOrX + dir;
      fillBox(g, xSh, y0, cx - halfW - 2 - shW, xSh + dir, y1, cx - halfW - 3, sTeak);
      fillBox(g, xSh, y0, cx + halfW + 3, xSh + dir, y1, cx + halfW + 2 + shW, sTeak);
    }

    glassList.push({
      center: [toX(xMid), toY((y0 + y1) * 0.5), toZ(cx)],
      size: [0.04, +((y1 - y0) * VS).toFixed(4), +(halfW * 2 * VS).toFixed(4)],
      normal: [dir, 0, 0],
      tint: 0xcbe8f0,
      opacity: 0.42,
    });
  }
}

function buildLWingWallsArcadeAndQuay(g, glassList, clothList) {
  // 1. Ground-floor L-wing coral-limestone walls (SW setback at x=18..58, z=94..124)
  fillBox(g, A, GRADE, C, B, FL1_Y, C + WALL_T - 1, sCoral); // North
  fillBox(g, B - WALL_T + 1, GRADE, C, B, FL1_Y, D, sCoral); // East
  fillBox(g, A, GRADE, C, A + WALL_T - 1, FL1_Y, SW_RECESS_Z, sCoral); // West north part
  fillBox(g, A, GRADE, SW_RECESS_Z - WALL_T + 1, SW_RECESS_X, FL1_Y, SW_RECESS_Z, sCoral); // L-return South
  fillBox(g, SW_RECESS_X - WALL_T + 1, GRADE, SW_RECESS_Z, SW_RECESS_X, FL1_Y, D, sCoral); // L-return West
  fillBox(g, SW_RECESS_X, GRADE, D - WALL_T + 1, B, FL1_Y, D, sCoral); // Main South wall

  // Curved stone corbel bracket supporting cantilevered SW 2nd-floor corner
  fillBox(g, A, FL1_Y - 10, D - 6, A + 8, FL1_Y - 1, D, sQuoin);
  fillBox(g, A, FL1_Y - 6, SW_RECESS_Z, A + 6, FL1_Y - 1, D, sQuoin);

  // SW Harbor-Charter Notice Board & hanging brass lantern inside recessed loggia
  fillBox(g, 28, GRADE + 14, SW_RECESS_Z + 1, 50, GRADE + 34, SW_RECESS_Z + 3, sTeakDark);
  fillBox(g, 30, GRADE + 16, SW_RECESS_Z + 2, 48, GRADE + 32, SW_RECESS_Z + 3, PAL.brass, MAT_METAL);
  fillBox(g, 22, FL1_Y - 10, 114, 24, FL1_Y - 2, 116, PAL.iron, MAT_METAL);
  fillBox(g, 21, FL1_Y - 16, 113, 25, FL1_Y - 10, 117, PAL.brass, MAT_METAL);
  fillBox(g, 22, FL1_Y - 15, 114, 24, FL1_Y - 11, 116, PAL.lampGlow, MAT_LAMP);

  // 2. Full-footprint 2nd-floor coral-limestone walls (Chart Archive Hall)
  fillBox(g, A, FL1_Y + 1, C, B, PLATE_Y, D, sCoralUpper);
  clearBox(g, A + WALL_T, FL1_Y + 1, C + WALL_T, B - WALL_T, PLATE_Y + 2, D - WALL_T);

  // Dressed coral corner quoins & verdigris-glazed tile belt courses
  for (const [qx, qz] of [[A - 1, C - 1], [B - 4, C - 1], [B - 4, D - 4]]) {
    fillBox(g, qx, GRADE, qz, qx + 5, PLATE_Y, qz + 5, sQuoin);
  }
  fillBox(g, A - 1, FL1_Y + 1, D - 4, A + 4, PLATE_Y, D + 1, sQuoin);

  for (const by of [FL1_Y - 1, PLATE_Y - 2]) {
    fillBox(g, A - 2, by, C - 2, B + 2, by + 2, C, sVerdigris);
    fillBox(g, A - 2, by, D, B + 2, by + 2, D + 2, sVerdigris);
    fillBox(g, A - 2, by, C - 2, A, by + 2, D + 2, sVerdigris);
    fillBox(g, B, by, C - 2, B + 2, by + 2, D + 2, sVerdigris);
  }
  // Stepped coral buttress pilasters, corbel dentils & brass niches on North/West/East walls
  for (const bx of [A + 14, A + 46, A + 74, B - 46, B - 14]) {
    fillBox(g, bx - 2, GRADE, C - 4, bx + 2, PLATE_Y - 2, C - 1, sQuoin);
    fillBox(g, bx - 3, GRADE, C - 5, bx + 3, GRADE + 12, C - 1, sSeawall);
  }
  for (let x = A + 8; x <= B - 8; x += 10) {
    fillBox(g, x, FL1_Y - 4, C - 3, x + 2, FL1_Y - 2, C - 1, sQuoin);
    fillBox(g, x, PLATE_Y - 5, C - 3, x + 2, PLATE_Y - 3, C - 1, sTeakDark);
  }
  for (const nx of [66, 110]) {
    clearBox(g, nx - 4, GRADE + 18, C, nx + 4, GRADE + 34, C + 1);
    fillBox(g, nx - 5, GRADE + 16, C - 2, nx + 5, GRADE + 17, C, sQuoin);
    fillBox(g, nx - 5, GRADE + 35, C - 2, nx + 5, GRADE + 37, C, sVerdigris);
    fillBox(g, nx - 2, GRADE + 22, C + 1, nx + 2, GRADE + 30, C + 2, PAL.brass, MAT_METAL);
  }
  // West facade stepped pilasters, coastal rain-hood awnings & arched ledger niche
  for (const wz of [22, 48, 86]) {
    fillBox(g, A - 4, GRADE, wz - 2, A - 1, PLATE_Y - 2, wz + 2, sQuoin);
    fillBox(g, A - 5, GRADE, wz - 3, A - 1, GRADE + 12, wz + 3, sSeawall);
  }
  fillBox(g, A - 4, FL1_Y - 4, 112, A - 1, PLATE_Y - 2, 116, sQuoin);
  fillBox(g, A - 6, GRADE + 40, 27, A - 1, GRADE + 42, 45, sVerdigris);
  fillBox(g, A - 5, GRADE + 43, 28, A - 1, GRADE + 44, 44, roofGlazeFn);
  fillBox(g, A - 4, FL1_Y + 34, 27, A - 1, FL1_Y + 36, 45, sVerdigris);
  fillBox(g, A - 4, FL1_Y + 34, 89, A - 1, FL1_Y + 36, 107, sVerdigris);
  clearBox(g, A, GRADE + 16, 78, A + 1, GRADE + 34, 85);
  fillBox(g, A - 2, GRADE + 14, 77, A, GRADE + 15, 86, sQuoin);
  fillBox(g, A - 2, GRADE + 35, 77, A, GRADE + 37, 86, sVerdigris);
  fillBox(g, A + 1, GRADE + 21, 80, A + 2, GRADE + 29, 83, PAL.brass, MAT_METAL);
  for (let z = C + 10; z <= D - 10; z += 10) {
    fillBox(g, A - 3, FL1_Y - 4, z, A - 1, FL1_Y - 2, z + 2, sQuoin);
    fillBox(g, A - 3, PLATE_Y - 5, z, A - 1, PLATE_Y - 3, z + 2, sTeakDark);
    fillBox(g, B + 1, FL1_Y - 4, z, B + 3, FL1_Y - 2, z + 2, sQuoin);
  }

  // Clear South main customs portal & East quay cargo doorway & 2nd-floor terrace doorway
  clearBox(g, DOOR_X0, GRADE, D - WALL_T, DOOR_X1, DOOR_Y1, D + 2);
  fillBox(g, DOOR_X0 - 3, GRADE, D - 1, DOOR_X0 - 1, DOOR_Y1 + 2, D + 2, sQuoin);
  fillBox(g, DOOR_X1 + 1, GRADE, D - 1, DOOR_X1 + 3, DOOR_Y1 + 2, D + 2, sQuoin);
  fillBox(g, DOOR_X0 - 4, DOOR_Y1 + 1, D - 1, DOOR_X1 + 4, DOOR_Y1 + 4, D + 2, PAL.brass, MAT_METAL);

  clearBox(g, B - WALL_T, GRADE, 64, B + 2, GRADE + 36, 84);
  fillBox(g, B - 1, GRADE, 62, B + 2, GRADE + 38, 63, sQuoin);
  fillBox(g, B - 1, GRADE, 85, B + 2, GRADE + 38, 86, sQuoin);

  // 2nd-floor doorway opening onto SE harbor-view terrace
  clearBox(g, 102, FL1_Y + 3, D - WALL_T, 122, FL1_Y + 36, D + 2);

  // Recessed shuttered coastal windows across all 4 facades
  buildCoastalWindow(g, 'south', 144, GRADE + 18, GRADE + 38, 6, glassList);
  buildCoastalWindow(g, 'south', 38, FL1_Y + 12, FL1_Y + 32, 7, glassList);
  buildCoastalWindow(g, 'south', 76, FL1_Y + 12, FL1_Y + 32, 6, glassList);
  buildCoastalWindow(g, 'south', 144, FL1_Y + 12, FL1_Y + 32, 7, glassList);

  buildCoastalWindow(g, 'north', 44, GRADE + 18, GRADE + 38, 6, glassList);
  buildCoastalWindow(g, 'north', 88, GRADE + 18, GRADE + 38, 7, glassList);
  buildCoastalWindow(g, 'north', 132, GRADE + 18, GRADE + 38, 6, glassList);
  buildCoastalWindow(g, 'north', 44, FL1_Y + 12, FL1_Y + 32, 6, glassList);
  buildCoastalWindow(g, 'north', 88, FL1_Y + 12, FL1_Y + 32, 7, glassList);
  buildCoastalWindow(g, 'north', 132, FL1_Y + 12, FL1_Y + 32, 6, glassList);

  buildCoastalWindow(g, 'west', 36, GRADE + 18, GRADE + 38, 6, glassList);
  buildCoastalWindow(g, 'west', 36, FL1_Y + 12, FL1_Y + 32, 6, glassList);
  buildCoastalWindow(g, 'west', 98, FL1_Y + 12, FL1_Y + 32, 7, glassList);

  buildCoastalWindow(g, 'east', 36, GRADE + 18, GRADE + 38, 6, glassList);
  buildCoastalWindow(g, 'east', 104, GRADE + 18, GRADE + 38, 6, glassList);
  buildCoastalWindow(g, 'east', 36, FL1_Y + 12, FL1_Y + 32, 6, glassList);
  buildCoastalWindow(g, 'east', 74, FL1_Y + 12, FL1_Y + 32, 6, glassList);
  buildCoastalWindow(g, 'east', 104, FL1_Y + 12, FL1_Y + 32, 6, glassList);

  // 3. SE Projecting Double-Arch Sun-Shaded Coral Arcade & 2nd-Floor Harbor Terrace (x = 76..164, z = D+1..150)
  const pierXs = [76, 118, 158];
  for (const px of pierXs) {
    fillBox(g, px, GRADE, 145, px + 6, FL1_Y + 1, 150, sCoral);
    fillBox(g, px - 1, GRADE, 144, px + 7, GRADE + 4, 151, sQuoin);
    fillBox(g, px + 1, FL1_Y - 3, D + 1, px + 5, FL1_Y + 1, 145, sQuoin);
  }
  fillBox(g, 76, FL1_Y - 2, 145, 164, FL1_Y + 2, 150, sCoralUpper);
  for (const [ax0, ax1] of [[83, 117], [125, 157]]) {
    const spanW = ax1 - ax0;
    for (let x = ax0; x <= ax1; x += 1) {
      const u = ((x - ax0) / spanW) * 2 - 1;
      const drop = Math.round(u * u * 7);
      if (drop > 0) {
        fillBox(g, x, FL1_Y - 2 - drop, 146, x, FL1_Y - 2, 150, sQuoin);
      }
    }
  }
  // 2nd-floor harbor-view terrace deck & carved balustrade
  fillBox(g, 76, FL1_Y, D + 1, 164, FL1_Y + 2, 150, mosaicFn);
  fillBox(g, 76, FL1_Y + 3, 148, 164, FL1_Y + 12, 150, sQuoin);
  fillBox(g, 76, FL1_Y + 3, D + 1, 78, FL1_Y + 12, 150, sQuoin);
  fillBox(g, 162, FL1_Y + 3, D + 1, 164, FL1_Y + 12, 150, sQuoin);
  for (let x = 82; x <= 156; x += 8) {
    clearBox(g, x, FL1_Y + 5, 148, x + 3, FL1_Y + 9, 150);
  }
  fillBox(g, 75, FL1_Y + 12, 147, 165, FL1_Y + 13, 151, sVerdigris);

  // Greyharbor azure-and-gold port banners suspended from arcade arches (pin: 'top')
  clothList.push(
    {
      id: 'arcade_port_banner_west',
      origin: [toX(100), toY(FL1_Y - 3), toZ(151)],
      width: 0.78,
      height: 1.05,
      color: PAL.bannerAzure,
      accentColor: PAL.bannerGold,
      pin: 'top',
    },
    {
      id: 'arcade_port_banner_east',
      origin: [toX(141), toY(FL1_Y - 3), toZ(151)],
      width: 0.78,
      height: 1.05,
      color: PAL.bannerAzure,
      accentColor: PAL.bannerGold,
      pin: 'top',
    },
  );

  // 4. West Duty-Officer Warming Hearth & TRUE Continuous Vertical Hollow Chimney Flue
  fillBox(g, CHIM_X0, GRADE, CHIM_Z0, CHIM_X1, FL1_Y + 12, CHIM_Z1, sCoral);
  fillBox(g, CHIM_X0 + 1, FL1_Y + 13, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y, CHIM_Z1 - 1, sCoralUpper);
  for (const cy of [GRADE + 26, FL1_Y - 1, PLATE_Y - 2]) {
    fillBox(g, CHIM_X0 - 1, cy, CHIM_Z0 - 1, CHIM_X1, cy + 2, CHIM_Z1 + 1, sVerdigris);
  }
  fillBox(g, CHIM_X0 - 1, GRADE + 38, CHIM_Z0 + 3, CHIM_X0, GRADE + 42, CHIM_Z1 - 3, PAL.brass, MAT_METAL);
  fillBox(g, CHIM_X0, FL1_Y + 24, CHIM_Z0 + 4, CHIM_X0 + 1, FL1_Y + 28, CHIM_Z1 - 4, PAL.brass, MAT_METAL);
  fillBox(g, CHIM_X0, CHIM_TOP_Y - 4, CHIM_Z0, CHIM_X1, CHIM_TOP_Y - 2, CHIM_Z1, sVerdigris);
  fillBox(g, CHIM_X0, CHIM_TOP_Y - 1, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, sQuoin);
  // Interior firebox opening facing East (+X) + glowing embers
  clearBox(g, FLUE_X0, GRADE + 2, CHIM_Z0 + 3, CHIM_X1 + 6, GRADE + 20, CHIM_Z1 - 3);
  fillBox(g, FLUE_X0 + 1, GRADE + 2, CHIM_Z0 + 4, FLUE_X1 + 1, GRADE + 3, CHIM_Z1 - 4, PAL.emberGlow, MAT_LAMP);
  // CRITICAL: True continuous unobstructed vertical hollow through-flue straight out chimney crown!
  clearBox(g, FLUE_X0, GRADE + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // 5. East Cargo-Weighing Quay: Bronze Steelyard Cargo Crane & Dry-Masonry Quarantine Stone Basin
  // Cantilevered teak jib crane & bronze scale beam over East quay (x = B+1..184, z = 54..60)
  fillBox(g, B + 1, GRADE + 42, 56, 184, GRADE + 45, 59, sTeakDark);
  for (let k = 0; k < 10; k += 1) {
    fillBox(g, B + 1 + k, GRADE + 32 + k, 57, B + 2 + k, GRADE + 33 + k, 58, sTeak);
  }
  fillBox(g, 178, GRADE + 20, 57, 179, GRADE + 42, 58, PAL.iron, MAT_METAL);
  fillBox(g, 173, GRADE + 18, 56, 184, GRADE + 20, 59, PAL.brass, MAT_METAL);
  // Cargo wooden crate resting on weighing platform below crane
  fillBox(g, 174, GRADE, 53, 183, GRADE + 9, 62, sTeak);

  // Dry-Masonry Cargo Quarantine / Sea-Breeze Stone Basin (ZERO baked water voxels)
  fillBox(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, sCoral);
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, sVerdigris);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, sVerdigris);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, sVerdigris);
  fillBox(g, BASIN_X1, BASIN_RIM_Y, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, sVerdigris);
}

function buildSeaBlueRoofAndClocktower(g, glassList, clothList) {
  const over = 6;
  const rx0 = A - over;
  const rx1 = B + over;
  const rz0 = C - over;
  const rz1 = D + over;
  const halfZ = (rz1 - rz0) * 0.5;
  const zCenter = Math.round((rz0 + rz1) * 0.5);
  const rise = RIDGE_Y - PLATE_Y;

  // Sea-blue glazed-tile hipped roof
  for (let y = PLATE_Y - 1; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE_Y) / rise);
    const insetZ = Math.round(t * (halfZ - 3));
    const insetX = Math.round(t * 24);
    const xa = rx0 + insetX;
    const xb = rx1 - insetX;
    const za = rz0 + insetZ;
    const zb = rz1 - insetZ;
    if (xa >= xb || za >= zb) break;
    fillBox(g, xa, y, za, xb, y, za + 3, roofGlazeFn);
    fillBox(g, xa, y, zb - 3, xb, y, zb, roofGlazeFn);
    fillBox(g, xa, y, za, xa + 3, y, zb, roofGlazeFn);
    fillBox(g, xb - 3, y, za, xb, y, zb, roofGlazeFn);
  }
  fillBox(g, rx0 + 22, RIDGE_Y - 1, zCenter - 2, rx1 - 22, RIDGE_Y + 2, zCenter + 2, PAL.terracotta);

  // Exposed teak rafter tails under all four eaves
  for (let x = A; x <= B; x += 10) {
    fillBox(g, x, PLATE_Y - 4, D + 1, x + 1, PLATE_Y - 2, D + over - 1, sTeakDark);
    fillBox(g, x, PLATE_Y - 4, C - over + 1, x + 1, PLATE_Y - 2, C - 1, sTeakDark);
  }
  for (let z = C; z <= D; z += 10) {
    fillBox(g, A - over + 1, PLATE_Y - 4, z, A - 1, PLATE_Y - 2, z + 1, sTeakDark);
    fillBox(g, B + 1, PLATE_Y - 4, z, B + over - 1, PLATE_Y - 2, z + 1, sTeakDark);
  }

  // NE Harbor-Signal Brass Clock & Bell Tower (x = 132..162, z = 22..52, y = PLATE_Y..176)
  const tx0 = 132;
  const tx1 = 162;
  const tz0 = 22;
  const tz1 = 52;
  const tcx = 147;
  const tcz = 37;
  fillBox(g, tx0, PLATE_Y, tz0, tx1, 146, tz1, sCoralUpper);
  clearBox(g, tx0 + 4, PLATE_Y, tz0 + 4, tx1 - 4, 144, tz1 - 4);
  fillBox(g, tx0 - 1, 144, tz0 - 1, tx1 + 1, 146, tz1 + 1, sVerdigris);

  // 4-sided illuminated brass harbor clock dials (y = 130..142)
  fillBox(g, tcx - 5, 130, tz1 - 1, tcx + 5, 140, tz1 + 1, PAL.brass, MAT_METAL);
  fillBox(g, tcx - 3, 132, tz1, tcx + 3, 138, tz1 + 1, PAL.lampGlow, MAT_LAMP);
  fillBox(g, tcx - 5, 130, tz0 - 1, tcx + 5, 140, tz0 + 1, PAL.brass, MAT_METAL);
  fillBox(g, tcx - 3, 132, tz0 - 1, tcx + 3, 138, tz0, PAL.lampGlow, MAT_LAMP);
  fillBox(g, tx1 - 1, 130, tcz - 5, tx1 + 1, 140, tcz + 5, PAL.brass, MAT_METAL);
  fillBox(g, tx1, 132, tcz - 3, tx1 + 1, 138, tcz + 3, PAL.lampGlow, MAT_LAMP);
  fillBox(g, tx0 - 1, 130, tcz - 5, tx0 + 1, 140, tcz + 5, PAL.brass, MAT_METAL);
  fillBox(g, tx0 - 1, 132, tcz - 3, tx0, 138, tcz + 3, PAL.lampGlow, MAT_LAMP);

  // Open arched belfry stage (y = 147..162) with hanging bronze harbor signal bell
  for (const px of [tx0 + 1, tx1 - 4]) {
    for (const pz of [tz0 + 1, tz1 - 4]) {
      fillBox(g, px, 147, pz, px + 3, 161, pz + 3, sQuoin);
    }
  }
  fillBox(g, tx0, 161, tz0, tx1, 163, tz1, sVerdigris);
  fillBox(g, tcx - 3, 151, tcz - 3, tcx + 3, 158, tcz + 3, PAL.brass, MAT_METAL);
  // Sea-blue glazed pyramidal spire + gilded brass weathervane finial
  for (let k = 0; k < 8; k += 1) {
    fillBox(g, tx0 + k * 2, 164 + k, tz0 + k * 2, tx1 - k * 2, 164 + k, tz1 - k * 2, roofGlazeFn);
  }
  fillBox(g, tcx, 172, tcz, tcx, 181, tcz, PAL.brass, MAT_METAL);
  fillBox(g, tcx - 4, 178, tcz, tcx + 4, 179, tcz, PAL.brass, MAT_METAL);

  // Harbor wind pennant flying from clocktower belfry (pin: 'left')
  clothList.push({
    id: 'clocktower_harbor_pennant',
    origin: [toX(tx1 + 1), toY(156), toZ(tcz)],
    width: 0.9,
    height: 0.45,
    color: PAL.bannerAzure,
    accentColor: PAL.bannerGold,
    pin: 'left',
  });
}

function buildWalkableCustomsInterior(g) {
  // 2nd-floor teak plank floor with stairwell cutout on West-North side
  fillBox(g, A + WALL_T, FL1_Y, C + WALL_T, B - WALL_T, FL1_Y + 2, D - WALL_T, sTeak);
  clearBox(g, 32, FL1_Y, 42, 52, FL1_Y + 3, 84);

  // Solid teak staircase climbing to 2nd-floor Chart Archive Hall
  const treads = 16;
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE + Math.round(((i + 1) * (FL1_Y + 2 - GRADE)) / treads);
    const tz0 = 80 - i * 2;
    fillBox(g, 34, ty - 2, tz0, 50, ty, tz0 + 2, sTeak);
  }
  fillBox(g, 52, FL1_Y + 3, 42, 53, FL1_Y + 14, 84, sTeakDark);

  // Ground floor: carved teak Tariff & Stamp Counter + brass ledger scale + spice crates
  fillBox(g, 80, GRADE, 76, 134, GRADE + 14, 86, sTeakDark);
  fillBox(g, 79, GRADE + 15, 75, 135, GRADE + 16, 87, PAL.teakLight);
  fillBox(g, 102, GRADE + 17, 79, 108, GRADE + 22, 82, PAL.brass, MAT_METAL);
  fillBox(g, 138, GRADE, 34, 152, GRADE + 12, 48, sTeak);
  fillBox(g, 124, GRADE, 34, 136, GRADE + 9, 44, PAL.terracotta);

  // Warm interior brass hanging chandelier
  fillBox(g, 104, FL1_Y - 12, 68, 106, FL1_Y - 1, 70, PAL.iron, MAT_METAL);
  fillBox(g, 100, FL1_Y - 14, 64, 110, FL1_Y - 12, 74, PAL.brass, MAT_METAL);
  fillBox(g, 103, FL1_Y - 11, 67, 107, FL1_Y - 10, 71, PAL.lampGlow, MAT_LAMP);

  // Upper floor: Maritime Chart Archive Drafting Table
  fillBox(g, 74, FL1_Y + 3, 56, 112, FL1_Y + 15, 76, sTeak);
  fillBox(g, 78, FL1_Y + 16, 60, 108, FL1_Y + 17, 72, PAL.coralUpper);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(GX, GY, GZ, VS);
  const glassPanes = [];
  const clothParts = [];

  buildSeawallPlinth(g);
  buildLWingWallsArcadeAndQuay(g, glassPanes, clothParts);
  buildSeaBlueRoofAndClocktower(g, glassPanes, clothParts);
  buildWalkableCustomsInterior(g);

  // ArchitecturalRelief facade articulation on existing wall planes (zero footprint expansion)
  const frontF = wallFrame(g, 'front', D);
  const rearF = wallFrame(g, 'rear', C);
  const leftF = wallFrame(g, 'left', A);
  const rightF = wallFrame(g, 'right', B);
  for (const px of [A + 6, SW_RECESS_X + 4, B - 6]) {
    steppedPier(frontF, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: sQuoin, trim: sCoping });
  }
  for (const px of [A + 6, 92, B - 6]) {
    steppedPier(rearF, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: sQuoin, trim: sCoping });
  }
  for (const pz of [C + 6, D - 6]) {
    steppedPier(leftF, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: sQuoin, trim: sCoping });
    steppedPier(rightF, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: sQuoin, trim: sCoping });
  }
  archRing(frontF, {
    center: Math.round((DOOR_X0 + DOOR_X1) * 0.5),
    spring: DOOR_Y1 - 4,
    radius: 15,
    thickness: 2,
    depth: 2,
    stone: sQuoin,
    joint: PAL.seawall,
    key: PAL.brass,
  });

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts: Object.freeze([]),
  });

  // Shift vertex buffers directly by ORIGIN_Y and sync buffer/object bounds for LOD0 & LOD1 zero-drift alignment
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
      id: 'east_quay_cargo_scale_crane',
      kind: 'pulley_scale_sway',
      pivot: Object.freeze([toX(178.5), toY(GRADE + 42), toZ(57.5)]),
      axis: 'x',
      amplitudeRad: 0.05,
    }),
    Object.freeze({
      id: 'clocktower_weathervane',
      kind: 'wind_vane_rotation',
      pivot: Object.freeze([toX(147), toY(178), toZ(37)]),
      axis: 'y',
      speedRadPerSec: 0.25,
    }),
    Object.freeze({
      id: 'west_duty_hearth_smoke',
      kind: 'smoke_vent',
      position: Object.freeze([toX(13), toY(CHIM_TOP_Y + 1), toZ(65)]),
    }),
  ]);

  return h;
}
