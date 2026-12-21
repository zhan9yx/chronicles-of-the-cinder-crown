/**
 * @file src/content/packs/premises/p3b_c1_prem_royal_road_coaching_inn_yard.js
 * Session 5 Unified Standard (Variant B) In-Place 0.0625m Architectural Refinement:
 * `c1_prem_royal_road_coaching_inn_yard` (王家大道马厩四合驿栈 / Royal Road Coaching Inn Yard)
 *
 * Key Upgrades:
 *  1. 0.0625m (1/16m) Fine Voxel Grid (1.28x proportional scale-up from 0.08m): Preserves exact
 *     L-wing silhouette, enclosed cobblestone carriage courtyard with arched stone carriage gate,
 *     east stable bay with timber stalls, carved 2F timber bracket balcony gallery, tall stone
 *     taproom chimney with true hollow flue, dry-carved stone watering trough (`WATER_LAYOUT_V2`),
 *     ochre-and-cream welcome awnings (`clothParts`), 19 warm-lit windows (`glassPanes`), and
 *     hanging spoked carriage-wheel signboard (`inn_carriage_wheel_sign`).
 *  2. Zero `levels_disconnected`: Continuous 1:2 switchback oak staircase connects 1F Taproom
 *     (0.1875m) flush to 2F Guest Gallery Hall (3.1875m); all carriage gates and doorways carved
 *     cleanly via `g.clearBox`.
 *  3. `paint()` Surface Craft (`VoxelV3SurfaceCraft.js`): Replaces all large flat stone, cobble,
 *     plaster, oak, slate, hay, fabric, and forged-metal surfaces with procedural `paint()`
 *     material textures, damp plinth-base shading, and subtle eave shadow gradation.
 *  4. 6.25cm `ArchitecturalRelief` (`wallFrame`, `steppedPier`, `archRing`): Stepped stone corner
 *     and bay buttress piers across L-wing facades, arched carriage gate / main inn portal /
 *     stable carriage arch / rear post-road arch, exposed endgrain jetty & rafter tails, diagonal
 *     half-timber knee-braces, corner quoins, and standing roof-slate ribs.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_prem_royal_road_coaching_inn_yard';

const VS = 0.0625;
const W = 236;
const H = 184;
const D = 174;

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

// L-wing massing: North Main Inn Hall (x=20..215, z=20..97) + East Stable/Guest Wing (x=133..215, z=97..146)
const PLAN_A = 20;
const PLAN_B = 215;
const PLAN_C = 20;
const MAIN_Z1 = 97;
const WING_X0 = 133;
const PLAN_D = 146;
const MID_X = 118;
const WALL_T = 4;

const FLOOR1_TOP = 3; // 0.1875m
const FLOOR2_SLAB = 49; // 3.0625m
const FLOOR2_TOP = 51; // 3.1875m
const PLATE = 97; // 6.0625m

const FLUE_X0 = 55;
const FLUE_X1 = 60;
const FLUE_Z0 = 19;
const FLUE_Z1 = 24;
const CHIMNEY_TOP_Y = 172;

const toX = (gx) => +((gx - NOMINAL_CX) * VS).toFixed(4);
const toY = (gy) => +(gy * VS).toFixed(4);
const toZ = (gz) => +((gz - NOMINAL_CZ) * VS).toFixed(4);

const FLOOR1_M = toY(FLOOR1_TOP);
const FLOOR2_M = toY(FLOOR2_TOP);
const STORY1_H = +((FLOOR2_TOP - FLOOR1_TOP) * VS).toFixed(4);
const STORY2_H = +((PLATE - FLOOR2_TOP) * VS).toFixed(4);

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_WHEEL_SIGN = 'inn_carriage_wheel_sign';

const PAL = Object.freeze({
  plinthDeep: 0x3b3d42,
  cobbleDark: 0x5c5b57,
  cobbleLight: 0x7a7770,
  fieldstoneDark: 0x6b6256,
  fieldstoneMid: 0x877b6b,
  fieldstoneLight: 0xa69885,
  plasterWarm: 0xdccbb0,
  plasterCream: 0xe8dcc6,
  oakDark: 0x452b18,
  oakBeam: 0x694225,
  oakLight: 0x9c6b3f,
  roofSlateA: 0x384352,
  roofSlateB: 0x2c3542,
  roofTileWarm: 0x8f452d,
  shutterGreen: 0x395941,
  forgedIron: 0x262a30,
  brassGold: 0xd9a438,
  hayGold: 0xcfa44a,
  awningOchre: 0xc2832b,
  awningCream: 0xede2cb,
  bannerCrimson: 0x8a2c24,
  foliageLeaf: 0x3d7344,
  bloomRed: 0xc9493e,
  lanternGlow: 0xffe49c,
  windowWarm: 0xffd580,
  emberGlow: 0xff7c24,
});

// VoxelV3SurfaceCraft paint() surface generators
const pPlinthDeep = paint('ashlar', PAL.plinthDeep);
const pCobbleDark = paint('ashlar', PAL.cobbleDark);
const pCobbleLight = paint('ashlar', PAL.cobbleLight);
const pStoneDark = paint('ashlar', PAL.fieldstoneDark);
const pStoneMid = paint('ashlar', PAL.fieldstoneMid);
const pStoneLight = paint('ashlar', PAL.fieldstoneLight);
const pPlasterWarm = paint('plaster', PAL.plasterWarm);
const pPlasterCream = paint('plaster', PAL.plasterCream);
const pOakDark = paint('timber', PAL.oakDark);
const pOakBeam = paint('timber', PAL.oakBeam);
const pOakLight = paint('timber', PAL.oakLight);
const pEndgrain = paint('endgrain', PAL.oakDark);
const pSlateA = paint('tile', PAL.roofSlateA);
const pSlateB = paint('tile', PAL.roofSlateB);
const pRoofTileWarm = paint('tile', PAL.roofTileWarm);
const pShutter = paint('timber', PAL.shutterGreen);
const pIron = paint('metal', PAL.forgedIron);
const pBrass = paint('metal', PAL.brassGold);
const pHay = paint('thatch', PAL.hayGold);
const pBanner = paint('silk', PAL.bannerCrimson);
const pCreamSilk = paint('silk', PAL.awningCream);
const pFoliage = paint('thatch', PAL.foliageLeaf);
const pBloom = paint('silk', PAL.bloomRed);

function fieldstoneCourse(x, y, z) {
  if (y <= 9) return pPlinthDeep(x, y, z);
  const h = ((x >> 2) + (y >> 2) + (z >> 2)) % 3;
  if (h === 0) return pStoneDark(x, y, z);
  if (h === 1) return pStoneMid(x, y, z);
  return pStoneLight(x, y, z);
}

function cobblePaving(x, y, z) {
  return (((x >> 2) + (z >> 2)) & 1) === 0 ? pCobbleLight(x, y, z) : pCobbleDark(x, y, z);
}

function innPlaster(x, y, z) {
  const base = (((x >> 3) + (y >> 2) + (z >> 3)) & 1) === 0
    ? pPlasterCream(x, y, z)
    : pPlasterWarm(x, y, z);
  if (y >= PLATE - 6 && y <= PLATE) return shadeColorHex(base, 0.9);
  return base;
}

function slateRoof(x, y, z) {
  return ((y >> 1) & 1) === 0 ? pSlateA(x, y, z) : pSlateB(x, y, z);
}

function oakDeckPlank(x, y, z) {
  return ((x >> 2) & 1) === 0 ? pOakBeam(x, y, z) : pOakLight(x, y, z);
}

function fillPatternBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_STONE) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, colorFn(x, y, z), mat);
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const sZ = g._strideZ;
  const sY = g._strideY;
  for (let y = 0; y < g.dimY; y += 1) {
    const yOff = y * sY;
    for (let z = 0; z < g.dimZ; z += 1) {
      const zOff = yOff + z * sZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function makeSocket(id, approach, contact, exit, part) {
  const rec = {
    id,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: approach[0], y: approach[1], z: approach[2] }),
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: contact[0], y: contact[1], z: contact[2] }),
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: exit[0], y: exit[1], z: exit[2] }),
    }),
  };
  if (part) rec.part = part;
  return Object.freeze(rec);
}

const STABLE_WATERING_TROUGH = Object.freeze({
  id: 'yard_stone_stable_watering_trough',
  kind: 'watering_trough',
  bedY: toY(5),
  lipY: toY(12),
  surfaceY: toY(10),
  min: Object.freeze([toX(105), toY(5), toZ(125)]),
  max: Object.freeze([toX(120), toY(12), toZ(131)]),
  liveShaderWater: true,
});



export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: MID_X,
  grade: 0,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '王家大道马厩四合驿栈',
  nameZh: '王家大道马厩四合驿栈',
  nameEn: 'Royal Road Coaching Inn Yard',
  lore: '横跨王家商道驿站的L翼双层车马客栈，二层设雕花木托架观景长廊与鲜花窗箱，首层配内凹食肆暖窗、赭黄条纹迎客棚、车轮锻铁悬招与干石饮马槽，可承接长途商队食宿。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'roadside_coaching_inn',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(30 * VS).toFixed(4),
  doorH: +(40 * VS).toFixed(4),
  voxelSizeMeters: VS,
  waterBasin: STABLE_WATERING_TROUGH,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'courtyard_carriage_gate',
      side: 'front',
      x: toX(72),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(42 * VS).toFixed(4),
      clearHeightM: +(45 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'main_inn_yard_portal',
      side: 'front',
      x: toX(87),
      y: FLOOR1_M,
      z: toZ(MAIN_Z1),
      clearWidthM: +(30 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'stable_carriage_arch',
      side: 'left',
      x: toX(WING_X0),
      y: FLOOR1_M,
      z: toZ(123),
      clearWidthM: +(26 * VS).toFixed(4),
      clearHeightM: +(39 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_post_road_door',
      side: 'rear',
      x: toX(123),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(26 * VS).toFixed(4),
      clearHeightM: +(39 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_gallery_balcony_door',
      side: 'front',
      floor: 1,
      x: toX(84),
      y: FLOOR2_M,
      z: toZ(MAIN_Z1),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_oak_switchback_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(147), y: FLOOR1_M, z: toZ(51) }),
      exitLocal: Object.freeze({ x: toX(147), y: FLOOR2_M, z: toZ(32) }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_inn_hearth_flue',
      unobstructed: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(FLUE_X0), y: toY(8), z: toZ(FLUE_Z0) }),
        max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIMNEY_TOP_Y), z: toZ(FLUE_Z1) }),
      }),
    }),
  ]),
  waterCavities: Object.freeze([STABLE_WATERING_TROUGH]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_inn_common_hall',
      name: '一楼驿栈食肆大堂',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR1_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(211), y: FLOOR2_M, z: toZ(93) }),
      }),
    }),
    Object.freeze({
      id: 'ground_stable_bay',
      name: '一楼东翼车马厩棚',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(137), y: FLOOR1_M, z: toZ(95) }),
        max: Object.freeze({ x: toX(211), y: FLOOR2_M, z: toZ(142) }),
      }),
    }),
    Object.freeze({
      id: 'second_guest_gallery_hall',
      name: '二楼长廊客房主厅',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(24), y: FLOOR2_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(211), y: toY(PLATE), z: toZ(93) }),
      }),
    }),
    Object.freeze({
      id: 'second_east_hayloft_chambers',
      name: '二楼东翼商队客房与草料阁',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(137), y: FLOOR2_M, z: toZ(95) }),
        max: Object.freeze({ x: toX(211), y: toY(PLATE), z: toZ(142) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'taproom_bar_counter', role: 'counter', x: toX(41), y: FLOOR1_M, z: toZ(69) }),
    Object.freeze({ id: 'common_hall_dining_tables', role: 'dining', x: toX(95), y: FLOOR1_M, z: toZ(61) }),
    Object.freeze({ id: 'east_stable_stalls', role: 'stable', x: toX(189), y: FLOOR1_M, z: toZ(123) }),
    Object.freeze({ id: 'upper_guest_beds', role: 'rest', x: toX(54), y: FLOOR2_M, z: toZ(61) }),
  ]),
});

const SIGN_PIVOT = Object.freeze([toX(128), toY(45), toZ(PLAN_D + 3)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_WHEEL_SIGN,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT,
    amplitude: 0.085,
    speed: 1.05,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_inn_main_portal',
      [toX(87), FLOOR1_M, toZ(MAIN_Z1 + 15)],
      [toX(87), FLOOR1_M, toZ(MAIN_Z1)],
      [toX(87), FLOOR1_M, toZ(MAIN_Z1 - 13)],
    ),
    makeSocket(
      'sock_inn_wheel_sign',
      [toX(128), FLOOR1_M, toZ(PLAN_D + 13)],
      [toX(128), toY(36), toZ(PLAN_D + 3)],
      [toX(128), FLOOR1_M, toZ(PLAN_D + 15)],
      MAT_WHEEL_SIGN,
    ),
    makeSocket(
      'sock_inn_taproom_counter',
      [toX(54), FLOOR1_M, toZ(69)],
      [toX(41), toY(14), toZ(69)],
      [toX(56), FLOOR1_M, toZ(69)],
    ),
    makeSocket(
      'sock_inn_watering_trough',
      [toX(113), FLOOR1_M, toZ(118)],
      [toX(113), toY(10), toZ(125)],
      [toX(113), FLOOR1_M, toZ(115)],
    ),
    makeSocket(
      'sock_inn_taproom_hearth',
      [toX(58), FLOOR1_M, toZ(38)],
      [toX(58), toY(10), toZ(28)],
      [toX(58), FLOOR1_M, toZ(44)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_inn_yard_portal',
      kind: 'door',
      socket: 'sock_inn_main_portal',
      at: Object.freeze([toX(87), FLOOR1_M, toZ(MAIN_Z1)]),
    }),
    Object.freeze({
      id: 'inn_carriage_wheel_sign_ctrl',
      kind: 'control',
      node: MAT_WHEEL_SIGN,
      socket: 'sock_inn_wheel_sign',
      at: Object.freeze([SIGN_PIVOT[0], toY(36), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'taproom_innkeeper_counter',
      kind: 'counter',
      socket: 'sock_inn_taproom_counter',
      at: Object.freeze([toX(41), toY(14), toZ(69)]),
    }),
    Object.freeze({
      id: 'stable_watering_trough_water',
      kind: 'water',
      socket: 'sock_inn_watering_trough',
      at: Object.freeze([toX(113), toY(10), toZ(125)]),
    }),
    Object.freeze({
      id: 'taproom_hearth_fire_light',
      kind: 'light',
      socket: 'sock_inn_taproom_hearth',
      at: Object.freeze([toX(58), toY(10), toZ(28)]),
    }),
  ]),
});

/**
 * Helper: stamp a warm brass coaching lantern firmly anchored into a solid wall or pier.
 */
