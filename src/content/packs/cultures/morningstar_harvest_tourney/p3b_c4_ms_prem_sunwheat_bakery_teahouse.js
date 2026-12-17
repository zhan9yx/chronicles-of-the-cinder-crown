/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p3b_c4_ms_prem_sunwheat_bakery_teahouse.js
 * Phase 3 Wave P3B22 Seat 2 (`neon03`):
 * `c4_ms_prem_sunwheat_bakery_teahouse` (阳麦烘焙茶屋 / Sunwheat Bakery & Teahouse)
 *
 * Preserves the Morningstar Harvest Tourney warm sunwheat-gold plaster & oak half-timbered
 * bakery and teahouse silhouette, East kiln-brick bread oven with continuous unobstructed
 * vertical chimney flue, terracotta tile gable roof with 3 attic dormers, outdoor tea terrace
 * with striped gold-and-cream awnings, 2F street-facing flower-box balcony, pastry counters,
 * and swinging wheat-and-pretzel guild signboard (`sunwheat_pretzel_guild_sign`), while fixing
 * `levels_disconnected` with a continuous 1:2 switchback oak staircase, carving all street,
 * rear, and 2F balcony doorways cleanly via `g.clearBox`, and adding warm nighttime oven embers,
 * showcase window glow, and brass cafe lanterns.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_ms_prem_sunwheat_bakery_teahouse';

const VS = 0.08;
const W = 160;
const H = 148;
const D = 136;

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

// Main 2-story bakery & teahouse footprint (x=20..132, z=20..104)
const PLAN_A = 20;
const PLAN_B = 132;
const PLAN_C = 20;
const PLAN_D = 104;
const MID_X = 76;
const MID_Z = 62;
const WALL_T = 3;

const FLOOR1_TOP = 2;
const FLOOR2_SLAB = 38;
const FLOOR2_TOP = 40;
const PLATE = 76;

const FLUE_X0 = 136;
const FLUE_X1 = 140;
const FLUE_Z0 = 56;
const FLUE_Z1 = 60;
const CHIMNEY_TOP_Y = 136;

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
const MAT_PRETZEL_SIGN = 'sunwheat_pretzel_guild_sign';

const PAL = Object.freeze({
  plinthDeep: 0x5c554c,
  limestoneDark: 0xb8ad98,
  limestoneMid: 0xd4cab5,
  limestoneLight: 0xe6decb,
  sunwheatPlasterA: 0xe8cf8e,
  sunwheatPlasterB: 0xdec078,
  oakDark: 0x4f321c,
  oakBeam: 0x734a2b,
  oakHoney: 0xa87544,
  brickA: 0x9e432b,
  brickB: 0x873521,
  brickDark: 0x6b2818,
  terracottaA: 0xa84b30,
  terracottaB: 0x8f3c25,
  slateRidge: 0x3b404a,
  shutterSage: 0x4b7054,
  forgedIron: 0x292d34,
  brassGold: 0xdeb042,
  awningGold: 0xd99e36,
  awningCream: 0xf2ead7,
  breadCrust: 0xc47e35,
  wheatGold: 0xebd06a,
  flourSack: 0xeae2cf,
  foliageLeaf: 0x3e7545,
  bloomCoral: 0xd95f52,
  lanternGlow: 0xffe59e,
  windowWarm: 0xffd98a,
  emberGlow: 0xff7b24,
});

function brickCourse(x, y, z) {
  const band = (Math.floor(y / 4) + ((x + z) >> 3)) % 3;
  if (band === 0) return PAL.brickA;
  if (band === 1) return PAL.brickB;
  return PAL.brickDark;
}

