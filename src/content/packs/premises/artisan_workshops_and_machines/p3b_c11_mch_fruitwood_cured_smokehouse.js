/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p3b_c11_mch_fruitwood_cured_smokehouse.js
 * Phase 3 Wave P3B17 Seat 3 (`neon03`):
 * `c11_mch_fruitwood_cured_smokehouse` (腊肉果木熏房 / Fruitwood-Fired Brick & Timber Smokehouse)
 *
 * Preserves the masonry kiln firebox, red-brick & jettied smoked-oak half-timber silhouette,
 * unobstructed vertical brick smoke flue, cantilevered east applewood woodshed, west herb
 * drying rack, and double-tier ham curing racks, while fixing `levels_disconnected` with a
 * continuous walkable 1:2 switchback staircase, adding an east service door, a real named
 * swinging guild signboard (`smokehouse_ham_guild_sign`), warm nighttime ember & lantern glow,
 * and full top-level static `atomicSpec` / `furnishingMeta` / `kineticParts` exports.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_fruitwood_cured_smokehouse';

const VS = 0.08;
const W = 156;
const H = 160;
const D = 132;

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

const PLAN_A = 20;
const PLAN_B = 120;
const PLAN_C = 24;
const PLAN_D = 108;
const MID_X = 70;
const MID_Z = 66;
const WALL_T = 3;

const FLOOR1_TOP = 2;
const FLOOR2_SLAB = 38;
const FLOOR2_TOP = 40;
const PLATE = 76;

const FLUE_X0 = 67;
const FLUE_X1 = 73;
const FLUE_Z0 = 27;
const FLUE_Z1 = 33;
const CHIMNEY_TOP_Y = 148;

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
const MAT_GUILD_SIGN = 'smokehouse_ham_guild_sign';

const PAL = Object.freeze({
  basaltDeep: 0x2e3138,
  basaltStone: 0x454852,
  graniteDark: 0x5c5851,
  graniteMid: 0x847e74,
  graniteLight: 0xa6a095,
  redBrickA: 0x9c422c,
  redBrickB: 0x883724,
  kilnBrickDark: 0x6e2b1c,
  brickMortar: 0xb69c84,
  warmPlaster: 0xc9b79c,
  limePlaster: 0xdcd1bc,
  flagPaving: 0x767168,
  darkPaving: 0x4a4c54,
  slateBlue: 0x3b4859,
  slateCharcoal: 0x2d333d,
  terracottaA: 0x9e4b31,
  terracottaB: 0x873d26,
  oakDark: 0x472d1b,
  oakBeam: 0x6b4429,
  oakHoney: 0x9c6a3e,
  walnutRich: 0x543420,
  appleBark: 0x5c3e2a,
  appleEndgrain: 0xb57245,
  logEndgrain: 0xc79055,
  castIron: 0x282c34,
  wroughtIron: 0x3f4552,
  brassBright: 0xd49f38,
  hamAmber: 0x8c351e,
  hamGlaze: 0xb54e28,
  sausageRed: 0x7a271b,
  shutterGreen: 0x3b5944,
  emberGlow: 0xff7b24,
  lanternGlow: 0xffe49e,
  windowWarm: 0xffd788,
});

function brickCourse(x, y, z) {
  const band = (Math.floor(y / 4) + ((x + z) >> 3)) % 3;
  if (band === 0) return PAL.redBrickA;
  if (band === 1) return PAL.redBrickB;
  return PAL.kilnBrickDark;
}

function rubbleCourse(x, y, z) {
  const h = ((x >> 2) + (y >> 1) + (z >> 2)) % 3;
  if (h === 0) return PAL.basaltStone;
  if (h === 1) return PAL.graniteDark;
  return PAL.graniteMid;
}

function tileRoof(_x, y, _z) {
  return ((y >> 1) & 1) === 0 ? PAL.terracottaA : PAL.terracottaB;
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
  name: '腊肉果木熏房',
  nameEn: 'Fruitwood-Fired Brick & Timber Smokehouse',
  polityId: 'kingdom_morningstar',
  familyId: 'milling_brewing_processing',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(25 * VS).toFixed(4),
  doorH: +(32 * VS).toFixed(4),
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'front_smokehouse_door',
      side: 'front',
      x: toX(50),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_woodshed_door',
      side: 'right',
      x: toX(PLAN_B),
      y: FLOOR1_M,
      z: toZ(90),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'nw_switchback_loft_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(29.5), y: FLOOR1_M, z: toZ(74) }),
      exitLocal: Object.freeze({ x: toX(43.5), y: FLOOR2_M, z: toZ(74) }),
    }),
  ]),
  firebox: Object.freeze({
    id: 'rear_fruitwood_firebox',
    fuel: 'applewood_and_cherrywood',
    hearthCenter: Object.freeze({ x: toX(MID_X), y: toY(9), z: toZ(16) }),
    stokingDoor: Object.freeze({ x: toX(MID_X), y: toY(11), z: toZ(9) }),
    ductTunnelBounds: Object.freeze({
      min: Object.freeze({ x: toX(FLUE_X0), y: toY(7), z: toZ(16) }),
      max: Object.freeze({ x: toX(FLUE_X1), y: toY(17), z: toZ(FLUE_Z1) }),
    }),
  }),
  smokeFlue: Object.freeze({
    id: 'main_vertical_brick_flue',
    unobstructed: true,
    crossSectionMeters: Object.freeze([
      +((FLUE_X1 - FLUE_X0 + 1) * VS).toFixed(4),
      +((FLUE_Z1 - FLUE_Z0 + 1) * VS).toFixed(4),
    ]),
    inlet: Object.freeze({ x: toX(MID_X), y: toY(8), z: toZ(30) }),
    outlet: Object.freeze({ x: toX(MID_X), y: toY(CHIMNEY_TOP_Y), z: toZ(30) }),
    bounds: Object.freeze({
      min: Object.freeze({ x: toX(FLUE_X0), y: toY(6), z: toZ(FLUE_Z0) }),
      max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIMNEY_TOP_Y), z: toZ(FLUE_Z1) }),
    }),
  }),
  exhaustVents: Object.freeze([
    Object.freeze({
      id: 'chimney_crown_exhaust',
      kind: 'chimney_top',
      x: toX(MID_X),
      y: toY(CHIMNEY_TOP_Y),
      z: toZ(30),
    }),
    Object.freeze({
      id: 'ridge_louvered_cupola_vent',
      kind: 'louvered_cupola',
      x: toX(MID_X),
      y: toY(124),
      z: toZ(MID_Z),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'salting_prep_room',
      name: '腌制与备料间',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(23), y: FLOOR1_M, z: toZ(27) }),
        max: Object.freeze({ x: toX(63), y: FLOOR2_M, z: toZ(105) }),
      }),
    }),
    Object.freeze({
      id: 'curing_main_chamber',
      name: '一层果木熏制主室',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(67), y: FLOOR1_M, z: toZ(37) }),
        max: Object.freeze({ x: toX(117), y: FLOOR2_M, z: toZ(105) }),
      }),
    }),
    Object.freeze({
      id: 'upper_curing_loft',
      name: '二层风干储藏阁楼',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(23), y: FLOOR2_M, z: toZ(27) }),
        max: Object.freeze({ x: toX(117), y: toY(PLATE), z: toZ(105) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'salting_butcher_table', role: 'workbench', x: toX(56), y: FLOOR1_M, z: toZ(86) }),
    Object.freeze({ id: 'brine_curing_vat', role: 'storage', x: toX(29), y: FLOOR1_M, z: toZ(91) }),
    Object.freeze({ id: 'lower_meat_curing_rack', role: 'smokehouse_rack', x: toX(94), y: FLOOR1_M, z: toZ(66) }),
    Object.freeze({ id: 'upper_meat_curing_rack', role: 'smokehouse_rack', x: toX(86), y: FLOOR2_M, z: toZ(66) }),
  ]),
});