function stampLantern(g, lx, ly, lz) {
  fillPatternBox(g, lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, pBrass, MAT_METAL);
  g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternGlow, MAT_LAMP);
}

/**
 * Helper: stamp a recessed coaching-inn window with anchored stone sill, oak mullions,
 * sage shutters, forged iron hinges, optional flower box, warm nighttime glow backing, and glassPane.
 */
function stampInnWindow(g, face, plane, u, v0, v1, halfW, withFlowerBox, isLod1, panesRaw) {
  const vm = (v0 + v1) >> 1;
  if (face === 'front' || face === 'rear') {
    const isFront = face === 'front';
    const out = isFront ? 1 : -1;
    const zIn = isFront ? plane - WALL_T : plane + WALL_T;
    const zMin = Math.min(zIn, plane + out * 3);
    const zMax = Math.max(zIn, plane + out * 3);
    const zBack = isFront ? plane - 2 : plane + 2;
    const zShut0 = Math.min(plane + out, plane + out * 2);
    const zShut1 = Math.max(plane + out, plane + out * 2);

    fillPatternBox(g, u - halfW - 3, v0 - 2, zMin, u + halfW + 3, v0, zMax, pStoneLight, MAT_STONE);
    fillPatternBox(g, u - halfW - 3, v1, zMin, u + halfW + 3, v1 + 3, zMax, pOakDark, MAT_WOOD);
    fillPatternBox(g, u - halfW - 2, v0, Math.min(plane, plane + out * 2), u - halfW, v1, Math.max(plane, plane + out * 2), pOakDark, MAT_WOOD);
    fillPatternBox(g, u + halfW, v0, Math.min(plane, plane + out * 2), u + halfW + 2, v1, Math.max(plane, plane + out * 2), pOakDark, MAT_WOOD);
    fillPatternBox(g, u - halfW - 6, v0 + 1, zShut0, u - halfW - 3, v1 - 1, zShut1, pShutter, MAT_WOOD);
    fillPatternBox(g, u + halfW + 3, v0 + 1, zShut0, u + halfW + 6, v1 - 1, zShut1, pShutter, MAT_WOOD);

    if (!isLod1) {
      const zHinge = plane + out * 2;
      g.set(u - halfW - 3, v0 + 3, zHinge, pIron(u - halfW - 3, v0 + 3, zHinge), MAT_METAL);
      g.set(u - halfW - 3, v1 - 3, zHinge, pIron(u - halfW - 3, v1 - 3, zHinge), MAT_METAL);
      g.set(u + halfW + 3, v0 + 3, zHinge, pIron(u + halfW + 3, v0 + 3, zHinge), MAT_METAL);
      g.set(u + halfW + 3, v1 - 3, zHinge, pIron(u + halfW + 3, v1 - 3, zHinge), MAT_METAL);
    }

    g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, PAL.windowWarm, MAT_LAMP);
    fillPatternBox(g, u, v0, Math.min(plane, plane + out), u, v1, Math.max(plane, plane + out), pOakDark, MAT_WOOD);
    fillPatternBox(g, u - halfW, vm, Math.min(plane, plane + out), u + halfW, vm, Math.max(plane, plane + out), pOakDark, MAT_WOOD);

    if (withFlowerBox) {
      const zp0 = Math.min(plane + out, plane + out * 4);
      const zp1 = Math.max(plane + out, plane + out * 4);
      fillPatternBox(g, u - halfW, v0 - 1, zp0, u + halfW, v0 + 2, zp1, pOakBeam, MAT_WOOD);
      fillPatternBox(g, u - halfW + 1, v0 + 3, zp0, u + halfW - 1, v0 + 4, zp1, pFoliage, MAT_WOOD);
      fillPatternBox(g, u - halfW + 2, v0 + 4, zp0, u + halfW - 2, v0 + 5, zp1, pBloom, MAT_WOOD);
    }

    panesRaw.push({
      gx: u,
      gy: (v0 + v1) * 0.5,
      gz: plane + out * 0.5,
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: 0xffebc0,
    });
  } else {
    const isRight = face === 'right';
    const out = isRight ? 1 : -1;
    const xIn = isRight ? plane - WALL_T : plane + WALL_T;
    const xMin = Math.min(xIn, plane + out * 3);
    const xMax = Math.max(xIn, plane + out * 3);
    const xBack = isRight ? plane - 2 : plane + 2;
    const xShut0 = Math.min(plane + out, plane + out * 2);
    const xShut1 = Math.max(plane + out, plane + out * 2);

    fillPatternBox(g, xMin, v0 - 2, u - halfW - 3, xMax, v0, u + halfW + 3, pStoneLight, MAT_STONE);
    fillPatternBox(g, xMin, v1, u - halfW - 3, xMax, v1 + 3, u + halfW + 3, pOakDark, MAT_WOOD);
    fillPatternBox(g, Math.min(plane, plane + out * 2), v0, u - halfW - 2, Math.max(plane, plane + out * 2), v1, u - halfW, pOakDark, MAT_WOOD);
    fillPatternBox(g, Math.min(plane, plane + out * 2), v0, u + halfW, Math.max(plane, plane + out * 2), v1, u + halfW + 2, pOakDark, MAT_WOOD);
    fillPatternBox(g, xShut0, v0 + 1, u - halfW - 6, xShut1, v1 - 1, u - halfW - 3, pShutter, MAT_WOOD);
    fillPatternBox(g, xShut0, v0 + 1, u + halfW + 3, xShut1, v1 - 1, u + halfW + 6, pShutter, MAT_WOOD);

    if (!isLod1) {
      const xHinge = plane + out * 2;
      g.set(xHinge, v0 + 3, u - halfW - 3, pIron(xHinge, v0 + 3, u - halfW - 3), MAT_METAL);
      g.set(xHinge, v1 - 3, u - halfW - 3, pIron(xHinge, v1 - 3, u - halfW - 3), MAT_METAL);
      g.set(xHinge, v0 + 3, u + halfW + 3, pIron(xHinge, v0 + 3, u + halfW + 3), MAT_METAL);
      g.set(xHinge, v1 - 3, u + halfW + 3, pIron(xHinge, v1 - 3, u + halfW + 3), MAT_METAL);
    }

    g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, PAL.windowWarm, MAT_LAMP);
    fillPatternBox(g, Math.min(plane, plane + out), v0, u, Math.max(plane, plane + out), v1, u, pOakDark, MAT_WOOD);
    fillPatternBox(g, Math.min(plane, plane + out), vm, u - halfW, Math.max(plane, plane + out), vm, u + halfW, pOakDark, MAT_WOOD);

    panesRaw.push({
      gx: plane + out * 0.5,
      gy: (v0 + v1) * 0.5,
      gz: u,
      rot: [0, Math.PI * 0.5, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: 0xffebc0,
    });
  }
}