function limestoneCourse(x, y, z) {
  const h = ((x >> 2) + (y >> 2) + (z >> 2)) % 3;
  if (h === 0) return PAL.limestoneLight;
  if (h === 1) return PAL.limestoneMid;
  return PAL.limestoneDark;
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
  shortName: 'sunwheat_bakery_teahouse',
  name: '阳麦烘焙茶屋',
  nameEn: 'Sunwheat Bakery & Teahouse',
  polityId: 'kingdom_morningstar',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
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
      id: 'sunwheat_main_street_door',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_flour_delivery_door',
      side: 'rear',
      x: toX(106),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_teahouse_balcony_door',
      side: 'front',
      floor: 1,
      x: toX(MID_X),
      y: FLOOR2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(19 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'nw_bakery_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(73), y: FLOOR1_M, z: toZ(44) }),
      exitLocal: Object.freeze({ x: toX(73), y: FLOOR2_M, z: toZ(29) }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'east_bread_oven_flue',
      unobstructed: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(FLUE_X0), y: toY(6), z: toZ(FLUE_Z0) }),
        max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIMNEY_TOP_Y), z: toZ(FLUE_Z1) }),
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sunwheat_bakery_shopfloor',
      name: '一层麦香面包展柜与石烤炉厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(23), y: FLOOR1_M, z: toZ(23) }),
        max: Object.freeze({ x: toX(129), y: FLOOR2_M, z: toZ(101) }),
      }),
    }),
    Object.freeze({
      id: 'streetview_teahouse_parlor',
      name: '二层临街雅座茶厅与面粉储藏阁',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(23), y: FLOOR2_M, z: toZ(23) }),
        max: Object.freeze({ x: toX(129), y: toY(PLATE), z: toZ(101) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'pastry_display_counter', role: 'counter', x: toX(44), y: FLOOR1_M, z: toZ(80) }),
    Object.freeze({ id: 'kiln_bread_oven', role: 'workbench', x: toX(124), y: FLOOR1_M, z: toZ(58) }),
    Object.freeze({ id: 'teahouse_parlor_tables', role: 'dining', x: toX(98), y: FLOOR2_M, z: toZ(74) }),
  ]),
});

const SIGN_PIVOT = Object.freeze([toX(110), toY(35), toZ(PLAN_D + 2)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_PRETZEL_SIGN,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: SIGN_PIVOT,
    amplitude: 0.085,
    speed: 1.12,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_sunwheat_main_door',
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D + 14)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D - 10)],
    ),
    makeSocket(
      'sock_sunwheat_pretzel_sign',
      [toX(110), FLOOR1_M, toZ(PLAN_D + 10)],
      [toX(110), toY(28), toZ(PLAN_D + 2)],
      [toX(110), FLOOR1_M, toZ(PLAN_D + 12)],
      MAT_PRETZEL_SIGN,
    ),
    makeSocket(
      'sock_sunwheat_pastry_counter',
      [toX(56), FLOOR1_M, toZ(80)],
      [toX(44), toY(11), toZ(80)],
      [toX(58), FLOOR1_M, toZ(80)],
    ),
    makeSocket(
      'sock_sunwheat_baking_oven',
      [toX(118), FLOOR1_M, toZ(58)],
      [toX(126), toY(11), toZ(58)],
      [toX(116), FLOOR1_M, toZ(58)],
    ),
    makeSocket(
      'sock_sunwheat_oven_hearth',
      [toX(118), FLOOR1_M, toZ(58)],
      [toX(128), toY(9), toZ(58)],
      [toX(116), FLOOR1_M, toZ(58)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sunwheat_main_street_door',
      kind: 'door',
      socket: 'sock_sunwheat_main_door',
      at: Object.freeze([toX(MID_X), FLOOR1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'sunwheat_pretzel_sign_ctrl',
      kind: 'control',
      node: MAT_PRETZEL_SIGN,
      socket: 'sock_sunwheat_pretzel_sign',
      at: Object.freeze([SIGN_PIVOT[0], toY(28), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'bakery_pastry_counter',
      kind: 'counter',
      socket: 'sock_sunwheat_pastry_counter',
      at: Object.freeze([toX(44), toY(11), toZ(80)]),
    }),
    Object.freeze({
      id: 'bread_oven_baking_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_sunwheat_baking_oven',
      at: Object.freeze([toX(126), toY(11), toZ(58)]),
    }),
    Object.freeze({
      id: 'bread_oven_hearth_light',
      kind: 'light',
      socket: 'sock_sunwheat_oven_hearth',
      at: Object.freeze([toX(128), toY(9), toZ(58)]),
    }),
  ]),
});

/**
 * Helper: stamp a warm brass cafe lantern anchored directly into a wall or pier.
 */
function stampCafeLantern(g, lx, ly, lz) {
  g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.brassGold, MAT_METAL);
  g.box(lx, ly - 1, lz, lx, ly + 1, lz, PAL.lanternGlow, MAT_LAMP);
}

/**
 * Helper: stamp a deep-recessed bakery/teahouse window with anchored limestone sill,
 * oak mullions, sage shutters, optional flower box, warm nighttime glow, and glassPane.
 */
