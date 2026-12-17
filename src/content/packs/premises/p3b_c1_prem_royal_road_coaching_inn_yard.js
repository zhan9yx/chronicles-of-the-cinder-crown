/**
 * @file src/content/packs/premises/p3b_c1_prem_royal_road_coaching_inn_yard.js
 * Phase 3 Wave P3B20 Seat 2 (`neon03`):
 * `c1_prem_royal_road_coaching_inn_yard` (王家大道马厩四合驿栈 / Royal Road Coaching Inn Yard)
 *
 * Preserves the L-wing warm fieldstone & half-timbered Royal Road coaching inn, enclosed
 * cobblestone carriage courtyard with arched stone carriage gate, east stable bay with timber
 * stalls, carved 2F timber bracket balcony gallery, tall stone taproom chimney with true hollow
 * flue, dry-carved stone watering trough (`WATER_LAYOUT_V2`), ochre-and-cream welcome awnings,
 * and hanging spoked carriage-wheel signboard (`inn_carriage_wheel_sign`), while fixing
 * `levels_disconnected` with a continuous 1:2 switchback oak staircase, carving all doorways
 * cleanly via `g.clearBox`, adding warm nighttime courtyard lanterns & fireplace glow, and
 * exporting full top-level static `atomicSpec`, `furnishingMeta`, and `kineticParts`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_royal_road_coaching_inn_yard';

const VS = 0.08;
const W = 184;
const H = 144;
const D = 136;

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

// L-wing massing: North Main Inn Hall (x=16..168, z=16..76) + East Stable/Guest Wing (x=104..168, z=76..114)
const PLAN_A = 16;
const PLAN_B = 168;
const PLAN_C = 16;
const MAIN_Z1 = 76;
const WING_X0 = 104;
const PLAN_D = 114;
const MID_X = 92;
const WALL_T = 3;

const FLOOR1_TOP = 2;
const FLOOR2_SLAB = 38;
const FLOOR2_TOP = 40;
const PLATE = 76;

const FLUE_X0 = 43;
const FLUE_X1 = 47;
const FLUE_Z0 = 15;
const FLUE_Z1 = 19;
const CHIMNEY_TOP_Y = 134;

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

function fieldstoneCourse(x, y, z) {
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.fieldstoneDark;
  if (h === 1) return PAL.fieldstoneMid;
  return PAL.fieldstoneLight;
}

function cobblePaving(x, _y, z) {
  return (((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.cobbleLight : PAL.cobbleDark;
}

function slateRoof(_x, y, _z) {
  return ((y >> 1) & 1) === 0 ? PAL.roofSlateA : PAL.roofSlateB;
}

function fillPatternBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = MAT_STONE) {
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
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
  bedY: toY(4),
  lipY: toY(9),
  surfaceY: toY(7.8),
  min: Object.freeze([toX(82), toY(4), toZ(98)]),
  max: Object.freeze([toX(94), toY(9), toZ(102)]),
  liveShaderWater: true,
});

export const WATER_LAYOUT_V2 = Object.freeze({
  schemaVersion: 2,
  basins: Object.freeze([
    Object.freeze({
      id: 'yard_stone_stable_watering_trough',
      kind: 'watering_trough',
      shape: 'rect',
      center: Object.freeze([toX(88), toY(7.8), toZ(100)]),
      halfExtents: Object.freeze([+(6 * VS).toFixed(4), +(2 * VS).toFixed(4)]),
      waterSurfaceY: toY(7.8),
      basinFloorY: toY(4),
      rimTopY: toY(9),
      clarity: 0.78,
    }),
  ]),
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
  doorW: +(25 * VS).toFixed(4),
  doorH: +(32 * VS).toFixed(4),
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
      x: toX(56),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(33 * VS).toFixed(4),
      clearHeightM: +(35 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'main_inn_yard_portal',
      side: 'front',
      x: toX(68),
      y: FLOOR1_M,
      z: toZ(MAIN_Z1),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'stable_carriage_arch',
      side: 'left',
      x: toX(WING_X0),
      y: FLOOR1_M,
      z: toZ(96),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_post_road_door',
      side: 'rear',
      x: toX(96),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_gallery_balcony_door',
      side: 'front',
      floor: 1,
      x: toX(66),
      y: FLOOR2_M,
      z: toZ(MAIN_Z1),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'northeast_oak_switchback_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(115), y: FLOOR1_M, z: toZ(40) }),
      exitLocal: Object.freeze({ x: toX(115), y: FLOOR2_M, z: toZ(25) }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_inn_hearth_flue',
      unobstructed: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(FLUE_X0), y: toY(6), z: toZ(FLUE_Z0) }),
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
        min: Object.freeze({ x: toX(19), y: FLOOR1_M, z: toZ(19) }),
        max: Object.freeze({ x: toX(165), y: FLOOR2_M, z: toZ(73) }),
      }),
    }),
    Object.freeze({
      id: 'ground_stable_bay',
      name: '一楼东翼车马厩棚',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(107), y: FLOOR1_M, z: toZ(74) }),
        max: Object.freeze({ x: toX(165), y: FLOOR2_M, z: toZ(111) }),
      }),
    }),
    Object.freeze({
      id: 'second_guest_gallery_hall',
      name: '二楼长廊客房主厅',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(19), y: FLOOR2_M, z: toZ(19) }),
        max: Object.freeze({ x: toX(165), y: toY(PLATE), z: toZ(73) }),
      }),
    }),
    Object.freeze({
      id: 'second_east_hayloft_chambers',
      name: '二楼东翼商队客房与草料阁',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(107), y: FLOOR2_M, z: toZ(74) }),
        max: Object.freeze({ x: toX(165), y: toY(PLATE), z: toZ(111) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'taproom_bar_counter', role: 'counter', x: toX(32), y: FLOOR1_M, z: toZ(54) }),
    Object.freeze({ id: 'common_hall_dining_tables', role: 'dining', x: toX(74), y: FLOOR1_M, z: toZ(48) }),
    Object.freeze({ id: 'east_stable_stalls', role: 'stable', x: toX(148), y: FLOOR1_M, z: toZ(96) }),
    Object.freeze({ id: 'upper_guest_beds', role: 'rest', x: toX(42), y: FLOOR2_M, z: toZ(48) }),
  ]),
});

const SIGN_PIVOT = Object.freeze([toX(100), toY(35), toZ(PLAN_D + 2)]);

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
      [toX(68), FLOOR1_M, toZ(MAIN_Z1 + 12)],
      [toX(68), FLOOR1_M, toZ(MAIN_Z1)],
      [toX(68), FLOOR1_M, toZ(MAIN_Z1 - 10)],
    ),
    makeSocket(
      'sock_inn_wheel_sign',
      [toX(100), FLOOR1_M, toZ(PLAN_D + 10)],
      [toX(100), toY(28), toZ(PLAN_D + 2)],
      [toX(100), FLOOR1_M, toZ(PLAN_D + 12)],
      MAT_WHEEL_SIGN,
    ),
    makeSocket(
      'sock_inn_taproom_counter',
      [toX(42), FLOOR1_M, toZ(54)],
      [toX(32), toY(11), toZ(54)],
      [toX(44), FLOOR1_M, toZ(54)],
    ),
    makeSocket(
      'sock_inn_watering_trough',
      [toX(88), FLOOR1_M, toZ(92)],
      [toX(88), toY(8), toZ(98)],
      [toX(88), FLOOR1_M, toZ(90)],
    ),
    makeSocket(
      'sock_inn_taproom_hearth',
      [toX(45), FLOOR1_M, toZ(30)],
      [toX(45), toY(8), toZ(22)],
      [toX(45), FLOOR1_M, toZ(34)],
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
      at: Object.freeze([toX(68), FLOOR1_M, toZ(MAIN_Z1)]),
    }),
    Object.freeze({
      id: 'inn_carriage_wheel_sign_ctrl',
      kind: 'control',
      node: MAT_WHEEL_SIGN,
      socket: 'sock_inn_wheel_sign',
      at: Object.freeze([SIGN_PIVOT[0], toY(28), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'taproom_innkeeper_counter',
      kind: 'counter',
      socket: 'sock_inn_taproom_counter',
      at: Object.freeze([toX(32), toY(11), toZ(54)]),
    }),
    Object.freeze({
      id: 'stable_watering_trough_water',
      kind: 'water',
      socket: 'sock_inn_watering_trough',
      at: Object.freeze([toX(88), toY(8), toZ(98)]),
    }),
    Object.freeze({
      id: 'taproom_hearth_fire_light',
      kind: 'light',
      socket: 'sock_inn_taproom_hearth',
      at: Object.freeze([toX(45), toY(8), toZ(22)]),
    }),
  ]),
});

/**
 * Helper: stamp a warm brass coaching lantern firmly anchored into a solid wall or pier.
 */
