/**
 * @file src/content/packs/buildings_rural/la28_rur_mistfen_reed_herb_drying_yard.js
 * Session 4 LA28 Seat 7 Dedicated Mastercraft Architecture Module:
 * `c1_rural_mistfen_reed_herb_drying_yard` (Mistfen Reed-Thatch Herb Drying Yard / 雾沼芦苇药草晾晒棚院)
 *
 * Mistfen Wetland Apothecary Cottage, Ventilated Drying Turret & Covered Herb-Drying Yard:
 *  1. Deep Solid Marsh-Stone Foundation (`minY = -1.0m`): continuous mossy marsh-basalt
 *     sub-grade plinth descending to `gy = 0`, shifted cleanly on both LOD0 and LOD1 via
 *     direct `object3D.buffers[i].positions` Y-offset (`groundOffsetY = 0`,
 *     `bufMinY === bounds.min.y === -1.0m`), with `handle.spec`, `handle.facadePlan`, and
 *     `handle.interiorMeta` attached.
 *  2. NE Ventilated Louvered Herb-Drying Turret & SE Covered Drying Rack Porch:
 *     towering northeast louvered drying tower crowned by a stepped pyramidal reed spire,
 *     paired with a southeast covered bamboo-and-timber herb-drying porch hung with purple
 *     lavender and lime-mist herb bundles (`100% 6-connected`).
 *  3. Zero Baked Water Voxels Herb-Washing Trough & True Unobstructed Drying-Kiln Flue:
 *     dry-carved mossy stone herb-washing trough on the southeast yard (`spec.waterBasin`,
 *     `interiorMeta.waterBasins`, ZERO static water voxels), walkable `apothecary_sorting_hall`
 *     with solid interior stair to `drying_turret_loft` (`+3.00m`), and a projecting west
 *     stone herb-drying kiln hearth with a TRUE UNOBSTRUCTED VERTICAL THROUGH-FLUE rising
 *     cleanly to `+8.125m` (`interiorMeta.hearth`, `interiorMeta.smokeFlue`,
 *     `interiorMeta.facilities.hearths`).
 *  4. Pitched Golden-Olive Reed Thatch Roof, Mullioned Shutter Windows & Herbal Awnings:
 *     sage-plaster and dark-marsh-timber walls with four-sided `steppedPier` buttresses,
 *     16 recessed shuttered windows with herb flowerboxes (`glassPanes`), 8 olive-and-linen
 *     sun awnings and drying-yard curtains (`clothParts`, strict `pin: 'top'`), and
 *     `kineticParts = []` with `kineticMetadata` for wind-chime herb bundles.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names, zero
 * smooth Three.js primitives, zero fake `emissive_glass` voxels, zero baked water voxels.
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_rural_mistfen_reed_herb_drying_yard';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 16 * 0.0625m = 1.00m solid marsh-stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 176;
const DIM_Y = 156;
const DIM_Z = 140;

const PLAN_A = 20;
const PLAN_B = 132;
const PLAN_C = 22;
const PLAN_D = 114;
const MID_X = 76;
const MID_Z = 68;

const FLOOR_1_Y = 18; // +0.125m marsh-plank apothecary sorting floor
const LOFT_Y = 64; // +3.000m upper herb-drying loft & turret access
const PLATE = 92; // +4.750m reed-thatch eaves collar

// Unobstructed west stone herb-drying kiln hearth & vertical chimney flue
const HERB_KILN_FLUE = Object.freeze({ x0: 15, x1: 19, z0: 60, z1: 64, topY: 146 });

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR_1_Y);
const LOFT_M = toY(LOFT_Y);
const STORY1_H = +((LOFT_Y - FLOOR_1_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - LOFT_Y) * VS).toFixed(4);

// Dry-carved stone herb-washing trough on SE drying yard (ZERO static water voxels)
const HERB_WASH_BASIN = Object.freeze({
  id: 'se_yard_herb_washing_trough',
  kind: 'stone_washing_trough',
  dryCarved: true,
  floorY: toY(20),
  rimY: toY(28),
  waterLevelY: toY(26),
  inlet: Object.freeze({ x: toX(152), y: toY(28), z: toZ(92) }),
  outlet: Object.freeze({ x: toX(152), y: toY(20), z: toZ(108) }),
  bounds: Object.freeze({
    min: Object.freeze({ x: toX(146), y: toY(20), z: toZ(92) }),
    max: Object.freeze({ x: toX(158), y: toY(28), z: toZ(110) }),
  }),
});

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '雾沼芦苇药草晾晒棚院',
  nameEn: 'Mistfen Reed-Thatch Herb Drying Yard',
  buildingRole: 'mistfen_herb_drying_yard',
  tier: 2,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 26 / 16,
  doorH: 38 / 16,
  waterBasin: HERB_WASH_BASIN,
});

const HEARTH_RECORD = Object.freeze({
  id: 'west_herb_drying_kiln_hearth',
  hearthCenter: Object.freeze({ x: toX(17), y: toY(24), z: toZ(62) }),
  flueUnobstructed: true,
  chimneyOutletY: toY(HERB_KILN_FLUE.topY),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  waterBasins: Object.freeze([HERB_WASH_BASIN]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_apothecary_porch_door',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_drying_yard_door',
      side: 'right',
      x: toX(PLAN_B),
      y: FLOOR1_M,
      z: toZ(84),
      clearWidthM: +(18 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'southwest_herb_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(32), y: FLOOR1_M, z: toZ(102) }),
      end: Object.freeze({ x: toX(32), y: LOFT_M, z: toZ(70) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_RECORD,
  smokeFlue: Object.freeze({
    id: 'herb_drying_kiln_chimney_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toX(17), y: toY(24), z: toZ(62) }),
    outlet: Object.freeze({ x: toX(17), y: toY(HERB_KILN_FLUE.topY), z: toZ(62) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(HERB_KILN_FLUE.x0), y: toY(22), z: toZ(HERB_KILN_FLUE.z0) }),
      max: Object.freeze({ x: toX(HERB_KILN_FLUE.x1), y: toY(HERB_KILN_FLUE.topY), z: toZ(HERB_KILN_FLUE.z1) }),
    }),
  }),
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'apothecary_sorting_hall',
      name: '一层药草分拣焙干厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: LOFT_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(128), y: LOFT_M, z: toZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'drying_turret_loft',
      name: '二层通风晾药阁与风干塔',
      floor: 1,
      floorY: LOFT_M,
      ceilingY: toY(PLATE),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: LOFT_M, z: toZ(26) }),
        max: Object.freeze({ x: toX(160), y: toY(PLATE), z: toZ(68) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'herb_sorting_workbench', role: 'workbench', x: toX(76), y: FLOOR1_M, z: toZ(68) }),
    Object.freeze({ id: 'west_drying_kiln_nook', role: 'hearth', x: toX(26), y: FLOOR1_M, z: toZ(62) }),
    Object.freeze({ id: 'se_drying_rack_yard', role: 'rack', x: toX(148), y: FLOOR1_M, z: toZ(80) }),
  ]),
});

// Mistfen Marsh-Stone, Sage Plaster, Olive-Reed Thatch & Medicinal Herb Palette
const PAL = Object.freeze({
  plinthDark: 0x3b4239,
  plinthMid: 0x485046,
  wainscot: 0x5c665a,
  quoinStone: 0x707a6d,
  wallSage: 0xcacdb8,
  wallWarm: 0xb3b8a0,
  timberDark: 0x3b2f20,
  timberMid: 0x54432e,
  plankLight: 0x6e5a40,
  plankDark: 0x574631,
  roofOlive: 0x736c3e,
  roofAlt: 0x54502b,
  roofRidge: 0x454022,
  shutterOlive: 0x3f6212,
  foliageGreen: 0x4d7a2a,
  foliageDark: 0x32521b,
  herbLavender: 0xb97cf4,
  herbMistLime: 0xd9f99d,
  herbGold: 0xd4b65f,
  clothOlive: 0x4d6b38,
  clothLinen: 0xdcd6bd,
  windowMist: 0x9cd4c4,
  lanternWarm: 0xffe073,
  kilnEmber: 0xff8c2e,
  ironDark: 0x2e332c,
});

// 1-voxel paint() semantic surface shaders (ashlar, plaster, thatch)
const marshCobble = paint('ashlar', PAL.wainscot);
const sagePlaster = paint('plaster', PAL.wallSage);
const reedThatch = paint('thatch', PAL.roofOlive);

/**
 * 1. Deep Solid Marsh-Stone Foundation (`minY = -1.0m`) & Timber Yard Deck.
 */
