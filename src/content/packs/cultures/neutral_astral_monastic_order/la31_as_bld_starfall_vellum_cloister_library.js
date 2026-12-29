/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/la31_as_bld_starfall_vellum_cloister_library.js
 * LA31 Seat 1 / 10: c3_as_bld_starfall_vellum_cloister_library
 * Starfall Vellum Cloister Dual-Wing Scriptorium Library (星坠羊皮纸回廊图书馆 / 星陨抄本静思双翼藏书阁)
 *
 * Voxel V3 Mastercraft standalone module (1/16m = 0.0625m):
 * - Deep hollow alabaster and slate-quoin T-junction foundation plinth (-1.0m below grade,
 *   zero-drift LOD0/LOD1 Y-alignment) honoring the open-corner cloister silhouette
 * - South pointed-arch alabaster cloister colonnade with ceremonial steps, monastic
 *   indigo-and-gold tapestry banners, and an SE dry-masonry contemplation reflection
 *   and ink-washing stone basin (zero baked water voxels)
 * - North protruding star-chart archive apse with triple stained-glass lancets, stepped
 *   slate buttresses, and a gilded octagonal brass armillary medallion
 * - West scriptorium alcove with vellum-drying reading hearth and a continuous unobstructed
 *   vertical hollow through-flue rising straight out the brass-rimmed chimney crown
 * - East chamfered semi-octagonal star-scroll archive turret with dual-tier stained-glass
 *   lancets, brass star medallion, and deep-blue slate spire
 * - Deep-blue slate pitched cloister roof crowned at the crossing by an illuminated
 *   octagonal brass star-dial lantern cupola
 * - Walkable two-story scriptorium interior with walnut scroll stacks, reading lectern,
 *   and mezzanine balcony gallery
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c3_as_bld_starfall_vellum_cloister_library';

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.0m solid subterranean foundation skirt
const ORIGIN_Y = -(GRADE * VS); // -1.0m

const GX = 196;
const GY = 176;
const GZ = 168;

const MID = 98;
const HALF_X = GX * 0.5;
const HALF_Z = GZ * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main scriptorium nave footprint (156 x 98 vox = 9.75m x 6.125m)
const A = 20;
const B = 176;
const C = 20;
const D = 118;
const WALL_T = 5;
const FL1_Y = GRADE + 50; // y = 66 (gallery deck at 69)
const PLATE_Y = 110; // roof eaves plate
const RIDGE_Y = 144; // main gable ridge

// Wide South main gothic portal (32 vox = 2.0m wide, 44 vox = 2.75m high)
const DOOR_X0 = MID - 16; // 82
const DOOR_X1 = MID + 16; // 114
const DOOR_Y1 = GRADE + 44;

// West vellum-drying reading hearth & continuous vertical hollow flue
const CHIM_X0 = 6;
const CHIM_X1 = 19;
const CHIM_Z0 = 58;
const CHIM_Z1 = 74;
const FLUE_X0 = 10;
const FLUE_X1 = 14;
const FLUE_Z0 = 63;
const FLUE_Z1 = 69;
const CHIM_TOP_Y = 152;