const SIGN_PIVOT = Object.freeze([toX(96), toY(35), toZ(PLAN_D + 9)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_GUILD_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    amplitude: 0.085,
    speed: 1.15,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_smokehouse_front_door',
      [toX(50), FLOOR1_M, toZ(PLAN_D + 12)],
      [toX(50), FLOOR1_M, toZ(PLAN_D)],
      [toX(50), FLOOR1_M, toZ(PLAN_D - 10)],
    ),
    makeSocket(
      'sock_smokehouse_east_door',
      [toX(PLAN_B + 10), FLOOR1_M, toZ(90)],
      [toX(PLAN_B), FLOOR1_M, toZ(90)],
      [toX(PLAN_B - 10), FLOOR1_M, toZ(90)],
    ),
    makeSocket(
      'sock_smokehouse_guild_sign',
      [toX(96), FLOOR1_M, toZ(PLAN_D + 14)],
      [toX(96), toY(28), toZ(PLAN_D + 9)],
      [toX(96), FLOOR1_M, toZ(PLAN_D + 16)],
      MAT_GUILD_SIGN,
    ),
    makeSocket(
      'sock_smokehouse_curing_station',
      [toX(48), FLOOR1_M, toZ(86)],
      [toX(56), toY(12), toZ(86)],
      [toX(48), FLOOR1_M, toZ(90)],
    ),
    makeSocket(
      'sock_smokehouse_firebox_light',
      [toX(MID_X), FLOOR1_M, toZ(3)],
      [toX(MID_X), toY(11), toZ(9)],
      [toX(MID_X), FLOOR1_M, toZ(2)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'front_smokehouse_door',
      kind: 'door',
      socket: 'sock_smokehouse_front_door',
      at: Object.freeze([toX(50), FLOOR1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'east_woodshed_door',
      kind: 'door',
      socket: 'sock_smokehouse_east_door',
      at: Object.freeze([toX(PLAN_B), FLOOR1_M, toZ(90)]),
    }),
    Object.freeze({
      id: 'guild_sign_sway_control',
      kind: 'control',
      node: MAT_GUILD_SIGN,
      socket: 'sock_smokehouse_guild_sign',
      at: Object.freeze([SIGN_PIVOT[0], toY(28), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'fruitwood_curing_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_smokehouse_curing_station',
      at: Object.freeze([toX(56), toY(12), toZ(86)]),
    }),
    Object.freeze({
      id: 'fruitwood_firebox_light',
      kind: 'light',
      socket: 'sock_smokehouse_firebox_light',
      at: Object.freeze([toX(MID_X), toY(11), toZ(9)]),
    }),
  ]),
});

/**
 * 1. Grounded flush basalt & flagstone plinth (`y = 0..1`, `bufMinY === 0`),
 *    rear firebox pad, east woodshed paving, and front threshold apron.
 */
function buildFoundation(g) {
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 0, PLAN_D + 4, PAL.basaltDeep, MAT_STONE);
  g.box(PLAN_A - 3, 1, PLAN_C - 3, PLAN_B + 3, 1, PLAN_D + 3, PAL.graniteMid, MAT_STONE);
  g.box(PLAN_A, 1, PLAN_C, PLAN_B, 1, PLAN_D, PAL.flagPaving, MAT_STONE);

  g.box(54, 0, 6, 86, 0, PLAN_C, PAL.basaltDeep, MAT_STONE);
  g.box(55, 1, 7, 85, 1, PLAN_C, PAL.graniteMid, MAT_STONE);

  g.box(PLAN_B, 0, 32, 148, 0, 102, PAL.basaltDeep, MAT_STONE);
  g.box(PLAN_B, 1, 33, 147, 1, 101, PAL.darkPaving, MAT_STONE);

  g.box(12, 0, 48, PLAN_A, 0, 84, PAL.basaltDeep, MAT_STONE);
  g.box(13, 1, 49, PLAN_A, 1, 83, PAL.graniteMid, MAT_STONE);

  g.box(34, 0, PLAN_D + 1, 66, 1, PLAN_D + 8, PAL.graniteMid, MAT_STONE);
  g.box(36, 1, PLAN_D + 1, 64, 1, PLAN_D + 7, PAL.graniteLight, MAT_STONE);
  g.box(32, 0, PLAN_D + 1, 34, 4, PLAN_D + 6, PAL.graniteDark, MAT_STONE);
  g.box(66, 0, PLAN_D + 1, 68, 4, PLAN_D + 6, PAL.graniteDark, MAT_STONE);
}

/**
 * Helper: stamp a projecting 1F stepped pilaster on a facade.
 */