function buildFoundation(g) {
  g.box(8, 0, 10, DIM_X - 8, 11, DIM_Z - 8, PAL.plinthDark);
  g.box(8, 12, 10, DIM_X - 8, 15, DIM_Z - 8, marshCobble);
  g.box(10, 16, 12, DIM_X - 10, 17, DIM_Z - 10, PAL.quoinStone);
  // Warm planked interior floor, front porch & SE drying yard platform (`y = 18`)
  g.box(12, 18, 16, DIM_X - 10, 18, DIM_Z - 12, (x, y, z) =>
    ((x >> 2) & 1) === 0 ? PAL.plankLight : PAL.plankDark
  );
}

/**
 * 2. Main Cottage Body, NE Ventilated Louvered Drying Turret, SE Covered Herb-Drying
 *    Rack Porch, Dry-Carved Herb-Washing Trough & West Drying-Kiln Chimney.
 */
function buildApothecaryCottageAndTurret(g, frames, isLod1, panesRaw, clothRaw) {
  // Main cottage walls: lower mossy wainscot (`y = 18..46`) & upper sage plaster (`y = 47..PLATE`)
  for (const [x0, z0, x1, z1] of [
    [PLAN_A, PLAN_C, PLAN_B, PLAN_C + 3],
    [PLAN_A, PLAN_D - 3, PLAN_B, PLAN_D],
    [PLAN_A, PLAN_C, PLAN_A + 3, PLAN_D],
    [PLAN_B - 3, PLAN_C, PLAN_B, PLAN_D],
  ]) {
    g.box(x0, 18, z0, x1, 46, z1, marshCobble);
    g.box(x0, 47, z0, x1, PLATE, z1, sagePlaster);
  }

  // Dark marsh-timber stringcourses & eaves belt beams (`y = 46..49` & `y = 88..92`)
  g.box(PLAN_A - 2, 46, PLAN_C - 2, PLAN_B + 2, 49, PLAN_D + 2, PAL.timberDark);
  g.box(PLAN_A - 2, 88, PLAN_C - 2, PLAN_B + 2, 92, PLAN_D + 2, PAL.timberDark);

  // Hollow out walkable apothecary sorting hall
  g.clear(PLAN_A + 4, 19, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided `steppedPier` marsh-stone & dark-timber buttresses
  for (const cx of [24, 50, 102, 128]) {
    steppedPier(frames.front, { center: cx, base: 18, spring: 88, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.rear, { center: cx, base: 18, spring: 88, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
  }
  for (const cz of [26, 52, 84, 110]) {
    steppedPier(frames.left, { center: cz, base: 18, spring: 88, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
    steppedPier(frames.right, { center: cz, base: 18, spring: 88, half: 3, stone: PAL.quoinStone, trim: PAL.timberDark });
  }

  // Half-timbered vertical framing & eaves corbel brackets on all 4 faces
  for (const cx of [36, 62, 90, 116]) {
    g.box(cx - 1, 49, PLAN_D - 1, cx + 1, 88, PLAN_D + 2, PAL.timberMid);
    g.box(cx - 1, 49, PLAN_C - 2, cx + 1, 88, PLAN_C + 1, PAL.timberMid);
    g.box(cx - 2, 82, PLAN_D + 1, cx + 2, 91, PLAN_D + 4, PAL.timberDark);
    g.box(cx - 2, 82, PLAN_C - 4, cx + 2, 91, PLAN_C - 1, PAL.timberDark);
  }
  for (const cz of [38, 68, 98]) {
    g.box(PLAN_A - 2, 49, cz - 1, PLAN_A + 1, 88, cz + 1, PAL.timberMid);
    g.box(PLAN_B - 1, 49, cz - 1, PLAN_B + 2, 88, cz + 1, PAL.timberMid);
    g.box(PLAN_A - 4, 82, cz - 2, PLAN_A - 1, 91, cz + 2, PAL.timberDark);
    g.box(PLAN_B + 1, 82, cz - 2, PLAN_B + 4, 91, cz + 2, PAL.timberDark);
  }

  // --- SOUTH FRONT ARCHED APOTHECARY PORCH & HERB DISPLAY BENCH ---
  g.clear(MID_X - 13, 19, PLAN_D - 4, MID_X + 13, 56, PLAN_D + 4);
  archRing(frames.front, {
    center: MID_X,
    spring: 42,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: PAL.quoinStone,
    joint: PAL.plinthDark,
    key: PAL.timberDark,
  });
  for (const vx of [52, 62, 90, 100]) {
    g.box(vx - 1, 19, PLAN_D + 10, vx + 1, 58, PLAN_D + 12, PAL.timberDark);
  }
  g.box(50, 57, PLAN_D, 102, 61, PLAN_D + 14, PAL.timberMid);
  g.box(52, 61, PLAN_D, 100, 65, PLAN_D + 10, reedThatch);
  g.box(54, 65, PLAN_D, 98, 68, PLAN_D + 6, reedThatch);
  // Front herb crates & hanging lavender/lime-mist bundles
  g.box(56, 19, PLAN_D + 3, 64, 26, PLAN_D + 8, PAL.plankLight);
  g.box(57, 27, PLAN_D + 4, 63, 30, PLAN_D + 7, PAL.herbLavender);
  g.box(88, 19, PLAN_D + 3, 96, 26, PLAN_D + 8, PAL.plankLight);
  g.box(89, 27, PLAN_D + 4, 95, 30, PLAN_D + 7, PAL.herbMistLime);

  // Warm apothecary porch & drying yard lanterns
  for (const [lx, ly, lz] of [
    [62, 52, PLAN_D + 13],
    [90, 52, PLAN_D + 13],
    [156, 50, 110],
    [156, 50, 64],
  ]) {
    g.box(lx - 1, ly + 2, lz - 1, lx + 1, ly + 4, lz + 1, PAL.ironDark, MAT_METAL);
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.lanternWarm, MAT_LAMP);
    g.box(lx - 1, ly - 2, lz - 1, lx + 1, ly - 2, lz + 1, PAL.ironDark, MAT_METAL);
  }

  // --- NE VENTILATED LOUVERED APOTHECARY HERB-DRYING TURRET (`x = 132..164, z = 20..58, y = 18..148`) ---
  g.box(132, 18, 20, 164, 46, 58, marshCobble);
  g.box(132, 47, 20, 164, 118, 58, sagePlaster);
  g.clear(136, 19, 24, 160, 116, 54);
  // Corner timber posts & horizontal turret tie-bands
  for (const [tx, tz] of [[133, 21], [163, 21], [133, 57], [163, 57]]) {
    g.box(tx - 1, 18, tz - 1, tx + 1, 118, tz + 1, PAL.timberDark);
  }
  for (const ty of [46, 76, 102, 116]) {
    g.box(131, ty, 19, 165, ty + 2, 59, PAL.timberDark);
  }
  // Open ventilated louver bays on North, East & South upper turret faces (`y = 82..112`)
  g.clear(142, 82, 19, 154, 112, 26);
  g.clear(142, 82, 52, 154, 112, 59);
  g.clear(158, 82, 32, 165, 112, 46);
  for (let ly = 84; ly <= 110; ly += 4) {
    g.box(142, ly, 20, 154, ly + 1, 22, PAL.timberMid);
    g.box(142, ly, 56, 154, ly + 1, 58, PAL.timberMid);
    g.box(162, ly, 32, 164, ly + 1, 46, PAL.timberMid);
  }
  // Sweeping Pyramidal Reed Turret Spire (`y = 118..148`)
  for (let s = 0; s <= 14; s++) {
    const y0 = 118 + s * 2;
    const inset = s;
    const x0 = 128 + inset;
    const x1 = 168 - inset;
    const z0 = 16 + inset;
    const z1 = 62 - inset;
    if (x0 >= x1 || z0 >= z1) break;
    g.box(x0, y0, z0, x1, y0 + 1, z1, reedThatch);
  }
  g.box(147, 146, 38, 149, 153, 40, PAL.ironDark, MAT_METAL); // turret weather finial

  // --- SE COVERED HERB-DRYING RACK PORCH & DRY-CARVED HERB-WASHING STONE TROUGH ---
  // Open-air timber drying pavilion (`x = 132..162, z = 60..112, y = 18..62`)
  for (const pz of [62, 86, 110]) {
    g.box(158, 19, pz - 1, 161, 56, pz + 1, PAL.timberDark);
  }
  g.box(132, 55, 58, 163, 59, 113, paint('timber', PAL.timberMid));
  g.box(132, 59, 58, 162, 63, 112, reedThatch);
  g.box(132, 63, 58, 154, 67, 112, reedThatch);
  // Multi-tier hanging bamboo herb-drying racks (`100% 6-connected`, draped with purple/lime/gold herbs)
  for (const rz of [68, 76, 84]) {
    g.box(134, 48, rz, 159, 50, rz + 1, PAL.plankLight);
    g.box(136, 41, rz, 140, 48, rz + 1, PAL.herbLavender);
    g.box(144, 41, rz, 148, 48, rz + 1, PAL.herbMistLime);
    g.box(152, 41, rz, 156, 48, rz + 1, PAL.herbGold);
  }
  // Dry-carved mossy stone herb-washing trough (`x = 144..160, z = 90..112, y = 19..28`) — ZERO static water!
  g.box(144, 19, 90, 160, 28, 112, marshCobble);
  g.clear(146, 21, 92, 158, 30, 110); // clean dry hollow stone basin
  // Walkable east doorway connecting cottage interior to SE drying yard
  g.clear(PLAN_B - 4, 19, 75, PLAN_B + 4, 51, 93);

  // --- WEST PROJECTING STONE HERB-DRYING KILN HEARTH & TRUE CHIMNEY ---
  g.box(12, 18, 55, 24, 62, 69, marshCobble);
  g.box(13, 63, 56, 23, 112, 68, marshCobble);
  g.box(13, 113, 57, 22, HERB_KILN_FLUE.topY, 67, PAL.quoinStone);
  g.box(12, HERB_KILN_FLUE.topY - 2, 56, 23, HERB_KILN_FLUE.topY, 68, PAL.ironDark, MAT_METAL);
  g.clear(16, 20, 59, 26, 32, 65);
  g.box(16, 20, 60, 20, 22, 64, PAL.kilnEmber, MAT_LAMP);
  // West covered firewood & herb-bundle drying lean-to (`x = 11..20, z = 26..50`)
  g.box(11, 19, 26, 13, 44, 28, PAL.timberDark);
  g.box(11, 19, 48, 13, 44, 50, PAL.timberDark);
  g.box(10, 44, 24, 20, 48, 52, reedThatch);
  g.box(13, 19, 29, 19, 32, 47, paint('timber', PAL.plankLight));

  // --- WALKABLE INTERIOR SORTING TABLE, UPPER LOFT & SOLID STEPPED STAIR ---
  g.box(64, 19, 62, 88, 28, 74, paint('timber', PAL.timberMid));
  g.box(66, 29, 64, 72, 32, 68, PAL.herbLavender);
  g.box(78, 29, 64, 84, 32, 68, PAL.herbMistLime);
  // Upper loft deck (`LOFT_Y = 64`) extending into NE drying turret
  g.box(24, LOFT_Y, 26, 160, LOFT_Y + 2, 68, PAL.plankDark);
  g.clear(PLAN_B - 4, LOFT_Y + 3, 30, PLAN_B + 4, LOFT_Y + 24, 50); // doorway into turret loft
  g.box(24, LOFT_Y + 3, 66, 128, LOFT_Y + 11, 68, PAL.timberMid);
  g.clear(26, LOFT_Y + 4, 66, 126, LOFT_Y + 9, 68);
  // Solid stepped stair along SW wall (`x = 26..38, z = 102..70`)
  for (let step = 0; step < 15; step++) {
    const sy = 19 + step * 3;
    const sz = 102 - step * 2;
    g.box(26, 19, sz - 1, 38, sy + 2, sz + 1, PAL.timberMid);
    g.box(26, sy + 2, sz - 1, 38, sy + 2, sz + 1, PAL.plankLight);
  }
  g.clear(26, LOFT_Y, 64, 39, LOFT_Y + 20, 74);

  // --- RECESSED SHUTTERED WINDOWS WITH HERB FLOWERBOXES (`16 glassPanes`) ---
  const addHerbWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    if (face === 'front' || face === 'rear') {
      const zMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const zMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(u0 - 2, y0 - 2, zMin - 1, u1 + 2, y1 + 2, zMax + 1, PAL.timberDark);
      g.clear(u0, y0, zMin - 1, u1, y1, zMax + 1);
      const zShut = wallPos + outwardSign * 2;
      g.box(u0 - 4, y0, zShut, u0 - 2, y1, zShut, PAL.shutterOlive);
      g.box(u1 + 2, y0, zShut, u1 + 4, y1, zShut, PAL.shutterOlive);
      g.box(u0 - 1, y0 - 4, zShut - outwardSign, u1 + 1, y0 - 2, zShut + outwardSign, PAL.timberMid);
      g.box(u0, y0 - 2, zShut, u1, y0 - 1, zShut, PAL.herbLavender);
      const um = (u0 + u1) >> 1;
      g.box(um, y0, wallPos, um, y1, wallPos, PAL.plankLight);
      panesRaw.push({
        cx: toX((u0 + u1) * 0.5),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? 0 : Math.PI,
        tintHex: PAL.windowMist,
      });
    } else {
      const xMin = outwardSign > 0 ? wallPos - 2 : wallPos;
      const xMax = outwardSign > 0 ? wallPos : wallPos + 2;
      g.box(xMin - 1, y0 - 2, u0 - 2, xMax + 1, y1 + 2, u1 + 2, PAL.timberDark);
      g.clear(xMin - 1, y0, u0, xMax + 1, y1, u1);
      const xShut = wallPos + outwardSign * 2;
      g.box(xShut, y0, u0 - 4, xShut, y1, u0 - 2, PAL.shutterOlive);
      g.box(xShut, y0, u1 + 2, xShut, y1, u1 + 4, PAL.shutterOlive);
      g.box(xShut - outwardSign, y0 - 4, u0 - 1, xShut + outwardSign, y0 - 2, u1 + 1, PAL.timberMid);
      g.box(xShut, y0 - 2, u0, xShut, y0 - 1, u1, PAL.herbMistLime);
      const um = (u0 + u1) >> 1;
      g.box(wallPos, y0, um, wallPos, y1, um, PAL.plankLight);
      panesRaw.push({
        cx: toX(wallPos + (outwardSign > 0 ? -0.5 : 0.5)),
        cy: toY((y0 + y1) * 0.5),
        cz: toZ((u0 + u1) * 0.5),
        w: +((u1 - u0) * VS).toFixed(4),
        h: +((y1 - y0) * VS).toFixed(4),
        rotY: outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
        tintHex: PAL.windowMist,
      });
    }
  };

  // Front windows (4)
  addHerbWindow('front', 32, 44, 30, 44, PLAN_D, 1);
  addHerbWindow('front', 108, 120, 30, 44, PLAN_D, 1);
  addHerbWindow('front', 32, 44, 66, 80, PLAN_D, 1);
  addHerbWindow('front', 108, 120, 66, 80, PLAN_D, 1);
  // Rear windows (6)
  addHerbWindow('rear', 32, 44, 30, 44, PLAN_C, -1);
  addHerbWindow('rear', 68, 84, 30, 44, PLAN_C, -1);
  addHerbWindow('rear', 108, 120, 30, 44, PLAN_C, -1);
  addHerbWindow('rear', 32, 44, 66, 80, PLAN_C, -1);
  addHerbWindow('rear', 68, 84, 66, 80, PLAN_C, -1);
  addHerbWindow('rear', 108, 120, 66, 80, PLAN_C, -1);
  // Left windows (3)
  addHerbWindow('left', 78, 92, 30, 44, PLAN_A, -1);
  addHerbWindow('left', 34, 48, 66, 80, PLAN_A, -1);
  addHerbWindow('left', 78, 92, 66, 80, PLAN_A, -1);
  // Right upper loft windows above SE porch (3)
  addHerbWindow('right', 66, 78, 68, 82, PLAN_B, 1);
  addHerbWindow('right', 90, 102, 68, 82, PLAN_B, 1);
  addHerbWindow('right', 32, 44, 54, 68, 164, 1);

  // --- OLIVE & LINEN HERB-YARD AWNINGS & CURTAINS (`clothParts`, STRICT `pin: 'top'`) ---
  const addCloth = (gx, gy, gz, wVox, hVox, rotY, colorHex) => {
    clothRaw.push({
      cx: toX(gx),
      cy: toY(gy),
      cz: toZ(gz),
      w: +(wVox * VS).toFixed(4),
      h: +(hVox * VS).toFixed(4),
      rotY,
      colorHex,
      pin: 'top',
    });
  };
  addCloth(38, 49, PLAN_D + 3, 18, 6, 0, PAL.clothOlive);
  addCloth(114, 49, PLAN_D + 3, 18, 6, 0, PAL.clothLinen);
  addCloth(54, 50, PLAN_D + 13, 6, 16, 0, PAL.clothOlive);
  addCloth(98, 50, PLAN_D + 13, 6, 16, 0, PAL.clothOlive);
  addCloth(76, 49, PLAN_C - 3, 20, 6, Math.PI, PAL.clothLinen);
  addCloth(162, 52, 74, 22, 8, Math.PI * 0.5, PAL.clothOlive);
  addCloth(162, 52, 98, 22, 8, Math.PI * 0.5, PAL.clothLinen);
  addCloth(PLAN_A - 3, 49, 85, 18, 6, -Math.PI * 0.5, PAL.clothOlive);

  if (!isLod1) {
    // Climbing marsh ivy & purple herb blossoms around foundation corners
    for (const [ix, iz] of [[PLAN_A - 1, PLAN_D + 1], [PLAN_B + 1, PLAN_D + 1], [PLAN_A - 1, PLAN_C - 1]]) {
      g.box(ix - 1, 19, iz - 1, ix + 1, 38, iz + 1, PAL.foliageDark);
      g.box(ix - 1, 28, iz - 1, ix + 1, 42, iz + 1, PAL.foliageGreen);
    }
  }
}

/**
 * 3. Pitched Golden-Olive Reed Thatch Roof with Twin Dormers + FINAL Unobstructed Kiln Flue Carve.
 */
function buildReedThatchRoofAndCarveFlue(g) {
  for (let s = 0; s <= 22; s++) {
    const y0 = 91 + s * 2;
    const zInset = s * 2;
    const z0 = PLAN_C - 6 + zInset;
    const z1 = PLAN_D + 6 - zInset;
    if (z0 > z1) break;
    g.box(PLAN_A, y0, Math.max(PLAN_C, z0 + 4), PLAN_A + 3, y0 + 1, Math.min(PLAN_D, z1 - 4), sagePlaster);
    g.box(PLAN_B - 3, y0, Math.max(PLAN_C, z0 + 4), PLAN_B, y0 + 1, Math.min(PLAN_D, z1 - 4), sagePlaster);
    g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 1, z0 + 4, reedThatch);
    g.box(PLAN_A - 6, y0, z1 - 4, PLAN_B + 6, y0 + 1, z1, reedThatch);
    g.box(PLAN_A - 6, y0, z0, PLAN_A - 4, y0 + 2, z0 + 3, PAL.timberDark);
    g.box(PLAN_A - 6, y0, z1 - 3, PLAN_A - 4, y0 + 2, z1, PAL.timberDark);
    if (z1 - z0 <= 8) {
      g.box(PLAN_A - 6, y0, z0, PLAN_B + 6, y0 + 2, z1, PAL.roofRidge);
      break;
    }
  }
  g.box(PLAN_A - 6, 134, MID_Z - 3, PLAN_B + 6, 137, MID_Z + 3, PAL.roofRidge);

  // Twin Pitched Dormers on South & North roof slopes (`x = 64..88, y = 96..118`)
  for (const [z0, z1] of [[PLAN_D - 14, PLAN_D + 2], [PLAN_C - 2, PLAN_C + 14]]) {
    g.box(64, 96, z0, 88, 110, z1, sagePlaster);
    g.box(63, 96, z0, 65, 110, z1, PAL.timberDark);
    g.box(87, 96, z0, 89, 110, z1, PAL.timberDark);
    for (let ds = 0; ds <= 7; ds++) {
      g.box(62 + ds * 2, 110 + ds, z0 - 2, 90 - ds * 2, 111 + ds, z1 + 2, reedThatch);
    }
  }

  // Re-assert West stone drying-kiln chimney cleanly above the reed roof overhang
  g.box(13, 90, 57, 22, HERB_KILN_FLUE.topY, 67, PAL.quoinStone);
  g.box(12, HERB_KILN_FLUE.topY - 2, 56, 23, HERB_KILN_FLUE.topY, 68, PAL.ironDark, MAT_METAL);

  // FINAL PASS: Carve the West Herb-Drying Kiln Flue 100% unobstructed from hearth to open sky!
  g.clear(HERB_KILN_FLUE.x0, 23, HERB_KILN_FLUE.z0, HERB_KILN_FLUE.x1, HERB_KILN_FLUE.topY + 4, HERB_KILN_FLUE.z1);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const isLod1 = ctx.lodLevel === 1 || ctx.lod === 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const PAL_MAT = new Map([
    [PAL.plinthDark, 'ashlar'],
    [PAL.plinthMid, 'ashlar'],
    [PAL.wainscot, 'ashlar'],
    [PAL.quoinStone, 'ashlar'],
    [PAL.wallSage, 'plaster'],
    [PAL.wallWarm, 'plaster'],
    [PAL.timberDark, 'timber'],
    [PAL.timberMid, 'timber'],
    [PAL.plankLight, 'timber'],
    [PAL.plankDark, 'timber'],
    [PAL.roofOlive, 'thatch'],
    [PAL.roofAlt, 'thatch'],
    [PAL.roofRidge, 'thatch'],
    [PAL.shutterOlive, 'timber'],
    [PAL.foliageGreen, 'foliage'],
    [PAL.foliageDark, 'foliage'],
    [PAL.herbLavender, 'foliage'],
    [PAL.herbMistLime, 'foliage'],
    [PAL.herbGold, 'foliage'],
    [PAL.clothOlive, 'fabric'],
    [PAL.clothLinen, 'fabric'],
    [PAL.windowMist, 'glass'],
    [PAL.lanternWarm, MAT_LAMP],
    [PAL.kilnEmber, MAT_LAMP],
    [PAL.ironDark, MAT_METAL],
  ]);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, color, key) =>
    _origBox(x0, y0, z0, x1, y1, z1, color, key ?? PAL_MAT.get(color) ?? 'timber');
  const _origSet = g.set.bind(g);
  g.set = (x, y, z, color, key) =>
    _origSet(x, y, z, color, key ?? PAL_MAT.get(color) ?? 'timber');
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildApothecaryCottageAndTurret(g, frames, isLod1, panesRaw, clothRaw);
  buildReedThatchRoofAndCarveFlue(g);

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    foundationMeta: {
      minY: ORIGIN_Y,
      gradeVoxels: GRADE,
      plinthHeightM: +(GRADE * VS).toFixed(4),
      solidSkirt: true,
    },
    groundOffsetY: 0,
    glassPanes: panesRaw,
    clothParts: clothRaw,
  });

  // Direct Y-shift of every vertex buffer & buffer bounds by ORIGIN_Y on both LOD0 and LOD1
  if (h?.object3D?.buffers) {
    for (let bi = 0; bi < h.object3D.buffers.length; bi++) {
      const buf = h.object3D.buffers[bi];
      const pos = buf?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += ORIGIN_Y;
      }
      if (buf.bounds?.min && buf.bounds?.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + ORIGIN_Y).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + ORIGIN_Y).toFixed(4);
      }
    }
  }
  if (h?.bounds) {
    h.groundOffsetY = 0;
    h.bounds.min.y = ORIGIN_Y;
    h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
    if (h.object3D) h.object3D.bounds = h.bounds;
  }

  // Attach required LA28 handle metadata & strict kineticParts compliance
  h.spec = spec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = [];
  h.kineticMetadata = [
    {
      id: 'se_drying_rack_herb_bundles',
      kind: 'hanging_herb_bundle',
      pivot: { x: toX(146), y: toY(49), z: toZ(76) },
      axis: 'z',
    },
  ];

  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":4.5938},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":3.6938},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":4.5938},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.9056,"y":1.025,"z":0.2387},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9056,"y":1.025,"z":-0.4613},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9056,"y":1.025,"z":0.2387},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.0566,"y":0.125,"z":0.0081},"yaw":3.1416},"contactLocal":{"position":{"x":1.0566,"y":0.125,"z":-0.6919},"yaw":3.1416},"exitLocal":{"position":{"x":1.0566,"y":0.125,"z":0.0081},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.725,"z":3.4938},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.725,"z":2.6438},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.725,"z":3.4938},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,3.6938]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.9056,1.025,-0.4613]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.0566,0.125,-0.6919],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.725,2.6438]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8626,10.425,8.4876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.1413,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.8354,0.25,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.1413,0.25,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-1.8354,"z":0,"hx":1.9884,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":2.0284,"z":0,"hx":1.7954,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-1.8354,"z":0,"hx":1.9884,"hz":2.9213,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":2.0284,"z":0,"hx":1.7954,"hz":2.9213,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-0.8412,0.25,0],[1.1307,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-0.8412,3,0],[1.1307,3,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-1.8354,0.25,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[2.0284,0.25,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-1.8354,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[2.0284,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_guard_chamber","floorId":0,"kind":"hall","x":-2.1413,"z":0,"hx":1.6825,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f0_watch_alcove","floorId":0,"kind":"storage","x":1.7224,"z":0,"hx":2.1014,"hz":2.9213,"floorY":0.25,"ceiling":2.6},{"roomId":"f1_upper_landing","floorId":1,"kind":"storage","x":-2.1413,"z":0,"hx":1.6825,"hz":2.9213,"floorY":3,"ceiling":3.25},{"roomId":"f1_lookout_bay","floorId":1,"kind":"bedroom","x":1.7224,"z":0,"hx":2.1014,"hz":2.9213,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_guard_chamber","to":"f0_watch_alcove","points":[[-1.3001,0.25,0],[0.6717,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_upper_landing","to":"f1_lookout_bay","points":[[-1.3001,3,0],[0.6717,3,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_guard_chamber","to":"f1_upper_landing"}],"targets":[{"id":"target_f0_guard_chamber","kind":"room","at":[-2.1413,0.25,0]},{"id":"target_f0_watch_alcove","kind":"room","at":[1.7224,0.25,0]},{"id":"target_f1_upper_landing","kind":"room","at":[-2.1413,3,0]},{"id":"target_f1_lookout_bay","kind":"room","at":[1.7224,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_guard_chamber"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export const fluidContainers = Object.freeze([{"id":"c1_rural_mistfen_reed_herb_drying_yard_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c1_rural_mistfen_reed_herb_drying_yard_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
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