// SE dry-masonry cloister contemplation reflection & ink-washing basin (zero baked water voxels)
const BASIN_X0 = 146;
const BASIN_X1 = 172;
const BASIN_Z0 = 124;
const BASIN_Z1 = 144;
const BASIN_FLOOR_Y = GRADE + 2; // 18 -> +0.125m
const BASIN_RIM_Y = GRADE + 8; // 24 -> +0.5m
const BASIN_WATER_Y = GRADE + 6; // 22 -> +0.375m

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '星坠羊皮纸回廊图书馆',
  nameEn: 'Starfall Vellum Cloister Dual-Wing Scriptorium Library',
  polityId: 'neutral_astral_monastic_order',
  buildingRole: 'scriptorium_library',
  massingTopology: 'T_junction',
  defaultConditionGrade: 'monastic_preserved',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([A, B, C, D]),
  grade: GRADE,
  plate: PLATE_Y,
  span: Object.freeze([GX, GY, GZ]),
  minY: ORIGIN_Y,
  primaryWidthM: 9.75,
  primaryDepthM: 6.125,
  primaryWallHeightM: 5.875,
  doorClearWidthM: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
  doorClearHeightM: +((DOOR_Y1 - GRADE) * VS).toFixed(4),
  waterBasin: Object.freeze({
    id: 'se_cloister_contemplation_basin',
    kind: 'contemplation_ink_washing_pool',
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
  tags: Object.freeze([
    'cultures',
    'neutral_astral_monastic_order',
    'building',
    'library',
    'T_junction',
    'stepped_octagonal_armillary_frame',
  ]),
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
      id: 'south_cloister_portal',
      face: 'south',
      center: Object.freeze([0, 0, toZ(D)]),
      clearWidthM: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
      clearHeightM: +((DOOR_Y1 - GRADE) * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_vellum_reading_hall',
      name: '雪花石柱廊阅览厅',
      kind: 'scriptorium_reading_hall',
      floor: 0,
      floorY: 0,
      ceilingY: toY(FL1_Y),
    }),
    Object.freeze({
      id: 'upper_starfall_gallery',
      name: '星陨抄本藏书廊',
      kind: 'mezzanine_vellum_gallery',
      floor: 1,
      floorY: toY(FL1_Y + 3),
      ceilingY: toY(PLATE_Y),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'library_gallery_stair',
      fromFloor: 0,
      toFloor: 1,
      treads: 16,
      start: Object.freeze({ x: toX(154), y: 0, z: toZ(92) }),
      end: Object.freeze({ x: toX(154), y: toY(FL1_Y + 2), z: toZ(54) }),
      widthM: +(16 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'central_armillary_lectern', floor: 0, x: 0, y: 0, z: toZ(70), tag: 'astrologer_reading_lectern' }),
    Object.freeze({ id: 'west_vellum_hearth_zone', floor: 0, x: toX(32), y: 0, z: toZ(66), tag: 'vellum_drying_hearth' }),
    Object.freeze({ id: 'upper_codex_stacks', floor: 1, x: toX(54), y: toY(FL1_Y + 3), z: toZ(38), tag: 'vellum_scroll_racks' }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_vellum_drying_hearth',
        kind: 'scriptorium_warming_hearth',
        floor: 0,
        continuousFlue: true,
        position: Object.freeze([toX(16), 0.375, toZ(66)]),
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
      id: 'se_cloister_contemplation_basin',
      kind: 'contemplation_ink_washing_pool',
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
  plinthDark: 0x3b485c,
  slateQuoin: 0x475569,
  slateMid: 0x5c6b80,
  alabaster: 0xe6e3da,
  alabasterShade: 0xd6cfc0,
  alabasterBright: 0xf1efe8,
  roofBlue: 0x26354d,
  roofBlueAlt: 0x324563,
  roofBlueLight: 0x3c5275,
  walnut: 0x443224,
  shelfOak: 0x6e523b,
  vellum: 0xe8d9b5,
  brass: 0xc9a34e,
  gold: 0xeab308,
  iron: 0x28303b,
  starGlow: 0xffe08a,
  cyanGlow: 0x5cd6ff,
  emberGlow: 0xff7524,
  bannerBlue: 0x233863,
  bannerGold: 0xdeb041,
  moss: 0x4e6e46,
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

function stoneFn(base) {
  return paint('ashlar', base); // alabaster_slate_masonry
}

const sPlinth = paint('ashlar', PAL.plinthDark); // subterranean_slate_plinth
const sSlate = paint('ashlar', PAL.slateQuoin); // carved_slate_quoin
const sAlabaster = paint('ashlar', PAL.alabaster); // starfall_alabaster_wall
const sWarmStone = paint('plaster', PAL.alabasterShade); // warm_alabaster_trim
const sWalnut = paint('timber', PAL.walnut); // scriptorium_walnut_timber
const sOak = paint('timber', PAL.shelfOak); // vellum_bookshelf_oak
const sMoss = paint('thatch', PAL.moss); // cloister_moss
const P_ROOF_SLATE = paint('tile', PAL.roofBlue); // astral_blue_slate_roof

function roofSlateFn(x, y, z) {
  return P_ROOF_SLATE(x, y, z);
}

function floorTileFn(x, y, z) {
  const tx = Math.floor(x / 8);
  const tz = Math.floor(z / 8);
  return (tx + tz) % 2 === 0 ? PAL.alabasterShade : PAL.slateMid;
}

function buildTJunctionFoundation(g) {
  fillBox(g, A - 2, 0, C - 2, B + 2, GRADE - 1, D + 2, sPlinth);
  clearBox(g, A + 5, 3, C + 5, B - 5, GRADE - 3, D - 5);
  fillBox(g, A - 3, 0, C - 3, B + 3, 5, D + 3, sPlinth);
  clearBox(g, A + 5, 3, C + 5, B - 5, 5, D - 5);
  fillBox(g, A - 1, GRADE - 2, C - 1, B + 1, GRADE - 1, D + 1, sSlate);
  fillBox(g, A + WALL_T, GRADE - 2, C + WALL_T, B - WALL_T, GRADE - 1, D - WALL_T, floorTileFn);

  fillBox(g, 54, 0, D + 1, 142, GRADE - 1, 152, sPlinth);
  clearBox(g, 60, 3, D + 5, 136, GRADE - 3, 146);
  fillBox(g, 54, GRADE - 2, D + 1, 142, GRADE - 1, 152, floorTileFn);
  fillBox(g, MID - 20, 0, 153, MID + 20, GRADE - 4, 158, sSlate);
  fillBox(g, MID - 18, 0, 159, MID + 18, GRADE - 8, 163, sPlinth);

  fillBox(g, BASIN_X0 - 3, 0, BASIN_Z0 - 3, BASIN_X1 + 3, GRADE - 1, BASIN_Z1 + 3, sPlinth);
  fillBox(g, BASIN_X0 - 3, GRADE - 2, BASIN_Z0 - 3, BASIN_X1 + 3, GRADE - 1, BASIN_Z1 + 3, sSlate);

  fillBox(g, MID - 24, 0, 4, MID + 24, GRADE - 1, C - 1, sPlinth);
  fillBox(g, MID - 24, GRADE - 2, 4, MID + 24, GRADE - 1, C - 1, sSlate);

  fillBox(g, 4, 0, 44, A - 1, GRADE - 1, 94, sPlinth);
  fillBox(g, 4, GRADE - 2, 44, A - 1, GRADE - 1, 94, sSlate);

  fillBox(g, B + 1, 0, 38, 192, GRADE - 1, 86, sPlinth);
  fillBox(g, B + 1, GRADE - 2, 38, 192, GRADE - 1, 86, sSlate);
}

function buildLancetWindow(g, face, cx, y0, y1, halfW, glassList, tint = 0x7dd3fc) {
  const zOrX = face === 'south' ? D : face === 'north' ? C : face === 'west' ? A : B;
  const dir = face === 'south' || face === 'east' ? 1 : -1;

  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? D - WALL_T + 1 : C;
    const zOut = face === 'south' ? D : C + WALL_T - 1;
    clearBox(g, cx - halfW, y0, zIn, cx + halfW, y1, zOut);
    fillBox(g, cx - halfW - 2, y0 - 2, zOrX, cx + halfW + 2, y0 - 1, zOrX + dir * 2, PAL.brass, MAT_METAL);
    fillBox(g, cx - halfW - 2, y0, zOrX, cx - halfW - 1, y1 + 1, zOrX + dir, sSlate);
    fillBox(g, cx + halfW + 1, y0, zOrX, cx + halfW + 2, y1 + 1, zOrX + dir, sSlate);
    fillBox(g, cx - halfW - 2, y1 + 1, zOrX, cx + halfW + 2, y1 + 3, zOrX + dir * 2, sSlate);
    fillBox(g, cx - halfW + 1, y1 + 4, zOrX, cx + halfW - 1, y1 + 5, zOrX + dir * 2, PAL.brass, MAT_METAL);
    const zMid = face === 'south' ? D - 2 : C + 2;
    fillBox(g, cx, y0, zMid, cx, y1, zMid, PAL.brass, MAT_METAL);

    glassList.push({
      position: [toX(cx), toY((y0 + y1) * 0.5), toZ(zMid)],
      rotation: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(halfW * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
      tint,
      opacity: 0.48,
    });
  } else {
    const xIn = face === 'east' ? B - WALL_T + 1 : A;
    const xOut = face === 'east' ? B : A + WALL_T - 1;
    clearBox(g, xIn, y0, cx - halfW, xOut, y1, cx + halfW);
    fillBox(g, zOrX, y0 - 2, cx - halfW - 2, zOrX + dir * 2, y0 - 1, cx + halfW + 2, PAL.brass, MAT_METAL);
    fillBox(g, zOrX, y0, cx - halfW - 2, zOrX + dir, y1 + 1, cx - halfW - 1, sSlate);
    fillBox(g, zOrX, y0, cx + halfW + 1, zOrX + dir, y1 + 1, cx + halfW + 2, sSlate);
    fillBox(g, zOrX, y1 + 1, cx - halfW - 2, zOrX + dir * 2, y1 + 3, cx + halfW + 2, sSlate);
    const xMid = face === 'east' ? B - 2 : A + 2;
    fillBox(g, xMid, y0, cx, xMid, y1, cx, PAL.brass, MAT_METAL);

    glassList.push({
      position: [toX(xMid), toY((y0 + y1) * 0.5), toZ(cx)],
      rotation: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(halfW * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
      tint,
      opacity: 0.48,
    });
  }
}

function buildMainNaveAndWings(g, glassList, clothList) {
  fillBox(g, A, GRADE, C, B, PLATE_Y, D, sAlabaster);
  clearBox(g, A + WALL_T, GRADE, C + WALL_T, B - WALL_T, PLATE_Y + 2, D - WALL_T);

  const wainscotY = GRADE + 14;
  fillBox(g, A - 1, GRADE, C - 1, B + 1, wainscotY, C + 1, sSlate);
  fillBox(g, A - 1, GRADE, D - 1, B + 1, wainscotY, D + 1, sSlate);
  fillBox(g, A - 1, GRADE, C - 1, A + 1, wainscotY, D + 1, sSlate);
  fillBox(g, B - 1, GRADE, C - 1, B + 1, wainscotY, D + 1, sSlate);

  for (const qx of [A - 2, B - 3]) {
    for (const qz of [C - 2, D - 3]) {
      fillBox(g, qx, GRADE, qz, qx + 5, PLATE_Y + 1, qz + 5, sSlate);
    }
  }

  for (const by of [wainscotY, FL1_Y, PLATE_Y - 2]) {
    const isBrass = by === FL1_Y;
    fillBox(g, A - 2, by, C - 2, B + 2, by + 2, C, isBrass ? PAL.brass : sSlate, isBrass ? MAT_METAL : null);
    fillBox(g, A - 2, by, D, B + 2, by + 2, D + 2, isBrass ? PAL.brass : sSlate, isBrass ? MAT_METAL : null);
    fillBox(g, A - 2, by, C - 2, A, by + 2, D + 2, isBrass ? PAL.brass : sSlate, isBrass ? MAT_METAL : null);
    fillBox(g, B, by, C - 2, B + 2, by + 2, D + 2, isBrass ? PAL.brass : sSlate, isBrass ? MAT_METAL : null);
  }

  // Dentil corbel brackets under eaves & mid-belt on East and West walls for crisp relief
  for (let z = C + 8; z <= D - 8; z += 10) {
    fillBox(g, A - 3, FL1_Y - 3, z, A - 1, FL1_Y - 1, z + 2, sSlate);
    fillBox(g, A - 3, PLATE_Y - 5, z, A - 1, PLATE_Y - 3, z + 2, sSlate);
    fillBox(g, B + 1, FL1_Y - 3, z, B + 3, FL1_Y - 1, z + 2, sSlate);
    fillBox(g, B + 1, PLATE_Y - 5, z, B + 3, PLATE_Y - 3, z + 2, sSlate);
  }

  for (const bx of [A + 26, A + 52, B - 52, B - 26]) {
    fillBox(g, bx - 2, GRADE, C - 4, bx + 2, FL1_Y + 6, C - 1, sWarmStone);
    fillBox(g, bx - 1, FL1_Y + 7, C - 3, bx + 1, PLATE_Y - 1, C - 1, sSlate);
    fillBox(g, bx - 2, GRADE, D + 1, bx + 2, FL1_Y + 6, D + 4, sWarmStone);
    fillBox(g, bx - 1, FL1_Y + 7, D + 1, bx + 1, PLATE_Y - 1, D + 3, sSlate);
  }
  for (const bz of [C + 20, D - 20]) {
    fillBox(g, A - 4, GRADE, bz - 2, A - 1, FL1_Y + 6, bz + 2, sWarmStone);
    fillBox(g, A - 3, FL1_Y + 7, bz - 1, A - 1, PLATE_Y - 1, bz + 1, sSlate);
    fillBox(g, B + 1, GRADE, bz - 2, B + 4, FL1_Y + 6, bz + 2, sWarmStone);
    fillBox(g, B + 1, FL1_Y + 7, bz - 1, B + 3, PLATE_Y - 1, bz + 1, sSlate);
  }

  // Four-sided ArchitecturalRelief alabaster stepped pilasters & South gothic portal arch
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);
  for (const px of [A + 28, B - 28]) {
    steppedPier(frontStamp, { center: px, base: GRADE, spring: FL1_Y - 2, half: 2, stone: sSlate, trim: sWarmStone });
    steppedPier(rearStamp, { center: px, base: GRADE, spring: FL1_Y - 2, half: 2, stone: sSlate, trim: sWarmStone });
  }
  steppedPier(leftStamp, { center: 82, base: GRADE, spring: FL1_Y - 2, half: 2, stone: sSlate, trim: sWarmStone });
  steppedPier(rightStamp, { center: 82, base: GRADE, spring: FL1_Y - 2, half: 2, stone: sSlate, trim: sWarmStone });
  archRing(frontStamp, {
    center: MID,
    spring: DOOR_Y1 + 2,
    radius: 14,
    thickness: 2,
    depth: 2,
    stone: sSlate,
    joint: sWarmStone,
  });

  // Clear wide South main gothic portal
  clearBox(g, DOOR_X0, GRADE, D - WALL_T, DOOR_X1, DOOR_Y1, D + 2);
  fillBox(g, DOOR_X0 - 3, GRADE, D - 1, DOOR_X0 - 1, DOOR_Y1 + 2, D + 3, sSlate);
  fillBox(g, DOOR_X1 + 1, GRADE, D - 1, DOOR_X1 + 3, DOOR_Y1 + 2, D + 3, sSlate);
  fillBox(g, DOOR_X0 - 4, DOOR_Y1 + 1, D - 1, DOOR_X1 + 4, DOOR_Y1 + 4, D + 3, PAL.brass, MAT_METAL);

  // Recessed lancet stained-glass windows on main walls
  buildLancetWindow(g, 'south', 36, GRADE + 18, GRADE + 42, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'south', 160, GRADE + 18, GRADE + 42, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'south', 36, FL1_Y + 10, FL1_Y + 34, 5, glassList, 0xfde047);
  buildLancetWindow(g, 'south', 66, FL1_Y + 10, FL1_Y + 34, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'south', 130, FL1_Y + 10, FL1_Y + 34, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'south', 160, FL1_Y + 10, FL1_Y + 34, 5, glassList, 0xfde047);

  buildLancetWindow(g, 'north', 38, GRADE + 18, GRADE + 42, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'north', 158, GRADE + 18, GRADE + 42, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'north', 38, FL1_Y + 10, FL1_Y + 34, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'north', 158, FL1_Y + 10, FL1_Y + 34, 5, glassList, 0x7dd3fc);

  buildLancetWindow(g, 'west', 32, GRADE + 18, GRADE + 42, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'west', 102, GRADE + 18, GRADE + 42, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'west', 32, FL1_Y + 10, FL1_Y + 34, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'west', 102, FL1_Y + 10, FL1_Y + 34, 5, glassList, 0x7dd3fc);

  buildLancetWindow(g, 'east', 30, GRADE + 18, GRADE + 42, 4, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'east', 30, FL1_Y + 10, FL1_Y + 34, 4, glassList, 0xfde047);
  buildLancetWindow(g, 'east', 102, GRADE + 18, GRADE + 42, 5, glassList, 0x7dd3fc);
  buildLancetWindow(g, 'east', 102, FL1_Y + 10, FL1_Y + 34, 5, glassList, 0x7dd3fc);

  // 2. South Front Wing: Pointed-Arch Alabaster Cloister Colonnade
  const colTop = GRADE + 46;
  const colXs = [56, 76, 120, 140];
  for (const cx of colXs) {
    fillBox(g, cx - 2, GRADE, 147, cx + 2, GRADE + 6, 151, sSlate);
    fillBox(g, cx - 2, GRADE + 7, 147, cx + 2, colTop, 151, sAlabaster);
    fillBox(g, cx - 3, colTop - 2, 146, cx + 3, colTop, 152, PAL.brass, MAT_METAL);
  }
  fillBox(g, 54, colTop + 1, 146, 142, colTop + 5, 152, sAlabaster);
  fillBox(g, 54, colTop + 1, D + 1, 58, colTop + 5, 146, sAlabaster);
  fillBox(g, 138, colTop + 1, D + 1, 142, colTop + 5, 146, sAlabaster);
  for (let z = D + 1; z <= 154; z += 1) {
    const drop = Math.floor((z - D) / 3);
    fillBox(g, 52, colTop + 16 - drop, z, 144, colTop + 19 - drop, z, roofSlateFn);
  }
  clothList.push(
    {
      id: 'cloister_banner_west',
      position: [toX(66), toY(colTop), toZ(152.5)],
      rotation: [0, 0, 0],
      size: [0.72, 1.25],
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.05,
    },
    {
      id: 'cloister_banner_east',
      position: [toX(130), toY(colTop), toZ(152.5)],
      rotation: [0, 0, 0],
      size: [0.72, 1.25],
      tint: PAL.bannerBlue,
      pin: 'top',
      amplitude: 0.05,
    },
  );

  // 3. SE Dry-Masonry Contemplation Reflection & Ink-Washing Stone Basin (ZERO baked water voxels)
  fillBox(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, sAlabaster);
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  fillBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_FLOOR_Y, BASIN_Z1 - 2, sSlate);
  fillBox(g, Math.round((BASIN_X0 + BASIN_X1) * 0.5), BASIN_FLOOR_Y, BASIN_Z0 + 3, Math.round((BASIN_X0 + BASIN_X1) * 0.5), BASIN_FLOOR_Y, BASIN_Z1 - 3, PAL.brass, MAT_METAL);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, PAL.brass, MAT_METAL);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, PAL.brass, MAT_METAL);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, PAL.brass, MAT_METAL);
  fillBox(g, BASIN_X1, BASIN_RIM_Y, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, PAL.brass, MAT_METAL);

  // 4. North Rear Apse: Star-Chart Archive Vault
  fillBox(g, MID - 22, GRADE, 6, MID + 22, 92, C - 1, sAlabaster);
  clearBox(g, MID - 17, GRADE, 11, MID + 17, 88, C + 2);
  fillBox(g, MID - 24, GRADE, 4, MID - 19, 90, 9, sSlate);
  fillBox(g, MID + 19, GRADE, 4, MID + 24, 90, 9, sSlate);
  for (const ox of [MID - 10, MID, MID + 10]) {
    clearBox(g, ox - 2, GRADE + 16, 6, ox + 2, GRADE + 52, 11);
    fillBox(g, ox - 3, GRADE + 14, 5, ox + 3, GRADE + 15, 7, PAL.brass, MAT_METAL);
    glassList.push({
      position: [toX(ox), toY(GRADE + 34), toZ(7)],
      rotation: [0, Math.PI, 0],
      size: [0.3125, 2.25],
      tint: ox === MID ? 0xfde047 : 0x38bdf8,
      opacity: 0.5,
    });
  }
  fillBox(g, MID - 6, 74, 5, MID + 6, 86, 6, PAL.gold, MAT_METAL);
  fillBox(g, MID - 3, 77, 5, MID + 3, 83, 6, PAL.cyanGlow, MAT_LAMP);
  for (let z = 4; z <= C - 1; z += 1) {
    const ry = 92 + Math.round(((z - 4) / (C - 5)) * 14);
    fillBox(g, MID - 24, ry, z, MID + 24, ry + 2, z, roofSlateFn);
  }

  // 5. West Wing: Scriptorium Ear-Chapel & Vellum-Drying Hearth Chimney with TRUE Continuous Hollow Flue
  fillBox(g, 6, GRADE, 46, A - 1, 78, 92, sAlabaster);
  clearBox(g, 11, GRADE, 51, A + 2, 74, 87);
  fillBox(g, 4, GRADE, 44, 8, 76, 49, sSlate);
  fillBox(g, 4, GRADE, 89, 8, 76, 94, sSlate);
  // West ear-chapel recessed window south of chimney
  clearBox(g, 5, GRADE + 20, 77, 11, GRADE + 44, 85);
  fillBox(g, 4, GRADE + 18, 76, 7, GRADE + 19, 86, PAL.brass, MAT_METAL);
  glassList.push({
    position: [toX(7), toY(GRADE + 32), toZ(81)],
    rotation: [0, -Math.PI * 0.5, 0],
    size: [0.5, 1.5],
    tint: 0x5cd6ff,
    opacity: 0.48,
  });
  for (let x = 4; x <= A - 1; x += 1) {
    const ry = 78 + Math.round(((x - 4) / (A - 5)) * 12);
    fillBox(g, x, ry, 44, x, ry + 2, 94, roofSlateFn);
  }
  fillBox(g, CHIM_X0, GRADE, CHIM_Z0, CHIM_X1, 96, CHIM_Z1, sSlate);
  fillBox(g, CHIM_X0 + 1, 97, CHIM_Z0 + 1, CHIM_X1 - 1, CHIM_TOP_Y, CHIM_Z1 - 1, sAlabaster);
  fillBox(g, CHIM_X0, CHIM_TOP_Y - 3, CHIM_Z0, CHIM_X1, CHIM_TOP_Y - 1, CHIM_Z1, PAL.brass, MAT_METAL);
  fillBox(g, CHIM_X0, CHIM_TOP_Y, CHIM_Z0, CHIM_X1, CHIM_TOP_Y, CHIM_Z1, sSlate);
  clearBox(g, FLUE_X0, GRADE + 2, CHIM_Z0 + 3, CHIM_X1 + 6, GRADE + 20, CHIM_Z1 - 3);
  fillBox(g, FLUE_X0 + 1, GRADE + 2, CHIM_Z0 + 4, FLUE_X1 + 1, GRADE + 3, CHIM_Z1 - 4, PAL.emberGlow, MAT_LAMP);
  clearBox(g, FLUE_X0, GRADE + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // 6. East Wing: Chamfered Semi-Octagonal Star-Scroll Archive Turret (rich 3D stepped & pilastered silhouette)
  // Core turret volume with chamfered NE/SE bevels
  fillBox(g, B + 1, GRADE, 40, 186, 106, 84, sAlabaster);
  fillBox(g, 187, GRADE, 46, 191, 106, 78, sAlabaster);
  clearBox(g, B - 2, GRADE, 45, 185, 102, 79);
  // 4 vertical slate-quoin turret pilasters framing the semi-octagonal bays
  fillBox(g, 185, GRADE, 42, 189, 106, 46, sSlate);
  fillBox(g, 185, GRADE, 78, 189, 106, 82, sSlate);
  fillBox(g, 190, GRADE, 51, 193, 106, 54, sSlate);
  fillBox(g, 190, GRADE, 70, 193, 106, 73, sSlate);
  // Projecting brass stringcourses & eave corbel crown on turret
  fillBox(g, B + 1, wainscotY, 39, 193, wainscotY + 2, 85, sSlate);
  fillBox(g, B + 1, FL1_Y, 39, 193, FL1_Y + 2, 85, PAL.brass, MAT_METAL);
  fillBox(g, B + 1, 104, 39, 193, 106, 85, PAL.brass, MAT_METAL);
  // Dual-tier recessed stained-glass lancets on East turret face + gilded brass star medallion
  clearBox(g, 185, GRADE + 18, 57, 193, GRADE + 46, 67);
  fillBox(g, 189, GRADE + 16, 56, 193, GRADE + 17, 68, PAL.brass, MAT_METAL);
  fillBox(g, 189, GRADE + 47, 56, 193, GRADE + 49, 68, sSlate);
  clearBox(g, 185, FL1_Y + 8, 57, 193, FL1_Y + 34, 67);
  fillBox(g, 189, FL1_Y + 6, 56, 193, FL1_Y + 7, 68, PAL.brass, MAT_METAL);
  fillBox(g, 189, FL1_Y + 35, 56, 193, FL1_Y + 37, 68, sSlate);
  // Brass octagonal star medallion between turret tiers
  fillBox(g, 191, FL1_Y - 5, 59, 193, FL1_Y + 5, 65, PAL.gold, MAT_METAL);
  fillBox(g, 192, FL1_Y - 2, 61, 193, FL1_Y + 2, 63, PAL.cyanGlow, MAT_LAMP);
  glassList.push(
    { position: [toX(189), toY(GRADE + 32), toZ(62)], rotation: [0, Math.PI * 0.5, 0], size: [0.625, 1.75], tint: 0x5cd6ff, opacity: 0.48 },
    { position: [toX(189), toY(FL1_Y + 21), toZ(62)], rotation: [0, Math.PI * 0.5, 0], size: [0.625, 1.625], tint: 0xfde047, opacity: 0.48 },
  );
  // Stepped deep-blue slate turret spire + brass star finial
  for (let k = 0; k <= 12; k += 1) {
    const ry = 107 + k * 2;
    fillBox(g, B + 1, ry, 40 + k, 192 - k, ry + 1, 84 - k, roofSlateFn);
  }
  fillBox(g, 180, 133, 61, 182, 144, 63, PAL.gold, MAT_METAL);

  clothList.push({
    id: 'east_turret_astral_pennant',
    position: [toX(193.5), toY(100), toZ(62)],
    rotation: [0, Math.PI * 0.5, 0],
    size: [0.8, 0.45],
    tint: PAL.bannerBlue,
    pin: 'left',
    amplitude: 0.05,
  });
}