function stampCafeWindow(g, face, plane, u, v0, v1, halfW, withFlowerBox, panesRaw) {
  const vm = (v0 + v1) >> 1;
  if (face === 'front' || face === 'rear') {
    const isFront = face === 'front';
    const out = isFront ? 1 : -1;
    const zIn = isFront ? plane - WALL_T : plane + WALL_T;
    const zMin = Math.min(zIn, plane + out * 3);
    const zMax = Math.max(zIn, plane + out * 3);
    const zBack = isFront ? plane - 2 : plane + 2;

    g.box(u - halfW - 2, v0 - 2, zMin, u + halfW + 2, v0, zMax, PAL.limestoneLight, MAT_STONE);
    g.box(u - halfW - 2, v1, zMin, u + halfW + 2, v1 + 2, zMax, PAL.oakDark, MAT_WOOD);
    g.box(u - halfW - 2, v0, Math.min(plane, plane + out * 2), u - halfW, v1, Math.max(plane, plane + out * 2), PAL.oakDark, MAT_WOOD);
    g.box(u + halfW, v0, Math.min(plane, plane + out * 2), u + halfW + 2, v1, Math.max(plane, plane + out * 2), PAL.oakDark, MAT_WOOD);
    g.box(u - halfW - 5, v0 + 1, Math.min(plane + out, plane + out * 2), u - halfW - 3, v1 - 1, Math.max(plane + out, plane + out * 2), PAL.shutterSage, MAT_WOOD);
    g.box(u + halfW + 3, v0 + 1, Math.min(plane + out, plane + out * 2), u + halfW + 5, v1 - 1, Math.max(plane + out, plane + out * 2), PAL.shutterSage, MAT_WOOD);

    g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, PAL.windowWarm, MAT_LAMP);
    g.box(u, v0, Math.min(plane, plane + out), u, v1, Math.max(plane, plane + out), PAL.oakDark, MAT_WOOD);
    g.box(u - halfW, vm, Math.min(plane, plane + out), u + halfW, vm, Math.max(plane, plane + out), PAL.oakDark, MAT_WOOD);

    if (withFlowerBox) {
      const zp0 = Math.min(plane + out, plane + out * 3);
      const zp1 = Math.max(plane + out, plane + out * 3);
      g.box(u - halfW, v0 - 1, zp0, u + halfW, v0 + 1, zp1, PAL.oakBeam, MAT_WOOD);
      g.box(u - halfW + 1, v0 + 2, zp0, u + halfW - 1, v0 + 3, zp1, PAL.foliageLeaf, MAT_WOOD);
      g.box(u - halfW + 2, v0 + 3, zp0, u + halfW - 2, v0 + 4, zp1, PAL.bloomCoral, MAT_WOOD);
    }

    panesRaw.push({
      gx: u,
      gy: (v0 + v1) * 0.5,
      gz: plane + out * 0.5,
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: 0xffefc2,
    });
  } else {
    const isRight = face === 'right';
    const out = isRight ? 1 : -1;
    const xIn = isRight ? plane - WALL_T : plane + WALL_T;
    const xMin = Math.min(xIn, plane + out * 3);
    const xMax = Math.max(xIn, plane + out * 3);
    const xBack = isRight ? plane - 2 : plane + 2;

    g.box(xMin, v0 - 2, u - halfW - 2, xMax, v0, u + halfW + 2, PAL.limestoneLight, MAT_STONE);
    g.box(xMin, v1, u - halfW - 2, xMax, v1 + 2, u + halfW + 2, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u - halfW - 2, Math.max(plane, plane + out * 2), v1, u - halfW, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u + halfW, Math.max(plane, plane + out * 2), v1, u + halfW + 2, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u - halfW - 5, Math.max(plane + out, plane + out * 2), v1 - 1, u - halfW - 3, PAL.shutterSage, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u + halfW + 3, Math.max(plane + out, plane + out * 2), v1 - 1, u + halfW + 5, PAL.shutterSage, MAT_WOOD);

    g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, PAL.windowWarm, MAT_LAMP);
    g.box(Math.min(plane, plane + out), v0, u, Math.max(plane, plane + out), v1, u, PAL.oakDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out), vm, u - halfW, Math.max(plane, plane + out), vm, u + halfW, PAL.oakDark, MAT_WOOD);

    panesRaw.push({
      gx: plane + out * 0.5,
      gy: (v0 + v1) * 0.5,
      gz: u,
      rot: [0, Math.PI * 0.5, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: 0xffefc2,
    });
  }
}

/**
 * 1. Grounded flush cream-limestone plinth (`y = 0..1`), outdoor tea terrace with tables
 *    and flower boxes, East bread oven footing, and rear delivery threshold.
 */