function stampLantern(g, lx, ly, lz) {
  g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.brassGold, MAT_METAL);
  g.box(lx, ly - 1, lz, lx, ly + 1, lz, PAL.lanternGlow, MAT_LAMP);
}

/**
 * Helper: stamp a recessed coaching-inn window with anchored stone sill, oak mullions,
 * sage shutters, optional flower box, warm nighttime glow backing, and glassPane.
 */
function stampInnWindow(g, face, plane, u, v0, v1, halfW, withFlowerBox, panesRaw) {
  const vm = (v0 + v1) >> 1;
  if (face === 'front' || face === 'rear') {
    const isFront = face === 'front';
    const out = isFront ? 1 : -1;
    const zIn = isFront ? plane - WALL_T : plane + WALL_T;
    const zMin = Math.min(zIn, plane + out * 3);
    const zMax = Math.max(zIn, plane + out * 3);
    const zBack = isFront ? plane - 2 : plane + 2;

    g.box(u - halfW - 2, v0 - 2, zMin, u + halfW + 2, v0, zMax, PAL.fieldstoneLight, MAT_STONE);
    g.box(u - halfW - 2, v1, zMin, u + halfW + 2, v1 + 2, zMax, PAL.oakDark, MAT_WOOD);
    g.box(u - halfW - 2, v0, Math.min(plane, plane + out * 2), u - halfW, v1, Math.max(plane, plane + out * 2), PAL.oakDark, MAT_WOOD);
    g.box(u + halfW, v0, Math.min(plane, plane + out * 2), u + halfW + 2, v1, Math.max(plane, plane + out * 2), PAL.oakDark, MAT_WOOD);
    g.box(u - halfW - 5, v0 + 1, Math.min(plane + out, plane + out * 2), u - halfW - 3, v1 - 1, Math.max(plane + out, plane + out * 2), PAL.shutterGreen, MAT_WOOD);
    g.box(u + halfW + 3, v0 + 1, Math.min(plane + out, plane + out * 2), u + halfW + 5, v1 - 1, Math.max(plane + out, plane + out * 2), PAL.shutterGreen, MAT_WOOD);

    g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, PAL.windowWarm, MAT_LAMP);
    g.box(u, v0, Math.min(plane, plane + out), u, v1, Math.max(plane, plane + out), PAL.oakDark, MAT_WOOD);
    g.box(u - halfW, vm, Math.min(plane, plane + out), u + halfW, vm, Math.max(plane, plane + out), PAL.oakDark, MAT_WOOD);

    if (withFlowerBox) {
      const zp0 = Math.min(plane + out, plane + out * 3);
      const zp1 = Math.max(plane + out, plane + out * 3);
      g.box(u - halfW, v0 - 1, zp0, u + halfW, v0 + 1, zp1, PAL.oakBeam, MAT_WOOD);
      g.box(u - halfW + 1, v0 + 2, zp0, u + halfW - 1, v0 + 3, zp1, PAL.foliageLeaf, MAT_WOOD);
      g.box(u - halfW + 2, v0 + 3, zp0, u + halfW - 2, v0 + 4, zp1, PAL.bloomRed, MAT_WOOD);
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

    g.box(xMin, v0 - 2, u - halfW - 2, xMax, v0, u + halfW + 2, PAL.fieldstoneLight, MAT_STONE);
    g.box(xMin, v1, u - halfW - 2, xMax, v1 + 2, u + halfW + 2, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u - halfW - 2, Math.max(plane, plane + out * 2), v1, u - halfW, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u + halfW, Math.max(plane, plane + out * 2), v1, u + halfW + 2, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u - halfW - 5, Math.max(plane + out, plane + out * 2), v1 - 1, u - halfW - 3, PAL.shutterGreen, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u + halfW + 3, Math.max(plane + out, plane + out * 2), v1 - 1, u + halfW + 5, PAL.shutterGreen, MAT_WOOD);

    g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, PAL.windowWarm, MAT_LAMP);
    g.box(Math.min(plane, plane + out), v0, u, Math.max(plane, plane + out), v1, u, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out), vm, u - halfW, Math.max(plane, plane + out), vm, u + halfW, PAL.oakDark, MAT_WOOD);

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
function buildFoundationAndYard(g) {
  // Full rectangular footprint plinth & cobbled yard (y = 0..1, bufMinY === 0)
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 0, PLAN_D + 8, PAL.plinthDeep, MAT_STONE);
  fillPatternBox(g, PLAN_A - 3, 1, PLAN_C - 3, PLAN_B + 3, 1, PLAN_D + 7, cobblePaving, MAT_STONE);

  // Rear post-road threshold apron
  g.box(82, 0, PLAN_C - 8, 110, 1, PLAN_C, PAL.fieldstoneMid, MAT_STONE);

  // Interior warm oak plank floor in North Inn Hall & flagstone floor in East Stable
  g.box(PLAN_A, 1, PLAN_C, PLAN_B, 1, MAIN_Z1, PAL.oakBeam, MAT_WOOD);
  g.box(WING_X0, 1, MAIN_Z1, PLAN_B, 1, PLAN_D, PAL.cobbleLight, MAT_STONE);

  // Southwest Coaching Yard Fieldstone Perimeter Wall (West x=16..18, South z=112..114)
  fillPatternBox(g, PLAN_A, 2, MAIN_Z1, PLAN_A + 2, 24, PLAN_D, fieldstoneCourse, MAT_STONE);
  g.box(PLAN_A - 1, 25, MAIN_Z1, PLAN_A + 3, 26, PLAN_D + 1, PAL.fieldstoneLight, MAT_STONE);
  fillPatternBox(g, PLAN_A, 2, PLAN_D - 2, WING_X0, 24, PLAN_D, fieldstoneCourse, MAT_STONE);
  g.box(PLAN_A - 1, 25, PLAN_D - 3, WING_X0, 26, PLAN_D + 1, PAL.fieldstoneLight, MAT_STONE);

  // Grand Stone Carriage Gatehouse Arch in South Courtyard Wall (x=40..72, y=2..36)
  fillPatternBox(g, 34, 2, PLAN_D - 3, 39, 42, PLAN_D + 1, fieldstoneCourse, MAT_STONE);
  fillPatternBox(g, 73, 2, PLAN_D - 3, 78, 42, PLAN_D + 1, fieldstoneCourse, MAT_STONE);
  g.box(33, 37, PLAN_D - 4, 79, 41, PLAN_D + 2, PAL.oakDark, MAT_WOOD);
  for (let s = 0; s < 4; s += 1) {
    fillPatternBox(g, 32, 42 + s, PLAN_D - 4 + s, 80, 42 + s, PLAN_D + 2 - s, slateRoof, MAT_STONE);
  }
  // TRUE CLEARED COURTYARD CARRIAGE GATE (x=40..72, y=2..36, zero obstruction!)
  g.clearBox(40, 2, PLAN_D - 5, 72, 36, PLAN_D + 4);
  // Courtyard gate brass lanterns
  stampLantern(g, 37, 28, PLAN_D + 2);
  stampLantern(g, 75, 28, PLAN_D + 2);

  // Dry-Carved Stone Stable Watering Trough in Courtyard (x=80..96, z=96..104, zero baked water!)
  g.box(80, 2, 96, 96, 9, 104, PAL.fieldstoneLight, MAT_STONE);
  g.clearBox(82, 4, 98, 94, 10, 102);

  // Hitching rail & stacked golden hay bales along West courtyard wall (clear of gate & inn door)
  g.box(21, 2, 88, 29, 10, 104, PAL.hayGold, MAT_WOOD);
  g.box(22, 11, 90, 28, 17, 101, PAL.hayGold, MAT_WOOD);
  g.box(31, 2, 86, 32, 11, 87, PAL.oakDark, MAT_WOOD);
  g.box(31, 2, 103, 32, 11, 104, PAL.oakDark, MAT_WOOD);
  g.box(31, 9, 86, 32, 10, 104, PAL.oakBeam, MAT_WOOD);
}