function buildCloisterRoofAndStarCupola(g, glassList) {
  const over = 5;
  const rx0 = A - over;
  const rx1 = B + over;
  const rz0 = C - over;
  const rz1 = D + over;
  const halfZ = (rz1 - rz0) * 0.5;
  const zCenter = Math.round((rz0 + rz1) * 0.5);
  const rise = RIDGE_Y - PLATE_Y;

  for (let y = PLATE_Y - 1; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE_Y) / rise);
    const insetZ = Math.round(t * (halfZ - 2));
    const za = rz0 + insetZ;
    const zb = rz1 - insetZ;
    if (za >= zb) break;
    fillBox(g, rx0, y, za, rx1, y, za + 3, roofSlateFn);
    fillBox(g, rx0, y, zb - 3, rx1, y, zb, roofSlateFn);
    if (y > PLATE_Y && za + 4 <= zb - 4) {
      fillBox(g, A, y, za + 4, A + 3, y, zb - 4, sAlabaster);
      fillBox(g, B - 3, y, za + 4, B, y, zb - 4, sAlabaster);
    }
  }
  fillBox(g, rx0, RIDGE_Y - 1, zCenter - 2, rx1, RIDGE_Y + 2, zCenter + 2, PAL.brass, MAT_METAL);
  for (let x = A + 12; x <= B - 12; x += 24) {
    fillBox(g, x, RIDGE_Y + 2, zCenter - 1, x + 1, RIDGE_Y + 4, zCenter + 1, PAL.gold, MAT_METAL);
  }

  // Central Crossing Brass Star-Dial Lantern Cupola
  fillBox(g, MID - 12, 138, zCenter - 12, MID + 12, 148, zCenter + 12, sSlate);
  fillBox(g, MID - 10, 149, zCenter - 10, MID + 10, 160, zCenter + 10, PAL.brass, MAT_METAL);
  clearBox(g, MID - 6, 151, zCenter - 10, MID + 6, 158, zCenter + 10);
  clearBox(g, MID - 10, 151, zCenter - 6, MID + 10, 158, zCenter + 6);
  fillBox(g, MID - 4, 152, zCenter - 4, MID + 4, 157, zCenter + 4, PAL.starGlow, MAT_LAMP);
  for (let k = 0; k < 6; k += 1) {
    fillBox(g, MID - 10 + k, 161 + k, zCenter - 10 + k, MID + 10 - k, 161 + k, zCenter + 10 - k, roofSlateFn);
  }
  fillBox(g, MID - 1, 167, zCenter - 1, MID + 1, 173, zCenter + 1, PAL.gold, MAT_METAL);

  glassList.push(
    { position: [0, toY(154.5), toZ(zCenter + 9)], rotation: [0, 0, 0], size: [0.75, 0.4375], tint: 0xffe08a, opacity: 0.45 },
    { position: [0, toY(154.5), toZ(zCenter - 9)], rotation: [0, Math.PI, 0], size: [0.75, 0.4375], tint: 0xffe08a, opacity: 0.45 },
  );
}