function buildFoundationAndTerrace(g) {
  // Main building + front outdoor cafe terrace plinth (y = 0..1, bufMinY === 0)
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 0, PLAN_D + 20, PAL.plinthDeep, MAT_STONE);
  fillPatternBox(g, PLAN_A - 3, 1, PLAN_C - 3, PLAN_B + 3, 1, PLAN_D + 19, limestoneCourse, MAT_STONE);

  // East kiln-brick bread oven footing
  g.box(PLAN_B, 0, 42, 150, 0, 74, PAL.plinthDeep, MAT_STONE);
  g.box(PLAN_B, 1, 43, 149, 1, 73, PAL.limestoneMid, MAT_STONE);

  // Rear flour-delivery threshold apron
  g.box(92, 0, PLAN_C - 8, 120, 1, PLAN_C, PAL.limestoneMid, MAT_STONE);

  // Interior warm oak bakery floor
  g.box(PLAN_A, 1, PLAN_C, PLAN_B, 1, PLAN_D, PAL.oakBeam, MAT_WOOD);

  // Outdoor cafe terrace wooden tea tables, stools & flanking flower planters (clear of door x=64..88)
  for (const tx of [38, 114]) {
    g.box(tx - 4, 2, PLAN_D + 10, tx + 4, 8, PLAN_D + 16, PAL.oakBeam, MAT_WOOD);
    g.box(tx - 5, 9, PLAN_D + 9, tx + 5, 10, PLAN_D + 17, PAL.oakHoney, MAT_WOOD);
    // Low flower boxes edging the outdoor tea terrace
    g.box(tx - 8, 2, PLAN_D + 17, tx + 8, 5, PLAN_D + 19, PAL.oakDark, MAT_WOOD);
    g.box(tx - 7, 6, PLAN_D + 17, tx + 7, 7, PLAN_D + 19, PAL.foliageLeaf, MAT_WOOD);
    g.box(tx - 6, 8, PLAN_D + 18, tx + 6, 8, PLAN_D + 18, PAL.bloomCoral, MAT_WOOD);
  }
}

/**
 * 2. Two-Story Sunwheat Plaster & Oak Half-Timbered Shell, 2F Street-Facing Balcony,
 *    Continuous 1:2 Switchback Oak Staircase, Cleared Doorways, Interior & Awnings.
 */