function stampPilaster(g, face, u, y0, y1, halfW, stoneCol) {
  if (face === 'front') {
    g.box(u - halfW, y0, PLAN_D + 1, u + halfW, y1, PLAN_D + 2, stoneCol, MAT_STONE);
    g.box(u - halfW - 1, y0, PLAN_D + 1, u + halfW + 1, y0 + 2, PLAN_D + 3, PAL.graniteLight, MAT_STONE);
    g.box(u - halfW - 1, y1 - 1, PLAN_D + 1, u + halfW + 1, y1, PLAN_D + 3, PAL.graniteLight, MAT_STONE);
  } else if (face === 'rear') {
    g.box(u - halfW, y0, PLAN_C - 2, u + halfW, y1, PLAN_C - 1, stoneCol, MAT_STONE);
    g.box(u - halfW - 1, y0, PLAN_C - 3, u + halfW + 1, y0 + 2, PLAN_C - 1, PAL.graniteLight, MAT_STONE);
    g.box(u - halfW - 1, y1 - 1, PLAN_C - 3, u + halfW + 1, y1, PLAN_C - 1, PAL.graniteLight, MAT_STONE);
  } else if (face === 'left') {
    g.box(PLAN_A - 2, y0, u - halfW, PLAN_A - 1, y1, u + halfW, stoneCol, MAT_STONE);
    g.box(PLAN_A - 3, y0, u - halfW - 1, PLAN_A - 1, y0 + 2, u + halfW + 1, PAL.graniteLight, MAT_STONE);
    g.box(PLAN_A - 3, y1 - 1, u - halfW - 1, PLAN_A - 1, y1, u + halfW + 1, PAL.graniteLight, MAT_STONE);
  } else {
    g.box(PLAN_B + 1, y0, u - halfW, PLAN_B + 2, y1, u + halfW, stoneCol, MAT_STONE);
    g.box(PLAN_B + 1, y0, u - halfW - 1, PLAN_B + 3, y0 + 2, u + halfW + 1, PAL.graniteLight, MAT_STONE);
    g.box(PLAN_B + 1, y1 - 1, u - halfW - 1, PLAN_B + 3, y1, u + halfW + 1, PAL.graniteLight, MAT_STONE);
  }
}

/**
 * Helper: stamp a deep-recessed window with solid anchored sill, lintel, shutters,
 * mullion cross, warm nighttime glow backing, and glassPane descriptor.
 */
function stampWindow(g, face, u, v0, v1, halfW, isLouvered, panesRaw) {
  const vm = (v0 + v1) >> 1;
  if (face === 'front' || face === 'rear') {
    const isFront = face === 'front';
    const wZ = isFront ? PLAN_D : PLAN_C;
    const out = isFront ? 1 : -1;
    const zIn = isFront ? wZ - WALL_T : wZ + WALL_T;
    const zMin = Math.min(zIn, wZ + out * 3);
    const zMax = Math.max(zIn, wZ + out * 3);
    const zGlass = wZ + out * 0.5;
    const zBack = isFront ? wZ - 2 : wZ + 2;

    g.box(u - halfW - 2, v0 - 2, zMin, u + halfW + 2, v0, zMax, PAL.graniteLight, MAT_STONE);
    g.box(u - halfW - 2, v1, zMin, u + halfW + 2, v1 + 2, zMax, PAL.oakDark, MAT_WOOD);
    g.box(u - halfW - 2, v0, Math.min(wZ, wZ + out * 2), u - halfW, v1, Math.max(wZ, wZ + out * 2), PAL.oakDark, MAT_WOOD);
    g.box(u + halfW, v0, Math.min(wZ, wZ + out * 2), u + halfW + 2, v1, Math.max(wZ, wZ + out * 2), PAL.oakDark, MAT_WOOD);
    g.box(u - halfW - 5, v0 + 1, Math.min(wZ + out, wZ + out * 2), u - halfW - 3, v1 - 1, Math.max(wZ + out, wZ + out * 2), PAL.shutterGreen, MAT_WOOD);
    g.box(u + halfW + 3, v0 + 1, Math.min(wZ + out, wZ + out * 2), u + halfW + 5, v1 - 1, Math.max(wZ + out, wZ + out * 2), PAL.shutterGreen, MAT_WOOD);

    if (isLouvered) {
      for (let vy = v0 + 2; vy <= v1 - 2; vy += 3) {
        g.box(u - halfW + 1, vy, Math.min(wZ, wZ + out), u + halfW - 1, vy + 1, Math.max(wZ, wZ + out), PAL.walnutRich, MAT_WOOD);
      }
    } else {
      g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, PAL.windowWarm, MAT_LAMP);
      g.box(u, v0, Math.min(wZ, wZ + out), u, v1, Math.max(wZ, wZ + out), PAL.oakDark, MAT_WOOD);
      g.box(u - halfW, vm, Math.min(wZ, wZ + out), u + halfW, vm, Math.max(wZ, wZ + out), PAL.oakDark, MAT_WOOD);
      panesRaw.push({
        gx: u,
        gy: (v0 + v1) * 0.5,
        gz: zGlass,
        rot: [0, 0, 0],
        size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
        tint: 0xffebc2,
      });
    }
  } else {
    const isRight = face === 'right';
    const wX = isRight ? PLAN_B : PLAN_A;
    const out = isRight ? 1 : -1;
    const xIn = isRight ? wX - WALL_T : wX + WALL_T;
    const xMin = Math.min(xIn, wX + out * 3);
    const xMax = Math.max(xIn, wX + out * 3);
    const xGlass = wX + out * 0.5;
    const xBack = isRight ? wX - 2 : wX + 2;

    g.box(xMin, v0 - 2, u - halfW - 2, xMax, v0, u + halfW + 2, PAL.graniteLight, MAT_STONE);
    g.box(xMin, v1, u - halfW - 2, xMax, v1 + 2, u + halfW + 2, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(wX, wX + out * 2), v0, u - halfW - 2, Math.max(wX, wX + out * 2), v1, u - halfW, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(wX, wX + out * 2), v0, u + halfW, Math.max(wX, wX + out * 2), v1, u + halfW + 2, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(wX + out, wX + out * 2), v0 + 1, u - halfW - 5, Math.max(wX + out, wX + out * 2), v1 - 1, u - halfW - 3, PAL.shutterGreen, MAT_WOOD);
    g.box(Math.min(wX + out, wX + out * 2), v0 + 1, u + halfW + 3, Math.max(wX + out, wX + out * 2), v1 - 1, u + halfW + 5, PAL.shutterGreen, MAT_WOOD);

    if (isLouvered) {
      for (let vy = v0 + 2; vy <= v1 - 2; vy += 3) {
        g.box(Math.min(wX, wX + out), vy, u - halfW + 1, Math.max(wX, wX + out), vy + 1, u + halfW - 1, PAL.walnutRich, MAT_WOOD);
      }
    } else {
      g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, PAL.windowWarm, MAT_LAMP);
      g.box(Math.min(wX, wX + out), v0, u, Math.max(wX, wX + out), v1, u, PAL.oakDark, MAT_WOOD);
      g.box(Math.min(wX, wX + out), vm, u - halfW, Math.max(wX, wX + out), vm, u + halfW, PAL.oakDark, MAT_WOOD);
      panesRaw.push({
        gx: xGlass,
        gy: (v0 + v1) * 0.5,
        gz: u,
        rot: [0, Math.PI * 0.5, 0],
        size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
        tint: 0xffebc2,
      });
    }
  }
}