/**
 * 1. Grounded flush fieldstone plinth, cobbled coaching yard, stone courtyard walls with
 *    arched carriage gate, dry-carved watering trough, hitching rail & hay bales.
 */
function buildFoundationAndYard(g, frames) {
  // Full rectangular footprint plinth & cobbled yard (y = 0..2, bufMinY === 0)
  fillPatternBox(g, PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 0, PLAN_D + 10, pPlinthDeep, MAT_STONE);
  fillPatternBox(g, PLAN_A - 4, 1, PLAN_C - 4, PLAN_B + 4, 2, PLAN_D + 9, cobblePaving, MAT_STONE);

  // Rear post-road threshold apron
  fillPatternBox(g, 105, 0, PLAN_C - 10, 141, 2, PLAN_C, pStoneMid, MAT_STONE);

  // Interior warm oak plank floor in North Inn Hall & flagstone floor in East Stable
  fillPatternBox(g, PLAN_A, 1, PLAN_C, PLAN_B, 2, MAIN_Z1, oakDeckPlank, MAT_WOOD);
  fillPatternBox(g, WING_X0, 1, MAIN_Z1, PLAN_B, 2, PLAN_D, cobblePaving, MAT_STONE);

  // Southwest Coaching Yard Fieldstone Perimeter Wall (West x=20..23, South z=143..146)
  fillPatternBox(g, PLAN_A, FLOOR1_TOP, MAIN_Z1, PLAN_A + 3, 31, PLAN_D, fieldstoneCourse, MAT_STONE);
  fillPatternBox(g, PLAN_A - 1, 32, MAIN_Z1, PLAN_A + 4, 34, PLAN_D + 1, pStoneLight, MAT_STONE);
  fillPatternBox(g, PLAN_A, FLOOR1_TOP, PLAN_D - 3, WING_X0, 31, PLAN_D, fieldstoneCourse, MAT_STONE);
  fillPatternBox(g, PLAN_A - 1, 32, PLAN_D - 4, WING_X0, 34, PLAN_D + 1, pStoneLight, MAT_STONE);

  // Grand Stone Carriage Gatehouse Arch in South Courtyard Wall (x=51..92, y=3..46)
  fillPatternBox(g, 43, FLOOR1_TOP, PLAN_D - 4, 50, 54, PLAN_D + 1, fieldstoneCourse, MAT_STONE);
  fillPatternBox(g, 93, FLOOR1_TOP, PLAN_D - 4, 100, 54, PLAN_D + 1, fieldstoneCourse, MAT_STONE);
  fillPatternBox(g, 42, 47, PLAN_D - 5, 101, 52, PLAN_D + 2, pOakDark, MAT_WOOD);
  for (let s = 0; s < 5; s += 1) {
    fillPatternBox(g, 41, 53 + s, PLAN_D - 5 + s, 102, 53 + s, PLAN_D + 3 - s, slateRoof, MAT_STONE);
  }
  // TRUE CLEARED COURTYARD CARRIAGE GATE (x=51..92, y=3..46, zero obstruction!)
  g.clearBox(51, FLOOR1_TOP, PLAN_D - 6, 92, 46, PLAN_D + 5);
  archRing(frames.wingFront, {
    center: 72,
    spring: 30,
    radius: 19,
    thickness: 4,
    depth: 4,
    stone: PAL.fieldstoneLight,
    joint: PAL.plinthDeep,
    key: PAL.oakDark,
  });
  // Courtyard gate brass lanterns
  stampLantern(g, 47, 36, PLAN_D + 2);
  stampLantern(g, 96, 36, PLAN_D + 2);

  // Dry-Carved Stone Stable Watering Trough in Courtyard (x=102..123, z=123..133, zero baked water!)
  fillPatternBox(g, 102, FLOOR1_TOP, 123, 123, 12, 133, pStoneLight, MAT_STONE);
  g.clearBox(105, 5, 125, 120, 13, 131);

  // Hitching rail & stacked golden hay bales along West courtyard wall (clear of gate & inn door)
  fillPatternBox(g, 27, FLOOR1_TOP, 113, 37, 13, 133, pHay, MAT_WOOD);
  fillPatternBox(g, 28, 14, 115, 36, 22, 129, pHay, MAT_WOOD);
  fillPatternBox(g, 40, FLOOR1_TOP, 110, 41, 14, 111, pOakDark, MAT_WOOD);
  fillPatternBox(g, 40, FLOOR1_TOP, 132, 41, 14, 133, pOakDark, MAT_WOOD);
  fillPatternBox(g, 40, 12, 110, 41, 13, 133, pOakBeam, MAT_WOOD);
}