/**
 * 2. L-Wing Fieldstone & Half-Timbered Shell, 2F Timber Bracket Balcony Gallery,
 *    Continuous 1:2 Switchback Oak Staircase, Cleared Doorways, Interior & Relief.
 */
function buildInnShellAndInterior(g, isLod1, panesRaw, clothRaw) {
  // 1F Fieldstone Shell (North Inn Hall + East Stable Wing, y=2..37)
  fillPatternBox(g, PLAN_A, 2, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, MAIN_Z1, fieldstoneCourse, MAT_STONE);
  fillPatternBox(g, WING_X0, 2, MAIN_Z1 - 2, PLAN_B, FLOOR2_SLAB - 1, PLAN_D, fieldstoneCourse, MAT_STONE);

  // Moulded stone stringcourse & heavy oak bressummer belt at 2F jetty (y=37..40)
  g.box(PLAN_A - 2, 37, PLAN_C - 2, PLAN_B + 2, 37, MAIN_Z1 + 2, PAL.fieldstoneLight, MAT_STONE);
  g.box(PLAN_A - 2, 38, PLAN_C - 2, PLAN_B + 2, 40, MAIN_Z1 + 2, PAL.oakDark, MAT_WOOD);
  g.box(WING_X0 - 2, 37, MAIN_Z1, PLAN_B + 2, 37, PLAN_D + 2, PAL.fieldstoneLight, MAT_STONE);
  g.box(WING_X0 - 2, 38, MAIN_Z1, PLAN_B + 2, 40, PLAN_D + 2, PAL.oakDark, MAT_WOOD);

  // Carve 1F interior cleanly across L-wing (y=2..37)
  g.clearBox(PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, MAIN_Z1 - WALL_T);
  g.clearBox(WING_X0 + WALL_T, 2, MAIN_Z1 - WALL_T - 1, PLAN_B - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Jettied (+1v) Warm Plaster & Half-Timber Shell (y=41..PLATE)
  g.box(PLAN_A - 1, 41, PLAN_C - 1, PLAN_B + 1, PLATE, MAIN_Z1 + 1, PAL.plasterWarm, MAT_STONE);
  g.box(WING_X0 - 1, 41, MAIN_Z1 - 1, PLAN_B + 1, PLATE, PLAN_D + 1, PAL.plasterWarm, MAT_STONE);

  // Carve 2F interior cleanly from FLOOR2_TOP (y=40) to PLATE
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, MAIN_Z1 - WALL_T);
  g.clearBox(WING_X0 + WALL_T, FLOOR2_TOP, MAIN_Z1 - WALL_T - 1, PLAN_B - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F oak floor deck (y=38..39, standing FLOOR2_TOP = 40 -> 3.20m)
  g.box(PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, MAIN_Z1 - WALL_T, PAL.oakBeam, MAT_WOOD);
  g.box(WING_X0 + WALL_T, FLOOR2_SLAB, MAIN_Z1 - WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, PLAN_D - WALL_T, PAL.oakBeam, MAT_WOOD);

  // 2F Carved Timber Bracket Balcony Gallery along South Yard Facade (x=19..103, z=77..87)
  g.box(19, FLOOR2_SLAB, MAIN_Z1 + 1, WING_X0 - 1, FLOOR2_SLAB + 1, 87, PAL.oakBeam, MAT_WOOD);
  // Grounded oak gallery columns supporting the balcony cleanly (clear of inn door x=56..80)
  for (const cx of [22, 48, 86, 100]) {
    g.box(cx - 1, 2, 85, cx + 1, FLOOR2_SLAB - 1, 87, PAL.oakDark, MAT_WOOD);
    g.box(cx - 2, 2, 84, cx + 2, 4, 88, PAL.fieldstoneLight, MAT_STONE);
    g.box(cx - 2, 34, 84, cx + 2, 37, 88, PAL.oakLight, MAT_WOOD);
    // Upper gallery roof posts rising to eaves
    g.box(cx - 1, FLOOR2_TOP, 85, cx + 1, PLATE, 87, PAL.oakDark, MAT_WOOD);
  }
  // Balcony railing & turned balusters (y=40..49)
  g.box(19, FLOOR2_TOP + 8, 85, WING_X0 - 1, FLOOR2_TOP + 9, 87, PAL.oakDark, MAT_WOOD);
  g.box(19, FLOOR2_TOP, 85, WING_X0 - 1, FLOOR2_TOP + 2, 87, PAL.oakDark, MAT_WOOD);
  for (let bx = 21; bx <= WING_X0 - 2; bx += 4) {
    g.box(bx, FLOOR2_TOP + 2, 86, bx + 1, FLOOR2_TOP + 8, 86, PAL.oakLight, MAT_WOOD);
  }
  // West end railing on balcony
  g.box(19, FLOOR2_TOP, MAIN_Z1 + 1, 21, FLOOR2_TOP + 9, 87, PAL.oakDark, MAT_WOOD);
  // Gallery overhanging roof beam
  g.box(18, PLATE - 2, 84, WING_X0, PLATE, 88, PAL.oakDark, MAT_WOOD);

  // TRUE CLEARED 2F UPPER GALLERY BALCONY DOORWAY (z=MAIN_Z1=76, x=58..74, y=40..68)
  g.clearBox(58, FLOOR2_TOP, MAIN_Z1 - 4, 74, 68, MAIN_Z1 + 4);
  g.box(56, FLOOR2_TOP, MAIN_Z1, 57, 69, MAIN_Z1 + 2, PAL.oakDark, MAT_WOOD);
  g.box(75, FLOOR2_TOP, MAIN_Z1, 76, 69, MAIN_Z1 + 2, PAL.oakDark, MAT_WOOD);
  g.box(56, 69, MAIN_Z1 - 1, 76, 71, MAIN_Z1 + 3, PAL.oakDark, MAT_WOOD);

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK OAK STAIRCASE (NE bay: x=116..165, z=19..46)
  g.clearBox(116, FLOOR2_SLAB - 1, 19, 165, PLATE - 1, 46);

  // Flight 1: ascends East (+X) along z=34..46 (width 1.04m), 19 steps x=116..153, y=2..20
  for (let s = 0; s < 19; s += 1) {
    const sy = 2 + s;
    const xLo = 116 + s * 2;
    const xHi = xLo + 1;
    if (sy > 2) {
      g.box(xLo, 2, 34, xHi, sy - 1, 46, PAL.fieldstoneDark, MAT_STONE);
    }
    g.box(xLo, sy, 34, xHi, sy, 46, PAL.oakLight, MAT_WOOD);
  }
  // East Mid-Landing (x=154..165, z=19..46, depth 0.96m, top y=20 -> standing y=21)
  g.box(154, 2, 19, 165, 19, 46, PAL.fieldstoneDark, MAT_STONE);
  g.box(154, 20, 19, 165, 20, 46, PAL.oakLight, MAT_WOOD);

  // Flight 2: ascends West (-X) along z=19..31 (width 1.04m), 19 steps x=153..116, y=21..39 -> flush at x=115
  for (let s = 0; s < 19; s += 1) {
    const sy = 21 + s;
    const xHi = 153 - s * 2;
    const xLo = xHi - 1;
    g.box(xLo, 2, 19, xHi, sy - 1, 31, PAL.fieldstoneDark, MAT_STONE);
    g.box(xLo, sy, 19, xHi, sy, 31, PAL.oakLight, MAT_WOOD);
  }
  // Protective 2F oak balustrade around stairwell (leaving Flight 2 exit x=115, z=19..31 wide open)
  g.box(115, FLOOR2_TOP, 47, 165, FLOOR2_TOP + 9, 48, PAL.oakDark, MAT_WOOD);
  g.box(114, FLOOR2_TOP, 32, 115, FLOOR2_TOP + 9, 48, PAL.oakDark, MAT_WOOD);

  // 1F Taproom & East Stable Furnishings
  // Taproom bar counter (West bay, x=26..38, z=44..64)
  g.box(27, 2, 45, 37, 10, 63, PAL.oakDark, MAT_WOOD);
  g.box(26, 11, 44, 38, 12, 64, PAL.oakLight, MAT_WOOD);
  // Two common hall oak dining tables & benches (x=64..86, z=42..56)
  for (const tx of [66, 82]) {
    g.box(tx - 4, 2, 44, tx + 4, 9, 54, PAL.oakBeam, MAT_WOOD);
    g.box(tx - 5, 10, 43, tx + 5, 11, 55, PAL.oakLight, MAT_WOOD);
  }
  // East Stable timber horse stalls & hay trough (x=140..164, z=84..108)
  g.box(140, 2, 95, 164, 16, 97, PAL.oakDark, MAT_WOOD);
  g.box(156, 2, 82, 164, 9, 92, PAL.hayGold, MAT_WOOD);
  g.box(156, 2, 99, 164, 9, 108, PAL.hayGold, MAT_WOOD);

  // 2F Guest Chamber Beds & Chests (clear of stair exit & gallery door)
  for (const bx of [26, 44]) {
    g.box(bx, FLOOR2_TOP, 42, bx + 10, FLOOR2_TOP + 5, 58, PAL.oakBeam, MAT_WOOD);
    g.box(bx + 1, FLOOR2_TOP + 6, 43, bx + 9, FLOOR2_TOP + 7, 56, PAL.bannerCrimson, MAT_WOOD);
    g.box(bx + 1, FLOOR2_TOP + 6, 43, bx + 9, FLOOR2_TOP + 8, 46, PAL.awningCream, MAT_WOOD);
  }
  // 2F East Hayloft stacked bales (x=142..162, z=88..106)
  g.box(144, FLOOR2_TOP, 90, 162, FLOOR2_TOP + 10, 106, PAL.hayGold, MAT_WOOD);

  // TRUE CLEARED MAIN INN ARCHED ENTRANCE (z=MAIN_Z1=76, x=56..80, y=2..33, arch to 36)
  const doorCx = 68;
  const doorR = 12;
  const doorSpring = 24;
  for (let dx = -doorR; dx <= doorR; dx += 1) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clearBox(doorCx + dx, 2, MAIN_Z1 - 4, doorCx + dx, topY, MAIN_Z1 + 4);
  }
  for (let dx = -(doorR + 3); dx <= doorR + 3; dx += 1) {
    const rOut = Math.sqrt(Math.max(0, (doorR + 3) * (doorR + 3) - dx * dx));
    const rIn = Math.abs(dx) <= doorR ? Math.sqrt(Math.max(0, doorR * doorR - dx * dx)) : 0;
    const yLo = doorSpring + Math.floor(rIn) + 1;
    const yHi = doorSpring + Math.floor(rOut);
    if (yHi >= yLo) {
      g.box(doorCx + dx, yLo, MAIN_Z1, doorCx + dx, yHi, MAIN_Z1 + 2, PAL.fieldstoneLight, MAT_STONE);
    }
  }

  // TRUE CLEARED EAST STABLE CARRIAGE ARCHWAY (x=WING_X0=104, z=86..106, y=2..32)
  g.clearBox(WING_X0 - 4, 2, 86, WING_X0 + 4, 32, 106);
  g.box(WING_X0 - 2, 2, 84, WING_X0 + 1, 33, 85, PAL.oakDark, MAT_WOOD);
  g.box(WING_X0 - 2, 2, 107, WING_X0 + 1, 33, 108, PAL.oakDark, MAT_WOOD);
  g.box(WING_X0 - 3, 33, 83, WING_X0 + 1, 35, 109, PAL.oakDark, MAT_WOOD);

  // TRUE CLEARED REAR POST-ROAD SERVICE DOOR (z=PLAN_C=16, x=86..106, y=2..32)
  g.clearBox(86, 2, PLAN_C - 4, 106, 32, PLAN_C + 4);
  g.box(84, 2, PLAN_C - 2, 85, 33, PLAN_C + 1, PAL.oakDark, MAT_WOOD);
  g.box(107, 2, PLAN_C - 2, 108, 33, PLAN_C + 1, PAL.oakDark, MAT_WOOD);
  g.box(83, 33, PLAN_C - 3, 109, 35, PLAN_C + 1, PAL.oakDark, MAT_WOOD);

  // Half-Timbered 2F Studs, Rails & Corner Pilasters on all facades
  for (const px of [PLAN_A + 2, 54, 92, 130, PLAN_B - 2]) {
    g.box(px - 1, 40, PLAN_C - 2, px + 1, PLATE, PLAN_C - 1, PAL.oakDark, MAT_WOOD);
  }
  for (const px of [WING_X0 + 2, 136, PLAN_B - 2]) {
    g.box(px - 1, 40, PLAN_D + 1, px + 1, PLATE, PLAN_D + 2, PAL.oakDark, MAT_WOOD);
  }
  for (const pz of [PLAN_C + 2, 46, MAIN_Z1 - 2]) {
    g.box(PLAN_A - 2, 40, pz - 1, PLAN_A - 1, PLATE, pz + 1, PAL.oakDark, MAT_WOOD);
  }
  for (const pz of [PLAN_C + 2, 46, MAIN_Z1, 95, PLAN_D - 2]) {
    g.box(PLAN_B + 1, 40, pz - 1, PLAN_B + 2, PLATE, pz + 1, PAL.oakDark, MAT_WOOD);
  }
  // Eaves timber cornice rails
  g.box(PLAN_A - 3, PLATE - 1, PLAN_C - 3, PLAN_B + 3, PLATE, MAIN_Z1 + 3, PAL.oakDark, MAT_WOOD);
  g.box(WING_X0 - 3, PLATE - 1, MAIN_Z1, PLAN_B + 3, PLATE, PLAN_D + 3, PAL.oakDark, MAT_WOOD);

  // Corner-Mounted Forged-Iron Bracket + Hanging Spoked Carriage-Wheel Signboard (`inn_carriage_wheel_sign`)
  g.box(96, 36, PLAN_D + 1, WING_X0 + 2, 38, PLAN_D + 3, PAL.forgedIron, MAT_METAL);
  g.box(WING_X0 + 1, 28, PLAN_D + 1, WING_X0 + 3, 36, PLAN_D + 3, PAL.forgedIron, MAT_METAL);
  // Hanging rings + spoked carriage wheel (dedicated materialKey for independent child buffer)
  g.box(99, 34, PLAN_D + 1, 101, 35, PLAN_D + 3, PAL.forgedIron, MAT_WHEEL_SIGN);
  g.box(96, 25, PLAN_D + 1, 104, 33, PLAN_D + 3, PAL.oakBeam, MAT_WHEEL_SIGN);
  g.box(97, 26, PLAN_D + 1, 103, 32, PLAN_D + 3, PAL.forgedIron, MAT_WHEEL_SIGN);
  g.box(99, 28, PLAN_D + 1, 101, 30, PLAN_D + 3, PAL.brassGold, MAT_WHEEL_SIGN);
  g.box(96, 29, PLAN_D + 1, 104, 29, PLAN_D + 3, PAL.brassGold, MAT_WHEEL_SIGN);
  g.box(100, 25, PLAN_D + 1, 100, 33, PLAN_D + 3, PAL.brassGold, MAT_WHEEL_SIGN);

  // Ochre & Cream Striped Welcome Awnings & Inn Banners anchored to solid oak crossbars
  g.box(24, 35, MAIN_Z1 + 1, 46, 36, MAIN_Z1 + 5, PAL.oakDark, MAT_WOOD);
  g.box(WING_X0 - 5, 35, 84, WING_X0 - 1, 36, 108, PAL.oakDark, MAT_WOOD);
  g.box(112, 36, PLAN_D + 1, 134, 37, PLAN_D + 5, PAL.oakDark, MAT_WOOD);
  g.box(140, 36, PLAN_D + 1, 162, 37, PLAN_D + 5, PAL.oakDark, MAT_WOOD);
  clothRaw.push(
    { gx: 35, gy: 31, gz: MAIN_Z1 + 4.5, rot: [0, 0, 0], size: [+(20 * VS).toFixed(4), +(7 * VS).toFixed(4)], tint: PAL.awningOchre, pin: 'top', amplitude: 0.045 },
    { gx: WING_X0 - 4.5, gy: 31, gz: 96, rot: [0, Math.PI * 0.5, 0], size: [+(22 * VS).toFixed(4), +(7 * VS).toFixed(4)], tint: PAL.awningCream, pin: 'top', amplitude: 0.045 },
    { gx: 123, gy: 32, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(20 * VS).toFixed(4), +(7 * VS).toFixed(4)], tint: PAL.awningOchre, pin: 'top', amplitude: 0.045 },
    { gx: 151, gy: 32, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(20 * VS).toFixed(4), +(7 * VS).toFixed(4)], tint: PAL.awningCream, pin: 'top', amplitude: 0.045 },
  );

  // Warm Nighttime Courtyard & Interior Brass Lanterns (firmly anchored into walls!)
  for (const [lx, ly, lz] of [
    [54, 28, MAIN_Z1 + 2],
    [82, 28, MAIN_Z1 + 2],
    [WING_X0 - 2, 28, 84],
    [WING_X0 - 2, 28, 108],
    [82, 28, PLAN_C - 2],
    [110, 28, PLAN_C - 2],
    [54, 62, MAIN_Z1 + 2],
    [78, 62, MAIN_Z1 + 2],
    [20, 26, 46],
    [100, 26, 72],
    [100, 62, 72],
  ]) {
    stampLantern(g, lx, ly, lz);
  }

  // Four-Sided Warm-Lit Coaching Inn Windows (`glassPanes`)
  // South Yard Facade of North Hall
  stampInnWindow(g, 'front', MAIN_Z1, 35, 14, 27, 5, false, panesRaw);
  stampInnWindow(g, 'front', MAIN_Z1, 35, 48, 62, 5, true, panesRaw);
  stampInnWindow(g, 'front', MAIN_Z1, 90, 48, 62, 5, true, panesRaw);

  // South Facade of East Stable/Guest Wing
  stampInnWindow(g, 'front', PLAN_D, 123, 14, 27, 5, false, panesRaw);
  stampInnWindow(g, 'front', PLAN_D, 151, 14, 27, 5, false, panesRaw);
  stampInnWindow(g, 'front', PLAN_D, 123, 48, 62, 5, true, panesRaw);
  stampInnWindow(g, 'front', PLAN_D, 151, 48, 62, 5, true, panesRaw);

  // Rear North Facade (clear of rear door x=86..106 and chimney x=40..50)
  stampInnWindow(g, 'rear', PLAN_C, 68, 14, 27, 5, false, panesRaw);
  stampInnWindow(g, 'rear', PLAN_C, 134, 14, 27, 5, false, panesRaw);
  stampInnWindow(g, 'rear', PLAN_C, 68, 48, 62, 5, true, panesRaw);
  stampInnWindow(g, 'rear', PLAN_C, 96, 48, 62, 5, true, panesRaw);
  stampInnWindow(g, 'rear', PLAN_C, 134, 48, 62, 5, true, panesRaw);

  // West & East Side Facades
  stampInnWindow(g, 'left', PLAN_A, 46, 14, 27, 5, false, panesRaw);
  stampInnWindow(g, 'left', PLAN_A, 46, 48, 62, 5, false, panesRaw);
  stampInnWindow(g, 'left', WING_X0, 96, 48, 62, 5, false, panesRaw);

  stampInnWindow(g, 'right', PLAN_B, 46, 14, 27, 5, false, panesRaw);
  stampInnWindow(g, 'right', PLAN_B, 46, 48, 62, 5, false, panesRaw);
  stampInnWindow(g, 'right', PLAN_B, 96, 14, 27, 5, false, panesRaw);
  stampInnWindow(g, 'right', PLAN_B, 96, 48, 62, 5, false, panesRaw);

  if (!isLod1) {
    // Decorative timber barrel clusters near taproom entrance
    g.box(85, 2, 78, 91, 10, 83, PAL.oakBeam, MAT_WOOD);
    g.box(85, 4, 78, 91, 5, 83, PAL.forgedIron, MAT_METAL);
    g.box(85, 8, 78, 91, 9, 83, PAL.forgedIron, MAT_METAL);
  }
}