/**
 * 2. Two-story brick & jettied half-timbered shell, continuous walkable 1:2 switchback
 *    staircase, true cleared front & east doorways, interior curing racks & four-sided relief.
 */
function buildMainShellAndInterior(g, isLod1, panesRaw, clothRaw) {
  // 1F Masonry Shell: rubble-stone dado (y=2..11) + red-brick masonry (y=12..37)
  fillPatternBox(g, PLAN_A, 2, PLAN_C, PLAN_B, 11, PLAN_D, rubbleCourse, MAT_STONE);
  fillPatternBox(g, PLAN_A, 12, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, PLAN_D, brickCourse, MAT_STONE);
  // Exterior granite stringcourse & oak bressummer belt beam at 2F jetty (y = 37..40)
  g.box(PLAN_A - 2, 37, PLAN_C - 2, PLAN_B + 2, 37, PLAN_D + 2, PAL.graniteLight, MAT_STONE);
  g.box(PLAN_A - 2, 38, PLAN_C - 2, PLAN_B + 2, 40, PLAN_D + 2, PAL.oakDark, MAT_WOOD);
  // Carve 1F interior cleanly all the way up to FLOOR2_SLAB - 1 (y = 2..37)
  g.clearBox(PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Jettied (+1v) warm-plaster shell (y = 41..PLATE) and carve 2F interior cleanly from FLOOR2_TOP (y=40)
  g.box(PLAN_A - 1, 41, PLAN_C - 1, PLAN_B + 1, PLATE, PLAN_D + 1, PAL.warmPlaster, MAT_STONE);
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F oak loft deck (y = 38..39, standing surface FLOOR2_TOP = 40 -> 3.20m)
  g.box(PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, PLAN_D - WALL_T, PAL.oakBeam, MAT_WOOD);
  for (let gx = 68; gx <= PLAN_B - WALL_T - 2; gx += 4) {
    g.box(gx, FLOOR2_SLAB + 1, PLAN_C + WALL_T + 2, gx, FLOOR2_SLAB + 1, PLAN_D - WALL_T - 2, PAL.oakDark, MAT_WOOD);
  }

  // Interior brick partition wall between 1F Prep Room & Curing Chamber with wide clear archway
  fillPatternBox(g, 64, 2, PLAN_C + WALL_T, 66, FLOOR2_SLAB - 1, PLAN_D - WALL_T, brickCourse, MAT_STONE);
  g.clearBox(63, 2, 62, 67, 33, 96);

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK STAIRCASE (NW corner, x=23..50, z=27..76)
  g.clearBox(23, FLOOR2_SLAB - 1, 27, 50, PLATE - 1, 76);

  // Flight 1: ascends North along West wall (x=23..35, width 1.04m, z=76..39, 19 steps: y=2..20)
  for (let s = 0; s < 19; s += 1) {
    const sy = 2 + s;
    const zHi = 76 - s * 2;
    const zLo = zHi - 1;
    if (sy > 2) {
      g.box(23, 2, zLo, 35, sy - 1, zHi, PAL.graniteDark, MAT_STONE);
    }
    g.box(23, sy, zLo, 35, sy, zHi, PAL.oakHoney, MAT_WOOD);
  }
  // North Mid-Landing (x=23..50, z=27..38, depth 0.96m, top at y=20 -> standing y=21)
  g.box(23, 2, 27, 50, 19, 38, PAL.graniteDark, MAT_STONE);
  g.box(23, 20, 27, 50, 20, 38, PAL.oakHoney, MAT_WOOD);

  // Flight 2: ascends South alongside Flight 1 (x=38..50, width 1.04m, z=39..76, 19 steps: y=21..39 -> flush with 2F at z=77)
  for (let s = 0; s < 19; s += 1) {
    const sy = 21 + s;
    const zLo = 39 + s * 2;
    const zHi = zLo + 1;
    g.box(38, 2, zLo, 50, sy - 1, zHi, PAL.graniteDark, MAT_STONE);
    g.box(38, sy, zLo, 50, sy, zHi, PAL.oakHoney, MAT_WOOD);
  }
  // Protective 2F oak balustrade around stairwell (leaving Flight 2 exit x=38..50, z=77 wide open)
  g.box(51, FLOOR2_TOP, 27, 52, FLOOR2_TOP + 10, 77, PAL.oakDark, MAT_WOOD);
  g.box(23, FLOOR2_TOP, 77, 37, FLOOR2_TOP + 10, 78, PAL.oakDark, MAT_WOOD);

  // 1F Salting Prep Room Furnishings (clear of front door & stair foot)
  g.box(54, 2, 82, 61, 10, 95, PAL.oakBeam, MAT_WOOD);
  g.box(53, 11, 81, 62, 12, 96, PAL.oakHoney, MAT_WOOD);
  g.box(24, 2, 88, 34, 11, 100, PAL.graniteMid, MAT_STONE);
  g.clearBox(26, 5, 90, 32, 11, 98);

  // 1F & 2F Fruitwood Curing Racks hung with amber-smoked hams & sausages
  for (const rz of [54, 70]) {
    g.box(74, 2, rz, 75, 33, rz + 1, PAL.oakDark, MAT_WOOD);
    g.box(112, 2, rz, 113, 33, rz + 1, PAL.oakDark, MAT_WOOD);
    g.box(74, 32, rz, 113, 33, rz + 1, PAL.castIron, MAT_METAL);

    g.box(62, FLOOR2_TOP, rz, 63, 72, rz + 1, PAL.oakDark, MAT_WOOD);
    g.box(110, FLOOR2_TOP, rz, 111, 72, rz + 1, PAL.oakDark, MAT_WOOD);
    g.box(62, 62, rz, 111, 63, rz + 1, PAL.castIron, MAT_METAL);
    g.box(62, 71, rz, 111, 72, rz + 1, PAL.castIron, MAT_METAL);

    const meatStep = isLod1 ? 10 : 6;
    for (let mx = 80; mx <= 106; mx += meatStep) {
      g.box(mx, 28, rz, mx, 31, rz, PAL.wroughtIron, MAT_METAL);
      g.box(mx - 1, 22, rz - 1, mx + 1, 27, rz + 1, mx % 12 === 0 ? PAL.hamGlaze : PAL.hamAmber, MAT_WOOD);
      g.box(mx, 58, rz, mx, 61, rz, PAL.wroughtIron, MAT_METAL);
      g.box(mx - 1, 52, rz, mx + 1, 57, rz + 1, PAL.sausageRed, MAT_WOOD);
    }
  }

  // Interior warm nighttime brass wall lanterns anchored firmly into solid walls (1F & 2F)
  for (const [lx, ly, lz] of [
    [24, 26, 105],
    [62, 26, 105],
    [117, 26, 56],
    [117, 62, 56],
    [54, 62, 105],
  ]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.brassBright, MAT_METAL);
    g.box(lx, ly - 1, lz, lx, ly + 1, lz, PAL.lanternGlow, MAT_LAMP);
  }

  // Four-Sided Relief: Water-table plinth, pilasters, dentils & 2F half-timbering
  for (const [face, wZ, out] of [['front', PLAN_D, 1], ['rear', PLAN_C, -1]]) {
    const z1 = wZ + out;
    const z2 = wZ + out * 2;
    const z3 = wZ + out * 3;
    const zLo = Math.min(z1, z2);
    const zHi = Math.max(z1, z2);
    const zLo3 = Math.min(z1, z3);
    const zHi3 = Math.max(z1, z3);

    fillPatternBox(g, PLAN_A - 1, 2, zLo, PLAN_B + 1, 10, zHi, rubbleCourse, MAT_STONE);
    g.box(PLAN_A - 1, 11, zLo3, PLAN_B + 1, 12, zHi3, PAL.graniteLight, MAT_STONE);
    for (let du = PLAN_A + 4; du <= PLAN_B - 4; du += 4) {
      g.box(du, 34, zLo, du + 1, 36, zHi, PAL.kilnBrickDark, MAT_STONE);
    }
    stampPilaster(g, face, PLAN_A + 2, 2, 36, 2, PAL.graniteMid);
    stampPilaster(g, face, PLAN_B - 2, 2, 36, 2, PAL.graniteMid);
    for (const mp of face === 'front' ? [74] : [50, 90]) {
      stampPilaster(g, face, mp, 2, 36, 2, PAL.kilnBrickDark);
    }
    g.box(PLAN_A - 2, 40, zLo, PLAN_B + 2, 41, zHi, PAL.oakDark, MAT_WOOD);
    g.box(PLAN_A - 2, 56, zLo, PLAN_B + 2, 57, zHi, PAL.oakBeam, MAT_WOOD);
    g.box(PLAN_A - 2, PLATE - 1, zLo3, PLAN_B + 2, PLATE, zHi3, PAL.oakDark, MAT_WOOD);

    const bays = 5;
    const span = PLAN_B - PLAN_A - 4;
    for (let i = 0; i <= bays; i += 1) {
      const pu = Math.round(PLAN_A + 2 + (span * i) / bays);
      g.box(pu - 1, 40, zLo, pu + 1, PLATE, zHi, PAL.oakDark, MAT_WOOD);
      g.box(pu - 1, 35, zLo, pu + 1, 39, zHi, PAL.walnutRich, MAT_WOOD);
      if (i < bays) {
        const nextU = Math.round(PLAN_A + 2 + (span * (i + 1)) / bays);
        const midU = (pu + nextU) >> 1;
        for (let k = 0; k < 6; k += 1) {
          const bu1 = Math.min(midU, pu + 2 + k);
          const bu2 = Math.max(midU, nextU - 2 - k);
          g.box(bu1, 42 + k * 2, zLo, bu1 + 1, 43 + k * 2, zHi, PAL.oakBeam, MAT_WOOD);
          g.box(bu2 - 1, 42 + k * 2, zLo, bu2, 43 + k * 2, zHi, PAL.oakBeam, MAT_WOOD);
        }
      }
    }
  }

  for (const [face, wX, out] of [['left', PLAN_A, -1], ['right', PLAN_B, 1]]) {
    const x1 = wX + out;
    const x2 = wX + out * 2;
    const x3 = wX + out * 3;
    const xLo = Math.min(x1, x2);
    const xHi = Math.max(x1, x2);
    const xLo3 = Math.min(x1, x3);
    const xHi3 = Math.max(x1, x3);

    fillPatternBox(g, xLo, 2, PLAN_C - 1, xHi, 10, PLAN_D + 1, rubbleCourse, MAT_STONE);
    g.box(xLo3, 11, PLAN_C - 1, xHi3, 12, PLAN_D + 1, PAL.graniteLight, MAT_STONE);
    for (let du = PLAN_C + 4; du <= PLAN_D - 4; du += 4) {
      g.box(xLo, 34, du, xHi, 36, du + 1, PAL.kilnBrickDark, MAT_STONE);
    }
    stampPilaster(g, face, PLAN_C + 2, 2, 36, 2, PAL.graniteMid);
    stampPilaster(g, face, PLAN_D - 2, 2, 36, 2, PAL.graniteMid);
    stampPilaster(g, face, MID_Z, 2, 36, 2, PAL.kilnBrickDark);

    g.box(xLo, 40, PLAN_C - 2, xHi, 41, PLAN_D + 2, PAL.oakDark, MAT_WOOD);
    g.box(xLo, 56, PLAN_C - 2, xHi, 57, PLAN_D + 2, PAL.oakBeam, MAT_WOOD);
    g.box(xLo3, PLATE - 1, PLAN_C - 2, xHi3, PLATE, PLAN_D + 2, PAL.oakDark, MAT_WOOD);

    const bays = 4;
    const span = PLAN_D - PLAN_C - 4;
    for (let i = 0; i <= bays; i += 1) {
      const pu = Math.round(PLAN_C + 2 + (span * i) / bays);
      g.box(xLo, 40, pu - 1, xHi, PLATE, pu + 1, PAL.oakDark, MAT_WOOD);
      g.box(xLo, 35, pu - 1, xHi, 39, pu + 1, PAL.walnutRich, MAT_WOOD);
      if (i < bays) {
        const nextU = Math.round(PLAN_C + 2 + (span * (i + 1)) / bays);
        const midU = (pu + nextU) >> 1;
        for (let k = 0; k < 6; k += 1) {
          const bu1 = Math.min(midU, pu + 2 + k);
          const bu2 = Math.max(midU, nextU - 2 - k);
          g.box(xLo, 42 + k * 2, bu1, xHi, 43 + k * 2, bu1 + 1, PAL.oakBeam, MAT_WOOD);
          g.box(xLo, 42 + k * 2, bu2 - 1, xHi, 43 + k * 2, bu2, PAL.oakBeam, MAT_WOOD);
        }
      }
    }
  }

  // TRUE CLEARED FRONT MAIN ARCHED DOORWAY (x=38..62, y=2..33, arch crown to y=36)
  const doorCx = 50;
  const doorR = 12;
  const doorSpring = 24;
  for (let dx = -doorR; dx <= doorR; dx += 1) {
    const archTop = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clearBox(doorCx + dx, 2, PLAN_D - 4, doorCx + dx, archTop, PLAN_D + 4);
  }
  for (let dx = -(doorR + 3); dx <= doorR + 3; dx += 1) {
    const rOut = Math.sqrt(Math.max(0, (doorR + 3) * (doorR + 3) - dx * dx));
    const rIn = Math.abs(dx) <= doorR ? Math.sqrt(Math.max(0, doorR * doorR - dx * dx)) : 0;
    const yLo = doorSpring + Math.floor(rIn) + 1;
    const yHi = doorSpring + Math.floor(rOut);
    if (yHi >= yLo) {
      const col = Math.abs(dx) <= 2 ? PAL.graniteLight : (dx % 2 === 0 ? PAL.kilnBrickDark : PAL.brickMortar);
      g.box(doorCx + dx, yLo, PLAN_D, doorCx + dx, yHi, PLAN_D + 3, col, MAT_STONE);
    }
  }
  // Projecting timber porch hood & terracotta pent roof over front doorway
  g.box(34, 37, PLAN_D + 1, 66, 39, PLAN_D + 10, PAL.oakDark, MAT_WOOD);
  for (let s = 0; s < 4; s += 1) {
    fillPatternBox(g, 33, 40 + s, PLAN_D + 1 + s * 2, 67, 40 + s, PLAN_D + 11 - s, tileRoof, MAT_STONE);
  }
  clothRaw.push({
    gx: doorCx,
    gy: 35,
    gz: PLAN_D + 10.2,
    rot: [0, 0, 0],
    size: [+(28 * VS).toFixed(4), +(6 * VS).toFixed(4)],
    tint: 0x8f3424,
    pin: 'top',
    amplitude: 0.045,
  });

  // TRUE CLEARED EAST SIDE WOODSHED SERVICE DOORWAY (z=80..100, y=2..32)
  g.clearBox(PLAN_B - 4, 2, 80, PLAN_B + 4, 32, 100);
  g.box(PLAN_B - 1, 2, 78, PLAN_B + 2, 33, 79, PAL.graniteMid, MAT_STONE);
  g.box(PLAN_B - 1, 2, 101, PLAN_B + 2, 33, 102, PAL.graniteMid, MAT_STONE);
  g.box(PLAN_B - 1, 33, 77, PLAN_B + 3, 35, 103, PAL.oakDark, MAT_WOOD);

  // Exterior brass wall lanterns flanking front & east doorways
  for (const [lx, ly, lz] of [[35, 28, PLAN_D + 3], [65, 28, PLAN_D + 3], [PLAN_B + 3, 28, 78]]) {
    g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.brassBright, MAT_METAL);
    g.box(lx, ly - 1, lz, lx, ly + 1, lz, PAL.lanternGlow, MAT_LAMP);
  }

  // Wrought-iron bracket + attached named swinging cured-ham guild signboard (`smokehouse_ham_guild_sign`)
  g.box(95, 36, PLAN_D + 1, 97, 38, PLAN_D + 13, PAL.castIron, MAT_METAL);
  g.box(95, 28, PLAN_D + 1, 97, 36, PLAN_D + 3, PAL.castIron, MAT_METAL);
  g.box(95, 34, PLAN_D + 6, 97, 35, PLAN_D + 7, PAL.castIron, MAT_GUILD_SIGN);
  g.box(95, 34, PLAN_D + 10, 97, 35, PLAN_D + 11, PAL.castIron, MAT_GUILD_SIGN);
  g.box(95, 25, PLAN_D + 5, 97, 33, PLAN_D + 12, PAL.oakBeam, MAT_GUILD_SIGN);
  g.box(94, 27, PLAN_D + 6, 98, 31, PLAN_D + 11, PAL.hamGlaze, MAT_GUILD_SIGN);
  g.box(94, 29, PLAN_D + 10, 98, 30, PLAN_D + 12, PAL.brassBright, MAT_GUILD_SIGN);

  // Hanging Front Guild Banners anchored to solid oak crossbars
  g.box(24, 62, PLAN_D + 1, 33, 63, PLAN_D + 4, PAL.oakDark, MAT_WOOD);
  g.box(107, 62, PLAN_D + 1, 116, 63, PLAN_D + 4, PAL.oakDark, MAT_WOOD);
  clothRaw.push({
    gx: 28.5,
    gy: 54,
    gz: PLAN_D + 3.5,
    rot: [0, 0, 0],
    size: [+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)],
    tint: 0x7c2e20,
    pin: 'top',
    amplitude: 0.055,
  });
  clothRaw.push({
    gx: 111.5,
    gy: 54,
    gz: PLAN_D + 3.5,
    rot: [0, 0, 0],
    size: [+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)],
    tint: 0xc29340,
    pin: 'top',
    amplitude: 0.055,
  });

  // West Wall Spice-Drying Rack & Hanging Herb Hood (grounded on West stone apron y=2)
  g.box(PLAN_A - 7, 35, 50, PLAN_A - 1, 37, 82, PAL.oakDark, MAT_WOOD);
  for (let s = 0; s < 4; s += 1) {
    fillPatternBox(g, PLAN_A - 8 + s * 2, 38 + s, 49, PLAN_A - 1, 38 + s, 83, tileRoof, MAT_STONE);
  }
  g.box(PLAN_A - 6, 2, 52, PLAN_A - 4, 35, 54, PAL.oakDark, MAT_WOOD);
  g.box(PLAN_A - 6, 2, 78, PLAN_A - 4, 35, 80, PAL.oakDark, MAT_WOOD);
  g.box(PLAN_A - 6, 14, 52, PLAN_A - 2, 16, 80, PAL.oakBeam, MAT_WOOD);
  g.box(PLAN_A - 5, 32, 54, PLAN_A - 4, 33, 78, PAL.castIron, MAT_METAL);
  for (let hz = 58; hz <= 74; hz += 5) {
    g.box(PLAN_A - 5, 29, hz, PLAN_A - 4, 32, hz, PAL.wroughtIron, MAT_METAL);
    g.box(PLAN_A - 5, 22, hz - 1, PLAN_A - 3, 28, hz + 1, PAL.hamAmber, MAT_WOOD);
  }

  // Four-Sided Windows (with warm interior glow backing + glassPanes)
  stampWindow(g, 'front', 96, 14, 24, 5, false, panesRaw);
  stampWindow(g, 'front', 44, 46, 62, 5, false, panesRaw);
  stampWindow(g, 'front', 70, 46, 62, 6, true, panesRaw);
  stampWindow(g, 'front', 96, 46, 62, 5, false, panesRaw);

  stampWindow(g, 'rear', 40, 14, 27, 5, false, panesRaw);
  stampWindow(g, 'rear', 100, 14, 27, 5, false, panesRaw);
  stampWindow(g, 'rear', 42, 46, 62, 5, false, panesRaw);
  stampWindow(g, 'rear', 98, 46, 62, 5, false, panesRaw);

  stampWindow(g, 'left', 40, 14, 27, 5, false, panesRaw);
  stampWindow(g, 'left', 92, 14, 27, 5, false, panesRaw);
  stampWindow(g, 'left', 44, 46, 62, 5, true, panesRaw);
  stampWindow(g, 'left', 88, 46, 62, 5, false, panesRaw);

  stampWindow(g, 'right', 48, 14, 27, 5, false, panesRaw);
  stampWindow(g, 'right', 44, 46, 62, 5, false, panesRaw);
  stampWindow(g, 'right', 88, 46, 62, 5, true, panesRaw);

  // West banner anchored to solid oak crossbar
  g.box(PLAN_A - 4, 62, 62, PLAN_A - 1, 63, 70, PAL.oakDark, MAT_WOOD);
  clothRaw.push({
    gx: PLAN_A - 3.5,
    gy: 54,
    gz: 66,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(7 * VS).toFixed(4), +(15 * VS).toFixed(4)],
    tint: 0x7c2e20,
    pin: 'top',
    amplitude: 0.05,
  });
}

