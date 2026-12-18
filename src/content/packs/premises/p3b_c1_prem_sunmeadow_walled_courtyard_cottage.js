/**
 * @file src/content/packs/premises/p3b_c1_prem_sunmeadow_walled_courtyard_cottage.js
 * Session 2 Unified Variant B In-Place Upgrade (0.0625m / 1/16m):
 * `c1_prem_sunmeadow_walled_courtyard_cottage` (Sunmeadow Walled Courtyard Cottage / 晴草围墙庭院农舍)
 *
 * Upgraded Sunmeadow Walled Courtyard Cottage Architecture:
 *  1. 62.5mm micro-voxel resolution (`VS = 0.0625`, 1.28x scaled from 0.08m) preserving the
 *     warm cream-white plaster & dark-oak half-timber two-story cottage, low cobbled courtyard
 *     perimeter wall, vine-draped flower-trellis gate, vegetable & flower beds, terracotta gable
 *     roof with front dormer, hollow-flue west chimney, and 1:2 two-flight L-shaped oak staircase.
 *  2. Full `VoxelV3SurfaceCraft.paint()` procedural surface craft across all plaster, ashlar
 *     cobbles, oak timbers, terracotta tiles, garden foliage, and meadow lawn.
 *  3. `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`) sculpting the courtyard
 *     dressed-stone gate piers, trellis gate arch, south cottage portal arch, and north rear door arch.
 *  4. Preserves all static exports (`entryId`, `facadePlan`, `spec`, `interiorMeta`, `kineticParts`,
 *     `furnishingMeta`, `atomicSpec`, `build`, `default`), 12 `glassPanes`, 4 `clothParts`, and
 *     3 named kinetic submeshes (`cottage_oak_front_door`, `cottage_courtyard_gate`, `cottage_rooster_vane`).
 */

import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_prem_sunmeadow_walled_courtyard_cottage';

const VS = 0.0625; // 1/16m (62.5mm) per voxel (1.28x upgrade from 0.08m)
const W = 195;
const H = 159;
const D = 200;

const HALF_X = W * 0.5;
const HALF_Z = D * 0.5;
const toLocalX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toLocalY = (gy) => +(gy * VS).toFixed(4);
const toLocalZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

// Main Cottage Footprint (x = 26..169, z = 20..118) + Front Walled Courtyard (x = 18..177, z = 118..184)
const A = 26;
const B = 169;
const C = 20;
const HOUSE_D = 118;
const COURT_A = 18;
const COURT_B = 177;
const COURT_D = 184;
const MID_X = 97;
const MID_Z = 69;

const FLOOR1 = 3; // +0.1875m ground hearth parlor & courtyard path
const FLOOR2 = 52; // +3.25m 2F sunlit loft bedroom
const PLATE = 102; // +6.375m terracotta roof eaves plate
const RIDGE_Y = 138; // +8.625m pitched gable roof ridge
const CHIMNEY_TOP = 154; // +9.625m west stone chimney crown

// West hearth hollow vertical smoke flue
const FLUE = Object.freeze({ x0: 20, x1: 24, z0: 64, z1: 69, topY: CHIMNEY_TOP + 2 });

const FLOOR1_M = toLocalY(FLOOR1);
const FLOOR2_M = toLocalY(FLOOR2);

const FRONT_DOOR_NODE = 'cottage_oak_front_door';
const GARDEN_GATE_NODE = 'cottage_courtyard_gate';
const ROOF_VANE_NODE = 'cottage_rooster_vane';

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: COURT_D,
  mid: MID_X,
  midZ: MID_Z,
  grade: 0,
  floor1Top: FLOOR1,
  floor2Top: FLOOR2,
  plate: PLATE,
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  dimensionsVoxels: Object.freeze([W, H, D]),
});