/**
 * 3. Heavy Intersecting L-Wing Slate Roof, Balcony Overhang Eaves, and
 *    Tall Stone Taproom Hearth & True Unobstructed Hollow Chimney Flue.
 */
function buildRoofAndHearthChimney(g) {
  const roofBaseY = PLATE;
  const mainRidgeZ = (PLAN_C + MAIN_Z1) >> 1; // 46
  const mainHalfD = (MAIN_Z1 - PLAN_C) >> 1; // 30
  const roofH = 34;

  // Main North Hall Gable Roof (covering North Hall + overhanging 2F balcony to z=88!)
  for (let h = 0; h <= roofH; h += 1) {
    const spanNorth = Math.max(0, Math.round((mainHalfD + 5) * (1 - h / roofH)));
    const spanSouth = Math.max(0, Math.round((mainHalfD + 14) * (1 - h / roofH)));
    const z0 = mainRidgeZ - spanNorth;
    const z1 = mainRidgeZ + spanSouth;
    const ry = roofBaseY + h;
    fillPatternBox(g, PLAN_A - 4, ry, z0, PLAN_B + 4, ry, z0 + 3, slateRoof, MAT_STONE);
    fillPatternBox(g, PLAN_A - 4, ry, z1 - 3, PLAN_B + 4, ry, z1, slateRoof, MAT_STONE);
    if (spanNorth > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 1, ry, z1 - 3, PAL.plasterWarm, MAT_STONE);
      g.box(PLAN_B - 1, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.plasterWarm, MAT_STONE);
      g.box(PLAN_A - 4, ry, z0, PLAN_A - 2, ry, z0 + 2, PAL.oakDark, MAT_WOOD);
      g.box(PLAN_A - 4, ry, z1 - 2, PLAN_A - 2, ry, z1, PAL.oakDark, MAT_WOOD);
      g.box(PLAN_B + 2, ry, z0, PLAN_B + 4, ry, z0 + 2, PAL.oakDark, MAT_WOOD);
      g.box(PLAN_B + 2, ry, z1 - 2, PLAN_B + 4, ry, z1, PAL.oakDark, MAT_WOOD);
    }
  }
  g.box(PLAN_A - 4, roofBaseY + roofH, mainRidgeZ - 2, PLAN_B + 4, roofBaseY + roofH + 2, mainRidgeZ + 2, PAL.roofTileWarm, MAT_STONE);

  // Intersecting East Stable & Guest Wing Cross-Gable Roof (running North-South)
  const wingCenterX = (WING_X0 + PLAN_B) >> 1; // 136
  const wingHalfW = (PLAN_B - WING_X0) >> 1; // 32
  for (let h = 0; h <= roofH; h += 1) {
    const spanX = Math.max(0, Math.round((wingHalfW + 5) * (1 - h / roofH)));
    const x0 = wingCenterX - spanX;
    const x1 = wingCenterX + spanX;
    const ry = roofBaseY + h;
    fillPatternBox(g, x0, ry, mainRidgeZ, x0 + 3, ry, PLAN_D + 4, slateRoof, MAT_STONE);
    fillPatternBox(g, x1 - 3, ry, mainRidgeZ, x1, ry, PLAN_D + 4, slateRoof, MAT_STONE);
    if (spanX > 4) {
      g.box(x0 + 3, ry, PLAN_D - 1, x1 - 3, ry, PLAN_D + 1, PAL.plasterWarm, MAT_STONE);
      g.box(x0, ry, PLAN_D + 2, x0 + 2, ry, PLAN_D + 4, PAL.oakDark, MAT_WOOD);
      g.box(x1 - 2, ry, PLAN_D + 2, x1, ry, PLAN_D + 4, PAL.oakDark, MAT_WOOD);
    }
  }
  g.box(wingCenterX - 2, roofBaseY + roofH, mainRidgeZ, wingCenterX + 2, roofBaseY + roofH + 2, PLAN_D + 4, PAL.roofTileWarm, MAT_STONE);

  // Tall Fieldstone Taproom Hearth & True Unobstructed Hollow Chimney Flue (x=40..50, z=12..22)
  fillPatternBox(g, 40, 2, 12, 50, CHIMNEY_TOP_Y, 22, fieldstoneCourse, MAT_STONE);
  g.box(39, CHIMNEY_TOP_Y - 2, 11, 51, CHIMNEY_TOP_Y, 23, PAL.fieldstoneLight, MAT_STONE);
  // 1F Taproom fireplace opening (+Z) with glowing woodfire embers
  g.clearBox(42, 3, 19, 48, 15, 24);
  g.box(43, 3, 17, 47, 5, 20, PAL.emberGlow, MAT_LAMP);
  // Continuous unobstructed hollow vertical flue rising to chimney crown
  g.clearBox(FLUE_X0, 6, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 4, FLUE_Z1);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndYard(g);
  buildInnShellAndInterior(g, isLod1, panesRaw, clothRaw);
  buildRoofAndHearthChimney(g);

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
    waterLayout: WATER_LAYOUT_V2,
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
  handle.waterLayout = WATER_LAYOUT_V2;
  handle.paletteAccentHex = shadeColorHex(PAL.awningOchre, 1.0);

  return handle;
}