/**
 * 3. External Rear Fruitwood Smoldering Firebox + True Unobstructed Masonry Smoke Flue
 *    rising cleanly to the open chimney mouth (`y = 148`) with nighttime ember glow.
 */
function buildFireboxAndUnobstructedFlue(g) {
  fillPatternBox(g, 56, 2, 8, 84, 32, 24, brickCourse, MAT_STONE);
  for (let h = 0; h < 6; h += 1) {
    g.box(55, 33 + h, 8 + h * 2, 85, 33 + h, 24, PAL.slateBlue, MAT_STONE);
  }
  g.clearBox(61, 6, 11, 79, 24, 23);
  g.box(63, 5, 12, 77, 6, 22, PAL.emberGlow, MAT_LAMP);
  g.clearBox(64, 6, 7, 76, 20, 11);
  g.box(63, 6, 8, 64, 21, 9, PAL.castIron, MAT_METAL);
  g.box(76, 6, 8, 77, 21, 9, PAL.castIron, MAT_METAL);
  g.box(63, 20, 8, 77, 22, 9, PAL.castIron, MAT_METAL);
  for (let gx = 66; gx <= 74; gx += 3) {
    g.box(gx, 6, 8, gx, 19, 8, PAL.wroughtIron, MAT_METAL);
  }

  const cX0 = FLUE_X0 - 3;
  const cX1 = FLUE_X1 + 3;
  const cZ0 = FLUE_Z0 - 3;
  const cZ1 = FLUE_Z1 + 3;
  fillPatternBox(g, cX0, 2, cZ0, cX1, CHIMNEY_TOP_Y, cZ1, brickCourse, MAT_STONE);

  for (const cy of [122, 134, 145]) {
    g.box(cX0 - 1, cy, cZ0 - 1, cX1 + 1, cy + 1, cZ1 + 1, PAL.graniteLight, MAT_STONE);
  }
  g.box(cX0 - 2, CHIMNEY_TOP_Y - 1, cZ0 - 2, cX1 + 2, CHIMNEY_TOP_Y, cZ1 + 2, PAL.graniteMid, MAT_STONE);

  for (const [px, pz] of [[cX0, cZ0], [cX1, cZ0], [cX0, cZ1], [cX1, cZ1]]) {
    g.box(px, CHIMNEY_TOP_Y + 1, pz, px, CHIMNEY_TOP_Y + 5, pz, PAL.castIron, MAT_METAL);
  }
  g.box(cX0 - 2, CHIMNEY_TOP_Y + 6, cZ0 - 2, cX1 + 2, CHIMNEY_TOP_Y + 7, cZ1 + 2, PAL.slateCharcoal, MAT_STONE);

  g.box(FLUE_X0, 5, FLUE_Z1 + 1, FLUE_X1, 6, FLUE_Z1 + 3, PAL.emberGlow, MAT_LAMP);

  // TRUE UNOBSTRUCTED SMOKE DUCT + VERTICAL FLUE SHAFT
  g.clearBox(FLUE_X0, 7, 16, FLUE_X1, 17, FLUE_Z1);
  g.clearBox(FLUE_X0 + 1, 8, FLUE_Z1, FLUE_X1 - 1, 16, FLUE_Z1 + 4);
  g.clearBox(FLUE_X0 + 1, 48, FLUE_Z1, FLUE_X1 - 1, 56, FLUE_Z1 + 4);
  g.clearBox(FLUE_X0, 6, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 4, FLUE_Z1);
}

