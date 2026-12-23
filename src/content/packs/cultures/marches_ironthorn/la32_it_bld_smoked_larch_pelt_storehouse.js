/**
 * @file src/content/packs/cultures/marches_ironthorn/la32_it_bld_smoked_larch_pelt_storehouse.js
 * LA32 Seat 3 / 10: c3_it_bld_smoked_larch_pelt_storehouse
 * Northern Smoked-Larch Pelt and Quartermaster Storehouse (北境烟熏落叶松皮毛军需库 / 熏制落叶松毛皮库房)
 *
 * Voxel V3 Mastercraft standalone module (1/16m = 0.0625m):
 * - Elevated damp-proof frost-granite stone pier plinth (-1.0m below grade, zero-drift
 *   LOD0/LOD1 Y-alignment) with recessed frost-ventilation arches and heavy stone steps
 * - Saddle-notched smoked-larch log storehouse walls with protruding charred log butts,
 *   forged black-iron tie-straps, vertical timber buttresses, and iron-grated frost windows
 * - Steep snow-shedding heavy iron-slate gable roof with riveted iron ridge beam, snow
 *   guards, and a cantilevered South upper-gable hoist crane lifting a bundled fur bale
 * - East sheltered lean-to shed with exterior wooden pelt-drying racks draped in snow-wolf
 *   and grizzly bear hides, stacked split firewood cordwood, and a dry-masonry pelt-tanning
 *   stone trough (zero baked water voxels)
 * - West pelt-smoking drying hearth with a continuous unobstructed vertical hollow
 *   through-flue rising straight out the riveted black-iron chimney crown
 * - Walkable two-story quartermaster interior with tally counter, fur-bale crates, red-pine
 *   loft staircase, and upper pelt-curing rafter gallery
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic material surface alignment: docs/architecture_research/semantic_material_table.json

export const entryId = 'c3_it_bld_smoked_larch_pelt_storehouse';

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.0m frost-granite damp-proof foundation skirt
const ORIGIN_Y = -(GRADE * VS); // -1.0m

const GX = 188;
const GY = 172;
const GZ = 152;

const HALF_X = GX * 0.5;
const HALF_Z = GZ * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main smoked-larch log storehouse footprint (128 x 94 vox = 8.0m x 5.875m)
const A = 20;
const B = 148;
const C = 20;
const D = 114;
const MID_X = Math.floor((A + B) / 2); // 84
const WALL_T = 5;
const FL1_Y = GRADE + 48; // y = 64 (+3.0m)
const PLATE_Y = 108; // eaves plate (+5.75m)
const RIDGE_Y = 152; // steep snow-shedding ridge (+8.5m)

// South double iron-bound cargo portal (26 vox = 1.625m wide, 38 vox = 2.375m tall)
const DOOR_X0 = MID_X - 13; // 71
const DOOR_X1 = MID_X + 13; // 97
const DOOR_Y1 = GRADE + 38;

// West pelt-smoking drying hearth & continuous vertical hollow iron chimney flue
const CHIM_X0 = 7;
const CHIM_X1 = 21;
const CHIM_Z0 = 56;
const CHIM_Z1 = 76;
const FLUE_X0 = 11;
const FLUE_X1 = 15;
const FLUE_Z0 = 63;
const FLUE_Z1 = 69;
const CHIM_TOP_Y = 160;

// East lean-to dry-masonry pelt-tanning & brine soaking stone trough (zero baked water voxels)
const BASIN_X0 = 154;
const BASIN_X1 = 174;
const BASIN_Z0 = 84;
const BASIN_Z1 = 104;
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
  mid: MID_X,
  grade: GRADE,
  plate: PLATE_Y,
});

export const spec = Object.freeze({
  id: entryId,
  name: '北境烟熏落叶松皮毛军需库',
  nameEn: 'Northern Smoked-Larch Pelt and Quartermaster Storehouse',
  polityId: 'marches_ironthorn',
  buildingRole: 'quartermaster_pelt_storehouse',
  massingTopology: 'lean_to_shed',
  defaultConditionGrade: 'weathered_commoner',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  groundOffsetY: 0,
  foundationDepthM: 1.0,
  doorClearWidthM: 1.625,
  doorClearHeightM: 2.375,
  buildingMotif: 'smoked_larch_pelt_racks',
  useSmokedLarchWalls: true,
  waterBasin: Object.freeze({
    id: 'east_pelt_tanning_stone_trough',
    kind: 'dry_masonry_tanning_trough',
    floorY: toY(BASIN_FLOOR_Y),
    rimY: toY(BASIN_RIM_Y),
    waterLevelY: toY(BASIN_WATER_Y),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(BASIN_X0 + 2), y: toY(BASIN_FLOOR_Y), z: toZ(BASIN_Z0 + 2) }),
      max: Object.freeze({ x: toX(BASIN_X1 - 2), y: toY(BASIN_RIM_Y), z: toZ(BASIN_Z1 - 2) }),
    }),
  }),
  lore: '铁荆边军囤积越冬狼熊毛皮大氅、风干肉条与军需箭矢的烟熏落叶松原木高台库房，下承防潮黑花岗岩高墩地基，上覆防雪重铁陡坡板岩瓦顶，东侧披屋檐下设外挂晾皮木架与干砌硝皮石槽，西侧配贯通铁烟囱熏皮烘干炉。',
  tags: Object.freeze([
    'culture',
    'marches_ironthorn',
    'building',
    'storehouse',
    'lean_to_shed',
    'smoked_larch',
    'voxel_v3',
    'la32',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  walkable: true,
  floorCount: 2,
  groundFloorY: 0,
  upperFloorY: toY(FL1_Y),
  ceilingClearHeightM: 2.75,
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_quartermaster_cargo_portal',
      facing: 'south',
      position: Object.freeze({ x: toX(MID_X), y: 0, z: toZ(D) }),
      widthM: 1.625,
      heightM: 2.375,
    }),
    Object.freeze({
      id: 'east_lean_to_shed_door',
      facing: 'east',
      position: Object.freeze({ x: toX(B), y: 0, z: toZ(66) }),
      widthM: 1.25,
      heightM: 2.25,
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_pelt_receiving_hall',
      label: '一层毛皮分拣与军需收发厅',
      floor: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(A + WALL_T), y: 0, z: toZ(C + WALL_T) }),
        max: Object.freeze({ x: toX(B - WALL_T), y: toY(FL1_Y - 2), z: toZ(D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'upper_pelt_curing_loft',
      label: '二层熏制毛皮风干阁楼',
      floor: 2,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(A + WALL_T), y: toY(FL1_Y), z: toZ(C + WALL_T) }),
        max: Object.freeze({ x: toX(B - WALL_T), y: toY(PLATE_Y - 2), z: toZ(D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'east_drying_rack_lean_to',
      label: '东侧披屋晾皮架与硝皮区',
      floor: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(B + 1), y: 0, z: toZ(26) }),
        max: Object.freeze({ x: toX(180), y: toY(62), z: toZ(110) }),
      }),
    }),
  ]),
  waterBasins: Object.freeze([
    Object.freeze({
      id: 'east_pelt_tanning_stone_trough',
      kind: 'dry_masonry_tanning_trough',
      floorY: toY(BASIN_FLOOR_Y),
      rimY: toY(BASIN_RIM_Y),
      waterLevelY: toY(BASIN_WATER_Y),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(BASIN_X0 + 2), y: toY(BASIN_FLOOR_Y), z: toZ(BASIN_Z0 + 2) }),
        max: Object.freeze({ x: toX(BASIN_X1 - 2), y: toY(BASIN_RIM_Y), z: toZ(BASIN_Z1 - 2) }),
      }),
    }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_pelt_smoking_drying_hearth',
        kind: 'smokehouse_drying_hearth',
        flueHollow: true,
        hearthCenter: Object.freeze({
          x: toX((FLUE_X0 + FLUE_X1) * 0.5),
          y: toY(GRADE + 4),
          z: toZ((FLUE_Z0 + FLUE_Z1) * 0.5),
        }),
        chimneyCrown: Object.freeze({
          x: toX((FLUE_X0 + FLUE_X1) * 0.5),
          y: toY(CHIM_TOP_Y),
          z: toZ((FLUE_Z0 + FLUE_Z1) * 0.5),
        }),
        flueBounds: Object.freeze({
          min: Object.freeze({ x: toX(FLUE_X0), y: toY(GRADE + 6), z: toZ(FLUE_Z0) }),
          max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIM_TOP_Y), z: toZ(FLUE_Z1) }),
        }),
      }),
    ]),
    hoistCrane: Object.freeze({
      id: 'south_gable_pelt_hoist_crane',
      position: Object.freeze({ x: toX(MID_X), y: toY(130), z: toZ(128) }),
    }),
    tallyCounter: Object.freeze({
      id: 'quartermaster_larch_tally_counter',
      position: Object.freeze({ x: toX(118), y: 0, z: toZ(88) }),
    }),
  }),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'northwest_redpine_loft_stair',
      fromFloor: 1,
      toFloor: 2,
      treads: 16,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(28), y: 0, z: toZ(28) }),
        max: Object.freeze({ x: toX(44), y: toY(FL1_Y), z: toZ(92) }),
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  granitePlinth: 0x3a414d,
  graniteSole: 0x313742,
  graniteCoping: 0x4c5461,
  larchLower: 0x573a26,
  larchUpper: 0x66452e,
  darkLarch: 0x3b2618,
  redPine: 0x885f3f,
  endgrainPine: 0xb88456,
  slateRoof: 0x3a434f,
  slateDark: 0x222933,
  blackIron: 0x242830,
  brass: 0xc29240,
  wolfLight: 0xe2e8f0,
  wolfMid: 0x9aa5b5,
  bearFur: 0x594233,
  crimsonBanner: 0x8c2323,
  lanternAmber: 0xffb838,
  emberGlow: 0xe85d22,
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
  return paint('ashlar', base);
}

function logCourseFn(base) {
  return paint('timber', base);
}

const sGranite = stoneFn(PAL.granitePlinth, 12, 6, 12);
const sGraniteSole = stoneFn(PAL.graniteSole, 12, 6, 12);
const sGraniteCap = stoneFn(PAL.graniteCoping, 10, 6, 10);
const sLarchLower = logCourseFn(PAL.larchLower);
const sLarchUpper = logCourseFn(PAL.larchUpper);
const sDarkLarch = stoneFn(PAL.darkLarch, 8, 6, 8);
const sRedPine = stoneFn(PAL.redPine, 10, 4, 10);
const sEndgrain = stoneFn(PAL.endgrainPine, 4, 4, 4);
const sSlate = (x, y, z) => {
  const row = Math.floor(y / 5);
  const base = row % 2 === 0 ? PAL.slateRoof : PAL.slateDark;
  return blockTone(base, x, y, z, 0.04, 10, 5, 10);
};
const sWolfLight = stoneFn(PAL.wolfLight, 6, 6, 6);
const sWolfMid = stoneFn(PAL.wolfMid, 6, 6, 6);
const sBearFur = stoneFn(PAL.bearFur, 6, 6, 6);

function buildGranitePierPlinth(g) {
  // Main storehouse elevated damp-proof frost-granite plinth (hollow interior for tight budget)
  fillBox(g, A - 3, 0, C - 3, B + 3, GRADE - 4, D + 3, sGranite);
  fillBox(g, A - 4, GRADE - 3, C - 4, B + 4, GRADE - 1, D + 4, sGraniteCap);
  clearBox(g, A + 5, 3, C + 5, B - 5, GRADE - 3, D - 5);
  fillBox(g, A, GRADE - 2, C, B, GRADE - 1, D, sRedPine);

  // Damp-proof granite stone pier relief recesses along plinth perimeter
  for (let x = A + 10; x <= B - 16; x += 22) {
    clearBox(g, x, 4, C - 3, x + 8, GRADE - 5, C - 2);
    clearBox(g, x, 4, D + 2, x + 8, GRADE - 5, D + 3);
  }
  for (let z = C + 10; z <= D - 16; z += 22) {
    clearBox(g, A - 3, 4, z, A - 2, GRADE - 5, z + 8);
  }

  // South covered loading porch plinth & wide granite loading steps
  fillBox(g, MID_X - 26, 0, D + 1, MID_X + 26, GRADE - 4, 134, sGranite);
  fillBox(g, MID_X - 27, GRADE - 3, D + 1, MID_X + 27, GRADE - 1, 135, sGraniteCap);
  clearBox(g, MID_X - 18, 3, D + 5, MID_X + 18, GRADE - 3, 128);
  fillBox(g, MID_X - 25, GRADE - 2, D + 1, MID_X + 25, GRADE - 1, 133, sRedPine);
  fillBox(g, MID_X - 18, 0, 136, MID_X + 18, GRADE - 4, 141, sGraniteCap);
  fillBox(g, MID_X - 16, 0, 142, MID_X + 16, GRADE - 8, 146, sGraniteSole);

  // East lean-to pelt-drying & firewood shed plinth
  fillBox(g, B + 1, 0, 26, 181, GRADE - 4, 110, sGranite);
  fillBox(g, B + 1, GRADE - 3, 25, 182, GRADE - 1, 111, sGraniteCap);
  clearBox(g, B + 6, 3, 32, 174, GRADE - 3, 104);
  fillBox(g, B + 1, GRADE - 2, 27, 180, GRADE - 1, 109, sGraniteSole);

  // West smokehouse hearth stone footing
  fillBox(g, CHIM_X0 - 1, 0, CHIM_Z0 - 1, A - 1, GRADE - 1, CHIM_Z1 + 1, sGranite);
}

function buildIronGratedWindow(g, face, cx, y0, y1, halfW, glassList, opts = {}) {
  const { shutters = true, ironGrate = true } = opts;
  const edge = face === 'south' ? D : face === 'north' ? C : face === 'west' ? A : B;
  const dir = face === 'south' || face === 'east' ? 1 : -1;

  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? D - WALL_T + 1 : C;
    const zOut = face === 'south' ? D : C + WALL_T - 1;
    clearBox(g, cx - halfW, y0, zIn, cx + halfW, y1, zOut);
    // Heavy smoked-larch window casing & projecting frost sill + iron lintel
    fillBox(g, cx - halfW - 2, y0 - 2, edge, cx + halfW + 2, y0 - 1, edge + dir * 3, sDarkLarch);
    fillBox(g, cx - halfW - 2, y0, edge, cx - halfW - 1, y1 + 1, edge + dir * 2, sDarkLarch);
    fillBox(g, cx + halfW + 1, y0, edge, cx + halfW + 2, y1 + 1, edge + dir * 2, sDarkLarch);
    fillBox(g, cx - halfW - 3, y1 + 1, edge, cx + halfW + 3, y1 + 3, edge + dir * 3, PAL.blackIron, MAT_METAL);

    const zMid = face === 'south' ? D - 2 : C + 2;
    if (ironGrate) {
      fillBox(g, cx, y0, zMid, cx, y1, zMid, PAL.blackIron, MAT_METAL);
      const yMid = Math.floor((y0 + y1) / 2);
      fillBox(g, cx - halfW, yMid, zMid, cx + halfW, yMid, zMid, PAL.blackIron, MAT_METAL);
    }
    if (shutters) {
      const shW = Math.max(4, Math.floor(halfW * 0.75));
      const zSh = edge + dir;
      fillBox(g, cx - halfW - 2 - shW, y0, zSh, cx - halfW - 3, y1, zSh + dir, sRedPine);
      fillBox(g, cx + halfW + 3, y0, zSh, cx + halfW + 2 + shW, y1, zSh + dir, sRedPine);
      // Forged iron strap hinges on shutters
      fillBox(g, cx - halfW - 1 - shW, y0 + 3, zSh + dir, cx - halfW - 3, y0 + 4, zSh + dir, PAL.blackIron, MAT_METAL);
      fillBox(g, cx + halfW + 3, y0 + 3, zSh + dir, cx + halfW + 1 + shW, y0 + 4, zSh + dir, PAL.blackIron, MAT_METAL);
    }

    glassList.push({
      position: [toX(cx), toY((y0 + y1) * 0.5), toZ(zMid)],
      rotation: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(halfW * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
      tint: 0xd0e2eb,
      opacity: 0.44,
    });
  } else {
    const xIn = face === 'east' ? B - WALL_T + 1 : A;
    const xOut = face === 'east' ? B : A + WALL_T - 1;
    clearBox(g, xIn, y0, cx - halfW, xOut, y1, cx + halfW);
    fillBox(g, edge, y0 - 2, cx - halfW - 2, edge + dir * 3, y0 - 1, cx + halfW + 2, sDarkLarch);
    fillBox(g, edge, y0, cx - halfW - 2, edge + dir * 2, y1 + 1, cx - halfW - 1, sDarkLarch);
    fillBox(g, edge, y0, cx + halfW + 1, edge + dir * 2, y1 + 1, cx + halfW + 2, sDarkLarch);
    fillBox(g, edge, y1 + 1, cx - halfW - 3, edge + dir * 3, y1 + 3, cx + halfW + 3, PAL.blackIron, MAT_METAL);

    const xMid = face === 'east' ? B - 2 : A + 2;
    if (ironGrate) {
      fillBox(g, xMid, y0, cx, xMid, y1, cx, PAL.blackIron, MAT_METAL);
      const yMid = Math.floor((y0 + y1) / 2);
      fillBox(g, xMid, yMid, cx - halfW, xMid, yMid, cx + halfW, PAL.blackIron, MAT_METAL);
    }
    if (shutters) {
      const shW = Math.max(4, Math.floor(halfW * 0.75));
      const xSh = edge + dir;
      fillBox(g, xSh, y0, cx - halfW - 2 - shW, xSh + dir, y1, cx - halfW - 3, sRedPine);
      fillBox(g, xSh, y0, cx + halfW + 3, xSh + dir, y1, cx + halfW + 2 + shW, sRedPine);
    }

    glassList.push({
      position: [toX(xMid), toY((y0 + y1) * 0.5), toZ(cx)],
      rotation: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(halfW * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)],
      tint: 0xd0e2eb,
      opacity: 0.44,
    });
  }
}

function buildSmokedLarchWallsPorchAndLeanTo(g, glassList, clothList) {
  // 1. Two-story smoked-larch log shell (hollow interior)
  fillBox(g, A, GRADE, C, B, FL1_Y, D, sLarchLower);
  fillBox(g, A, FL1_Y + 1, C, B, PLATE_Y, D, sLarchUpper);
  clearBox(g, A + WALL_T, GRADE, C + WALL_T, B - WALL_T, PLATE_Y + 2, D - WALL_T);

  // 2. Saddle-notched charred-larch corner log pilasters & projecting golden endgrain log butts
  for (const qx of [A, B - 4]) {
    for (const qz of [C, D - 4]) {
      fillBox(g, qx - 4, GRADE, qz, qx + 8, PLATE_Y - 1, qz + 4, sDarkLarch);
      fillBox(g, qx, GRADE, qz - 4, qx + 4, PLATE_Y - 1, qz + 8, sDarkLarch);
      for (let ly = GRADE + 3; ly <= PLATE_Y - 5; ly += 10) {
        fillBox(g, qx - 4, ly, qz + 1, qx - 4, ly + 3, qz + 3, sEndgrain);
        fillBox(g, qx + 8, ly, qz + 1, qx + 8, ly + 3, qz + 3, sEndgrain);
        fillBox(g, qx + 1, ly + 4, qz - 4, qx + 3, ly + 7, qz - 4, sEndgrain);
        fillBox(g, qx + 1, ly + 4, qz + 8, qx + 3, ly + 7, qz + 8, sEndgrain);
      }
    }
  }

  // Heavy vertical timber buttress pilasters & forged black-iron tie-strap bands across all 4 walls
  for (const bx of [A + 28, A + 56, B - 56, B - 28]) {
    fillBox(g, bx - 2, GRADE, C - 4, bx + 2, PLATE_Y - 1, C - 1, sDarkLarch);
    fillBox(g, bx - 3, GRADE, C - 5, bx + 3, GRADE + 10, C - 1, sGranite);
    fillBox(g, bx - 2, GRADE + 16, C - 5, bx + 2, GRADE + 18, C - 1, PAL.blackIron, MAT_METAL);
    fillBox(g, bx - 2, FL1_Y - 1, C - 5, bx + 2, FL1_Y + 1, C - 1, PAL.blackIron, MAT_METAL);
  }
  for (const bx of [A + 26, B - 26]) {
    fillBox(g, bx - 2, GRADE, D + 1, bx + 2, PLATE_Y - 1, D + 4, sDarkLarch);
    fillBox(g, bx - 3, GRADE, D + 1, bx + 3, GRADE + 10, D + 5, sGranite);
  }
  for (const wz of [C + 20, D - 20]) {
    fillBox(g, A - 4, GRADE, wz - 2, A - 1, PLATE_Y - 1, wz + 2, sDarkLarch);
    fillBox(g, A - 5, GRADE, wz - 3, A - 1, GRADE + 10, wz + 3, sGranite);
    fillBox(g, A - 5, FL1_Y - 1, wz - 2, A - 1, FL1_Y + 1, wz + 2, PAL.blackIron, MAT_METAL);
  }
  for (const ez of [C + 24, D - 24]) {
    fillBox(g, B + 1, FL1_Y + 4, ez - 2, B + 4, PLATE_Y - 1, ez + 2, sDarkLarch);
  }

  // Continuous forged black-iron girth straps & timber corbel brackets at floor & eaves
  for (const yBand of [FL1_Y - 1, PLATE_Y - 3]) {
    fillBox(g, A - 2, yBand, C - 2, B + 2, yBand + 1, C, PAL.blackIron, MAT_METAL);
    fillBox(g, A - 2, yBand, D, B + 2, yBand + 1, D + 2, PAL.blackIron, MAT_METAL);
    fillBox(g, A - 2, yBand, C - 2, A, yBand + 1, D + 2, PAL.blackIron, MAT_METAL);
    fillBox(g, B, yBand, C - 2, B + 2, yBand + 1, D + 2, PAL.blackIron, MAT_METAL);
  }
  for (let x = A + 10; x <= B - 10; x += 12) {
    fillBox(g, x, PLATE_Y - 5, C - 3, x + 2, PLATE_Y - 3, C - 1, sDarkLarch);
    fillBox(g, x, PLATE_Y - 5, D + 1, x + 2, PLATE_Y - 3, D + 3, sDarkLarch);
  }
  for (let z = C + 10; z <= D - 10; z += 12) {
    fillBox(g, A - 3, PLATE_Y - 5, z, A - 1, PLATE_Y - 3, z + 2, sDarkLarch);
    fillBox(g, B + 1, PLATE_Y - 5, z, B + 3, PLATE_Y - 3, z + 2, sDarkLarch);
  }

  // 3. Clear South double quartermaster cargo portal, East lean-to doorway & 2F South loft hoist hatch
  clearBox(g, DOOR_X0, GRADE, D - WALL_T, DOOR_X1, DOOR_Y1, D + 2);
  fillBox(g, DOOR_X0 - 3, GRADE, D - 1, DOOR_X0 - 1, DOOR_Y1 + 2, D + 3, sDarkLarch);
  fillBox(g, DOOR_X1 + 1, GRADE, D - 1, DOOR_X1 + 3, DOOR_Y1 + 2, D + 3, sDarkLarch);
  fillBox(g, DOOR_X0 - 4, DOOR_Y1 + 1, D - 1, DOOR_X1 + 4, DOOR_Y1 + 4, D + 3, PAL.blackIron, MAT_METAL);

  clearBox(g, B - WALL_T, GRADE, 56, B + 2, GRADE + 36, 76);
  fillBox(g, B - 1, GRADE, 54, B + 2, GRADE + 38, 55, sDarkLarch);
  fillBox(g, B - 1, GRADE, 77, B + 2, GRADE + 38, 78, sDarkLarch);

  // 2F South double loft loading hatch doors swung open outward + iron strap hinges
  clearBox(g, MID_X - 10, FL1_Y + 4, D - WALL_T, MID_X + 10, FL1_Y + 34, D + 2);
  fillBox(g, MID_X - 18, FL1_Y + 4, D + 1, MID_X - 11, FL1_Y + 34, D + 3, sRedPine);
  fillBox(g, MID_X + 11, FL1_Y + 4, D + 1, MID_X + 18, FL1_Y + 34, D + 3, sRedPine);
  fillBox(g, MID_X - 17, FL1_Y + 10, D + 3, MID_X - 11, FL1_Y + 12, D + 4, PAL.blackIron, MAT_METAL);
  fillBox(g, MID_X + 11, FL1_Y + 10, D + 3, MID_X + 17, FL1_Y + 12, D + 4, PAL.blackIron, MAT_METAL);
  fillBox(g, MID_X - 17, FL1_Y + 26, D + 3, MID_X - 11, FL1_Y + 28, D + 4, PAL.blackIron, MAT_METAL);
  fillBox(g, MID_X + 11, FL1_Y + 26, D + 3, MID_X + 17, FL1_Y + 28, D + 4, PAL.blackIron, MAT_METAL);

  // 4. Recessed iron-grated storehouse windows across all 4 facades (16 glass panes)
  buildIronGratedWindow(g, 'south', 36, GRADE + 18, GRADE + 34, 5, glassList);
  buildIronGratedWindow(g, 'south', 132, GRADE + 18, GRADE + 34, 5, glassList);
  buildIronGratedWindow(g, 'south', 36, FL1_Y + 12, FL1_Y + 28, 5, glassList);
  buildIronGratedWindow(g, 'south', 132, FL1_Y + 12, FL1_Y + 28, 5, glassList);

  buildIronGratedWindow(g, 'north', 36, GRADE + 18, GRADE + 34, 5, glassList);
  buildIronGratedWindow(g, 'north', 84, GRADE + 18, GRADE + 34, 6, glassList);
  buildIronGratedWindow(g, 'north', 132, GRADE + 18, GRADE + 34, 5, glassList);
  buildIronGratedWindow(g, 'north', 36, FL1_Y + 12, FL1_Y + 28, 5, glassList);
  buildIronGratedWindow(g, 'north', 84, FL1_Y + 12, FL1_Y + 28, 6, glassList);
  buildIronGratedWindow(g, 'north', 132, FL1_Y + 12, FL1_Y + 28, 5, glassList);

  buildIronGratedWindow(g, 'west', 32, GRADE + 18, GRADE + 34, 5, glassList);
  buildIronGratedWindow(g, 'west', 100, GRADE + 18, GRADE + 34, 5, glassList);
  buildIronGratedWindow(g, 'west', 32, FL1_Y + 12, FL1_Y + 28, 5, glassList);
  buildIronGratedWindow(g, 'west', 100, FL1_Y + 12, FL1_Y + 28, 5, glassList);

  buildIronGratedWindow(g, 'east', 46, FL1_Y + 16, FL1_Y + 30, 5, glassList);
  buildIronGratedWindow(g, 'east', 88, FL1_Y + 16, FL1_Y + 30, 5, glassList);

  // 5. South Covered Loading Porch with heavy posts, snow hood, iron lanterns & garrison banners
  for (const px of [MID_X - 24, MID_X + 20]) {
    fillBox(g, px, GRADE, 129, px + 4, GRADE + 42, 133, sDarkLarch);
    fillBox(g, px - 1, GRADE, 128, px + 5, GRADE + 6, 134, sGraniteCap);
    fillBox(g, px + 1, GRADE + 38, D + 1, px + 3, GRADE + 42, 133, sDarkLarch);
  }
  // Porch snow-shedding slate canopy (y = 58..68)
  for (let k = 0; k < 10; k += 1) {
    const zf = 135 - Math.floor(k * 1.6);
    fillBox(g, MID_X - 27, GRADE + 42 + k, Math.max(D + 1, zf - 3), MID_X + 27, GRADE + 42 + k, zf, sSlate);
  }
  fillBox(g, MID_X - 27, GRADE + 42, 134, MID_X + 27, GRADE + 43, 136, PAL.blackIron, MAT_METAL);
  // Hanging forged-iron storm lanterns flanking cargo portal
  for (const lx of [MID_X - 18, MID_X + 18]) {
    fillBox(g, lx, GRADE + 34, 130, lx + 1, GRADE + 41, 131, PAL.blackIron, MAT_METAL);
    fillBox(g, lx - 1, GRADE + 28, 129, lx + 2, GRADE + 34, 132, PAL.blackIron, MAT_METAL);
    fillBox(g, lx, GRADE + 29, 130, lx + 1, GRADE + 33, 131, PAL.lanternAmber, MAT_LAMP);
  }
  clothList.push(
    {
      id: 'ironthorn_porch_banner_west',
      position: [toX(MID_X - 22), toY(GRADE + 38), toZ(134)],
      rotation: [0, 0, 0],
      size: [0.56, 0.96],
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.05,
    },
    {
      id: 'ironthorn_porch_banner_east',
      position: [toX(MID_X + 22), toY(GRADE + 38), toZ(134)],
      rotation: [0, 0, 0],
      size: [0.56, 0.96],
      tint: PAL.crimsonBanner,
      pin: 'top',
      amplitude: 0.05,
    },
  );

  // 6. West Pelt-Smoking Drying Hearth & TRUE Continuous Vertical Hollow Iron Chimney Flue
  fillBox(g, CHIM_X0, GRADE, CHIM_Z0, CHIM_X1, FL1_Y + 4, CHIM_Z1, sGranite);
  fillBox(g, CHIM_X0 - 1, GRADE + 22, CHIM_Z0 - 1, CHIM_X1, GRADE + 24, CHIM_Z1 + 1, PAL.blackIron, MAT_METAL);
  fillBox(g, CHIM_X0 - 1, FL1_Y + 2, CHIM_Z0 - 1, CHIM_X1, FL1_Y + 4, CHIM_Z1 + 1, sGraniteCap);
  // Riveted black-iron smokehouse chimney stack rising above roof ridge (y = FL1_Y+5..CHIM_TOP_Y)
  fillBox(g, CHIM_X0 + 2, FL1_Y + 5, CHIM_Z0 + 3, CHIM_X1 - 2, CHIM_TOP_Y, CHIM_Z1 - 3, PAL.blackIron, MAT_METAL);
  for (const ry of [FL1_Y + 24, PLATE_Y, PLATE_Y + 24, CHIM_TOP_Y - 3]) {
    fillBox(g, CHIM_X0 + 1, ry, CHIM_Z0 + 2, CHIM_X1 - 1, ry + 1, CHIM_Z1 - 2, PAL.brass, MAT_METAL);
  }
  // Interior smokehouse firebox facing East (+X) + glowing larch embers
  clearBox(g, FLUE_X0, GRADE + 2, CHIM_Z0 + 4, CHIM_X1 + 6, GRADE + 20, CHIM_Z1 - 4);
  fillBox(g, FLUE_X0 + 1, GRADE + 2, CHIM_Z0 + 5, FLUE_X1 + 1, GRADE + 3, CHIM_Z1 - 5, PAL.emberGlow, MAT_LAMP);
  // CRITICAL: True continuous unobstructed vertical hollow through-flue straight out chimney crown!
  clearBox(g, FLUE_X0, GRADE + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // 7. East Sheltered Lean-To Shed: Pelt-Drying Racks, Firewood Cordwood & Dry Tanning Stone Trough
  for (const pz of [28, 66, 104]) {
    fillBox(g, 175, GRADE, pz, 179, GRADE + 42, pz + 4, sDarkLarch);
    fillBox(g, 174, GRADE, pz - 1, 180, GRADE + 6, pz + 5, sGraniteCap);
  }
  fillBox(g, 175, GRADE + 40, 28, 179, GRADE + 43, 108, sDarkLarch);
  // Steep snow-shedding iron-slate lean-to roof sloping East from B+1 (y=80) to 183 (y=58)
  for (let x = B + 1; x <= 183; x += 1) {
    const t = (x - (B + 1)) / (183 - (B + 1));
    const yRoof = Math.round(80 - t * 22);
    fillBox(g, x, yRoof, 24, x, yRoof + 2, 112, sSlate);
  }
  fillBox(g, 182, 57, 24, 184, 60, 112, PAL.blackIron, MAT_METAL);

  // Exterior wooden pelt-drying racks draped with snow-wolf & grizzly bear hides (z = 36..62)
  fillBox(g, 158, GRADE, 38, 160, GRADE + 28, 40, sDarkLarch);
  fillBox(g, 158, GRADE, 58, 160, GRADE + 28, 60, sDarkLarch);
  fillBox(g, 158, GRADE + 26, 36, 160, GRADE + 28, 62, sRedPine);
  // Draped snow-wolf pelt & grizzly bear pelt hanging over drying rail
  fillBox(g, 156, GRADE + 10, 41, 162, GRADE + 25, 48, sWolfLight);
  fillBox(g, 157, GRADE + 12, 42, 161, GRADE + 22, 47, sWolfMid);
  fillBox(g, 156, GRADE + 11, 50, 162, GRADE + 25, 57, sBearFur);

  // Split red-pine firewood cordwood stack along North lean-to bay (z = 27..35)
  fillBox(g, 152, GRADE, 27, 172, GRADE + 16, 34, sRedPine);
  for (let ly = GRADE + 2; ly <= GRADE + 14; ly += 4) {
    for (let lx = 154; lx <= 170; lx += 4) {
      fillBox(g, lx, ly, 34, lx + 2, ly + 2, 35, sEndgrain);
    }
  }

  // Dry-Masonry Pelt-Tanning & Brine Soaking Stone Trough (ZERO baked water voxels)
  fillBox(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, sGranite);
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, sGraniteCap);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, sGraniteCap);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, sGraniteCap);
  fillBox(g, BASIN_X1, BASIN_RIM_Y, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, sGraniteCap);

  // Hanging wolf-pelt curing hide on East lean-to drying rail (pin: 'top')
  clothList.push({
    id: 'east_leanto_wolf_pelt_hide',
    position: [toX(174), toY(GRADE + 32), toZ(74)],
    rotation: [0, Math.PI * 0.5, 0],
    size: [0.68, 0.92],
    tint: PAL.wolfLight,
    pin: 'top',
    amplitude: 0.04,
  });
}

function buildSteepIronSlateRoofAndHoist(g) {
  const overX = 7;
  const overZ = 6;
  const rx0 = A - overX;
  const rx1 = B + overX;
  const rz0 = C - overZ;
  const rz1 = D + overZ;
  const zCenter = Math.round((C + D) * 0.5); // 67
  const halfSpanZ = zCenter - rz0; // 53
  const rise = RIDGE_Y - PLATE_Y; // 44

  // 1. Steep East-West gable end walls (West & East triangular smoked-larch gables)
  for (let y = PLATE_Y + 1; y <= RIDGE_Y - 2; y += 1) {
    const t = (y - PLATE_Y) / rise;
    const halfW = Math.max(2, Math.round((1 - t) * ((D - C) * 0.5)));
    fillBox(g, A, y, zCenter - halfW, A + WALL_T - 1, y, zCenter + halfW, sLarchUpper);
    fillBox(g, B - WALL_T + 1, y, zCenter - halfW, B, y, zCenter + halfW, sLarchUpper);
  }
  // West & East gable decorative smoked-larch verge crossbeams & iron louver vents
  fillBox(g, A - 2, PLATE_Y + 14, zCenter - 6, A, PLATE_Y + 26, zCenter + 6, PAL.blackIron, MAT_METAL);
  fillBox(g, B, PLATE_Y + 14, zCenter - 6, B + 2, PLATE_Y + 26, zCenter + 6, PAL.blackIron, MAT_METAL);

  // 2. Steep snow-shedding iron-slate pitched roof (East-West ridge at z = zCenter)
  for (let y = PLATE_Y - 1; y <= RIDGE_Y; y += 1) {
    const t = Math.max(0, (y - PLATE_Y) / rise);
    const span = Math.max(1, Math.round((1 - t) * halfSpanZ));
    const zn = zCenter - span;
    const zs = zCenter + span;
    fillBox(g, rx0, y, zn, rx1, y, zn + 3, sSlate);
    fillBox(g, rx0, y, zs - 3, rx1, y, zs, sSlate);
  }
  // Heavy riveted black-iron ridge beam, snow-guard cleats & gilded wolf-fang ridge finials
  fillBox(g, rx0 - 1, RIDGE_Y - 1, zCenter - 2, rx1 + 1, RIDGE_Y + 3, zCenter + 2, PAL.blackIron, MAT_METAL);
  for (let x = rx0 + 10; x <= rx1 - 10; x += 20) {
    fillBox(g, x, PLATE_Y + 8, rz0 + 9, x + 6, PLATE_Y + 11, rz0 + 11, PAL.blackIron, MAT_METAL);
    fillBox(g, x, PLATE_Y + 8, rz1 - 11, x + 6, PLATE_Y + 11, rz1 - 9, PAL.blackIron, MAT_METAL);
  }
  for (const fx of [rx0, rx1]) {
    fillBox(g, fx - 1, RIDGE_Y + 3, zCenter - 1, fx + 1, RIDGE_Y + 11, zCenter + 1, PAL.blackIron, MAT_METAL);
    fillBox(g, fx, RIDGE_Y + 9, zCenter - 3, fx, RIDGE_Y + 11, zCenter + 3, PAL.brass, MAT_METAL);
  }

  // 3. South Cantilevered Dormer Hoist Gable & Pulley Crane Lifting a Bundled Wolf/Bear Fur Bale
  // Projecting South hoist dormer roof & heavy smoked-larch hoist boom (x = MID_X-14..MID_X+14)
  for (let y = PLATE_Y + 2; y <= PLATE_Y + 26; y += 1) {
    const t = (y - (PLATE_Y + 2)) / 24;
    const halfX = Math.max(2, Math.round((1 - t) * 16));
    fillBox(g, MID_X - halfX, y, D - 10, MID_X - halfX + 2, y, D + 14, sSlate);
    fillBox(g, MID_X + halfX - 2, y, D - 10, MID_X + halfX, y, D + 14, sSlate);
  }
  fillBox(g, MID_X - 2, PLATE_Y + 25, D - 10, MID_X + 2, PLATE_Y + 28, D + 16, PAL.blackIron, MAT_METAL);
  // Hoist boom beam extending out to z = 134
  fillBox(g, MID_X - 2, PLATE_Y + 18, D - 6, MID_X + 2, PLATE_Y + 22, 134, sDarkLarch);
  fillBox(g, MID_X - 2, PLATE_Y + 13, 128, MID_X + 2, PLATE_Y + 18, 132, PAL.blackIron, MAT_METAL);
  // Iron hoist chain & suspended wolf-and-bear pelt bundle
  fillBox(g, MID_X, FL1_Y + 34, 130, MID_X, PLATE_Y + 13, 130, PAL.blackIron, MAT_METAL);
  fillBox(g, MID_X - 6, FL1_Y + 22, 126, MID_X + 6, FL1_Y + 33, 134, sBearFur);
  fillBox(g, MID_X - 5, FL1_Y + 24, 125, MID_X + 5, FL1_Y + 31, 135, sWolfLight);
  fillBox(g, MID_X - 6, FL1_Y + 27, 125, MID_X + 6, FL1_Y + 28, 135, PAL.crimsonBanner);

  // Exposed dark-larch rafter tails under North & South eaves
  for (let x = A; x <= B; x += 12) {
    fillBox(g, x, PLATE_Y - 4, D + 1, x + 1, PLATE_Y - 2, D + overZ - 1, sDarkLarch);
    fillBox(g, x, PLATE_Y - 4, C - overZ + 1, x + 1, PLATE_Y - 2, C - 1, sDarkLarch);
  }
}

function buildQuartermasterInterior(g) {
  // 2F red-pine loft floor deck + heavy smoked-larch joists
  fillBox(g, A + WALL_T, FL1_Y - 2, C + WALL_T, B - WALL_T, FL1_Y, D - WALL_T, sRedPine);
  for (let z = C + 16; z <= D - 16; z += 18) {
    fillBox(g, A + WALL_T, FL1_Y - 4, z, B - WALL_T, FL1_Y - 3, z + 2, sDarkLarch);
  }

  // 16-tread red-pine loft staircase along NW bay (x = 28..44, ascending North to South)
  const stX0 = 28;
  const stX1 = 44;
  clearBox(g, stX0, FL1_Y - 2, 28, stX1, FL1_Y + 2, 94);
  for (let i = 0; i < 16; i += 1) {
    const ty = GRADE + (i + 1) * 3;
    const tz0 = 32 + i * 4;
    fillBox(g, stX0, Math.max(GRADE, ty - 3), tz0, stX1, ty, tz0 + 3, sRedPine);
  }
  fillBox(g, stX1 + 1, FL1_Y + 1, 28, stX1 + 2, FL1_Y + 12, 94, sDarkLarch);

  // 1F Quartermaster smoked-larch tally counter & stacked wolf/bear pelt bales
  fillBox(g, 108, GRADE, 82, 136, GRADE + 14, 92, sDarkLarch);
  fillBox(g, 107, GRADE + 14, 81, 137, GRADE + 15, 93, sRedPine);
  fillBox(g, 118, GRADE + 16, 85, 126, GRADE + 19, 89, PAL.brass, MAT_METAL);

  // Stacked pelt bales & salted-provision crates on 1F North wall
  fillBox(g, 56, GRADE, 28, 72, GRADE + 12, 42, sBearFur);
  fillBox(g, 76, GRADE, 28, 92, GRADE + 14, 42, sWolfLight);
  fillBox(g, 96, GRADE, 28, 112, GRADE + 12, 42, sRedPine);
  fillBox(g, 116, GRADE, 28, 134, GRADE + 16, 42, sWolfMid);

  // 2F Pelt-curing overhead hanging rack & bundled winter furs
  fillBox(g, 56, FL1_Y + 1, 32, 134, FL1_Y + 14, 44, sBearFur);
  fillBox(g, 60, FL1_Y + 14, 34, 130, FL1_Y + 20, 42, sWolfLight);
}


export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'east_pelt_tanning_stone_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 180,
    spillRimY: 0.5625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'tanning_trough_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 4.5, y: 0.5625, z: 1.625 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5,
      }),
    ]),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_quartermaster_cargo_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.6 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'quartermaster_pelt_storehouse',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'quartermaster_entry_station',
      kind: 'station',
      domain: 'storehouse_receiving',
      socket: 'south_quartermaster_cargo_portal',
      at: Object.freeze([0, 0, 3.2]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.2,9.25,8.4],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-0.5,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_pelt_receiving_hall","floorId":0,"floorY":0,"ceiling":2.75,"kind":"storehouse_hall","x":-0.5,"z":0,"hx":3.2,"hz":2.4},{"roomId":"east_drying_rack_lean_to","floorId":0,"floorY":0,"ceiling":2.5,"kind":"lean_to_shed","x":3.6,"z":0,"hx":0.9,"hz":2.2}],"connectors":[{"id":"east_lean_to_door","kind":"door","from":"main_pelt_receiving_hall","to":"east_drying_rack_lean_to","points":[[2.5,0,0],[2.9,0,0]]}],"targets":[{"id":"target_main_hall","kind":"receiving","at":[-0.5,0,0]},{"id":"target_east_shed","kind":"drying","at":[3.6,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_pelt_receiving_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_pelt_receiving_hall","floorId":0,"floorY":0,"ceiling":2.75,"kind":"storehouse_hall","x":0.5,"z":0,"hx":3.2,"hz":2.4},{"roomId":"east_drying_rack_lean_to","floorId":0,"floorY":0,"ceiling":2.5,"kind":"lean_to_shed","x":-3.6,"z":0,"hx":0.9,"hz":2.2}],"connectors":[{"id":"east_lean_to_door_alt","kind":"door","from":"main_pelt_receiving_hall","to":"east_drying_rack_lean_to","points":[[-2.5,0,0],[-2.9,0,0]]}],"targets":[{"id":"target_main_hall","kind":"receiving","at":[0.5,0,0]},{"id":"target_east_shed","kind":"drying","at":[-3.6,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_pelt_receiving_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(GX, GY, GZ, VS);
  const glassList = [];
  const clothList = [];

  buildGranitePierPlinth(g);
  buildSmokedLarchWallsPorchAndLeanTo(g, glassList, clothList);
  buildSteepIronSlateRoofAndHoist(g);
  buildQuartermasterInterior(g);

  // ArchitecturalRelief facade articulation on existing storehouse wall planes (zero footprint expansion)
  const frontF = wallFrame(g, 'front', D);
  const rearF = wallFrame(g, 'rear', C);
  const leftF = wallFrame(g, 'left', A);
  const rightF = wallFrame(g, 'right', B);
  const pierWood = paint('timber', PAL.darkLarch);
  const pierStone = paint('ashlar', PAL.graniteCoping);
  for (const px of [A + 6, B - 6]) {
    steppedPier(frontF, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: pierWood, trim: pierStone });
    steppedPier(rearF, { center: px, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: pierWood, trim: pierStone });
  }
  for (const pz of [C + 6, D - 6]) {
    steppedPier(leftF, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: pierWood, trim: pierStone });
    steppedPier(rightF, { center: pz, base: GRADE, spring: PLATE_Y - 2, half: 2, stone: pierWood, trim: pierStone });
  }
  archRing(frontF, {
    center: Math.round((DOOR_X0 + DOOR_X1) * 0.5),
    spring: DOOR_Y1 - 4,
    radius: 13,
    thickness: 2,
    depth: 2,
    stone: pierStone,
    joint: PAL.blackIron,
    key: PAL.brass,
  });

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    lod1: true,
    surface: 'timber',
  });

  // Shift both LOD0 and LOD1 buffers directly by ORIGIN_Y (-1.0m) with zero drift
  const bufs = h.object3D?.buffers || [];
  for (let bi = 0; bi < bufs.length; bi += 1) {
    const pos = bufs[bi]?.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
    }
    if (bufs[bi]?.bounds) {
      bufs[bi].bounds.min.y = +(bufs[bi].bounds.min.y + ORIGIN_Y).toFixed(4);
      bufs[bi].bounds.max.y = +(bufs[bi].bounds.max.y + ORIGIN_Y).toFixed(4);
    }
  }
  if (h.bounds) {
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) {
      h.object3D.bounds = h.bounds;
    }
  }
  h.groundOffsetY = 0;

  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.glassPanes = Object.freeze(glassList);
  h.clothParts = Object.freeze(clothList);
  h.kineticParts = kineticParts;
  h.fluidContainers = fluidContainers;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  h.kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'gable_hoist_pulley_bale',
      kind: 'hoist_pendulum',
      axis: 'x',
      pivot: Object.freeze([toX(MID_X), toY(PLATE_Y + 15), toZ(130)]),
      amplitudeRad: 0.06,
      periodSec: 4.8,
    }),
    Object.freeze({
      id: 'east_drying_rack_pelts',
      kind: 'wind_sway_hide',
      axis: 'z',
      pivot: Object.freeze([toX(159), toY(GRADE + 27), toZ(49)]),
      amplitudeRad: 0.08,
      periodSec: 3.6,
    }),
    Object.freeze({
      id: 'porch_iron_storm_lantern',
      kind: 'lantern_pendulum',
      axis: 'z',
      pivot: Object.freeze([toX(MID_X - 18), toY(GRADE + 40), toZ(130)]),
      amplitudeRad: 0.05,
      periodSec: 3.2,
    }),
  ]);

  return h;
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
function __arch46OrigBuild(...args) {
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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