const HEARTH_FACILITY = Object.freeze({
  id: 'west_cottage_hearth',
  roomId: 'ground_hearth_parlor_1f',
  positionMeters: Object.freeze([toLocalX(26), toLocalY(8), toLocalZ(67)]),
  flueExitMeters: Object.freeze([toLocalX(22), toLocalY(FLUE.topY), toLocalZ(67)]),
  throughFlue: true,
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([HEARTH_FACILITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晴草围墙庭院农舍',
  nameEn: 'Sunmeadow Walled Courtyard Cottage',
  lore: '坐落于晴草坡畔的暖白灰泥半木围院农舍，低矮鹅卵石院墙配爬藤花架院门与晴朗菜圃花坛，陶瓦坡顶设采光老虎窗与西墙贯通烟囱，室内橡木双跑阶连通一层壁炉起居厅与二层静居阁楼卧房。',
  category: 'building',
  domain: 'premises',
  premisesCategory: 'walled_courtyard_cottage',
  polityId: 'kingdom_morningstar',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  buildingRole: 'sunmeadow_walled_courtyard_cottage',
  massingTopology: 'courtyard_cloister',
  defaultConditionGrade: 'cozy_homestead',
  stories: 2,
  voxelSizeMeters: VS,
  grade: 0,
  primaryWidthM: +((COURT_B - COURT_A) * VS).toFixed(4),
  primaryDepthM: +((COURT_D - C) * VS).toFixed(4),
  primaryWallHeightM: +(PLATE * VS).toFixed(4),
  doorClearWidthM: +(29 * VS).toFixed(4),
  doorClearHeightM: +(40 * VS).toFixed(4),
  facilities: FACILITIES,
  tags: Object.freeze([
    'premises',
    'courtyard_cottage',
    'sunmeadow',
    'half_timber',
    'p3b',
  ]),
});

export const interiorMeta = Object.freeze({
  entryId,
  plan: facadePlan,
  stories: 2,
  floors: 2,
  walkable: true,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2 - FLOOR1) * VS).toFixed(4),
    +((PLATE - FLOOR2) * VS).toFixed(4),
  ]),
  doorClearanceMeters: Object.freeze({
    width: +(29 * VS).toFixed(4),
    height: +(40 * VS).toFixed(4),
  }),
  doorBaseY: FLOOR1_M,
  door: Object.freeze({
    cellX: MID_X,
    cellY: FLOOR1,
    cellZ: HOUSE_D,
    widthCells: 29,
    heightCells: 40,
  }),
  entrances: Object.freeze([
    Object.freeze({
      id: 'courtyard_trellis_gate',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: COURT_D,
      widthCells: 29,
      heightCells: 35,
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(35 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'main_cottage_porch_door',
      wall: 'south',
      cellX: MID_X,
      cellY: FLOOR1,
      cellZ: HOUSE_D,
      widthCells: 29,
      heightCells: 40,
      clearWidthM: +(29 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_garden_door',
      wall: 'north',
      cellX: 63,
      cellY: FLOOR1,
      cellZ: C,
      widthCells: 24,
      heightCells: 37,
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
  ]),
  footprintMeters: Object.freeze([
    +((B - A - 10) * VS).toFixed(4),
    +((HOUSE_D - C - 10) * VS).toFixed(4),
  ]),
  stairwells: Object.freeze([
    Object.freeze({
      id: 'east_l_oak_cottage_stair_1f_to_2f',
      fromRoom: 'ground_hearth_parlor_1f',
      toRoom: 'second_sunlit_loft_2f',
      clearWidthM: +(18 * VS).toFixed(4),
      riserM: VS,
      treadM: +(2 * VS).toFixed(4),
    }),
  ]),
  hearth: HEARTH_FACILITY,
  smokeFlue: Object.freeze({
    id: 'west_cottage_hearth_flue',
    unobstructed: true,
    inlet: Object.freeze({ x: toLocalX(22), y: toLocalY(8), z: toLocalZ(67) }),
    outlet: Object.freeze({ x: toLocalX(22), y: toLocalY(FLUE.topY), z: toLocalZ(67) }),
  }),
  facilities: FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'front_sunmeadow_courtyard',
      name: '晴草围墙菜圃与花木前院',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(COURT_A + 5), y: FLOOR1_M, z: toLocalZ(HOUSE_D + 3) }),
        max: Object.freeze({ x: toLocalX(COURT_B - 5), y: FLOOR2_M, z: toLocalZ(COURT_D - 5) }),
      }),
    }),
    Object.freeze({
      id: 'ground_hearth_parlor_1f',
      name: '一层壁炉起居厅与餐厨间',
      floor: 1,
      floorY: FLOOR1_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR1_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: FLOOR2_M, z: toLocalZ(HOUSE_D - 5) }),
      }),
    }),
    Object.freeze({
      id: 'second_sunlit_loft_2f',
      name: '二层老虎窗采光阁楼卧房',
      floor: 2,
      floorY: FLOOR2_M,
      boundsMeters: Object.freeze({
        min: Object.freeze({ x: toLocalX(A + 5), y: FLOOR2_M, z: toLocalZ(C + 5) }),
        max: Object.freeze({ x: toLocalX(B - 5), y: toLocalY(PLATE), z: toLocalZ(HOUSE_D - 5) }),
      }),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'cottage_oak_front_door',
    node: FRONT_DOOR_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(83), toLocalY(4), toLocalZ(HOUSE_D - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.55,
    speedRadPerSec: 1.8,
  }),
  Object.freeze({
    id: 'cottage_courtyard_gate',
    node: GARDEN_GATE_NODE,
    kind: 'hinged_door',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(83), toLocalY(4), toLocalZ(COURT_D - 3)]),
    minAngleRad: 0,
    maxAngleRad: 1.5,
    speedRadPerSec: 1.6,
  }),
  Object.freeze({
    id: 'cottage_rooster_vane',
    node: ROOF_VANE_NODE,
    kind: 'spin',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toLocalX(MID_X), toLocalY(RIDGE_Y + 4), toLocalZ(MID_Z)]),
    speedRadPerSec: 0.42,
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'sunmeadow_walled_courtyard_cottage',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({
    kind: 'cottage_larder_and_chest',
    slots: 16,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_main_cottage_portal',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(HOUSE_D) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(HOUSE_D + 13) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(HOUSE_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(HOUSE_D - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_courtyard_gate',
      kind: 'portal',
      position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(COURT_D) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(COURT_D + 10) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(COURT_D) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(MID_X), y: FLOOR1_M, z: toLocalZ(COURT_D - 10) }) }),
      facingDeg: 180,
    }),
    Object.freeze({
      id: 'sock_hearth_table',
      kind: 'station',
      position: Object.freeze({ x: toLocalX(79), y: FLOOR1_M, z: toLocalZ(72) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(92), y: FLOOR1_M, z: toLocalZ(77) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(79), y: FLOOR1_M, z: toLocalZ(72) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(95), y: FLOOR1_M, z: toLocalZ(82) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_pantry_storage',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(38) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(51), y: FLOOR1_M, z: toLocalZ(44) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(41), y: FLOOR1_M, z: toLocalZ(38) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(54), y: FLOOR1_M, z: toLocalZ(49) }) }),
      facingDeg: 270,
    }),
    Object.freeze({
      id: 'sock_loft_chest',
      kind: 'storage',
      position: Object.freeze({ x: toLocalX(56), y: FLOOR2_M, z: toLocalZ(69) }),
      approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(69), y: FLOOR2_M, z: toLocalZ(69) }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(56), y: FLOOR2_M, z: toLocalZ(69) }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(72), y: FLOOR2_M, z: toLocalZ(74) }) }),
      facingDeg: 270,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_cottage_portal',
      kind: 'door',
      node: FRONT_DOOR_NODE,
      socket: 'sock_main_cottage_portal',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 19), toLocalZ(HOUSE_D)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'courtyard_gate_leaf',
      kind: 'door',
      node: GARDEN_GATE_NODE,
      socket: 'sock_courtyard_gate',
      at: Object.freeze([toLocalX(MID_X), toLocalY(FLOOR1 + 15), toLocalZ(COURT_D)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'hearth_cooking_table',
      kind: 'station',
      domain: 'homestead_cooking',
      socket: 'sock_hearth_table',
      at: Object.freeze([toLocalX(77), toLocalY(FLOOR1 + 13), toLocalZ(72)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'pantry_cupboard_storage',
      kind: 'storage',
      socket: 'sock_pantry_storage',
      accepts: Object.freeze(['herb_bundle', 'honey_jar', 'dried_fruit', 'bread_loaf']),
      slots: 8,
      at: Object.freeze([toLocalX(36), toLocalY(FLOOR1 + 13), toLocalZ(36)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'loft_linen_chest_storage',
      kind: 'storage',
      socket: 'sock_loft_chest',
      accepts: Object.freeze(['wool_blanket', 'linen_tunic', 'garden_seed', 'book_volume']),
      slots: 8,
      at: Object.freeze([toLocalX(49), toLocalY(FLOOR2 + 8), toLocalZ(69)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const PAL_HEX = Object.freeze({
  plinthStone: 0x5d646b,
  cobbleA: 0x7a8086,
  cobbleB: 0x676d73,
  quoinCream: 0xbcb5a6,
  plasterWarm: 0xf0e8d5,
  plasterShade: 0xdfd5be,
  timberDark: 0x4b3322,
  timberMid: 0x6e4d33,
  plankOak: 0x8f6946,
  terraMain: 0xb85638,
  terraAlt: 0xa2482d,
  terraRidge: 0x873822,
  shutterSage: 0x567a63,
  meadowGrassA: 0x6a9449,
  meadowGrassB: 0x5d853e,
  gardenSoil: 0x5e432c,
  foliageDark: 0x3b6331,
  foliageLeaf: 0x4f7d3d,
  bloomGold: 0xe8b848,
  bloomRose: 0xd46b6b,
  linenCloth: 0xebe3d0,
  canopySage: 0x65876e,
  ironDark: 0x2e3338,
  bronzeWarm: 0xc99c47,
  windowWarm: 0xffd584,
  lanternWarm: 0xffe49c,
  hearthEmber: 0xff6e26,
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

function tintHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makePaintedPalette() {
  const cobbleABase = paint('ashlar', PAL_HEX.cobbleA);
  const cobbleBBase = paint('ashlar', PAL_HEX.cobbleB);
  const quoinBase = paint('ashlar', PAL_HEX.quoinCream);
  const plasterBase = paint('plaster', PAL_HEX.plasterWarm);
  const plasterShadeBase = paint('plaster', PAL_HEX.plasterShade);
  const terraMainBase = paint('tile', PAL_HEX.terraMain);
  const terraAltBase = paint('tile', PAL_HEX.terraAlt);
  const lawnABase = paint('thatch', PAL_HEX.meadowGrassA);
  const lawnBBase = paint('thatch', PAL_HEX.meadowGrassB);
  const plankBase = paint('timber', PAL_HEX.plankOak);

  return {
    plinthStone: paint('ashlar', PAL_HEX.plinthStone),
    quoinCream: quoinBase,
    plasterWarm: (x, y, z) => tintHex(plasterBase(x, y, z), y < 24 ? Math.round((y - 24) * 0.5) : 0),
    plasterShade: plasterShadeBase,
    timberDark: paint('timber', PAL_HEX.timberDark),
    timberMid: paint('timber', PAL_HEX.timberMid),
    plankOak: plankBase,
    terraRidge: paint('tile', PAL_HEX.terraRidge),
    shutterSage: paint('timber', PAL_HEX.shutterSage),
    gardenSoil: paint('ashlar', PAL_HEX.gardenSoil),
    foliageDark: paint('thatch', PAL_HEX.foliageDark),
    foliageLeaf: paint('thatch', PAL_HEX.foliageLeaf),
    bloomGold: paint('silk', PAL_HEX.bloomGold),
    bloomRose: paint('silk', PAL_HEX.bloomRose),
    linenCloth: paint('silk', PAL_HEX.linenCloth),
    ironDark: paint('metal', PAL_HEX.ironDark),
    bronzeWarm: paint('metal', PAL_HEX.bronzeWarm),
    cobbleMasonry: (x, y, z) => {
      const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
      const base = h === 0 ? cobbleABase(x, y, z) : (h === 1 ? cobbleBBase(x, y, z) : quoinBase(x, y, z));
      return tintHex(base, y < 8 ? -8 + y : 0);
    },
    meadowLawn: (x, y, z) => ((((x >> 3) + (z >> 3)) & 1) === 0 ? lawnABase(x, y, z) : lawnBBase(x, y, z)),
    terracottaTile: (x, y, z) => ((((x >> 3) + (z >> 2)) & 1) === 0 ? terraMainBase(x, y, z) : terraAltBase(x, y, z)),
    oakPlank: (x, y, z) => tintHex(plankBase(x, y, z), ((z >> 2) & 1) === 0 ? 0 : -10),
  };
}

/**
 * 1. Continuous Grounded Meadow Courtyard, Cobble Path, Low Perimeter Wall, Trellis Gate & Garden Beds.
 */
function buildCourtyardAndFoundation(g, P) {
  // Ground base slab covering full cottage + front walled courtyard (`gy = 0..3`, `bufMinY = 0`)
  g.box(COURT_A - 3, 0, C - 3, COURT_B + 3, 2, COURT_D + 5, P.plinthStone);
  g.box(COURT_A - 3, 3, C - 3, COURT_B + 3, 3, COURT_D + 5, P.meadowLawn);
  // Cottage interior oak & flagstone floor base
  g.box(A - 1, 3, C - 1, B + 1, 3, HOUSE_D + 1, P.oakPlank);
  // Central cobble garden path from courtyard gate directly to cottage south porch (`x = 79..115`)
  g.box(79, 3, HOUSE_D + 1, 115, 3, COURT_D + 5, P.cobbleMasonry);

  // Low Cobble Perimeter Courtyard Wall (`y = 4..20`, coping at `y = 21..22`)
  g.box(COURT_A, 4, COURT_D - 3, COURT_B, 20, COURT_D, P.cobbleMasonry);
  g.box(COURT_A - 1, 21, COURT_D - 4, COURT_B + 1, 22, COURT_D + 1, P.quoinCream);
  g.box(COURT_A, 4, HOUSE_D - 3, COURT_A + 3, 20, COURT_D, P.cobbleMasonry);
  g.box(COURT_A - 1, 21, HOUSE_D - 3, COURT_A + 4, 22, COURT_D + 1, P.quoinCream);
  g.box(COURT_B - 3, 4, HOUSE_D - 3, COURT_B, 20, COURT_D, P.cobbleMasonry);
  g.box(COURT_B - 4, 21, HOUSE_D - 3, COURT_B + 1, 22, COURT_D + 1, P.quoinCream);
  g.box(COURT_A, 4, HOUSE_D - 4, A, 20, HOUSE_D, P.cobbleMasonry);
  g.box(B, 4, HOUSE_D - 4, COURT_B, 20, HOUSE_D, P.cobbleMasonry);

  // Carve unobstructed South Courtyard Gate (`x = 83..111`, `y = 4..37`, zero glass)
  g.clearBox(83, 4, COURT_D - 5, 111, 37, COURT_D + 5);

  // ArchitecturalRelief dressed-stone gate piers & timber trellis arch
  const gateStamp = wallFrame(g, 'front', COURT_D);
  steppedPier(gateStamp, {
    center: 78, base: 4, spring: 28, half: 4,
    stone: P.cobbleMasonry, trim: P.quoinCream,
  });
  steppedPier(gateStamp, {
    center: 116, base: 4, spring: 28, half: 4,
    stone: P.cobbleMasonry, trim: P.quoinCream,
  });
  archRing(gateStamp, {
    center: MID_X, spring: 27, radius: 15, thickness: 3, depth: 3,
    stone: P.timberMid, joint: P.timberDark, key: P.quoinCream,
  });

  // Timber trellis posts & overhead flowering vine pergola spanning gate piers
  g.box(77, 29, COURT_D - 3, 79, 40, COURT_D, P.timberDark);
  g.box(115, 29, COURT_D - 3, 117, 40, COURT_D, P.timberDark);
  g.box(74, 38, COURT_D - 4, 120, 41, COURT_D + 1, P.timberMid);
  g.box(78, 42, COURT_D - 3, 116, 44, COURT_D, P.foliageLeaf);
  for (let fx = 82; fx <= 112; fx += 7) {
    g.box(fx, 44, COURT_D - 2, fx + 2, 45, COURT_D, fx % 14 === 0 ? P.bloomGold : P.bloomRose);
  }

  // Nocturnal Courtyard Gate Pier Lanterns
  for (const lx of [79, 114]) {
    g.box(lx, 30, COURT_D + 1, lx + 2, 32, COURT_D + 3, P.ironDark, MAT_METAL);
    g.box(lx, 33, COURT_D + 1, lx + 2, 35, COURT_D + 3, PAL_HEX.lanternWarm, MAT_LAMP);
    g.box(lx, 36, COURT_D + 1, lx + 2, 37, COURT_D + 3, P.bronzeWarm, MAT_METAL);
  }

  // Sunny Courtyard Raised Vegetable Patch (West) & Flowerbed (East)
  g.box(28, 4, 138, 67, 8, 172, P.timberMid);
  g.box(31, 4, 141, 64, 8, 169, P.gardenSoil);
  for (let vz = 145; vz <= 165; vz += 8) {
    g.box(33, 9, vz, 61, 10, vz + 3, P.foliageDark);
    g.box(36, 11, vz + 1, 59, 12, vz + 2, P.foliageLeaf);
  }
  g.box(128, 4, 138, 166, 8, 172, P.quoinCream);
  g.box(131, 4, 141, 164, 8, 169, P.gardenSoil);
  g.box(133, 9, 143, 161, 11, 166, P.foliageLeaf);
  for (let fx = 136; fx <= 159; fx += 8) {
    for (let fz = 146; fz <= 164; fz += 8) {
      g.box(fx, 12, fz, fx + 2, 13, fz + 2, ((fx + fz) & 8) === 0 ? P.bloomRose : P.bloomGold);
    }
  }
}

/**
 * 2. Warm Cream-White Plaster & Half-Timber Two-Story Cottage Shell, West Chimney & Terracotta Dormer Roof.
 */
function buildCottageShellAndRoof(g, P) {
  // Lower stone dado plinth (`y = 4..18`, 5 voxels thick)
  g.box(A, 4, C, B, 18, C + 4, P.cobbleMasonry);
  g.box(A, 4, HOUSE_D - 4, B, 18, HOUSE_D, P.cobbleMasonry);
  g.box(A, 4, C, A + 4, 18, HOUSE_D, P.cobbleMasonry);
  g.box(B - 4, 4, C, B, 18, HOUSE_D, P.cobbleMasonry);

  // Warm cream-white plaster upper walls (`y = 19..PLATE`)
  g.box(A, 19, C, B, PLATE, C + 4, P.plasterWarm);
  g.box(A, 19, HOUSE_D - 4, B, PLATE, HOUSE_D, P.plasterWarm);
  g.box(A, 19, C, A + 4, PLATE, HOUSE_D, P.plasterWarm);
  g.box(B - 4, 19, C, B, PLATE, HOUSE_D, P.plasterWarm);

  // Dark-oak half-timber belt courses & corner/bay posts
  for (const by of [18, FLOOR2 - 1, PLATE - 3]) {
    g.box(A - 1, by, C - 1, B + 1, by + 2, C + 1, P.timberDark);
    g.box(A - 1, by, HOUSE_D - 1, B + 1, by + 2, HOUSE_D + 1, P.timberDark);
    g.box(A - 1, by, C - 1, A + 1, by + 2, HOUSE_D + 1, P.timberDark);
    g.box(B - 1, by, C - 1, B + 1, by + 2, HOUSE_D + 1, P.timberDark);
  }
  for (let tx = A; tx <= B; tx += 20) {
    const x1 = Math.min(B, tx + 3);
    g.box(tx, 19, C - 1, x1, PLATE, C + 1, P.timberDark);
    g.box(tx, 19, HOUSE_D - 1, x1, PLATE, HOUSE_D + 1, P.timberDark);
  }
  for (let tz = C; tz <= HOUSE_D; tz += 23) {
    const z1 = Math.min(HOUSE_D, tz + 3);
    g.box(A - 1, 19, tz, A + 1, PLATE, z1, P.timberDark);
    g.box(B - 1, 19, tz, B + 1, PLATE, z1, P.timberDark);
  }

  // Vine-Draped South Oak Entrance Porch (`x = 74..120`, `z = HOUSE_D + 1..HOUSE_D + 15`)
  g.box(74, 4, HOUSE_D + 11, 78, 44, HOUSE_D + 15, P.timberDark);
  g.box(116, 4, HOUSE_D + 11, 120, 44, HOUSE_D + 15, P.timberDark);
  g.box(73, 44, HOUSE_D, 121, 46, HOUSE_D + 16, P.timberMid);
  for (let dz = 0; dz <= 15; dz++) {
    const py = 51 - Math.floor(dz * 0.45);
    g.box(72, py, HOUSE_D + dz, 122, py + 2, HOUSE_D + dz, P.terracottaTile);
  }
  g.box(74, 44, HOUSE_D + 14, 120, 45, HOUSE_D + 16, P.foliageLeaf);

  // West Projecting Stone Hearth & Hollow-Flue Chimney (`x = 18..31`, `z = 56..77`)
  g.box(18, 0, 56, 31, 56, 77, P.cobbleMasonry);
  g.box(19, 57, 59, 29, CHIMNEY_TOP, 74, P.cobbleMasonry);
  g.box(18, CHIMNEY_TOP - 3, 58, 31, CHIMNEY_TOP, 75, P.quoinCream);
  g.clearBox(22, 4, 60, 32, 24, 73);
  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
  g.box(27, 25, 58, 33, 29, 75, P.timberDark);
  g.box(23, 4, 63, 28, 8, 70, P.timberDark);
  g.box(24, 8, 64, 27, 10, 69, PAL_HEX.hearthEmber, MAT_LAMP);

  // Steep Terracotta Clay Tile Pitched Gable Roof (ridge along X at z = MID_Z = 69)
  for (let y = PLATE + 1; y <= RIDGE_Y; y++) {
    const t = (y - PLATE) / (RIDGE_Y - PLATE);
    const halfSpan = Math.max(0, Math.round((MID_Z - C) * (1 - t)));
    const z0 = MID_Z - halfSpan;
    const z1 = MID_Z + halfSpan;
    if (z0 <= z1) {
      g.box(A, y, z0, A + 4, y, z1, P.plasterShade);
      g.box(B - 4, y, z0, B, y, z1, P.plasterShade);
    }
  }
  const ov = 4;
  const maxHalfZ = MID_Z - C + ov;
  for (let dz = 0; dz <= maxHalfZ; dz++) {
    const frac = dz / (MID_Z - C);
    const yRoof = Math.round(RIDGE_Y - frac * (RIDGE_Y - PLATE));
    const yBot = Math.max(PLATE - 4, yRoof);
    const zN = MID_Z - dz;
    const zS = MID_Z + dz;
    if (zN >= C - ov) g.box(A - ov, yBot, zN, B + ov, yBot + 3, zN, P.terracottaTile);
    if (zS <= HOUSE_D + ov) g.box(A - ov, yBot, zS, B + ov, yBot + 3, zS, P.terracottaTile);
  }
  g.box(A - ov, RIDGE_Y + 1, MID_Z - 1, B + ov, RIDGE_Y + 4, MID_Z + 1, P.terraRidge);

  // South Sunlit Gable Dormer (`x = 82..112`, `z = 95..118`)
  g.box(82, PLATE - 3, 95, 112, PLATE + 18, 115, P.plasterWarm);
  for (let dy = 0; dy <= 13; dy++) {
    const hw = Math.max(0, 15 - dy);
    g.box(MID_X - hw - 1, PLATE + 18 + dy, 92, MID_X + hw + 1, PLATE + 20 + dy, 118, P.terracottaTile);
  }
  g.box(MID_X - 1, PLATE + 31, 92, MID_X + 1, PLATE + 33, 118, P.terraRidge);

  g.clearBox(FLUE.x0, 15, FLUE.z0, FLUE.x1, FLUE.topY, FLUE.z1);
}

/**
 * 3. True Portals (`g.clearBox`), ArchitecturalRelief Portal Arches, 2F Loft Floor & Continuous 1:2 Oak Staircase.
 */
function buildFloorsPortalsAndStair(g, P) {
  const houseFrontStamp = wallFrame(g, 'front', HOUSE_D);
  const houseRearStamp = wallFrame(g, 'rear', C);

  // Carve South Main Cottage Entrance Portal (`x = 83..111`, `y = 4..43`, zero glass)
  g.clearBox(83, 4, HOUSE_D - 5, 111, 43, HOUSE_D + 5);
  archRing(houseFrontStamp, {
    center: MID_X, spring: 32, radius: 15, thickness: 3, depth: 3,
    stone: P.quoinCream, joint: P.cobbleMasonry, key: P.timberDark,
  });
  g.box(80, 44, HOUSE_D - 4, 114, 46, HOUSE_D + 3, P.timberDark);
  g.box(80, 4, HOUSE_D - 4, 82, 43, HOUSE_D + 3, P.quoinCream);
  g.box(112, 4, HOUSE_D - 4, 114, 43, HOUSE_D + 3, P.quoinCream);

  // Carve North Rear Garden Door (`x = 51..74`, `y = 4..40`, zero glass)
  g.clearBox(51, 4, C - 5, 74, 40, C + 5);
  archRing(houseRearStamp, {
    center: 63, spring: 30, radius: 12, thickness: 3, depth: 3,
    stone: P.quoinCream, joint: P.cobbleMasonry, key: P.timberDark,
  });
  g.box(49, 41, C - 1, 77, 44, C + 4, P.timberDark);
  g.box(49, 4, C - 1, 50, 40, C + 4, P.quoinCream);
  g.box(75, 4, C - 1, 77, 40, C + 4, P.quoinCream);

  // 2F Sunlit Loft Floor Slab (`gy = 51..52`, `floor2Top = 52`)
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, HOUSE_D - 5, P.oakPlank);

  // --- Continuous 1:2 Walkable L-Shaped Oak Staircase (`1F y = 3 -> 2F y = 52`) ---
  g.clearBox(146, FLOOR2 - 4, 25, 164, FLOOR2 + 44, 93);
  g.clearBox(98, FLOOR2 - 4, 25, 147, FLOOR2 + 44, 44);

  // Flight 1A: climbing North along East interior wall (`x = 147..164`)
  for (let i = 0; i < 24; i++) {
    const topY = 4 + i;
    const z1 = 92 - i * 2;
    const z0 = z1 - 1;
    g.box(147, Math.max(4, topY - 3), z0, 164, topY, z1, P.plankOak);
  }
  g.box(147, 4, 45, 149, 26, 92, P.timberDark);
  g.box(162, 4, 45, 164, 26, 92, P.timberDark);

  // Mid-landing at NE corner (`x = 147..164`, `z = 25..44`, `topY = 27`)
  g.box(147, 25, 25, 164, 27, 44, P.oakPlank);
  g.box(147, 4, 25, 149, 26, 28, P.timberDark);
  g.box(147, 4, 41, 149, 26, 44, P.timberDark);
  g.box(162, 4, 25, 164, 26, 28, P.timberDark);

  // Flight 1B: turning West along North interior wall (`z = 25..44`)
  for (let j = 0; j < 25; j++) {
    const topY = 28 + j;
    const x1 = 146 - j * 2;
    const x0 = x1 - 1;
    g.box(x0, Math.max(4, topY - 3), 25, x1, topY, 44, P.plankOak);
  }
  g.box(120, 4, 25, 123, 38, 28, P.timberDark);
  g.box(120, 4, 41, 123, 38, 44, P.timberDark);
  g.box(96, 4, 25, 99, 51, 28, P.timberDark);
  g.box(96, 4, 41, 99, 51, 44, P.timberDark);

  // 2F stairwell oak guardrail
  g.box(144, FLOOR2 + 1, 45, 146, FLOOR2 + 13, 93, P.timberMid);
  g.box(98, FLOOR2 + 1, 45, 144, FLOOR2 + 13, 47, P.timberMid);
}

/**
 * 4. Homestead Furnishings, Shuttered Flowerbox Windows, Nocturnal Lanterns & Kinetic Submeshes.
 */
function buildFurnishingsWindowsAndKinetics(g, P, panesRaw, clothRaw) {
  // 1F Homestead Hearth Cooking Table & Pantry Cupboard
  g.box(67, 4, 64, 87, 15, 79, P.timberMid);
  g.box(65, 15, 63, 88, 17, 81, P.plankOak);
  g.box(31, 4, 28, 41, 28, 46, P.timberDark);
  g.box(32, 13, 31, 42, 14, 44, P.plankOak);

  // 2F Sunlit Loft Timber Bed & Linen Chest
  g.box(36, FLOOR2 + 1, 82, 64, FLOOR2 + 10, 105, P.timberMid);
  g.box(38, FLOOR2 + 10, 84, 61, FLOOR2 + 13, 102, P.linenCloth);
  g.box(41, FLOOR2 + 1, 61, 56, FLOOR2 + 10, 74, P.plankOak);

  // Nocturnal Porch & 2F Interior Wall Lanterns
  for (const [lx, ly, lz] of [
    [77, 28, HOUSE_D + 1],
    [118, 28, HOUSE_D + 1],
    [67, FLOOR2 + 23, HOUSE_D - 5],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 3, lz + 1, P.ironDark, MAT_METAL);
    g.box(lx, ly, lz, lx + 1, ly + 2, lz, PAL_HEX.lanternWarm, MAT_LAMP);
  }

  // Named Kinetic Submeshes baked cleanly as dedicated material buffers
  g.box(80, 4, HOUSE_D - 18, 83, 41, HOUSE_D - 4, P.plankOak, FRONT_DOOR_NODE);
  g.box(80, 4, COURT_D - 18, 83, 28, COURT_D - 4, P.timberMid, GARDEN_GATE_NODE);
  g.box(MID_X, RIDGE_Y + 4, MID_Z, MID_X + 1, RIDGE_Y + 14, MID_Z + 1, P.bronzeWarm, ROOF_VANE_NODE);
  g.box(MID_X - 5, RIDGE_Y + 10, MID_Z, MID_X + 6, RIDGE_Y + 12, MID_Z + 1, P.bronzeWarm, ROOF_VANE_NODE);

  const addNSWin = (cx, y0, y1, zWall, sign, flowerFn = null) => {
    g.clearBox(cx - 6, y0, zWall - 4, cx + 6, y1, zWall + 4);
    g.box(cx - 8, y0 - 2, zWall - 3, cx + 8, y0 - 1, zWall + 3, P.quoinCream);
    g.box(cx - 8, y1 + 1, zWall - 3, cx + 8, y1 + 3, zWall + 3, P.timberDark);
    const sz = sign > 0 ? zWall + 1 : zWall - 1;
    g.box(cx - 10, y0, sz, cx - 8, y1, sz, P.shutterSage);
    g.box(cx + 8, y0, sz, cx + 10, y1, sz, P.shutterSage);
    if (flowerFn) {
      const fz0 = sign > 0 ? zWall : zWall - 4;
      const fz1 = sign > 0 ? zWall + 4 : zWall;
      g.box(cx - 6, y0 - 5, fz0, cx + 6, y0 - 3, fz1, P.timberMid);
      g.box(cx - 5, y0 - 2, fz0, cx + 5, y0, fz1, P.foliageLeaf);
      g.box(cx - 3, y0, sz, cx + 3, y0 + 1, sz, flowerFn);
    }
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY((y0 + y1) * 0.5), toLocalZ(zWall)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? 0 : Math.PI, 0]),
        tint: PAL_HEX.windowWarm,
        emissive: 0.52,
      })
    );
  };

  const addEWWin = (xWall, y0, y1, cz, sign) => {
    g.clearBox(xWall - 4, y0, cz - 6, xWall + 4, y1, cz + 6);
    g.box(xWall - 3, y0 - 2, cz - 8, xWall + 3, y0 - 1, cz + 8, P.quoinCream);
    g.box(xWall - 3, y1 + 1, cz - 8, xWall + 3, y1 + 3, cz + 8, P.timberDark);
    const sx = sign > 0 ? xWall + 1 : xWall - 1;
    g.box(sx, y0, cz - 10, sx, y1, cz - 8, P.shutterSage);
    g.box(sx, y0, cz + 8, sx, y1, cz + 10, P.shutterSage);
    panesRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(xWall), toLocalY((y0 + y1) * 0.5), toLocalZ(cz)]),
        size: Object.freeze([+(12 * VS).toFixed(4), +((y1 - y0 + 1) * VS).toFixed(4)]),
        rotation: Object.freeze([0, sign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        tint: PAL_HEX.windowWarm,
        emissive: 0.46,
      })
    );
  };

  // South 1F & 2F Shuttered Flowerbox Windows
  addNSWin(54, 20, 36, HOUSE_D - 1, 1, P.bloomRose);
  addNSWin(141, 20, 36, HOUSE_D - 1, 1, P.bloomGold);
  addNSWin(54, 69, 84, HOUSE_D - 1, 1, P.bloomGold);
  addNSWin(141, 69, 84, HOUSE_D - 1, 1, P.bloomRose);
  // South Dormer Window
  addNSWin(MID_X, PLATE + 3, PLATE + 15, HOUSE_D - 3, 1, null);

  // North 1F & 2F Windows (clear of rear door x = 51..74)
  addNSWin(123, 20, 36, C + 1, -1, null);
  addNSWin(63, 69, 84, C + 1, -1, null);
  addNSWin(123, 69, 84, C + 1, -1, null);

  // East & West Windows (clear of West chimney z = 56..77)
  addEWWin(B - 1, 20, 36, 69, 1);
  addEWWin(B - 1, 69, 84, 69, 1);
  addEWWin(A + 1, 69, 84, 38, -1);
  addEWWin(A + 1, 69, 84, 97, -1);

  // 4 Cloth Parts: Two Porch Sunshade Valances + Two Courtyard Gate Garden Pennants
  for (const [cx, tint, phase] of [[87, PAL_HEX.canopySage, 0.5], [108, PAL_HEX.linenCloth, 1.3]]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(cx), toLocalY(44), toLocalZ(HOUSE_D + 15.6)]),
        size: Object.freeze([1.12, 0.46]),
        rotation: Object.freeze([-0.24, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.07,
        frequency: 1.7,
        phase,
      })
    );
  }
  for (const [gx, tint, phase] of [[78, PAL_HEX.linenCloth, 2.1], [116, PAL_HEX.canopySage, 2.9]]) {
    clothRaw.push(
      Object.freeze({
        position: Object.freeze([toLocalX(gx), toLocalY(38), toLocalZ(COURT_D + 1.8)]),
        size: Object.freeze([0.38, 0.96]),
        rotation: Object.freeze([0, 0, 0]),
        pin: 'top',
        tint,
        amplitude: 0.09,
        frequency: 1.9,
        phase,
      })
    );
  }
}