/**
 * 4. Steep-Pitched Terracotta Gable Roof, Timber Bargeboards, and
 *    Central Louvered Smoke Cupola Pavilion.
 */
function buildRoofAndLouveredCupola(g) {
  const roofBaseY = PLATE;
  const ridgeZ = MID_Z;
  const halfDepth = (PLAN_D - PLAN_C) >> 1;
  const overhangX = 4;
  const overhangZ = 5;
  const roofH = 38;

  for (let h = 0; h <= roofH; h += 1) {
    const spanZ = Math.max(0, Math.round((halfDepth + overhangZ) * (1 - h / roofH)));
    const z0 = ridgeZ - spanZ;
    const z1 = ridgeZ + spanZ;
    const ry = roofBaseY + h;
    fillPatternBox(g, PLAN_A - overhangX, ry, z0, PLAN_B + overhangX, ry, z0 + 3, tileRoof, MAT_STONE);
    fillPatternBox(g, PLAN_A - overhangX, ry, z1 - 3, PLAN_B + overhangX, ry, z1, tileRoof, MAT_STONE);
    if (spanZ > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 1, ry, z1 - 3, PAL.warmPlaster, MAT_STONE);
      g.box(PLAN_B - 1, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.warmPlaster, MAT_STONE);
      g.box(PLAN_A - overhangX, ry, z0, PLAN_A - overhangX + 2, ry, z0 + 2, PAL.oakDark, MAT_WOOD);
      g.box(PLAN_A - overhangX, ry, z1 - 2, PLAN_A - overhangX + 2, ry, z1, PAL.oakDark, MAT_WOOD);
      g.box(PLAN_B + overhangX - 2, ry, z0, PLAN_B + overhangX, ry, z0 + 2, PAL.oakDark, MAT_WOOD);
      g.box(PLAN_B + overhangX - 2, ry, z1 - 2, PLAN_B + overhangX, ry, z1, PAL.oakDark, MAT_WOOD);
    }
  }
  g.box(PLAN_A - overhangX, roofBaseY + roofH, ridgeZ - 2, PLAN_B + overhangX, roofBaseY + roofH + 2, ridgeZ + 2, PAL.slateCharcoal, MAT_STONE);

  const cX0 = 58;
  const cX1 = 82;
  const cZ0 = 54;
  const cZ1 = 78;
  g.box(cX0, 106, cZ0, cX1, 113, cZ1, PAL.oakDark, MAT_WOOD);
  g.clearBox(cX0 + 3, 106, cZ0 + 3, cX1 - 3, 128, cZ1 - 3);
  for (const [px, pz] of [[cX0, cZ0], [cX1 - 2, cZ0], [cX0, cZ1 - 2], [cX1 - 2, cZ1 - 2]]) {
    g.box(px, 113, pz, px + 2, 128, pz + 2, PAL.oakDark, MAT_WOOD);
  }
  for (let ly = 115; ly <= 125; ly += 3) {
    g.box(cX0 + 2, ly, cZ0, cX1 - 2, ly + 1, cZ0 + 1, PAL.oakBeam, MAT_WOOD);
    g.box(cX0 + 2, ly, cZ1 - 1, cX1 - 2, ly + 1, cZ1, PAL.oakBeam, MAT_WOOD);
    g.box(cX0, ly, cZ0 + 2, cX0 + 1, ly + 1, cZ1 - 2, PAL.oakBeam, MAT_WOOD);
    g.box(cX1 - 1, ly, cZ0 + 2, cX1, ly + 1, cZ1 - 2, PAL.oakBeam, MAT_WOOD);
  }
  for (let h = 0; h <= 8; h += 1) {
    const ins = Math.floor(h * 1.4);
    const rx0 = cX0 - 2 + ins;
    const rx1 = cX1 + 2 - ins;
    const rz0 = cZ0 - 2 + ins;
    const rz1 = cZ1 + 2 - ins;
    if (rx0 > rx1 || rz0 > rz1) break;
    g.box(rx0, 128 + h, rz0, rx1, 128 + h, rz1, PAL.slateBlue, MAT_STONE);
  }
  g.box(MID_X - 1, 137, MID_Z - 1, MID_X + 1, 142, MID_Z + 1, PAL.wroughtIron, MAT_METAL);
}

