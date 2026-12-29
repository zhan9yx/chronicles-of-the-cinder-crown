/**
 * @file src/content/packs/buildings_rural/la28_rur_beekeeper_lavender_apiary_cottage.js
 * LA28 Seat 8 / 10: c5_rur_beekeeper_lavender_apiary_cottage
 * Flower-Hedge Thatched Beekeeper Lavender Apiary Cottage (花篱草顶蜂农蜜舍 / 养蜂人薰衣草蜂房小屋)
 *
 * Voxel V3 Mastercraft standalone module (1/16m = 0.0625m):
 * - Deep hollow limestone slope plinth (-1.0m below grade, zero-drift LOD0/LOD1 Y-alignment)
 * - Warm yellow-cream plaster half-timbered L-wing cottage with stepped corner quoins,
 *   exposed timber framing, recessed mullioned windows with emerald shutters and blooming
 *   purple lavender window boxes, and climbing emerald ivy vines
 * - Thick golden-ochre thatched hipped roof with rolled eaves, woven ridge cap, and dual
 *   dormer windows
 * - South timber entry porch with chamfered oak posts, hanging wrought-iron hexagonal
 *   honeycomb signboard, warm lantern, and lavender-dyed linen awning valances
 * - East stone-curbed lavender hedge terrace with open-rafter timber apiary pergola,
 *   4 tiered painted wooden Langstroth beehives (gold, mint, rose, lilac), terracotta
 *   honey jars, and a dry-masonry shallow bee-drinking stone trough (zero baked water voxels)
 * - West rubble-stone and brick wax-melting hearth with continuous unobstructed vertical
 *   hollow through-flue straight out the corbeled chimney crown
 * - Walkable ground-floor honey extraction parlor and oak-stairway beeswax drying loft
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c5_rur_beekeeper_lavender_apiary_cottage';

const VS = 1 / 16; // 0.0625m
const GRADE = 16; // 1.0m foundation skirt
const ORIGIN_Y = -(GRADE * VS); // -1.0m

const GX = 198;
const GY = 176;
const GZ = 162;

const HALF_X = GX * 0.5;
const HALF_Z = GZ * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main cottage footprint
const A = 18;
const B = 146;
const C = 18;
const D = 122;
const WALL_T = 5;
const FL1_Y = GRADE + 50; // y = 66 (floor 1 joists at 66..68, walkable at 69)
const PLATE_Y = 110; // roof eaves plate
const RIDGE_Y = 146; // thatch roof ridge

const DOOR_X0 = 68;
const DOOR_X1 = 98; // 30 vox = 1.875m clear width
const DOOR_Y1 = GRADE + 40; // 40 vox = 2.5m clear height

// East apiary terrace
const TERR_X0 = B + 1; // 147
const TERR_X1 = 186;
const TERR_Z0 = 24;
const TERR_Z1 = 142;

// Dry-masonry bee-drinking shallow stone trough on SE apiary terrace (zero baked water voxels)
const BASIN_X0 = 152;
const BASIN_X1 = 168;
const BASIN_Z0 = 122;
const BASIN_Z1 = 136;
const BASIN_FLOOR_Y = GRADE + 2; // 18 -> +0.125m
const BASIN_RIM_Y = GRADE + 7; // 23 -> +0.4375m
const BASIN_WATER_Y = GRADE + 5; // 21 -> +0.3125m

// West hearth and continuous hollow chimney flue
const CHIM_X0 = 10;
const CHIM_X1 = 23;
const CHIM_Z0 = 56;
const CHIM_Z1 = 84;
const FLUE_X0 = 14;
const FLUE_X1 = 18;
const FLUE_Z0 = 67;
const FLUE_Z1 = 73;
const CHIM_TOP_Y = 164;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_rune';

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
  name: '花篱草顶蜂农蜜舍',
  nameEn: 'Flower-Hedge Thatched Beekeeper Lavender Apiary Cottage',
  polityId: 'concord_emerald_bough',
  buildingRole: 'lavender_apiary_cottage',
  massingTopology: 'L_wing',
  defaultConditionGrade: 'weathered_commoner',
  stories: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([A, B, C, D]),
  grade: GRADE,
  plate: PLATE_Y,
  span: Object.freeze([GX, GY, GZ]),
  minY: ORIGIN_Y,
  primaryWidthM: 8.0,
  primaryDepthM: 6.5,
  primaryWallHeightM: 5.875,
  doorClearWidthM: (DOOR_X1 - DOOR_X0) * VS,
  doorClearHeightM: (DOOR_Y1 - GRADE) * VS,
  waterBasin: Object.freeze({
    id: 'bee_drinking_stone_trough',
    kind: 'shallow_stone_trough',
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
  tags: Object.freeze(['rural', 'c5_rework', 'beekeeper_cottage', 'L_wing', 'ivy_dappled', 'emerald_bough']),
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
      id: 'south_main_door',
      face: 'south',
      center: Object.freeze([toX((DOOR_X0 + DOOR_X1) * 0.5), 0, toZ(D)]),
      clearWidthM: +((DOOR_X1 - DOOR_X0) * VS).toFixed(4),
      clearHeightM: +((DOOR_Y1 - GRADE) * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_apiary_door',
      face: 'east',
      center: Object.freeze([toX(B), 0, toZ(99)]),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(38 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_extraction_parlor',
      name: '摇蜜封罐花房',
      kind: 'apiary_extraction_parlor',
      floor: 0,
      floorY: 0,
      ceilingY: toY(FL1_Y),
    }),
    Object.freeze({
      id: 'upper_beeswax_loft',
      name: '香草蜂蜡阁',
      kind: 'lavender_beeswax_loft',
      floor: 1,
      floorY: toY(FL1_Y + 3),
      ceilingY: toY(PLATE_Y),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'interior_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      treads: 16,
      start: Object.freeze({ x: toX(127), y: 0, z: toZ(74) }),
      end: Object.freeze({ x: toX(127), y: toY(FL1_Y + 2), z: toZ(36) }),
      widthM: +(18 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'honey_extractor_bench', floor: 0, x: toX(56), y: 0, z: toZ(39), tag: 'honey_extractor_bench' }),
    Object.freeze({ id: 'wax_melting_hearth_apron', floor: 0, x: toX(28), y: 0, z: toZ(70), tag: 'wax_melting_hearth_apron' }),
    Object.freeze({ id: 'beeswax_drying_loft', floor: 1, x: toX(48), y: toY(FL1_Y + 3), z: toZ(37), tag: 'beeswax_drying_loft' }),
  ]),
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'west_wax_melting_hearth',
        kind: 'wax_melting_fireplace',
        floor: 0,
        continuousFlue: true,
        position: Object.freeze([toX(18), 0.375, toZ(70)]),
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
      id: 'bee_drinking_stone_trough',
      kind: 'shallow_stone_trough',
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
  plinth: 0x5d6659,
  wainscot: 0x768072,
  quoin: 0x8b9687,
  cobble: 0x8d887c,
  cobbleAlt: 0x787468,
  wall: 0xede5cb,
  wallUpper: 0xe6dec2,
  timber: 0x523923,
  timberDark: 0x3f2a18,
  plank: 0x8f6842,
  plankLight: 0xa67c52,
  roof: 0xc28938,
  roofAlt: 0x9c6b28,
  roofLight: 0xd69e4a,
  ridgeCap: 0x7a511e,
  shutter: 0x2d6a4f,
  brick: 0x8b523d,
  foliage: 0x457335,
  bloomA: 0x9333ea,
  bloomB: 0xc084fc,
  bloomDeep: 0x7e22ce,
  hiveGold: 0xeec759,
  hiveMint: 0x74be9d,
  hiveRose: 0xdf99b0,
  hiveLilac: 0xcbb3f2,
  hiveCream: 0xf5efe0,
  terracotta: 0xb95f3c,
  honeyAmber: 0xd98a1f,
  iron: 0x31363b,
  brass: 0xc4953b,
  copper: 0xa8643c,
  lampGlow: 0xffd17a,
  emberGlow: 0xff7b29,
  linen: 0xc8b2e3,
  linenTrim: 0x6d3b9e,
  stoneRim: 0x9aa294,
});

function blockTone(base, x, y, z, amp = 0.055, sx = 8, sy = 6, sz = 8) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const h = (((bx * 374761393) ^ (by * 668265263) ^ (bz * 2147483647)) >>> 0) % 5;
  const delta = (h - 2) * (amp * 0.5);
  return shadeColorHex(base, 1 + delta);
}

const SEM_MAT_BY_HEX = new Map([
  [PAL.plinth, 'stone'],
  [PAL.wainscot, 'ashlar'],
  [PAL.quoin, 'ashlar'],
  [PAL.cobble, 'stone'],
  [PAL.cobbleAlt, 'stone'],
  [PAL.wall, 'plaster'],
  [PAL.wallUpper, 'plaster'],
  [PAL.timber, 'timber'],
  [PAL.timberDark, 'timber'],
  [PAL.plank, 'timber'],
  [PAL.plankLight, 'timber'],
  [PAL.roof, 'thatch'],
  [PAL.roofAlt, 'thatch'],
  [PAL.roofLight, 'thatch'],
  [PAL.ridgeCap, 'thatch'],
  [PAL.shutter, 'timber'],
  [PAL.brick, 'ashlar'],
  [PAL.foliage, 'foliage'],
  [PAL.bloomA, 'foliage'],
  [PAL.bloomB, 'foliage'],
  [PAL.bloomDeep, 'foliage'],
  [PAL.hiveGold, 'timber'],
  [PAL.hiveMint, 'timber'],
  [PAL.hiveRose, 'timber'],
  [PAL.hiveLilac, 'timber'],
  [PAL.hiveCream, 'timber'],
  [PAL.terracotta, 'glaze'],
  [PAL.honeyAmber, 'glaze'],
  [PAL.iron, 'iron'],
  [PAL.brass, 'brass'],
  [PAL.copper, 'brass'],
  [PAL.lampGlow, 'emissive_rune'],
  [PAL.emberGlow, 'emissive_rune'],
  [PAL.linen, 'fabric'],
  [PAL.linenTrim, 'fabric'],
  [PAL.stoneRim, 'ashlar'],
]);

function setVox(g, x, y, z, col, mat = null) {
  if (x < 0 || x >= GX || y < 0 || y >= GY || z < 0 || z >= GZ) return;
  g.set(x, y, z, col, mat || SEM_MAT_BY_HEX.get(col) || 'plaster');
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
        const c = isFn ? colOrFn(x, y, z) : colOrFn;
        g.set(x, y, z, c, mat || SEM_MAT_BY_HEX.get(c) || 'plaster');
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

function stoneFn(base, sx = 8, sy = 6, sz = 8) {
  return (x, y, z) => blockTone(base, x, y, z, 0.06, sx, sy, sz);
}

function plasterFn(base) {
  return (x, y, z) => blockTone(base, x, y, z, 0.03, 10, 8, 10);
}

function timberFn(base) {
  return (x, y, z) => blockTone(base, x, y, z, 0.045, 8, 8, 8);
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

function lavenderBloomFn(x, y, z) {
  const h = (((Math.floor(x / 4) * 31) ^ (Math.floor(z / 4) * 17) ^ (Math.floor(y / 2) * 13)) >>> 0) % 3;
  return h === 0 ? PAL.bloomA : h === 1 ? PAL.bloomB : PAL.bloomDeep;
}

// 1-voxel paint() semantic materials: ashlar, plaster, timber, thatch
const sPlinth = stoneFn(PAL.plinth, 10, 6, 10);
const sWainscot = paint('ashlar', PAL.wainscot);
const sQuoin = paint('ashlar', PAL.quoin);
const sBrick = paint('ashlar', PAL.brick);
const sPlasterLow = paint('plaster', PAL.wall);
const sPlasterHigh = paint('plaster', PAL.wallUpper);
const sTimber = paint('timber', PAL.timber);
const sTimberDark = timberFn(PAL.timberDark);
const sPlank = timberFn(PAL.plank);
const sShutter = paint('timber', PAL.shutter);
const sFoliage = paint('thatch', PAL.foliage);

function buildFoundationAndTerrace(g) {
  // Main cottage hollow stone slope plinth (y = 0..GRADE-1)
  fillBox(g, A - 2, 0, C - 2, B + 2, GRADE - 1, D + 2, sPlinth);
  clearBox(g, A + 5, 3, C + 5, B - 5, GRADE - 3, D - 5);
  // Stepped bevelled stone water-table footing at bottom
  fillBox(g, A - 3, 0, C - 3, B + 3, 5, D + 3, sPlinth);
  clearBox(g, A + 5, 3, C + 5, B - 5, 5, D - 5);
  fillBox(g, A - 1, GRADE - 2, C - 1, B + 1, GRADE - 1, D + 1, sQuoin);
  // Interior ground floor oak planks
  fillBox(g, A + WALL_T, GRADE - 2, C + WALL_T, B - WALL_T, GRADE - 1, D - WALL_T, plankFloorFn);

  // South timber entry porch foundation + stone steps (x = 62..104, z = D+1..144)
  fillBox(g, 62, 0, D + 1, 104, GRADE - 1, 144, sPlinth);
  clearBox(g, 68, 3, D + 5, 98, GRADE - 3, 138);
  fillBox(g, 62, GRADE - 2, D + 1, 104, GRADE - 1, 144, cobbleFn);
  // Wide inviting front stone steps descending from porch south edge
  fillBox(g, 70, 0, 145, 96, GRADE - 4, 150, sWainscot);
  fillBox(g, 72, 0, 151, 94, GRADE - 8, 155, sPlinth);

  // East Lavender Hedge Terrace & Apiary Yard (x = TERR_X0..TERR_X1, z = TERR_Z0..TERR_Z1)
  fillBox(g, TERR_X0, 0, TERR_Z0, TERR_X1, GRADE - 1, TERR_Z1, sPlinth);
  clearBox(g, TERR_X0 + 5, 3, TERR_Z0 + 6, TERR_X1 - 6, GRADE - 3, TERR_Z1 - 6);
  fillBox(g, TERR_X0, GRADE - 2, TERR_Z0, TERR_X1, GRADE - 1, TERR_Z1, cobbleFn);
  // Coping stones around east terrace perimeter
  fillBox(g, TERR_X0, GRADE - 1, TERR_Z0, TERR_X1, GRADE, TERR_Z0 + 2, sQuoin);
  fillBox(g, TERR_X0, GRADE - 1, TERR_Z1 - 2, TERR_X1, GRADE, TERR_Z1, sQuoin);
  fillBox(g, TERR_X1 - 2, GRADE - 1, TERR_Z0, TERR_X1, GRADE, TERR_Z1, sQuoin);

  // West chimney breast & firewood yard foundation
  fillBox(g, CHIM_X0 - 1, 0, CHIM_Z0 - 1, A, GRADE - 1, CHIM_Z1 + 1, sPlinth);
  fillBox(g, 10, 0, 24, A - 1, GRADE - 1, 52, sPlinth);
  fillBox(g, 10, GRADE - 2, 24, A - 1, GRADE - 1, 52, cobbleFn);
}

function buildRecessedWindow(g, face, cx, y0, y1, halfW, glassList, opts = {}) {
  const { shutters = true, flowerBox = true, archTop = false } = opts;
  const wTop = y1;
  const wBot = y0;
  const zOrX = face === 'south' ? D : face === 'north' ? C : face === 'west' ? A : B;
  const dir = face === 'south' || face === 'east' ? 1 : -1;

  if (face === 'south' || face === 'north') {
    const zIn = face === 'south' ? D - WALL_T + 1 : C;
    const zOut = face === 'south' ? D : C + WALL_T - 1;
    clearBox(g, cx - halfW, wBot, zIn, cx + halfW, wTop, zOut);
    fillBox(g, cx - halfW - 2, wBot - 2, zOrX - (dir > 0 ? 1 : 0), cx + halfW + 2, wBot - 1, zOrX + dir * 2, sTimber);
    fillBox(g, cx - halfW - 2, wTop + 1, zOrX - (dir > 0 ? 1 : 0), cx + halfW + 2, wTop + 3, zOrX + dir * 2, sTimber);
    fillBox(g, cx - halfW - 2, wBot, zOrX - (dir > 0 ? 1 : 0), cx - halfW - 1, wTop, zOrX + dir, sTimber);
    fillBox(g, cx + halfW + 1, wBot, zOrX - (dir > 0 ? 1 : 0), cx + halfW + 2, wTop, zOrX + dir, sTimber);
    if (archTop) {
      fillBox(g, cx - halfW - 3, wTop + 3, zOrX, cx + halfW + 3, wTop + 4, zOrX + dir * 2, sQuoin);
    }
    const zMid = face === 'south' ? D - 2 : C + 2;
    fillBox(g, cx, wBot, zMid, cx, wTop, zMid, sTimberDark);
    const yMid = Math.floor((wBot + wTop) / 2);
    fillBox(g, cx - halfW, yMid, zMid, cx + halfW, yMid, zMid, sTimberDark);

    if (shutters) {
      const shW = Math.max(4, Math.floor(halfW * 0.8));
      const zSh = zOrX + dir;
      fillBox(g, cx - halfW - 2 - shW, wBot, zSh, cx - halfW - 3, wTop, zSh + dir, sShutter);
      fillBox(g, cx + halfW + 3, wBot, zSh, cx + halfW + 2 + shW, wTop, zSh + dir, sShutter);
      for (const hy of [wBot + 3, wTop - 3]) {
        fillBox(g, cx - halfW - 2 - shW, hy, zSh + dir, cx - halfW - 3, hy, zSh + dir, PAL.iron, MAT_METAL);
        fillBox(g, cx + halfW + 3, hy, zSh + dir, cx + halfW + 2 + shW, hy, zSh + dir, PAL.iron, MAT_METAL);
      }
    }

    if (flowerBox) {
      const zBox0 = zOrX + dir;
      const zBox1 = zOrX + dir * 5;
      fillBox(g, cx - halfW - 2, wBot - 6, zBox0, cx + halfW + 2, wBot - 2, zBox1, sPlank);
      fillBox(g, cx - halfW, wBot - 9, zBox0, cx - halfW + 1, wBot - 7, zBox0 + dir * 2, sTimberDark);
      fillBox(g, cx + halfW - 1, wBot - 9, zBox0, cx + halfW, wBot - 7, zBox0 + dir * 2, sTimberDark);
      fillBox(g, cx - halfW - 1, wBot - 1, zBox0 + dir, cx + halfW + 1, wBot + 1, zBox1 - dir, sFoliage);
      for (let lx = cx - halfW; lx <= cx + halfW; lx += 4) {
        fillBox(g, lx, wBot + 2, zBox0 + dir * 2, lx + 1, wBot + 4, zBox0 + dir * 3, lavenderBloomFn);
      }
    }

    glassList.push({
      center: [toX(cx), toY((wBot + wTop) * 0.5), toZ(zMid)],
      size: [+(halfW * 2 * VS).toFixed(4), +((wTop - wBot) * VS).toFixed(4), 0.04],
      normal: [0, 0, dir],
      tint: 0xd9e8d2,
      opacity: 0.42,
    });
  } else {
    const xIn = face === 'east' ? B - WALL_T + 1 : A;
    const xOut = face === 'east' ? B : A + WALL_T - 1;
    clearBox(g, xIn, wBot, cx - halfW, xOut, wTop, cx + halfW);
    fillBox(g, zOrX - (dir > 0 ? 1 : 0), wBot - 2, cx - halfW - 2, zOrX + dir * 2, wBot - 1, cx + halfW + 2, sTimber);
    fillBox(g, zOrX - (dir > 0 ? 1 : 0), wTop + 1, cx - halfW - 2, zOrX + dir * 2, wTop + 3, cx + halfW + 2, sTimber);
    fillBox(g, zOrX - (dir > 0 ? 1 : 0), wBot, cx - halfW - 2, zOrX + dir, wTop, cx - halfW - 1, sTimber);
    fillBox(g, zOrX - (dir > 0 ? 1 : 0), wBot, cx + halfW + 1, zOrX + dir, wTop, cx + halfW + 2, sTimber);
    const xMid = face === 'east' ? B - 2 : A + 2;
    fillBox(g, xMid, wBot, cx, xMid, wTop, cx, sTimberDark);
    const yMid = Math.floor((wBot + wTop) / 2);
    fillBox(g, xMid, yMid, cx - halfW, xMid, yMid, cx + halfW, sTimberDark);

    if (shutters) {
      const shW = Math.max(4, Math.floor(halfW * 0.8));
      const xSh = zOrX + dir;
      fillBox(g, xSh, wBot, cx - halfW - 2 - shW, xSh + dir, wTop, cx - halfW - 3, sShutter);
      fillBox(g, xSh, wBot, cx + halfW + 3, xSh + dir, wTop, cx + halfW + 2 + shW, sShutter);
      for (const hy of [wBot + 3, wTop - 3]) {
        fillBox(g, xSh + dir, hy, cx - halfW - 2 - shW, xSh + dir, hy, cx - halfW - 3, PAL.iron, MAT_METAL);
        fillBox(g, xSh + dir, hy, cx + halfW + 3, xSh + dir, hy, cx + halfW + 2 + shW, PAL.iron, MAT_METAL);
      }
    }

    if (flowerBox) {
      const xBox0 = zOrX + dir;
      const xBox1 = zOrX + dir * 5;
      fillBox(g, xBox0, wBot - 6, cx - halfW - 2, xBox1, wBot - 2, cx + halfW + 2, sPlank);
      fillBox(g, xBox0, wBot - 9, cx - halfW, xBox0 + dir * 2, wBot - 7, cx - halfW + 1, sTimberDark);
      fillBox(g, xBox0, wBot - 9, cx + halfW - 1, xBox0 + dir * 2, wBot - 7, cx + halfW, sTimberDark);
      fillBox(g, xBox0 + dir, wBot - 1, cx - halfW - 1, xBox1 - dir, wBot + 1, cx + halfW + 1, sFoliage);
      for (let lz = cx - halfW; lz <= cx + halfW; lz += 4) {
        fillBox(g, xBox0 + dir * 2, wBot + 2, lz, xBox0 + dir * 3, wBot + 4, lz + 1, lavenderBloomFn);
      }
    }

    glassList.push({
      center: [toX(xMid), toY((wBot + wTop) * 0.5), toZ(cx)],
      size: [0.04, +((wTop - wBot) * VS).toFixed(4), +(halfW * 2 * VS).toFixed(4)],
      normal: [dir, 0, 0],
      tint: 0xd9e8d2,
      opacity: 0.42,
    });
  }
}

function buildMainWallsAndHalfTimber(g, glassList) {
  const wainscotTop = GRADE + 14; // y = 30
  // South wall
  fillBox(g, A, GRADE, D - WALL_T + 1, B, wainscotTop, D, sWainscot);
  fillBox(g, A, wainscotTop + 1, D - WALL_T + 1, B, FL1_Y, D, sPlasterLow);
  fillBox(g, A, FL1_Y + 1, D - WALL_T + 1, B, PLATE_Y, D, sPlasterHigh);

  // North wall
  fillBox(g, A, GRADE, C, B, wainscotTop, C + WALL_T - 1, sWainscot);
  fillBox(g, A, wainscotTop + 1, C, B, FL1_Y, C + WALL_T - 1, sPlasterLow);
  fillBox(g, A, FL1_Y + 1, C, B, PLATE_Y, C + WALL_T - 1, sPlasterHigh);

  // West wall
  fillBox(g, A, GRADE, C, A + WALL_T - 1, wainscotTop, D, sWainscot);
  fillBox(g, A, wainscotTop + 1, C, A + WALL_T - 1, FL1_Y, D, sPlasterLow);
  fillBox(g, A, FL1_Y + 1, C, A + WALL_T - 1, PLATE_Y, D, sPlasterHigh);

  // East wall
  fillBox(g, B - WALL_T + 1, GRADE, C, B, wainscotTop, D, sWainscot);
  fillBox(g, B - WALL_T + 1, wainscotTop + 1, C, B, FL1_Y, D, sPlasterLow);
  fillBox(g, B - WALL_T + 1, FL1_Y + 1, C, B, PLATE_Y, D, sPlasterHigh);

  // Stone corner quoins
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

  // Projecting horizontal timber belt courses + stone drip ledge
  for (const by of [wainscotTop, FL1_Y, PLATE_Y - 2]) {
    const col = by === wainscotTop ? sQuoin : sTimber;
    const thick = by === FL1_Y ? 3 : 2;
    fillBox(g, A - 2, by, C - 2, B + 2, by + thick - 1, C, col);
    fillBox(g, A - 2, by, D, B + 2, by + thick - 1, D + 2, col);
    fillBox(g, A - 2, by, C - 2, A, by + thick - 1, D + 2, col);
    fillBox(g, B, by, C - 2, B + 2, by + thick - 1, D + 2, col);
  }

  // Corbel brackets along second-floor belt course
  for (let x = A + 10; x <= B - 10; x += 14) {
    fillBox(g, x - 1, FL1_Y - 4, D + 1, x + 1, FL1_Y - 1, D + 3, sTimberDark);
    fillBox(g, x - 1, FL1_Y - 4, C - 3, x + 1, FL1_Y - 1, C - 1, sTimberDark);
  }
  for (let z = C + 10; z <= D - 10; z += 14) {
    fillBox(g, A - 3, FL1_Y - 4, z - 1, A - 1, FL1_Y - 1, z + 1, sTimberDark);
    fillBox(g, B + 1, FL1_Y - 4, z - 1, B + 3, FL1_Y - 1, z + 1, sTimberDark);
  }

  // Exposed half-timber vertical studs + recessed plaster bays on all 4 facades
  const xStuds = [A + 2, A + 26, A + 48, A + 82, A + 104, B - 2];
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
    for (let k = 0; k < 7; k += 1) {
      setVox(g, x0 + k, PLATE_Y - 3 - k, D, PAL.timber);
      setVox(g, x1 - k, PLATE_Y - 3 - k, D, PAL.timber);
      setVox(g, x0 + k, PLATE_Y - 3 - k, C, PAL.timber);
      setVox(g, x1 - k, PLATE_Y - 3 - k, C, PAL.timber);
    }
  }

  const zStuds = [C + 2, C + 26, C + 52, C + 78, D - 2];
  for (const sz of zStuds) {
    fillBox(g, A - 1, wainscotTop + 1, sz - 1, A + 1, PLATE_Y - 1, sz + 1, sTimber);
    fillBox(g, B - 1, wainscotTop + 1, sz - 1, B + 1, PLATE_Y - 1, sz + 1, sTimber);
  }
  for (let i = 0; i < zStuds.length - 1; i += 1) {
    const z0 = zStuds[i] + 2;
    const z1 = zStuds[i + 1] - 2;
    clearBox(g, A, FL1_Y + 4, z0 + 1, A, PLATE_Y - 4, z1 - 1);
    clearBox(g, B, FL1_Y + 4, z0 + 1, B, PLATE_Y - 4, z1 - 1);
    for (let k = 0; k < 7; k += 1) {
      setVox(g, A, PLATE_Y - 3 - k, z0 + k, PAL.timber);
      setVox(g, A, PLATE_Y - 3 - k, z1 - k, PAL.timber);
      setVox(g, B, PLATE_Y - 3 - k, z0 + k, PAL.timber);
      setVox(g, B, PLATE_Y - 3 - k, z1 - k, PAL.timber);
    }
  }

  // Clear wide walk-in South main doorway
  clearBox(g, DOOR_X0, GRADE, D - WALL_T + 1, DOOR_X1, DOOR_Y1, D + 1);
  fillBox(g, DOOR_X0 - 3, GRADE, D - 1, DOOR_X0 - 1, DOOR_Y1 + 2, D + 2, sTimberDark);
  fillBox(g, DOOR_X1 + 1, GRADE, D - 1, DOOR_X1 + 3, DOOR_Y1 + 2, D + 2, sTimberDark);
  fillBox(g, DOOR_X0 - 4, DOOR_Y1 + 1, D - 1, DOOR_X1 + 4, DOOR_Y1 + 4, D + 2, sTimberDark);
  // Half-open timber cottage door leaf swung inward on west jamb
  fillBox(g, DOOR_X0, GRADE, D - 14, DOOR_X0 + 2, DOOR_Y1 - 1, D - 3, sPlank);
  fillBox(g, DOOR_X0 + 2, GRADE + 18, D - 12, DOOR_X0 + 3, GRADE + 20, D - 10, PAL.brass, MAT_METAL);

  // Secondary East apiary garden doorway
  clearBox(g, B - WALL_T + 1, GRADE, 88, B + 1, GRADE + 38, 110);
  fillBox(g, B - 1, GRADE, 86, B + 2, GRADE + 40, 87, sTimberDark);
  fillBox(g, B - 1, GRADE, 111, B + 2, GRADE + 40, 112, sTimberDark);
  fillBox(g, B - 1, GRADE + 39, 85, B + 2, GRADE + 41, 113, sTimberDark);

  // Recessed mullioned windows with emerald shutters & purple lavender flowerboxes
  buildRecessedWindow(g, 'south', 42, GRADE + 18, GRADE + 38, 7, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'south', 124, GRADE + 18, GRADE + 38, 7, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'south', 42, FL1_Y + 12, FL1_Y + 30, 6, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'south', 83, FL1_Y + 14, FL1_Y + 32, 7, glassList, { shutters: true, flowerBox: false, archTop: true });
  buildRecessedWindow(g, 'south', 124, FL1_Y + 12, FL1_Y + 30, 6, glassList, { shutters: true, flowerBox: true });

  buildRecessedWindow(g, 'north', 44, GRADE + 18, GRADE + 38, 7, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'north', 82, GRADE + 18, GRADE + 38, 7, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'north', 122, GRADE + 18, GRADE + 38, 7, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'north', 54, FL1_Y + 12, FL1_Y + 30, 6, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'north', 110, FL1_Y + 12, FL1_Y + 30, 6, glassList, { shutters: true, flowerBox: true });

  buildRecessedWindow(g, 'east', 46, GRADE + 18, GRADE + 38, 7, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'east', 46, FL1_Y + 12, FL1_Y + 30, 6, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'east', 96, FL1_Y + 12, FL1_Y + 30, 6, glassList, { shutters: true, flowerBox: true });

  buildRecessedWindow(g, 'west', 38, GRADE + 20, GRADE + 38, 6, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'west', 102, GRADE + 18, GRADE + 38, 7, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'west', 38, FL1_Y + 12, FL1_Y + 30, 6, glassList, { shutters: true, flowerBox: true });
  buildRecessedWindow(g, 'west', 102, FL1_Y + 12, FL1_Y + 30, 6, glassList, { shutters: true, flowerBox: true });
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
    const insetX = Math.round(t * 24);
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

  // Woven dark-thatch ridge cap beam with decorative crossed timber ridge finials
  const ridgeX0 = rx0 + 22;
  const ridgeX1 = rx1 - 22;
  fillBox(g, ridgeX0, RIDGE_Y - 2, Math.round(zCenter) - 3, ridgeX1, RIDGE_Y + 2, Math.round(zCenter) + 3, timberFn(PAL.ridgeCap));
  for (let x = ridgeX0 + 4; x <= ridgeX1 - 4; x += 10) {
    fillBox(g, x, RIDGE_Y + 2, Math.round(zCenter) - 2, x + 2, RIDGE_Y + 3, Math.round(zCenter) + 2, sTimberDark);
  }
  for (const fx of [ridgeX0 + 1, ridgeX1 - 1]) {
    fillBox(g, fx - 1, RIDGE_Y + 2, Math.round(zCenter) - 1, fx + 1, RIDGE_Y + 9, Math.round(zCenter) + 1, sTimberDark);
    fillBox(g, fx, RIDGE_Y + 10, Math.round(zCenter), fx, RIDGE_Y + 12, Math.round(zCenter), PAL.brass, MAT_METAL);
  }

  // Exposed oak rafter tails under South & North overhanging thatch eaves
  for (let x = A - 2; x <= B + 2; x += 10) {
    fillBox(g, x, PLATE_Y - 4, D + 1, x + 1, PLATE_Y - 2, D + over - 1, sTimberDark);
    fillBox(g, x, PLATE_Y - 4, C - over + 1, x + 1, PLATE_Y - 2, C - 1, sTimberDark);
  }

  // Dual Dormer Windows (South center & North center)
  const dormers = [
    { cx: 83, face: 'south', zFront: D - 2, zBack: D - 20, dir: 1 },
    { cx: 82, face: 'north', zFront: C + 2, zBack: C + 20, dir: -1 },
  ];
  for (const dm of dormers) {
    const dx0 = dm.cx - 11;
    const dx1 = dm.cx + 11;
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
      tint: 0xd9e8d2,
      opacity: 0.42,
    });
  }
}

function buildSouthEntryPorchAndSign(g, clothList) {
  const pyTop = GRADE + 42;
  const postXs = [64, 72, 94, 102];
  for (const px of postXs) {
    fillBox(g, px - 1, GRADE, 140, px + 1, GRADE + 5, 142, sQuoin);
    fillBox(g, px - 1, GRADE + 6, 140, px + 1, pyTop, 142, sTimber);
  }
  fillBox(g, 64, GRADE + 10, 141, 72, GRADE + 12, 141, sTimberDark);
  fillBox(g, 94, GRADE + 10, 141, 102, GRADE + 12, 141, sTimberDark);
  fillBox(g, 65, GRADE + 10, D + 1, 65, GRADE + 12, 141, sTimberDark);
  fillBox(g, 101, GRADE + 10, D + 1, 101, GRADE + 12, 141, sTimberDark);
  for (let z = D + 5; z <= 137; z += 6) {
    fillBox(g, 65, GRADE, z, 65, GRADE + 10, z + 1, sPlank);
    fillBox(g, 101, GRADE, z, 101, GRADE + 10, z + 1, sPlank);
  }

  fillBox(g, 62, pyTop, 139, 104, pyTop + 3, 143, sTimberDark);
  for (let z = D + 1; z <= 147; z += 1) {
    const drop = Math.floor((z - D) / 3);
    fillBox(g, 60, pyTop + 11 - drop, z, 106, pyTop + 14 - drop, z, thatchFn);
  }

  // Wrought-iron bracket & hexagonal honeycomb signboard
  fillBox(g, 103, pyTop - 2, 141, 118, pyTop - 1, 141, PAL.iron, MAT_METAL);
  fillBox(g, 103, pyTop - 8, 141, 105, pyTop - 2, 141, PAL.iron, MAT_METAL);
  for (let k = 0; k < 6; k += 1) {
    setVox(g, 105 + k, pyTop - 7 + k, 141, PAL.iron, MAT_METAL);
  }
  fillBox(g, 109, pyTop - 6, 141, 109, pyTop - 2, 141, PAL.iron, MAT_METAL);
  fillBox(g, 115, pyTop - 6, 141, 115, pyTop - 2, 141, PAL.iron, MAT_METAL);
  fillBox(g, 107, pyTop - 16, 140, 117, pyTop - 7, 142, PAL.iron, MAT_METAL);
  fillBox(g, 108, pyTop - 15, 140, 116, pyTop - 8, 142, PAL.hiveGold);
  fillBox(g, 110, pyTop - 13, 140, 114, pyTop - 10, 142, PAL.honeyAmber);

  // Warm hanging porch lantern on west porch post
  fillBox(g, 56, pyTop - 2, 141, 63, pyTop - 1, 141, PAL.iron, MAT_METAL);
  fillBox(g, 57, pyTop - 9, 140, 60, pyTop - 4, 142, PAL.iron, MAT_METAL);
  fillBox(g, 58, pyTop - 8, 141, 59, pyTop - 5, 141, PAL.lampGlow, MAT_LAMP);

  clothList.push(
    {
      id: 'porch_valance_west',
      origin: [toX(68), toY(pyTop - 1), toZ(143.5)],
      width: 0.62,
      height: 0.42,
      color: PAL.linen,
      accentColor: PAL.linenTrim,
      pin: 'top',
    },
    {
      id: 'porch_valance_east',
      origin: [toX(98), toY(pyTop - 1), toZ(143.5)],
      width: 0.62,
      height: 0.42,
      color: PAL.linen,
      accentColor: PAL.linenTrim,
      pin: 'top',
    },
  );
}

function buildEastApiaryTerraceAndBasin(g, clothList) {
  // Stone-curbed blooming purple lavender hedge along East & North-East perimeter
  fillBox(g, 177, GRADE, TERR_Z0 + 3, 184, GRADE + 6, TERR_Z1 - 4, sWainscot);
  fillBox(g, 178, GRADE + 7, TERR_Z0 + 5, 183, GRADE + 12, TERR_Z1 - 6, sFoliage);
  for (let z = TERR_Z0 + 6; z <= TERR_Z1 - 10; z += 6) {
    fillBox(g, 178, GRADE + 13, z, 182, GRADE + 17, z + 3, lavenderBloomFn);
  }
  fillBox(g, TERR_X0 + 4, GRADE, TERR_Z0 + 2, 175, GRADE + 5, TERR_Z0 + 8, sWainscot);
  fillBox(g, TERR_X0 + 5, GRADE + 6, TERR_Z0 + 3, 174, GRADE + 10, TERR_Z0 + 7, sFoliage);
  for (let x = TERR_X0 + 6; x <= 170; x += 6) {
    fillBox(g, x, GRADE + 11, TERR_Z0 + 4, x + 3, GRADE + 14, TERR_Z0 + 6, lavenderBloomFn);
  }

  // Open-rafter oak timber apiary pergola shading the beehives
  const pergTop = GRADE + 42;
  for (const pz of [36, 76, 114]) {
    fillBox(g, 172, GRADE, pz - 1, 174, pergTop, pz + 1, sTimber);
    for (let k = 0; k < 5; k += 1) {
      setVox(g, 171 - k, pergTop - 5 + k, pz, PAL.timberDark);
    }
  }
  fillBox(g, 172, pergTop, 34, 174, pergTop + 2, 116, sTimberDark);
  for (let z = 36; z <= 114; z += 10) {
    fillBox(g, B + 1, pergTop + 2, z, 176, pergTop + 4, z + 1, sPlank);
  }
  fillBox(g, 166, pergTop + 5, 38, 175, pergTop + 7, 112, sFoliage);
  for (let z = 42; z <= 108; z += 12) {
    fillBox(g, 168, pergTop + 8, z, 173, pergTop + 10, z + 4, lavenderBloomFn);
  }

  // 4 Tiered Painted Wooden Langstroth Beehives on oak stands
  const hiveColors = [PAL.hiveGold, PAL.hiveMint, PAL.hiveRose, PAL.hiveLilac];
  const hiveZs = [44, 66, 88, 108];
  for (let i = 0; i < 4; i += 1) {
    const hz = hiveZs[i];
    const hx = 160;
    const paint = timberFn(hiveColors[i]);
    const cream = plasterFn(PAL.hiveCream);
    fillBox(g, hx - 6, GRADE, hz - 6, hx - 4, GRADE + 5, hz - 4, sTimberDark);
    fillBox(g, hx + 4, GRADE, hz - 6, hx + 6, GRADE + 5, hz - 4, sTimberDark);
    fillBox(g, hx - 6, GRADE, hz + 4, hx - 4, GRADE + 5, hz + 6, sTimberDark);
    fillBox(g, hx + 4, GRADE, hz + 4, hx + 6, GRADE + 5, hz + 6, sTimberDark);
    fillBox(g, hx - 6, GRADE + 5, hz - 6, hx + 6, GRADE + 6, hz + 6, sPlank);
    fillBox(g, hx + 6, GRADE + 6, hz - 5, hx + 8, GRADE + 6, hz + 5, sPlank);
    fillBox(g, hx - 5, GRADE + 7, hz - 5, hx + 5, GRADE + 14, hz + 5, paint);
    clearBox(g, hx + 5, GRADE + 7, hz - 2, hx + 5, GRADE + 8, hz + 2);
    fillBox(g, hx - 5, GRADE + 15, hz - 5, hx + 5, GRADE + 21, hz + 5, cream);
    fillBox(g, hx - 5, GRADE + 22, hz - 5, hx + 5, GRADE + 25, hz + 5, paint);
    fillBox(g, hx - 7, GRADE + 26, hz - 7, hx + 7, GRADE + 27, hz + 7, timberFn(PAL.copper));
    fillBox(g, hx - 5, GRADE + 28, hz - 5, hx + 5, GRADE + 28, hz + 5, timberFn(PAL.copper));
  }

  // Terracotta honey jars near east cottage wall
  for (const [jx, jz] of [[150, 56], [150, 62], [150, 118]]) {
    fillBox(g, jx, GRADE, jz, jx + 3, GRADE + 5, jz + 3, stoneFn(PAL.terracotta, 4, 4, 4));
    fillBox(g, jx + 1, GRADE + 6, jz + 1, jx + 2, GRADE + 7, jz + 2, PAL.honeyAmber);
  }

  // Dry-masonry shallow bee-drinking stone trough (ZERO baked water voxels)
  fillBox(g, BASIN_X0, GRADE, BASIN_Z0, BASIN_X1, BASIN_RIM_Y, BASIN_Z1, stoneFn(PAL.stoneRim, 6, 4, 6));
  clearBox(g, BASIN_X0 + 2, BASIN_FLOOR_Y + 1, BASIN_Z0 + 2, BASIN_X1 - 2, BASIN_RIM_Y + 2, BASIN_Z1 - 2);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0 - 1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z0, sQuoin);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z1, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1 + 1, sQuoin);
  fillBox(g, BASIN_X0 - 1, BASIN_RIM_Y - 1, BASIN_Z0, BASIN_X0, BASIN_RIM_Y, BASIN_Z1, sQuoin);
  fillBox(g, BASIN_X1, BASIN_RIM_Y - 1, BASIN_Z0, BASIN_X1 + 1, BASIN_RIM_Y, BASIN_Z1, sQuoin);
  fillBox(g, BASIN_X0 + 5, BASIN_FLOOR_Y + 1, BASIN_Z0 + 5, BASIN_X0 + 6, BASIN_FLOOR_Y + 2, BASIN_Z0 + 6, sWainscot);
  fillBox(g, BASIN_X1 - 6, BASIN_FLOOR_Y + 1, BASIN_Z1 - 6, BASIN_X1 - 5, BASIN_FLOOR_Y + 2, BASIN_Z1 - 5, sWainscot);

  clothList.push({
    id: 'apiary_pergola_pennant',
    origin: [toX(174.5), toY(pergTop - 6), toZ(114)],
    width: 0.72,
    height: 0.45,
    color: PAL.hiveGold,
    accentColor: PAL.timber,
    pin: 'left',
  });
}

function buildWestHearthChimneyAndRearAwning(g, clothList) {
  // Exterior stepped stone & brick chimney breast on West wall
  fillBox(g, CHIM_X0, GRADE, CHIM_Z0, CHIM_X1, FL1_Y, CHIM_Z1, sWainscot);
  fillBox(g, CHIM_X0 + 1, FL1_Y + 1, CHIM_Z0 + 3, CHIM_X1 - 1, PLATE_Y + 22, CHIM_Z1 - 3, sBrick);
  fillBox(g, CHIM_X0 + 2, PLATE_Y + 23, CHIM_Z0 + 6, CHIM_X1 - 2, CHIM_TOP_Y, CHIM_Z1 - 6, sBrick);
  fillBox(g, CHIM_X0 + 1, CHIM_TOP_Y - 4, CHIM_Z0 + 5, CHIM_X1 - 1, CHIM_TOP_Y - 2, CHIM_Z1 - 5, sQuoin);
  fillBox(g, CHIM_X0 + 1, CHIM_TOP_Y - 1, CHIM_Z0 + 5, CHIM_X1 - 1, CHIM_TOP_Y, CHIM_Z1 - 5, sBrick);

  // Interior wax-melting hearth firebox opening
  clearBox(g, FLUE_X0, GRADE + 2, CHIM_Z0 + 6, CHIM_X1 + 2, GRADE + 20, CHIM_Z1 - 6);
  fillBox(g, CHIM_X1 + 1, GRADE, CHIM_Z0 + 3, CHIM_X1 + 8, GRADE + 1, CHIM_Z1 - 3, sQuoin);
  fillBox(g, CHIM_X1, GRADE + 21, CHIM_Z0 + 4, CHIM_X1 + 4, GRADE + 23, CHIM_Z1 - 4, sTimberDark);
  fillBox(g, FLUE_X0 + 1, GRADE + 2, CHIM_Z0 + 10, FLUE_X1 + 2, GRADE + 3, CHIM_Z1 - 10, PAL.emberGlow, MAT_LAMP);
  fillBox(g, FLUE_X1 + 1, GRADE + 6, 68, FLUE_X1 + 4, GRADE + 10, 72, PAL.copper, MAT_METAL);

  // True continuous unobstructed vertical hollow through-flue from firebox throat straight out crown
  clearBox(g, FLUE_X0, GRADE + 6, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 4, FLUE_Z1);

  // NW Firewood & Spare Hive-Frame Lean-to Shelter
  fillBox(g, 11, GRADE, 27, 12, GRADE + 24, 28, sTimberDark);
  fillBox(g, 11, GRADE, 48, 12, GRADE + 24, 49, sTimberDark);
  for (let x = 10; x <= A; x += 1) {
    const rise = Math.floor((x - 10) / 2);
    fillBox(g, x, GRADE + 25 + rise, 25, x, GRADE + 26 + rise, 51, sPlank);
  }
  fillBox(g, 13, GRADE, 30, 17, GRADE + 12, 46, timberFn(PAL.plankLight));

  // North Rear Herb & Lavender Drying Awning + Workbench
  fillBox(g, 58, 0, 10, 108, GRADE - 1, C - 1, sPlinth);
  fillBox(g, 58, GRADE - 2, 10, 108, GRADE - 1, C - 1, cobbleFn);
  for (const px of [60, 106]) {
    fillBox(g, px - 1, GRADE, 11, px + 1, GRADE + 34, 13, sTimber);
  }
  for (let z = 9; z <= C - 1; z += 1) {
    const rise = Math.floor((z - 9) / 2);
    fillBox(g, 57, GRADE + 35 + rise, z, 109, GRADE + 36 + rise, z, thatchFn);
  }
  fillBox(g, 66, GRADE, 12, 100, GRADE + 10, 17, sPlank);
  fillBox(g, 70, GRADE + 11, 13, 73, GRADE + 16, 16, stoneFn(PAL.terracotta, 4, 4, 4));
  fillBox(g, 92, GRADE + 11, 13, 95, GRADE + 16, 16, stoneFn(PAL.terracotta, 4, 4, 4));

  clothList.push({
    id: 'north_herb_drying_cloth',
    origin: [toX(83), toY(GRADE + 34), toZ(12)],
    width: 0.95,
    height: 0.48,
    color: PAL.linen,
    accentColor: PAL.bloomA,
    pin: 'top',
  });

  // Climbing emerald ivy vines on SW, NW, and NE corners
  const ivyClusters = [
    { x0: A - 1, x1: A, z0: 108, z1: 120, y0: GRADE + 2, y1: FL1_Y + 14 },
    { x0: A + 4, x1: A + 18, z0: C - 1, z1: C, y0: GRADE + 4, y1: FL1_Y + 18 },
    { x0: B - 16, x1: B - 4, z0: C - 1, z1: C, y0: GRADE + 2, y1: FL1_Y + 12 },
  ];
  for (const iv of ivyClusters) {
    for (let y = iv.y0; y <= iv.y1; y += 4) {
      for (let z = iv.z0; z <= iv.z1; z += 4) {
        for (let x = iv.x0; x <= iv.x1; x += 4) {
          if (((x + y + z) & 3) !== 0) {
            fillBox(g, x, y, z, x + 1, y + 1, z + 1, sFoliage);
          }
        }
      }
    }
  }
}

function buildWalkableInteriorAndLoft(g) {
  fillBox(g, A + WALL_T, FL1_Y, C + WALL_T, B - WALL_T, FL1_Y + 2, D - WALL_T, plankFloorFn);
  clearBox(g, 114, FL1_Y, 34, 138, FL1_Y + 3, 76);

  const treads = 16;
  for (let i = 0; i < treads; i += 1) {
    const ty = GRADE + Math.round(((i + 1) * (FL1_Y + 2 - GRADE)) / treads);
    const tz0 = 72 - i * 2;
    fillBox(g, 118, ty - 2, tz0, 136, ty, tz0 + 2, sPlank);
  }
  fillBox(g, 113, FL1_Y + 3, 34, 114, FL1_Y + 15, 76, sTimber);
  fillBox(g, 113, FL1_Y + 3, 75, 138, FL1_Y + 15, 76, sTimber);

  fillBox(g, 42, GRADE, 32, 72, GRADE + 12, 46, sPlank);
  fillBox(g, 48, GRADE + 13, 35, 58, GRADE + 22, 43, timberFn(PAL.copper));
  fillBox(g, 62, GRADE + 13, 36, 66, GRADE + 18, 40, PAL.honeyAmber);

  fillBox(g, 82, FL1_Y - 12, 74, 84, FL1_Y - 1, 76, PAL.iron, MAT_METAL);
  fillBox(g, 78, FL1_Y - 13, 72, 88, FL1_Y - 11, 78, PAL.iron, MAT_METAL);
  fillBox(g, 80, FL1_Y - 10, 74, 86, FL1_Y - 9, 76, PAL.lampGlow, MAT_LAMP);

  fillBox(g, 34, FL1_Y + 3, 32, 62, FL1_Y + 18, 42, sTimber);
  fillBox(g, 36, FL1_Y + 10, 34, 60, FL1_Y + 12, 40, PAL.hiveGold);
  fillBox(g, 36, FL1_Y + 16, 34, 60, FL1_Y + 18, 40, lavenderBloomFn);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(GX, GY, GZ, VS);
  g.materialKeys[0] = 'ashlar';
  g._matIndexByKey.clear();
  g._matIndexByKey.set('ashlar', 1);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndTerrace(g);
  buildMainWallsAndHalfTimber(g, glassPanes);
  // 6.25cm ArchitecturalRelief facade piers & entry doorway arch
  const frontStamp = wallFrame(g, 'front', D);
  const rearStamp = wallFrame(g, 'rear', C);
  for (const px of [A + 4, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: FL1_Y - 2, half: 2, stone: sWainscot, trim: sQuoin });
    steppedPier(rearStamp, { center: px, base: 0, spring: FL1_Y - 2, half: 2, stone: sWainscot, trim: sQuoin });
  }
  archRing(frontStamp, {
    center: Math.floor((DOOR_X0 + DOOR_X1) / 2),
    spring: DOOR_Y1 - 6,
    radius: 13,
    thickness: 3,
    depth: 3,
    stone: sQuoin,
    joint: sWainscot,
    key: sBrick,
  });
  buildThatchedRoofAndDormers(g, glassPanes);
  buildSouthEntryPorchAndSign(g, clothParts);
  buildEastApiaryTerraceAndBasin(g, clothParts);
  buildWestHearthChimneyAndRearAwning(g, clothParts);
  buildWalkableInteriorAndLoft(g);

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
      id: 'honeycomb_iron_signboard',
      kind: 'hanging_sign_sway',
      pivot: Object.freeze([toX(112), toY(GRADE + 40), toZ(141)]),
      axis: 'x',
      amplitudeRad: 0.06,
    }),
    Object.freeze({
      id: 'west_chimney_smoke_emitter',
      kind: 'smoke_vent',
      position: Object.freeze([toX(16.5), toY(CHIM_TOP_Y + 1), toZ(70)]),
    }),
  ]);

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":4.4438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":5.3438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1681,"y":0,"z":0.0609},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1681,"y":0,"z":-0.6891},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1681,"y":0,"z":0.0609},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1681,"y":0,"z":-0.1269},"yaw":3.1416},"contactLocal":{"position":{"x":1.1681,"y":0,"z":-0.8269},"yaw":3.1416},"exitLocal":{"position":{"x":1.1681,"y":0,"z":-0.1269},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":4.2438},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":3.3938},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":4.2438},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,4.4438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1681,0,-0.6891],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1681,0,-0.8269],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,3.3938]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.925,11.1125,9.9876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.3674,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.0292,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.3674,0,0],"yaw":0,"sizeM":[0.93,3.45,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.0292,"z":0,"hx":2.1983,"hz":3.4913,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.2383,"z":0,"hx":1.9892,"hz":3.4913,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.0292,"z":0,"hx":2.1983,"hz":3.4913,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":2.2383,"z":0,"hx":1.9892,"hz":3.4913,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.93,0,0],[1.2437,0,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-0.93,3.25,0],[1.2437,3.25,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.0292,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.2383,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.0292,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[2.2383,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,3.25,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.3674,"z":0,"hx":1.8601,"hz":3.4913,"floorY":0,"ceiling":3.1},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.9001,"z":0,"hx":2.3274,"hz":3.4913,"floorY":0,"ceiling":3.1},{"roomId":"f1_sleeping_loft","floorId":1,"kind":"storage","x":-2.3674,"z":0,"hx":1.8601,"hz":3.4913,"floorY":3.25,"ceiling":3.25},{"roomId":"f1_solar_room","floorId":1,"kind":"bedroom","x":1.9001,"z":0,"hx":2.3274,"hz":3.4913,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.4373,0,0],[0.7364,0,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_sleeping_loft","to":"f1_solar_room","points":[[-1.4373,3.25,0],[0.7364,3.25,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_hearth_hall","to":"f1_sleeping_loft"}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.3674,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.9001,0,0]},{"id":"target_f1_sleeping_loft","kind":"room","at":[-2.3674,3.25,0]},{"id":"target_f1_solar_room","kind":"room","at":[1.9001,3.25,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c5_rur_beekeeper_lavender_apiary_cottage_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c5_rur_beekeeper_lavender_apiary_cottage_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
function __arch46OrigBuild(...args) {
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