function buildWalkableScriptoriumInterior(g) {
  fillBox(g, A + WALL_T, FL1_Y, C + WALL_T, B - WALL_T, FL1_Y + 2, D - WALL_T, sOak);
  clearBox(g, 56, FL1_Y, 44, 140, FL1_Y + 3, 94);
  fillBox(g, 55, FL1_Y + 3, 43, 141, FL1_Y + 13, 44, sWalnut);
  fillBox(g, 55, FL1_Y + 3, 94, 141, FL1_Y + 13, 95, sWalnut);
  fillBox(g, 55, FL1_Y + 3, 43, 56, FL1_Y + 13, 95, sWalnut);
  fillBox(g, 140, FL1_Y + 3, 43, 141, FL1_Y + 13, 95, sWalnut);

  clearBox(g, 146, FL1_Y, 52, 164, FL1_Y + 3, 94);
  const treads = 16;
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE + Math.round(((i + 1) * (FL1_Y + 2 - GRADE)) / treads);
    const tz0 = 90 - i * 2;
    fillBox(g, 148, ty - 2, tz0, 162, ty, tz0 + 2, sOak);
  }

  for (const bx of [36, 56, 128, 148]) {
    fillBox(g, bx, GRADE, C + WALL_T + 1, bx + 14, GRADE + 38, C + WALL_T + 7, sWalnut);
    fillBox(g, bx + 2, GRADE + 6, C + WALL_T + 2, bx + 12, GRADE + 34, C + WALL_T + 6, PAL.vellum);
  }

  fillBox(g, MID - 8, GRADE, 64, MID + 8, GRADE + 14, 76, sWalnut);
  fillBox(g, MID - 6, GRADE + 15, 66, MID + 6, GRADE + 16, 74, PAL.vellum);
  fillBox(g, MID + 5, GRADE + 17, 68, MID + 9, GRADE + 23, 72, PAL.brass, MAT_METAL);
  fillBox(g, MID + 6, GRADE + 19, 69, MID + 8, GRADE + 21, 71, PAL.cyanGlow, MAT_LAMP);

  for (const [mx, mz] of [[A - 3, D + 2], [B + 2, D + 2], [A - 3, C - 3]]) {
    fillBox(g, mx, GRADE, mz, mx + 3, GRADE + 2, mz + 3, sMoss);
  }
}