/**
 * 5. Cantilevered East Applewood Woodshed, Stacked Fruitwood Cordwood Logs,
 *    and Outdoor Iron-Hooped Brine Barrels (leaving East service door at z=80..100 clear).
 */
function buildEastFruitwoodShed(g, isLod1, clothRaw) {
  const sX0 = PLAN_B + 1;
  const sX1 = 146;
  const sZ0 = 34;
  const sZ1 = 100;

  for (const pz of [36, 66, 96]) {
    g.box(sX1 - 2, 2, pz, sX1, 39, pz + 2, PAL.oakDark, MAT_WOOD);
    g.box(sX1 - 2, 33, pz - 2, sX1, 36, pz + 4, PAL.walnutRich, MAT_WOOD);
  }
  g.box(sX1 - 2, 37, sZ0, sX1, 40, sZ1, PAL.oakDark, MAT_WOOD);

  for (let dx = 0; dx <= sX1 - sX0 + 2; dx += 1) {
    const ry = 50 - Math.floor(dx * 0.45);
    fillPatternBox(g, sX0 + dx, ry, sZ0 - 1, sX0 + dx, ry + 2, sZ1 + 1, tileRoof, MAT_STONE);
  }

  const logStepY = isLod1 ? 4 : 3;
  const logStepZ = isLod1 ? 5 : 4;
  g.box(126, 2, 40, 141, 3, 72, PAL.oakDark, MAT_WOOD);
  for (let ly = 4; ly <= 24; ly += logStepY) {
    for (let lz = 41; lz <= 69; lz += logStepZ) {
      const col = ((ly + lz) % 2 === 0) ? PAL.appleBark : PAL.walnutRich;
      const endCol = ((ly + lz) % 3 === 0) ? PAL.appleEndgrain : PAL.logEndgrain;
      g.box(126, ly, lz, 139, ly + 2, lz + 2, col, MAT_WOOD);
      g.box(140, ly, lz, 140, ly + 2, lz + 2, endCol, MAT_WOOD);
    }
  }

  for (const bx of [129, 138]) {
    g.box(bx - 2, 2, 73, bx + 2, 12, 77, PAL.oakBeam, MAT_WOOD);
    g.box(bx - 2, 4, 73, bx + 2, 5, 77, PAL.castIron, MAT_METAL);
    g.box(bx - 2, 9, 73, bx + 2, 10, 77, PAL.castIron, MAT_METAL);
  }

  clothRaw.push({
    gx: sX1 + 0.8,
    gy: 34,
    gz: 67,
    rot: [0, Math.PI * 0.5, 0],
    size: [+(42 * VS).toFixed(4), +(7 * VS).toFixed(4)],
    tint: 0xb39262,
    pin: 'top',
    amplitude: 0.04,
  });
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildMainShellAndInterior(g, isLod1, panesRaw, clothRaw);
  buildRoofAndLouveredCupola(g);
  buildEastFruitwoodShed(g, isLod1, clothRaw);
  buildFireboxAndUnobstructedFlue(g);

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
        tint: p.tint ?? 0xffebc2,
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
        amplitude: cp.amplitude ?? 0.05,
        frequency: 1.35,
        phase: +(idx * 0.85).toFixed(2),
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
  handle.paletteAccentHex = shadeColorHex(PAL.hamGlaze, 1.0);

  return handle;
}