function alignBuffersGroundZero(handle) {
  const bufs = handle?.object3D?.buffers || [];
  let minY = Infinity;
  for (const b of bufs) {
    const pos = b?.positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (const b of bufs) {
      const pos = b?.positions;
      if (!pos) continue;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += shift;
      }
    }
  }
  if (handle?.bounds?.min) handle.bounds.min.y = 0;
  if (handle?.object3D?.bounds?.min) handle.object3D.bounds.min.y = 0;
  handle.groundOffsetY = 0;
}

function bindNamedKineticNodes(handle) {
  const obj = handle?.object3D;
  if (!obj) return;
  const targets = new Set([FRONT_DOOR_NODE, GARDEN_GATE_NODE, ROOF_VANE_NODE]);
  if (Array.isArray(obj.buffers)) {
    for (let i = 0; i < obj.buffers.length; i += 1) {
      const buf = obj.buffers[i];
      if (buf && targets.has(buf.materialKey)) {
        buf.name = buf.materialKey;
        if (obj.children?.[i]) {
          obj.children[i].name = buf.materialKey;
        }
      }
    }
  }
  obj.getObjectByName = function getObjectByName(name) {
    if (!name) return null;
    if (this.name === name) return this;
    if (Array.isArray(this.children)) {
      for (const ch of this.children) {
        if (ch?.name === name) return ch;
      }
    }
    if (Array.isArray(this.buffers)) {
      for (const b of this.buffers) {
        if (b?.name === name || b?.materialKey === name) return b;
      }
    }
    return null;
  };
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const P = makePaintedPalette();
  const panesRaw = [];
  const clothRaw = [];

  buildCourtyardAndFoundation(g, P);
  buildCottageShellAndRoof(g, P);
  buildFloorsPortalsAndStair(g, P);
  buildFurnishingsWindowsAndKinetics(g, P, panesRaw, clothRaw);

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    spec,
    facadePlan,
    interiorMeta,
    atomicSpec,
    furnishingMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(panesRaw),
    clothParts: Object.freeze(clothRaw),
    kineticParts,
  });

  alignBuffersGroundZero(handle);
  bindNamedKineticNodes(handle);

  handle.entryId = entryId;
  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
});

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9.75,11],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.2,"hz":4.4,"floorY":0,"ceiling":8.2875}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