export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'se_cloister_contemplation_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 516,
    spillRimY: toY(BASIN_RIM_Y),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'cloister_contemplation_basin_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: toX((BASIN_X0 + BASIN_X1) * 0.5), y: toY(BASIN_RIM_Y), z: toZ((BASIN_Z0 + BASIN_Z1) * 0.5) }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'scriptorium_portal_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: toZ(D) + 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: toZ(D) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: toZ(D) + 1.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'scriptorium_reading',
      kind: 'station',
      domain: 'scriptorium_study',
      socket: 'scriptorium_portal_station',
      at: Object.freeze([0, 0, toZ(D)]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.875,9.875,10],"options":["plan_primary","plan_alt"]},{"id":"library_gallery_stair","kind":"stair","at":[3.5,0,0.5],"yaw":0,"sizeM":[2,3.5,7],"options":["stair_oak"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_alabaster","trim_weathered"]},{"id":"library_gallery_stair_alt","kind":"stair","at":[3.5,0,-0.5],"yaw":0,"sizeM":[2,3.5,7],"options":["stair_oak_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_vellum_reading_hall","floorId":0,"kind":"hall","x":0,"z":-0.9375,"hx":4.5625,"hz":2.75,"floorY":0,"ceiling":3.125},{"roomId":"upper_starfall_gallery","floorId":1,"kind":"gallery","x":0,"z":-0.9375,"hx":4.5625,"hz":2.75,"floorY":3.25,"ceiling":2.625}],"connectors":[{"id":"library_gallery_stair","kind":"stair","from":"ground_vellum_reading_hall","to":"upper_starfall_gallery"}],"targets":[{"id":"reading_hall_focus","kind":"room","at":[0,0,-0.9375]},{"id":"upper_gallery_focus","kind":"room","at":[0,3.25,-0.9375]}],"parts":[{"id":"finish_trim","roomId":"ground_vellum_reading_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_vellum_reading_hall","floorId":0,"kind":"hall","x":0,"z":0.9375,"hx":4.5625,"hz":2.75,"floorY":0,"ceiling":3.125},{"roomId":"upper_starfall_gallery","floorId":1,"kind":"gallery","x":0,"z":0.9375,"hx":4.5625,"hz":2.75,"floorY":3.25,"ceiling":2.625}],"connectors":[{"id":"library_gallery_stair_alt","kind":"stair","from":"ground_vellum_reading_hall","to":"upper_starfall_gallery"}],"targets":[{"id":"reading_hall_focus","kind":"room","at":[0,0,0.9375]},{"id":"upper_gallery_focus","kind":"room","at":[0,3.25,0.9375]}],"parts":[{"id":"finish_trim","roomId":"ground_vellum_reading_hall"}]},{"id":"stair_oak","kind":"stair","widthM":1,"points":[[0,0,0],[0,3.25,-2.375]]},{"id":"trim_alabaster","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"stair_oak_alt","kind":"stair","widthM":1,"points":[[0,0,0],[0,3.25,2.375]]}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(GX, GY, GZ, VS);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const hexMat = new Map([
    [PAL.plinthDark, 'ashlar'],
    [PAL.slateQuoin, 'ashlar'],
    [PAL.slateMid, 'ashlar'],
    [PAL.alabaster, 'plaster'],
    [PAL.alabasterShade, 'plaster'],
    [PAL.alabasterBright, 'plaster'],
    [PAL.roofBlue, 'tile'],
    [PAL.roofBlueAlt, 'tile'],
    [PAL.roofBlueLight, 'tile'],
    [PAL.walnut, 'timber'],
    [PAL.shelfOak, 'timber'],
    [PAL.vellum, 'fabric'],
    [PAL.brass, 'brass'],
    [PAL.gold, 'brass'],
    [PAL.iron, 'forged_metal'],
    [PAL.starGlow, 'emissive_rune'],
    [PAL.cyanGlow, 'emissive_rune'],
    [PAL.emberGlow, 'emissive_rune'],
    [PAL.bannerBlue, 'silk'],
    [PAL.bannerGold, 'silk'],
    [PAL.moss, 'foliage'],
  ]);
  const resolveMat = (col, m) => {
    if (typeof m === 'string' && m.length > 0) return m === 'emissive_lamp' ? 'emissive_rune' : m;
    if (typeof col === 'function' && col._matKey) return col._matKey;
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, m = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, m));
  g.set = (x, y, z, col, m = 1) => origSet(x, y, z, col, resolveMat(col, m));
  const glassPanes = [];
  const clothParts = [];

  buildTJunctionFoundation(g);
  buildMainNaveAndWings(g, glassPanes, clothParts);
  buildCloisterRoofAndStarCupola(g, glassPanes);
  buildWalkableScriptoriumInterior(g);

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
      id: 'crossing_star_dial_cupola',
      kind: 'celestial_dial_rotation',
      pivot: Object.freeze([0, toY(155), toZ(69)]),
      axis: 'y',
      speedRadPerSec: 0.12,
    }),
    Object.freeze({
      id: 'west_vellum_hearth_smoke',
      kind: 'smoke_vent',
      position: Object.freeze([toX(12), toY(CHIM_TOP_Y + 1), toZ(66)]),
    }),
  ]);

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