function buildBakeryShellAndInterior(g, isLod1, panesRaw, clothRaw) {
  // 1F Cream-Limestone Dado (y=2..10) + Warm Sunwheat Plaster (y=11..37)
  fillPatternBox(g, PLAN_A, 2, PLAN_C, PLAN_B, 10, PLAN_D, limestoneCourse, MAT_STONE);
  g.box(PLAN_A, 11, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, PLAN_D, PAL.sunwheatPlasterA, MAT_STONE);

  // Moulded limestone & oak bressummer belt at 2F jetty (y=37..40)
  g.box(PLAN_A - 2, 37, PLAN_C - 2, PLAN_B + 2, 37, PLAN_D + 2, PAL.limestoneLight, MAT_STONE);
  g.box(PLAN_A - 2, 38, PLAN_C - 2, PLAN_B + 2, 40, PLAN_D + 2, PAL.oakDark, MAT_WOOD);
  // Carve 1F interior cleanly (y=2..37)
  g.clearBox(PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Jettied (+1v) Sunwheat Plaster & Half-Timbered Tea Parlor (y=41..PLATE)
  g.box(PLAN_A - 1, 41, PLAN_C - 1, PLAN_B + 1, PLATE, PLAN_D + 1, PAL.sunwheatPlasterB, MAT_STONE);
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F oak floor deck (y=38..39, standing FLOOR2_TOP = 40 -> 3.20m)
  g.box(PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, PLAN_D - WALL_T, PAL.oakBeam, MAT_WOOD);

  // 2F Street-Facing Wooden Flower-Box Balcony (x=24..128, z=PLAN_D+1..PLAN_D+10)
  g.box(24, FLOOR2_SLAB, PLAN_D + 1, 128, FLOOR2_SLAB + 1, PLAN_D + 10, PAL.oakBeam, MAT_WOOD);
  // Grounded oak balcony support posts (clear of main street door x=64..88)
  for (const px of [26, 56, 96, 126]) {
    g.box(px - 1, 2, PLAN_D + 8, px + 1, FLOOR2_SLAB - 1, PLAN_D + 10, PAL.oakDark, MAT_WOOD);
    g.box(px - 2, 2, PLAN_D + 7, px + 2, 4, PLAN_D + 11, PAL.limestoneLight, MAT_STONE);
    g.box(px - 2, 34, PLAN_D + 7, px + 2, 37, PLAN_D + 11, PAL.oakHoney, MAT_WOOD);
  }
  // Carved oak balcony railing & street-facing flower boxes (y=40..49)
  g.box(24, FLOOR2_TOP, PLAN_D + 8, 128, FLOOR2_TOP + 2, PLAN_D + 10, PAL.oakDark, MAT_WOOD);
  g.box(24, FLOOR2_TOP + 8, PLAN_D + 8, 128, FLOOR2_TOP + 9, PLAN_D + 10, PAL.oakDark, MAT_WOOD);
  for (let bx = 26; bx <= 126; bx += 5) {
    g.box(bx, FLOOR2_TOP + 2, PLAN_D + 9, bx + 1, FLOOR2_TOP + 8, PLAN_D + 9, PAL.oakHoney, MAT_WOOD);
  }
  g.box(24, FLOOR2_TOP, PLAN_D + 1, 26, FLOOR2_TOP + 9, PLAN_D + 10, PAL.oakDark, MAT_WOOD);
  g.box(126, FLOOR2_TOP, PLAN_D + 1, 128, FLOOR2_TOP + 9, PLAN_D + 10, PAL.oakDark, MAT_WOOD);

  // TRUE CLEARED 2F TEAHOUSE BALCONY DOORWAY (z=PLAN_D=104, x=67..85, y=40..68)
  g.clearBox(67, FLOOR2_TOP, PLAN_D - 4, 85, 68, PLAN_D + 4);
  g.box(65, FLOOR2_TOP, PLAN_D, 66, 69, PLAN_D + 2, PAL.oakDark, MAT_WOOD);
  g.box(86, FLOOR2_TOP, PLAN_D, 87, 69, PLAN_D + 2, PAL.oakDark, MAT_WOOD);
  g.box(64, 69, PLAN_D - 1, 88, 71, PLAN_D + 3, PAL.oakDark, MAT_WOOD);

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK OAK STAIRCASE (NW bay: x=23..72, z=23..50)
  g.clearBox(23, FLOOR2_SLAB - 1, 23, 72, PLATE - 1, 50);

  // Flight 1: ascends West (-X) along z=38..50 (width 1.04m), 19 steps x=72..35, y=2..20
  for (let s = 0; s < 19; s += 1) {
    const sy = 2 + s;
    const xHi = 72 - s * 2;
    const xLo = xHi - 1;
    if (sy > 2) {
      g.box(xLo, 2, 38, xHi, sy - 1, 50, PAL.limestoneDark, MAT_STONE);
    }
    g.box(xLo, sy, 38, xHi, sy, 50, PAL.oakHoney, MAT_WOOD);
  }
  // West Mid-Landing (x=23..34, z=23..50, depth 0.96m, top y=20 -> standing y=21)
  g.box(23, 2, 23, 34, 19, 50, PAL.limestoneDark, MAT_STONE);
  g.box(23, 20, 23, 34, 20, 50, PAL.oakHoney, MAT_WOOD);

  // Flight 2: ascends East (+X) along z=23..35 (width 1.04m), 19 steps x=35..72, y=21..39 -> flush at x=73
  for (let s = 0; s < 19; s += 1) {
    const sy = 21 + s;
    const xLo = 35 + s * 2;
    const xHi = xLo + 1;
    g.box(xLo, 2, 23, xHi, sy - 1, 35, PAL.limestoneDark, MAT_STONE);
    g.box(xLo, sy, 23, xHi, sy, 35, PAL.oakHoney, MAT_WOOD);
  }
  // Protective 2F oak balustrade around stairwell (leaving Flight 2 exit x=73, z=23..35 wide open)
  g.box(23, FLOOR2_TOP, 51, 73, FLOOR2_TOP + 9, 52, PAL.oakDark, MAT_WOOD);
  g.box(73, FLOOR2_TOP, 36, 74, FLOOR2_TOP + 9, 52, PAL.oakDark, MAT_WOOD);

  // 1F Bakery Showroom & Pastry Counters (West side, clear of door & stair foot)
  g.box(34, 2, 68, 48, 10, 92, PAL.oakBeam, MAT_WOOD);
  g.box(33, 11, 67, 49, 12, 93, PAL.limestoneLight, MAT_STONE);
  // Golden baked loaves & braided sunwheat pastries atop counter
  for (const lz of [71, 79, 87]) {
    g.box(36, 13, lz, 46, 15, lz + 4, PAL.breadCrust, MAT_WOOD);
    g.box(37, 16, lz + 1, 45, 16, lz + 3, PAL.wheatGold, MAT_WOOD);
  }
  // Stacked white flour sacks near rear delivery door
  g.box(80, 2, 26, 90, 10, 34, PAL.flourSack, MAT_WOOD);
  g.box(82, 11, 27, 88, 16, 33, PAL.flourSack, MAT_WOOD);

  // 2F Sunlit Teahouse Parlor Tables & Flour Storage Chests
  for (const [tx, tz] of [[96, 68], [96, 86], [42, 76]]) {
    g.box(tx - 5, FLOOR2_TOP, tz - 4, tx + 5, FLOOR2_TOP + 7, tz + 4, PAL.oakBeam, MAT_WOOD);
    g.box(tx - 6, FLOOR2_TOP + 8, tz - 5, tx + 6, FLOOR2_TOP + 9, tz + 5, PAL.oakHoney, MAT_WOOD);
    g.box(tx - 2, FLOOR2_TOP + 10, tz - 2, tx + 2, FLOOR2_TOP + 11, tz + 2, PAL.shutterSage, MAT_STONE);
  }

  // TRUE CLEARED FRONT MAIN STREET ARCHED DOORWAY (z=PLAN_D=104, x=64..88, y=2..33, arch to 36)
  const doorR = 12;
  const doorSpring = 24;
  for (let dx = -doorR; dx <= doorR; dx += 1) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clearBox(MID_X + dx, 2, PLAN_D - 4, MID_X + dx, topY, PLAN_D + 4);
  }
  for (let dx = -(doorR + 3); dx <= doorR + 3; dx += 1) {
    const rOut = Math.sqrt(Math.max(0, (doorR + 3) * (doorR + 3) - dx * dx));
    const rIn = Math.abs(dx) <= doorR ? Math.sqrt(Math.max(0, doorR * doorR - dx * dx)) : 0;
    const yLo = doorSpring + Math.floor(rIn) + 1;
    const yHi = doorSpring + Math.floor(rOut);
    if (yHi >= yLo) {
      g.box(MID_X + dx, yLo, PLAN_D, MID_X + dx, yHi, PLAN_D + 2, PAL.limestoneLight, MAT_STONE);
    }
  }

  // TRUE CLEARED REAR FLOUR-DELIVERY SERVICE DOORWAY (z=PLAN_C=20, x=96..116, y=2..32)
  g.clearBox(96, 2, PLAN_C - 4, 116, 32, PLAN_C + 4);
  g.box(94, 2, PLAN_C - 2, 95, 33, PLAN_C + 1, PAL.oakDark, MAT_WOOD);
  g.box(117, 2, PLAN_C - 2, 118, 33, PLAN_C + 1, PAL.oakDark, MAT_WOOD);
  g.box(93, 33, PLAN_C - 3, 119, 35, PLAN_C + 1, PAL.oakDark, MAT_WOOD);

  // Half-Timbered Oak Studs, Corner Quoins & Eaves Cornice on all 4 facades
  for (const px of [PLAN_A + 2, 48, 76, 104, PLAN_B - 2]) {
    g.box(px - 1, 40, PLAN_D + 1, px + 1, PLATE, PLAN_D + 2, PAL.oakDark, MAT_WOOD);
    g.box(px - 1, 40, PLAN_C - 2, px + 1, PLATE, PLAN_C - 1, PAL.oakDark, MAT_WOOD);
  }
  for (const pz of [PLAN_C + 2, 48, 76, PLAN_D - 2]) {
    g.box(PLAN_A - 2, 40, pz - 1, PLAN_A - 1, PLATE, pz + 1, PAL.oakDark, MAT_WOOD);
    g.box(PLAN_B + 1, 40, pz - 1, PLAN_B + 2, PLATE, pz + 1, PAL.oakDark, MAT_WOOD);
  }
  g.box(PLAN_A - 3, PLATE - 1, PLAN_C - 3, PLAN_B + 3, PLATE, PLAN_D + 3, PAL.oakDark, MAT_WOOD);

  // Forged-Iron Bracket + Hanging Wheat-and-Pretzel Guild Signboard (`sunwheat_pretzel_guild_sign`)
  g.box(106, 36, PLAN_D + 1, 114, 38, PLAN_D + 3, PAL.forgedIron, MAT_METAL);
  g.box(113, 28, PLAN_D + 1, 115, 36, PLAN_D + 3, PAL.forgedIron, MAT_METAL);
  g.box(109, 34, PLAN_D + 1, 111, 35, PLAN_D + 3, PAL.forgedIron, MAT_PRETZEL_SIGN);
  g.box(106, 25, PLAN_D + 1, 114, 33, PLAN_D + 3, PAL.oakBeam, MAT_PRETZEL_SIGN);
  g.box(107, 27, PLAN_D + 1, 113, 31, PLAN_D + 3, PAL.wheatGold, MAT_PRETZEL_SIGN);
  g.box(108, 28, PLAN_D + 1, 112, 30, PLAN_D + 3, PAL.breadCrust, MAT_PRETZEL_SIGN);

  // Warm-Gold & Cream Striped Tea-Terrace Awnings & Banners anchored to solid oak beams
  g.box(26, 36, PLAN_D + 1, 54, 37, PLAN_D + 9, PAL.oakDark, MAT_WOOD);
  g.box(98, 36, PLAN_D + 1, 126, 37, PLAN_D + 9, PAL.oakDark, MAT_WOOD);
  g.box(32, 66, PLAN_D + 1, 42, 67, PLAN_D + 4, PAL.oakDark, MAT_WOOD);
  g.box(110, 66, PLAN_D + 1, 120, 67, PLAN_D + 4, PAL.oakDark, MAT_WOOD);
  clothRaw.push(
    { gx: 40, gy: 32, gz: PLAN_D + 9.2, rot: [0, 0, 0], size: [+(26 * VS).toFixed(4), +(7 * VS).toFixed(4)], tint: PAL.awningGold, pin: 'top', amplitude: 0.045 },
    { gx: 112, gy: 32, gz: PLAN_D + 9.2, rot: [0, 0, 0], size: [+(26 * VS).toFixed(4), +(7 * VS).toFixed(4)], tint: PAL.awningCream, pin: 'top', amplitude: 0.045 },
    { gx: 37, gy: 58, gz: PLAN_D + 3.5, rot: [0, 0, 0], size: [+(8 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: PAL.awningGold, pin: 'top', amplitude: 0.05 },
    { gx: 115, gy: 58, gz: PLAN_D + 3.5, rot: [0, 0, 0], size: [+(8 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: PAL.awningCream, pin: 'top', amplitude: 0.05 },
  );

  // Warm Nighttime Cafe Wall Lanterns firmly anchored into solid walls
  for (const [lx, ly, lz] of [
    [60, 28, PLAN_D + 2],
    [92, 28, PLAN_D + 2],
    [62, 62, PLAN_D + 2],
    [90, 62, PLAN_D + 2],
    [92, 28, PLAN_C - 2],
    [120, 28, PLAN_C - 2],
    [60, 26, 100],
    [92, 26, 100],
    [60, 62, 100],
    [92, 62, 100],
  ]) {
    stampCafeLantern(g, lx, ly, lz);
  }

  // Four-Sided Warm-Lit Bakery Showcase & Tea-Parlor Windows (`glassPanes`)
  // Front South Facade
  stampCafeWindow(g, 'front', PLAN_D, 40, 14, 28, 6, true, panesRaw);
  stampCafeWindow(g, 'front', PLAN_D, 112, 14, 28, 6, true, panesRaw);
  stampCafeWindow(g, 'front', PLAN_D, 40, 48, 62, 5, true, panesRaw);
  stampCafeWindow(g, 'front', PLAN_D, 112, 48, 62, 5, true, panesRaw);

  // Rear North Facade (clear of rear door x=96..116 on 1F)
  stampCafeWindow(g, 'rear', PLAN_C, 44, 14, 28, 5, false, panesRaw);
  stampCafeWindow(g, 'rear', PLAN_C, 72, 14, 28, 5, false, panesRaw);
  stampCafeWindow(g, 'rear', PLAN_C, 44, 48, 62, 5, true, panesRaw);
  stampCafeWindow(g, 'rear', PLAN_C, 76, 48, 62, 5, true, panesRaw);
  stampCafeWindow(g, 'rear', PLAN_C, 108, 48, 62, 5, true, panesRaw);

  // West & East Side Facades (avoiding East Bread Oven at z=44..72 on 1F)
  stampCafeWindow(g, 'left', PLAN_A, 42, 14, 28, 5, false, panesRaw);
  stampCafeWindow(g, 'left', PLAN_A, 82, 14, 28, 5, false, panesRaw);
  stampCafeWindow(g, 'left', PLAN_A, 42, 48, 62, 5, true, panesRaw);
  stampCafeWindow(g, 'left', PLAN_A, 82, 48, 62, 5, true, panesRaw);

  stampCafeWindow(g, 'right', PLAN_B, 86, 14, 28, 5, false, panesRaw);
  stampCafeWindow(g, 'right', PLAN_B, 36, 48, 62, 5, false, panesRaw);
  stampCafeWindow(g, 'right', PLAN_B, 86, 48, 62, 5, false, panesRaw);

  if (!isLod1) {
    // Decorative stacked golden wheat sheaves beside main entrance
    g.box(55, 2, PLAN_D + 2, 58, 12, PLAN_D + 5, PAL.wheatGold, MAT_WOOD);
    g.box(94, 2, PLAN_D + 2, 97, 12, PLAN_D + 5, PAL.wheatGold, MAT_WOOD);
  }
}

/**
 * 3. Steep Terracotta Tile Gable Roof with 3 Attic Dormers + East Kiln-Brick Bread Oven
 *    with Glowing Red-Charcoal Embers and Continuous Unobstructed Hollow Chimney Flue.
 */
function buildRoofDormersAndBreadOven(g, panesRaw) {
  const roofBaseY = PLATE;
  const ridgeZ = MID_Z;
  const halfDepth = (PLAN_D - PLAN_C) >> 1; // 42
  const roofH = 38;

  for (let h = 0; h <= roofH; h += 1) {
    const spanZ = Math.max(0, Math.round((halfDepth + 5) * (1 - h / roofH)));
    const z0 = ridgeZ - spanZ;
    const z1 = ridgeZ + spanZ;
    const ry = roofBaseY + h;
    fillPatternBox(g, PLAN_A - 4, ry, z0, PLAN_B + 4, ry, z0 + 3, tileRoof, MAT_STONE);
    fillPatternBox(g, PLAN_A - 4, ry, z1 - 3, PLAN_B + 4, ry, z1, tileRoof, MAT_STONE);
    if (spanZ > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 1, ry, z1 - 3, PAL.sunwheatPlasterB, MAT_STONE);
      g.box(PLAN_B - 1, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.sunwheatPlasterB, MAT_STONE);
      g.box(PLAN_A - 4, ry, z0, PLAN_A - 2, ry, z0 + 2, PAL.oakDark, MAT_WOOD);
      g.box(PLAN_A - 4, ry, z1 - 2, PLAN_A - 2, ry, z1, PAL.oakDark, MAT_WOOD);
      g.box(PLAN_B + 2, ry, z0, PLAN_B + 4, ry, z0 + 2, PAL.oakDark, MAT_WOOD);
      g.box(PLAN_B + 2, ry, z1 - 2, PLAN_B + 4, ry, z1, PAL.oakDark, MAT_WOOD);
    }
  }
  g.box(PLAN_A - 4, roofBaseY + roofH, ridgeZ - 2, PLAN_B + 4, roofBaseY + roofH + 2, ridgeZ + 2, PAL.slateRidge, MAT_STONE);

  // 3 Front-Facing Attic Dormer Windows with warm glow
  for (const dx of [44, 76, 108]) {
    g.box(dx - 6, 84, 84, dx + 6, 98, 97, PAL.sunwheatPlasterA, MAT_STONE);
    g.box(dx - 7, 98, 83, dx + 7, 100, 98, PAL.terracottaA, MAT_STONE);
    g.box(dx - 5, 101, 84, dx + 5, 102, 97, PAL.terracottaB, MAT_STONE);
    g.box(dx - 3, 103, 85, dx + 3, 104, 96, PAL.terracottaA, MAT_STONE);
    g.box(dx - 3, 86, 96, dx + 3, 95, 97, PAL.windowWarm, MAT_LAMP);
    g.box(dx, 86, 97, dx, 95, 97, PAL.oakDark, MAT_WOOD);
    panesRaw.push({
      gx: dx,
      gy: 90.5,
      gz: 97.6,
      rot: [0, 0, 0],
      size: [+(6 * VS).toFixed(4), +(9 * VS).toFixed(4)],
      tint: 0xffefc2,
    });
  }

  // East Kiln-Brick Bread Oven Housing (x=PLAN_B-2..148, z=44..72, y=2..30)
  fillPatternBox(g, PLAN_B - 2, 2, 44, 148, 28, 72, brickCourse, MAT_STONE);
  for (let s = 0; s < 5; s += 1) {
    fillPatternBox(g, PLAN_B, 29 + s, 44 + s, 149 - s * 2, 29 + s, 72 - s, tileRoof, MAT_STONE);
  }
  // Hollow bread oven firebox opening into 1F bakery (-X) with glowing red-charcoal embers
  g.clearBox(PLAN_B - 4, 6, 51, 142, 18, 65);
  g.box(PLAN_B - 1, 5, 52, 141, 6, 64, PAL.emberGlow, MAT_LAMP);

  // Tall Kiln-Brick Baking Chimney Stack (x=133..143, z=53..63, y=2..CHIMNEY_TOP_Y)
  fillPatternBox(g, 133, 2, 53, 143, CHIMNEY_TOP_Y, 63, brickCourse, MAT_STONE);
  g.box(132, CHIMNEY_TOP_Y - 2, 52, 144, CHIMNEY_TOP_Y, 64, PAL.limestoneLight, MAT_STONE);
  // Continuous unobstructed hollow vertical chimney flue from oven chamber to open crown
  g.clearBox(FLUE_X0, 7, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 4, FLUE_Z1);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundationAndTerrace(g);
  buildBakeryShellAndInterior(g, isLod1, panesRaw, clothRaw);
  buildRoofDormersAndBreadOven(g, panesRaw);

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
        tint: p.tint ?? 0xffefc2,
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
        frequency: 1.3,
        phase: +(idx * 0.79).toFixed(2),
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
  handle.paletteAccentHex = shadeColorHex(PAL.sunwheatPlasterA, 1.0);

  return handle;
}