/**
 * 2. L-Wing Fieldstone & Half-Timbered Shell, 2F Timber Bracket Balcony Gallery,
 *    Continuous 1:2 Switchback Oak Staircase, Cleared Doorways, Interior & Relief.
 */
function buildInnShellAndInterior(g, frames, isLod1, panesRaw, clothRaw) {
  // 1F Fieldstone Shell (North Inn Hall + East Stable Wing, y=3..48)
  fillPatternBox(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, MAIN_Z1, fieldstoneCourse, MAT_STONE);
  fillPatternBox(g, WING_X0, FLOOR1_TOP, MAIN_Z1 - 3, PLAN_B, FLOOR2_SLAB - 1, PLAN_D, fieldstoneCourse, MAT_STONE);

  // Projecting stone plinth skirt & moulded stone stringcourse + oak bressummer belt at 2F jetty
  fillPatternBox(g, PLAN_A - 1, FLOOR1_TOP, PLAN_C - 1, PLAN_B + 1, FLOOR1_TOP + 5, MAIN_Z1 + 1, pPlinthDeep, MAT_STONE);
  fillPatternBox(g, WING_X0 - 1, FLOOR1_TOP, MAIN_Z1, PLAN_B + 1, FLOOR1_TOP + 5, PLAN_D + 1, pPlinthDeep, MAT_STONE);
  fillPatternBox(g, PLAN_A - 2, 47, PLAN_C - 2, PLAN_B + 2, 48, MAIN_Z1 + 2, pStoneLight, MAT_STONE);
  fillPatternBox(g, PLAN_A - 2, 49, PLAN_C - 2, PLAN_B + 2, 51, MAIN_Z1 + 2, pOakDark, MAT_WOOD);
  fillPatternBox(g, WING_X0 - 2, 47, MAIN_Z1, PLAN_B + 2, 48, PLAN_D + 2, pStoneLight, MAT_STONE);
  fillPatternBox(g, WING_X0 - 2, 49, MAIN_Z1, PLAN_B + 2, 51, PLAN_D + 2, pOakDark, MAT_WOOD);

  // Carve 1F interior cleanly across L-wing (y=3..48)
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, MAIN_Z1 - WALL_T);
  g.clearBox(WING_X0 + WALL_T, FLOOR1_TOP, MAIN_Z1 - WALL_T - 1, PLAN_B - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Jettied (+1v) Warm Plaster & Half-Timber Shell (y=52..PLATE)
  fillPatternBox(g, PLAN_A - 1, 52, PLAN_C - 1, PLAN_B + 1, PLATE, MAIN_Z1 + 1, innPlaster, MAT_STONE);
  fillPatternBox(g, WING_X0 - 1, 52, MAIN_Z1 - 1, PLAN_B + 1, PLATE, PLAN_D + 1, innPlaster, MAT_STONE);

  // Carve 2F interior cleanly from FLOOR2_TOP (y=51) to PLATE
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, MAIN_Z1 - WALL_T);
  g.clearBox(WING_X0 + WALL_T, FLOOR2_TOP, MAIN_Z1 - WALL_T - 1, PLAN_B - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F oak floor deck (y=49..50, standing FLOOR2_TOP = 51 -> 3.1875m)
  fillPatternBox(g, PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, MAIN_Z1 - WALL_T, oakDeckPlank, MAT_WOOD);
  fillPatternBox(g, WING_X0 + WALL_T, FLOOR2_SLAB, MAIN_Z1 - WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, PLAN_D - WALL_T, oakDeckPlank, MAT_WOOD);

  // Alternating dressed corner quoins on lower fieldstone story (LOD0)
  if (!isLod1) {
    for (let qy = FLOOR1_TOP + 6; qy <= 44; qy += 6) {
      const longX = ((qy >> 2) & 1) === 0;
      const dx = longX ? 5 : 3;
      const dz = longX ? 3 : 5;
      fillPatternBox(g, PLAN_A - 1, qy, PLAN_C - 1, PLAN_A + dx, qy + 3, PLAN_C + dz, pStoneLight, MAT_STONE);
      fillPatternBox(g, PLAN_B - dx, qy, PLAN_C - 1, PLAN_B + 1, qy + 3, PLAN_C + dz, pStoneLight, MAT_STONE);
      fillPatternBox(g, PLAN_B - dx, qy, PLAN_D - dz, PLAN_B + 1, qy + 3, PLAN_D + 1, pStoneLight, MAT_STONE);
    }
  }

  // 6.25cm ArchitecturalRelief steppedPier stone buttresses across L-wing facades
  for (const cx of [26, 70, 148, 209]) {
    steppedPier(frames.northRear, { center: cx, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: PAL.fieldstoneLight, trim: PAL.oakDark });
  }
  for (const cx of [139, 175, 209]) {
    steppedPier(frames.wingFront, { center: cx, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: PAL.fieldstoneLight, trim: PAL.oakDark });
  }
  for (const cz of [26, 91]) {
    steppedPier(frames.westSide, { center: cz, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: PAL.fieldstoneLight, trim: PAL.oakDark });
  }
  for (const cz of [26, 72, 102, 140]) {
    steppedPier(frames.eastSide, { center: cz, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: PAL.fieldstoneLight, trim: PAL.oakDark });
  }

  // 2F Carved Timber Bracket Balcony Gallery along South Yard Facade (x=24..132, z=98..111)
  fillPatternBox(g, 24, FLOOR2_SLAB, MAIN_Z1 + 1, WING_X0 - 1, FLOOR2_SLAB + 1, 111, oakDeckPlank, MAT_WOOD);
  // Grounded oak gallery columns supporting the balcony cleanly (clear of inn door x=72..102)
  for (const cx of [28, 61, 110, 128]) {
    fillPatternBox(g, cx - 1, FLOOR1_TOP, 109, cx + 1, FLOOR2_SLAB - 1, 111, pOakDark, MAT_WOOD);
    fillPatternBox(g, cx - 2, FLOOR1_TOP, 108, cx + 2, FLOOR1_TOP + 4, 112, pStoneLight, MAT_STONE);
    fillPatternBox(g, cx - 2, 44, 108, cx + 2, 48, 112, pOakLight, MAT_WOOD);
    // Upper gallery roof posts rising to eaves
    fillPatternBox(g, cx - 1, FLOOR2_TOP, 109, cx + 1, PLATE, 111, pOakDark, MAT_WOOD);
    // Forged iron bracket straps & diagonal knee-braces
    if (!isLod1) {
      fillPatternBox(g, cx - 1, PLATE - 6, 108, cx + 1, PLATE - 5, 112, pIron, MAT_METAL);
      for (let b = 0; b < 5; b += 1) {
        g.set(cx + 2 + b, PLATE - 7 + b, 110, pOakDark(cx + 2 + b, PLATE - 7 + b, 110), MAT_WOOD);
        g.set(cx - 2 - b, PLATE - 7 + b, 110, pOakDark(cx - 2 - b, PLATE - 7 + b, 110), MAT_WOOD);
      }
    }
  }
  // Balcony railing & turned balusters (y=51..63)
  fillPatternBox(g, 24, FLOOR2_TOP + 10, 109, WING_X0 - 1, FLOOR2_TOP + 12, 111, pOakDark, MAT_WOOD);
  fillPatternBox(g, 24, FLOOR2_TOP, 109, WING_X0 - 1, FLOOR2_TOP + 2, 111, pOakDark, MAT_WOOD);
  for (let bx = 27; bx <= WING_X0 - 3; bx += 5) {
    fillPatternBox(g, bx, FLOOR2_TOP + 2, 110, bx + 1, FLOOR2_TOP + 10, 110, pOakLight, MAT_WOOD);
  }
  // West end railing on balcony
  fillPatternBox(g, 24, FLOOR2_TOP, MAIN_Z1 + 1, 26, FLOOR2_TOP + 12, 111, pOakDark, MAT_WOOD);
  // Gallery overhanging roof beam
  fillPatternBox(g, 23, PLATE - 3, 108, WING_X0, PLATE, 112, pOakDark, MAT_WOOD);

  // TRUE CLEARED 2F UPPER GALLERY BALCONY DOORWAY (z=MAIN_Z1=97, x=74..95, y=51..87)
  g.clearBox(74, FLOOR2_TOP, MAIN_Z1 - 5, 95, 87, MAIN_Z1 + 5);
  fillPatternBox(g, 72, FLOOR2_TOP, MAIN_Z1, 73, 88, MAIN_Z1 + 2, pOakDark, MAT_WOOD);
  fillPatternBox(g, 96, FLOOR2_TOP, MAIN_Z1, 97, 88, MAIN_Z1 + 2, pOakDark, MAT_WOOD);
  fillPatternBox(g, 72, 88, MAIN_Z1 - 1, 97, 91, MAIN_Z1 + 3, pOakDark, MAT_WOOD);

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK OAK STAIRCASE (NE bay: x=148..211, z=24..59)
  g.clearBox(148, FLOOR2_SLAB - 1, 24, 211, PLATE - 1, 59);

  // Flight 1: ascends East (+X) along z=43..59 (width 1.0625m), 24 steps x=148..195, y=3..26
  for (let s = 0; s < 24; s += 1) {
    const sy = FLOOR1_TOP + s;
    const xLo = 148 + s * 2;
    const xHi = xLo + 1;
    if (sy > FLOOR1_TOP) {
      fillPatternBox(g, xLo, FLOOR1_TOP, 43, xHi, sy - 1, 59, pStoneDark, MAT_STONE);
    }
    fillPatternBox(g, xLo, sy, 43, xHi, sy, 59, pOakLight, MAT_WOOD);
  }
  // East Mid-Landing (x=196..211, z=24..59, depth 1.00m, top y=26 -> standing y=27)
  fillPatternBox(g, 196, FLOOR1_TOP, 24, 211, 25, 59, pStoneDark, MAT_STONE);
  fillPatternBox(g, 196, 26, 24, 211, 26, 59, pOakLight, MAT_WOOD);

  // Flight 2: ascends West (-X) along z=24..40 (width 1.0625m), 24 steps x=195..148, y=27..50 -> flush at x=147
  for (let s = 0; s < 24; s += 1) {
    const sy = 27 + s;
    const xHi = 195 - s * 2;
    const xLo = xHi - 1;
    fillPatternBox(g, xLo, FLOOR1_TOP, 24, xHi, sy - 1, 40, pStoneDark, MAT_STONE);
    fillPatternBox(g, xLo, sy, 24, xHi, sy, 40, pOakLight, MAT_WOOD);
  }
  // Protective 2F oak balustrade around stairwell (leaving Flight 2 exit x=147, z=24..40 wide open)
  fillPatternBox(g, 147, FLOOR2_TOP, 60, 211, FLOOR2_TOP + 11, 61, pOakDark, MAT_WOOD);
  fillPatternBox(g, 146, FLOOR2_TOP, 41, 147, FLOOR2_TOP + 11, 61, pOakDark, MAT_WOOD);

  // 1F Taproom & East Stable Furnishings
  // Taproom bar counter (West bay, x=33..49, z=56..82)
  fillPatternBox(g, 35, FLOOR1_TOP, 58, 47, 13, 81, pOakDark, MAT_WOOD);
  fillPatternBox(g, 33, 14, 56, 49, 15, 82, pOakLight, MAT_WOOD);
  // Two common hall oak dining tables & benches
  for (const tx of [84, 105]) {
    fillPatternBox(g, tx - 5, FLOOR1_TOP, 56, tx + 5, 11, 69, pOakBeam, MAT_WOOD);
    fillPatternBox(g, tx - 6, 12, 55, tx + 6, 14, 70, pOakLight, MAT_WOOD);
  }
  // East Stable timber horse stalls & hay trough
  fillPatternBox(g, 179, FLOOR1_TOP, 122, 210, 20, 124, pOakDark, MAT_WOOD);
  fillPatternBox(g, 200, FLOOR1_TOP, 105, 210, 12, 118, pHay, MAT_WOOD);
  fillPatternBox(g, 200, FLOOR1_TOP, 127, 210, 12, 138, pHay, MAT_WOOD);

  // 2F Guest Chamber Beds & Chests (clear of stair exit & gallery door)
  for (const bx of [33, 56]) {
    fillPatternBox(g, bx, FLOOR2_TOP, 54, bx + 13, FLOOR2_TOP + 6, 74, pOakBeam, MAT_WOOD);
    fillPatternBox(g, bx + 1, FLOOR2_TOP + 7, 55, bx + 12, FLOOR2_TOP + 9, 72, pBanner, MAT_WOOD);
    fillPatternBox(g, bx + 1, FLOOR2_TOP + 7, 55, bx + 12, FLOOR2_TOP + 10, 59, pCreamSilk, MAT_WOOD);
  }
  // 2F East Hayloft stacked bales
  fillPatternBox(g, 184, FLOOR2_TOP, 115, 207, FLOOR2_TOP + 13, 136, pHay, MAT_WOOD);

  // TRUE CLEARED MAIN INN ARCHED ENTRANCE (z=MAIN_Z1=97, x=72..102, y=3..46)
  g.clearBox(72, FLOOR1_TOP, MAIN_Z1 - 5, 102, 43, MAIN_Z1 + 5);
  archRing(frames.mainFront, {
    center: 87,
    spring: 31,
    radius: 15,
    thickness: 4,
    depth: 4,
    stone: PAL.fieldstoneLight,
    joint: PAL.plinthDeep,
    key: PAL.oakDark,
  });

  // TRUE CLEARED EAST STABLE CARRIAGE ARCHWAY (x=WING_X0=133, z=110..136, y=3..42)
  g.clearBox(WING_X0 - 5, FLOOR1_TOP, 110, WING_X0 + 5, 41, 136);
  archRing(frames.wingLeft, {
    center: 123,
    spring: 29,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: PAL.fieldstoneLight,
    joint: PAL.plinthDeep,
    key: PAL.oakDark,
  });

  // TRUE CLEARED REAR POST-ROAD SERVICE DOOR (z=PLAN_C=20, x=110..136, y=3..42)
  g.clearBox(110, FLOOR1_TOP, PLAN_C - 5, 136, 41, PLAN_C + 5);
  archRing(frames.northRear, {
    center: 123,
    spring: 29,
    radius: 13,
    thickness: 4,
    depth: 4,
    stone: PAL.fieldstoneLight,
    joint: PAL.plinthDeep,
    key: PAL.oakDark,
  });

  // Half-Timbered 2F Studs, Diagonal Braces & Exposed Endgrain Jetty/Eave Tails
  for (const px of [PLAN_A + 3, 69, 118, 166, PLAN_B - 3]) {
    fillPatternBox(g, px - 1, 51, PLAN_C - 2, px + 1, PLATE, PLAN_C - 1, pOakDark, MAT_WOOD);
  }
  for (const px of [WING_X0 + 3, 174, PLAN_B - 3]) {
    fillPatternBox(g, px - 1, 51, PLAN_D + 1, px + 1, PLATE, PLAN_D + 2, pOakDark, MAT_WOOD);
  }
  for (const pz of [PLAN_C + 3, 59, MAIN_Z1 - 3]) {
    fillPatternBox(g, PLAN_A - 2, 51, pz - 1, PLAN_A - 1, PLATE, pz + 1, pOakDark, MAT_WOOD);
  }
  for (const pz of [PLAN_C + 3, 59, MAIN_Z1, 122, PLAN_D - 3]) {
    fillPatternBox(g, PLAN_B + 1, 51, pz - 1, PLAN_B + 2, PLATE, pz + 1, pOakDark, MAT_WOOD);
  }
  // Exposed endgrain jetty beam ends & eave rafter tails
  for (let rx = PLAN_A + 8; rx <= PLAN_B - 8; rx += 12) {
    fillPatternBox(g, rx, 49, PLAN_C - 3, rx + 2, 51, PLAN_C - 2, pEndgrain, MAT_WOOD);
    fillPatternBox(g, rx, PLATE - 3, PLAN_C - 4, rx + 2, PLATE - 1, PLAN_C - 2, pEndgrain, MAT_WOOD);
  }
  for (let rx = WING_X0 + 6; rx <= PLAN_B - 6; rx += 12) {
    fillPatternBox(g, rx, 49, PLAN_D + 2, rx + 2, 51, PLAN_D + 3, pEndgrain, MAT_WOOD);
    fillPatternBox(g, rx, PLATE - 3, PLAN_D + 2, rx + 2, PLATE - 1, PLAN_D + 4, pEndgrain, MAT_WOOD);
  }
  // Eaves timber cornice rails
  fillPatternBox(g, PLAN_A - 4, PLATE - 2, PLAN_C - 4, PLAN_B + 4, PLATE, MAIN_Z1 + 4, pOakDark, MAT_WOOD);
  fillPatternBox(g, WING_X0 - 4, PLATE - 2, MAIN_Z1, PLAN_B + 4, PLATE, PLAN_D + 4, pOakDark, MAT_WOOD);

  // Corner-Mounted Forged-Iron Bracket + Hanging Spoked Carriage-Wheel Signboard (`inn_carriage_wheel_sign`)
  fillPatternBox(g, 123, 46, PLAN_D + 1, WING_X0 + 3, 49, PLAN_D + 4, pIron, MAT_METAL);
  fillPatternBox(g, WING_X0 + 1, 36, PLAN_D + 1, WING_X0 + 4, 46, PLAN_D + 4, pIron, MAT_METAL);
  // Hanging rings + spoked carriage wheel (dedicated materialKey for independent child buffer)
  fillPatternBox(g, 127, 43, PLAN_D + 1, 129, 45, PLAN_D + 4, pIron, MAT_WHEEL_SIGN);
  fillPatternBox(g, 123, 32, PLAN_D + 1, 133, 42, PLAN_D + 4, pOakBeam, MAT_WHEEL_SIGN);
  fillPatternBox(g, 124, 33, PLAN_D + 1, 132, 41, PLAN_D + 4, pIron, MAT_WHEEL_SIGN);
  fillPatternBox(g, 127, 36, PLAN_D + 1, 129, 38, PLAN_D + 4, pBrass, MAT_WHEEL_SIGN);
  fillPatternBox(g, 123, 37, PLAN_D + 1, 133, 37, PLAN_D + 4, pBrass, MAT_WHEEL_SIGN);
  fillPatternBox(g, 128, 32, PLAN_D + 1, 128, 42, PLAN_D + 4, pBrass, MAT_WHEEL_SIGN);

  // Ochre & Cream Striped Welcome Awnings & Inn Banners anchored to solid oak crossbars
  fillPatternBox(g, 31, 45, MAIN_Z1 + 1, 59, 46, MAIN_Z1 + 6, pOakDark, MAT_WOOD);
  fillPatternBox(g, WING_X0 - 6, 45, 108, WING_X0 - 1, 46, 138, pOakDark, MAT_WOOD);
  fillPatternBox(g, 143, 46, PLAN_D + 1, 172, 47, PLAN_D + 6, pOakDark, MAT_WOOD);
  fillPatternBox(g, 179, 46, PLAN_D + 1, 207, 47, PLAN_D + 6, pOakDark, MAT_WOOD);
  clothRaw.push(
    { gx: 45, gy: 40, gz: MAIN_Z1 + 5.8, rot: [0, 0, 0], size: [+(26 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: PAL.awningOchre, pin: 'top', amplitude: 0.045 },
    { gx: WING_X0 - 5.8, gy: 40, gz: 123, rot: [0, Math.PI * 0.5, 0], size: [+(28 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: PAL.awningCream, pin: 'top', amplitude: 0.045 },
    { gx: 157, gy: 41, gz: PLAN_D + 5.8, rot: [0, 0, 0], size: [+(26 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: PAL.awningOchre, pin: 'top', amplitude: 0.045 },
    { gx: 193, gy: 41, gz: PLAN_D + 5.8, rot: [0, 0, 0], size: [+(26 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: PAL.awningCream, pin: 'top', amplitude: 0.045 },
  );

  // Warm Nighttime Courtyard & Interior Brass Lanterns (firmly anchored into walls!)
  for (const [lx, ly, lz] of [
    [69, 36, MAIN_Z1 + 2],
    [105, 36, MAIN_Z1 + 2],
    [WING_X0 - 2, 36, 108],
    [WING_X0 - 2, 36, 138],
    [105, 36, PLAN_C - 2],
    [141, 36, PLAN_C - 2],
    [69, 79, MAIN_Z1 + 2],
    [100, 79, MAIN_Z1 + 2],
    [26, 33, 59],
    [128, 33, 92],
    [128, 79, 92],
  ]) {
    stampLantern(g, lx, ly, lz);
  }

  // Four-Sided Warm-Lit Coaching Inn Windows (19 `glassPanes`)
  // South Yard Facade of North Hall (3)
  stampInnWindow(g, 'front', MAIN_Z1, 45, 18, 35, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'front', MAIN_Z1, 45, 61, 79, 6, true, isLod1, panesRaw);
  stampInnWindow(g, 'front', MAIN_Z1, 115, 61, 79, 6, true, isLod1, panesRaw);

  // South Facade of East Stable/Guest Wing (4)
  stampInnWindow(g, 'front', PLAN_D, 157, 18, 35, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'front', PLAN_D, 193, 18, 35, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'front', PLAN_D, 157, 61, 79, 6, true, isLod1, panesRaw);
  stampInnWindow(g, 'front', PLAN_D, 193, 61, 79, 6, true, isLod1, panesRaw);

  // Rear North Facade (5, clear of rear door x=110..136 and chimney x=51..64)
  stampInnWindow(g, 'rear', PLAN_C, 87, 18, 35, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'rear', PLAN_C, 172, 18, 35, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'rear', PLAN_C, 87, 61, 79, 6, true, isLod1, panesRaw);
  stampInnWindow(g, 'rear', PLAN_C, 123, 61, 79, 6, true, isLod1, panesRaw);
  stampInnWindow(g, 'rear', PLAN_C, 172, 61, 79, 6, true, isLod1, panesRaw);

  // West & East Side Facades (3 + 4 = 7)
  stampInnWindow(g, 'left', PLAN_A, 59, 18, 35, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'left', PLAN_A, 59, 61, 79, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'left', WING_X0, 123, 61, 79, 6, false, isLod1, panesRaw);

  stampInnWindow(g, 'right', PLAN_B, 59, 18, 35, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'right', PLAN_B, 59, 61, 79, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'right', PLAN_B, 123, 18, 35, 6, false, isLod1, panesRaw);
  stampInnWindow(g, 'right', PLAN_B, 123, 61, 79, 6, false, isLod1, panesRaw);

  if (!isLod1) {
    // Decorative iron-hooped timber barrel cluster near taproom entrance
    fillPatternBox(g, 109, FLOOR1_TOP, 100, 117, 13, 106, pOakBeam, MAT_WOOD);
    fillPatternBox(g, 109, 5, 100, 117, 6, 106, pIron, MAT_METAL);
    fillPatternBox(g, 109, 10, 100, 117, 11, 106, pIron, MAT_METAL);
  }
}

/**
 * 3. Heavy Intersecting L-Wing Slate Roof, Balcony Overhang Eaves, and
 *    Tall Stone Taproom Hearth & True Unobstructed Hollow Chimney Flue.
 */
function buildRoofAndHearthChimney(g, isLod1) {
  const roofBaseY = PLATE;
  const mainRidgeZ = (PLAN_C + MAIN_Z1) >> 1; // 58
  const mainHalfD = (MAIN_Z1 - PLAN_C) >> 1; // 38
  const roofH = 44;

  // Main North Hall Gable Roof (covering North Hall + overhanging 2F balcony to z=114!)
  for (let h = 0; h <= roofH; h += 1) {
    const spanNorth = Math.max(0, Math.round((mainHalfD + 6) * (1 - h / roofH)));
    const spanSouth = Math.max(0, Math.round((mainHalfD + 18) * (1 - h / roofH)));
    const z0 = mainRidgeZ - spanNorth;
    const z1 = mainRidgeZ + spanSouth;
    const ry = roofBaseY + h;
    fillPatternBox(g, PLAN_A - 5, ry, z0, PLAN_B + 5, ry, z0 + 4, slateRoof, MAT_STONE);
    fillPatternBox(g, PLAN_A - 5, ry, z1 - 4, PLAN_B + 5, ry, z1, slateRoof, MAT_STONE);
    if (!isLod1 && (h & 1) === 0) {
      for (let rx = PLAN_A; rx <= PLAN_B; rx += 12) {
        g.set(rx, ry + 1, z0 + 1, pSlateB(rx, ry + 1, z0 + 1), MAT_STONE);
        g.set(rx, ry + 1, z1 - 1, pSlateB(rx, ry + 1, z1 - 1), MAT_STONE);
      }
    }
    if (spanNorth > 5) {
      fillPatternBox(g, PLAN_A - 1, ry, z0 + 4, PLAN_A + 1, ry, z1 - 4, innPlaster, MAT_STONE);
      fillPatternBox(g, PLAN_B - 1, ry, z0 + 4, PLAN_B + 1, ry, z1 - 4, innPlaster, MAT_STONE);
      fillPatternBox(g, PLAN_A - 5, ry, z0, PLAN_A - 3, ry, z0 + 2, pOakDark, MAT_WOOD);
      fillPatternBox(g, PLAN_A - 5, ry, z1 - 2, PLAN_A - 3, ry, z1, pOakDark, MAT_WOOD);
      fillPatternBox(g, PLAN_B + 3, ry, z0, PLAN_B + 5, ry, z0 + 2, pOakDark, MAT_WOOD);
      fillPatternBox(g, PLAN_B + 3, ry, z1 - 2, PLAN_B + 5, ry, z1, pOakDark, MAT_WOOD);
    }
  }
  fillPatternBox(g, PLAN_A - 5, roofBaseY + roofH, mainRidgeZ - 2, PLAN_B + 5, roofBaseY + roofH + 3, mainRidgeZ + 2, pRoofTileWarm, MAT_STONE);

  // Intersecting East Stable & Guest Wing Cross-Gable Roof (running North-South)
  const wingCenterX = (WING_X0 + PLAN_B) >> 1; // 174
  const wingHalfW = (PLAN_B - WING_X0) >> 1; // 41
  for (let h = 0; h <= roofH; h += 1) {
    const spanX = Math.max(0, Math.round((wingHalfW + 6) * (1 - h / roofH)));
    const x0 = wingCenterX - spanX;
    const x1 = wingCenterX + spanX;
    const ry = roofBaseY + h;
    fillPatternBox(g, x0, ry, mainRidgeZ, x0 + 4, ry, PLAN_D + 5, slateRoof, MAT_STONE);
    fillPatternBox(g, x1 - 4, ry, mainRidgeZ, x1, ry, PLAN_D + 5, slateRoof, MAT_STONE);
    if (spanX > 5) {
      fillPatternBox(g, x0 + 4, ry, PLAN_D - 1, x1 - 4, ry, PLAN_D + 1, innPlaster, MAT_STONE);
      fillPatternBox(g, x0, ry, PLAN_D + 3, x0 + 2, ry, PLAN_D + 5, pOakDark, MAT_WOOD);
      fillPatternBox(g, x1 - 2, ry, PLAN_D + 3, x1, ry, PLAN_D + 5, pOakDark, MAT_WOOD);
    }
  }
  fillPatternBox(g, wingCenterX - 2, roofBaseY + roofH, mainRidgeZ, wingCenterX + 2, roofBaseY + roofH + 3, PLAN_D + 5, pRoofTileWarm, MAT_STONE);

  // Tall Fieldstone Taproom Hearth & True Unobstructed Hollow Chimney Flue (x=51..64, z=15..28)
  fillPatternBox(g, 51, FLOOR1_TOP, 15, 64, CHIMNEY_TOP_Y, 28, fieldstoneCourse, MAT_STONE);
  fillPatternBox(g, 50, CHIMNEY_TOP_Y - 3, 14, 65, CHIMNEY_TOP_Y, 29, pStoneLight, MAT_STONE);
  // 1F Taproom fireplace opening (+Z) with glowing woodfire embers
  g.clearBox(54, FLOOR1_TOP + 1, 24, 61, 19, 31);
  g.box(55, FLOOR1_TOP + 1, 22, 60, FLOOR1_TOP + 3, 25, PAL.emberGlow, MAT_LAMP);
  // Continuous unobstructed hollow vertical flue rising to chimney crown
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 4, FLUE_Z1);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "yard_stone_stable_watering_trough",
    closedShell: true,
    initialMass: 0,
    capacityL: 720,
    spillRimY: 0.625,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "yard_stone_stable_watering_trough_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.625,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.48,
      }),
    ]),
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const frames = {
    northRear: wallFrame(g, 'rear', PLAN_C),
    mainFront: wallFrame(g, 'front', MAIN_Z1),
    wingFront: wallFrame(g, 'front', PLAN_D),
    westSide: wallFrame(g, 'left', PLAN_A),
    wingLeft: wallFrame(g, 'left', WING_X0),
    eastSide: wallFrame(g, 'right', PLAN_B),
  };
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndYard(g, frames);
  buildInnShellAndInterior(g, frames, isLod1, panesRaw, clothRaw);
  buildRoofAndHearthChimney(g, isLod1);

  effectiveCtx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const bx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const bz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    panesRaw.map((p) =>
      Object.freeze({
        position: Object.freeze([bx(p.gx), toY(p.gy), bz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xffebc0,
      }),
    ),
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([bx(cp.gx), toY(cp.gy), bz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude ?? 0.045,
        frequency: 1.25,
        phase: +(idx * 0.82).toFixed(2),
      }),
    ),
  );

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
  });

  if (handle.object3D && Array.isArray(handle.object3D.buffers)) {
    const children = handle.object3D.children || [];
    for (let i = 0; i < handle.object3D.buffers.length; i += 1) {
      const buf = handle.object3D.buffers[i];
      if (buf && buf.materialKey) {
        buf.name = buf.materialKey;
        if (children[i]) {
          children[i].name = buf.materialKey;
        }
      }
    }
    handle.object3D.getObjectByName = (name) => {
      const list = handle.object3D.children || [];
      for (let i = 0; i < list.length; i += 1) {
        if (list[i] && list[i].name === name) return list[i];
      }
      return null;
    };
  }

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.kineticParts = kineticParts;
  handle.paletteAccentHex = shadeColorHex(PAL.awningOchre, 1.0);

  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[13,10.875,9.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.034,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.602,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.034,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-2.602,"z":0,"hx":2.798,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.818,"z":-1.6315,"hx":2.582,"hz":1.8935,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.818,"z":1.9135,"hx":2.582,"hz":1.6115,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-2.602,"z":0,"hx":2.798,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.818,"z":0,"hx":2.582,"hz":3.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-0.9232,0,-1.6315],[1.2688,0,-1.6315]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.818,0,-0.4954],[2.818,0,0.9466]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-0.9232,4.2,0],[1.2688,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-2.602,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.818,0,-1.6315]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.818,0,1.9135]},{"id":"target_f1_upper_gallery","kind":"room","at":[-2.602,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.818,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_hall","floorId":0,"kind":"hall","x":-3.034,"z":0,"hx":2.366,"hz":3.525,"floorY":0,"ceiling":4.02},{"roomId":"f0_taproom_counter","floorId":0,"kind":"counter","x":2.386,"z":-1.9135,"hx":3.014,"hz":1.6115,"floorY":0,"ceiling":4.02},{"roomId":"f0_kitchen_pantry","floorId":0,"kind":"kitchen","x":2.386,"z":1.6315,"hx":3.014,"hz":1.8935,"floorY":0,"ceiling":4.02},{"roomId":"f1_upper_gallery","floorId":1,"kind":"corridor","x":-3.034,"z":0,"hx":2.366,"hz":3.525,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_guest_chamber","floorId":1,"kind":"bedroom","x":2.386,"z":0,"hx":3.014,"hz":3.525,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_common_hall","to":"f0_taproom_counter","points":[[-1.6144,0,-1.9135],[0.5776,0,-1.9135]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_taproom_counter","to":"f0_kitchen_pantry","points":[[2.386,0,-0.9466],[2.386,0,0.4954]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_upper_gallery","to":"f1_guest_chamber","points":[[-1.6144,4.2,0],[0.5776,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_common_hall","to":"f1_upper_gallery"}],"targets":[{"id":"target_f0_common_hall","kind":"room","at":[-3.034,0,0]},{"id":"target_f0_taproom_counter","kind":"room","at":[2.386,0,-1.9135]},{"id":"target_f0_kitchen_pantry","kind":"room","at":[2.386,0,1.6315]},{"id":"target_f1_upper_gallery","kind":"room","at":[-3.034,4.2,0]},{"id":"target_f1_guest_chamber","kind":"room","at":[2.386,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
