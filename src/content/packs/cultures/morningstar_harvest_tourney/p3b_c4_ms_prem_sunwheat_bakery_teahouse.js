/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p3b_c4_ms_prem_sunwheat_bakery_teahouse.js
 * Phase 3 Wave P3B22 Seat 2 (`neon03`) Unified Variant B 0.0625m Architectural Relief Upgrade:
 * `c4_ms_prem_sunwheat_bakery_teahouse` (阳麦烘焙茶屋 / Sunwheat Bakery & Teahouse)
 *
 * Preserves the Morningstar Harvest Tourney warm sunwheat-gold plaster & oak half-timbered
 * bakery and teahouse silhouette (`VS = 0.0625m`), East kiln-brick bread oven with continuous
 * unobstructed vertical chimney flue, terracotta tile gable roof with 3 attic dormers, outdoor
 * tea terrace with striped gold-and-cream awnings, 2F street-facing flower-box balcony, pastry
 * counters, and swinging wheat-and-pretzel guild signboard (`sunwheat_pretzel_guild_sign`),
 * upgraded with `paint()` surface craft across all walls/roofs/timbers/brickwork and
 * `ArchitecturalRelief` (`wallFrame`, `archRing`, `steppedPier`) portal/window arches and
 * limestone-and-oak corner pilasters.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c4_ms_prem_sunwheat_bakery_teahouse';

const VS = 0.0625;
const W = 206;
const H = 190;
const D = 176;

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

// Main 2-story bakery & teahouse footprint (x=26..169, z=26..133)
const PLAN_A = 26;
const PLAN_B = 169;
const PLAN_C = 26;
const PLAN_D = 133;
const MID_X = 97;
const MID_Z = 79;
const WALL_T = 4;

const FLOOR1_TOP = 3;
const FLOOR2_SLAB = 49;
const FLOOR2_TOP = 51;
const PLATE = 97;

const FLUE_X0 = 174;
const FLUE_X1 = 179;
const FLUE_Z0 = 72;
const FLUE_Z1 = 77;
const CHIMNEY_TOP_Y = 174;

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

const blk = (fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
const P = {
  plinthDeep: blk(paint('ashlar', PAL.plinthDeep)),
  limestoneDark: blk(paint('ashlar', PAL.limestoneDark)),
  limestoneMid: blk(paint('ashlar', PAL.limestoneMid)),
  limestoneLight: paint('ashlar', PAL.limestoneLight),
  sunwheatPlasterA: blk(paint('plaster', PAL.sunwheatPlasterA)),
  sunwheatPlasterB: blk(paint('plaster', PAL.sunwheatPlasterB)),
  oakDark: paint('timber', PAL.oakDark),
  oakBeam: blk(paint('timber', PAL.oakBeam)),
  oakHoney: paint('timber', PAL.oakHoney),
  brick: blk(paint('ashlar', PAL.brickA)),
  terracotta: blk(paint('tile', PAL.terracottaA)),
  terracottaB: blk(paint('tile', PAL.terracottaB)),
  slateRidge: paint('tile', PAL.slateRidge),
  shutterSage: paint('timber', PAL.shutterSage),
  forgedIron: paint('metal', PAL.forgedIron),
  brassGold: paint('metal', PAL.brassGold),
  breadCrust: paint('plaster', PAL.breadCrust),
  wheatGold: paint('thatch', PAL.wheatGold),
  flourSack: paint('silk', PAL.flourSack),
  foliageLeaf: paint('plaster', PAL.foliageLeaf),
  bloomCoral: paint('plaster', PAL.bloomCoral),
};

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
  doorW: +(32 * VS).toFixed(4),
  doorH: +(41 * VS).toFixed(4),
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
      clearWidthM: +(32 * VS).toFixed(4),
      clearHeightM: +(41 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_flour_delivery_door',
      side: 'rear',
      x: toX(136),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(27 * VS).toFixed(4),
      clearHeightM: +(40 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'upper_teahouse_balcony_door',
      side: 'front',
      floor: 1,
      x: toX(MID_X),
      y: FLOOR2_M,
      z: toZ(PLAN_D),
      clearWidthM: +(24 * VS).toFixed(4),
      clearHeightM: +(37 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'nw_bakery_oak_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(93), y: FLOOR1_M, z: toZ(56) }),
      exitLocal: Object.freeze({ x: toX(93), y: FLOOR2_M, z: toZ(37) }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'east_bread_oven_flue',
      unobstructed: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(FLUE_X0), y: toY(8), z: toZ(FLUE_Z0) }),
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
        min: Object.freeze({ x: toX(30), y: FLOOR1_M, z: toZ(30) }),
        max: Object.freeze({ x: toX(165), y: FLOOR2_M, z: toZ(129) }),
      }),
    }),
    Object.freeze({
      id: 'streetview_teahouse_parlor',
      name: '二层临街雅座茶厅与面粉储藏阁',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(30), y: FLOOR2_M, z: toZ(30) }),
        max: Object.freeze({ x: toX(165), y: toY(PLATE), z: toZ(129) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'pastry_display_counter', role: 'counter', x: toX(56), y: FLOOR1_M, z: toZ(102) }),
    Object.freeze({ id: 'kiln_bread_oven', role: 'workbench', x: toX(159), y: FLOOR1_M, z: toZ(74) }),
    Object.freeze({ id: 'teahouse_parlor_tables', role: 'dining', x: toX(125), y: FLOOR2_M, z: toZ(95) }),
  ]),
});

const SIGN_PIVOT = Object.freeze([toX(141), toY(45), toZ(PLAN_D + 3)]);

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
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D + 18)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D - 13)],
    ),
    makeSocket(
      'sock_sunwheat_pretzel_sign',
      [toX(141), FLOOR1_M, toZ(PLAN_D + 13)],
      [toX(141), toY(36), toZ(PLAN_D + 3)],
      [toX(141), FLOOR1_M, toZ(PLAN_D + 15)],
      MAT_PRETZEL_SIGN,
    ),
    makeSocket(
      'sock_sunwheat_pastry_counter',
      [toX(72), FLOOR1_M, toZ(102)],
      [toX(56), toY(14), toZ(102)],
      [toX(74), FLOOR1_M, toZ(102)],
    ),
    makeSocket(
      'sock_sunwheat_baking_oven',
      [toX(151), FLOOR1_M, toZ(74)],
      [toX(161), toY(14), toZ(74)],
      [toX(148), FLOOR1_M, toZ(74)],
    ),
    makeSocket(
      'sock_sunwheat_oven_hearth',
      [toX(151), FLOOR1_M, toZ(74)],
      [toX(164), toY(12), toZ(74)],
      [toX(148), FLOOR1_M, toZ(74)],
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
      at: Object.freeze([SIGN_PIVOT[0], toY(36), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'bakery_pastry_counter',
      kind: 'counter',
      socket: 'sock_sunwheat_pastry_counter',
      at: Object.freeze([toX(56), toY(14), toZ(102)]),
    }),
    Object.freeze({
      id: 'bread_oven_baking_station',
      kind: 'station',
      domain: 'cooking',
      socket: 'sock_sunwheat_baking_oven',
      at: Object.freeze([toX(161), toY(14), toZ(74)]),
    }),
    Object.freeze({
      id: 'bread_oven_hearth_light',
      kind: 'light',
      socket: 'sock_sunwheat_oven_hearth',
      at: Object.freeze([toX(164), toY(12), toZ(74)]),
    }),
  ]),
});

function stampCafeLantern(g, lx, ly, lz) {
  g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, P.brassGold, MAT_METAL);
  g.box(lx, ly - 1, lz, lx, ly + 1, lz, PAL.lanternGlow, MAT_LAMP);
}

function stampCafeWindow(g, stamp, face, plane, u, v0, v1, halfW, withFlowerBox, panesRaw) {
  const vm = (v0 + v1) >> 1;
  if (face === 'front' || face === 'rear') {
    const isFront = face === 'front';
    const out = isFront ? 1 : -1;
    const zIn = isFront ? plane - WALL_T : plane + WALL_T;
    const zMin = Math.min(zIn, plane + out * 4);
    const zMax = Math.max(zIn, plane + out * 4);
    const zBack = isFront ? plane - 2 : plane + 2;

    g.box(u - halfW - 3, v0 - 3, zMin, u + halfW + 3, v0, zMax, P.limestoneLight, MAT_STONE);
    g.box(u - halfW - 3, v1, zMin, u + halfW + 3, v1 + 2, zMax, P.oakDark, MAT_WOOD);
    g.box(u - halfW - 3, v0, Math.min(plane, plane + out * 2), u - halfW, v1, Math.max(plane, plane + out * 2), P.oakDark, MAT_WOOD);
    g.box(u + halfW, v0, Math.min(plane, plane + out * 2), u + halfW + 3, v1, Math.max(plane, plane + out * 2), P.oakDark, MAT_WOOD);
    g.box(u - halfW - 6, v0 + 1, Math.min(plane + out, plane + out * 2), u - halfW - 4, v1 - 1, Math.max(plane + out, plane + out * 2), P.shutterSage, MAT_WOOD);
    g.box(u + halfW + 4, v0 + 1, Math.min(plane + out, plane + out * 2), u + halfW + 6, v1 - 1, Math.max(plane + out, plane + out * 2), P.shutterSage, MAT_WOOD);

    g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, PAL.windowWarm, MAT_LAMP);
    g.box(u, v0, Math.min(plane, plane + out), u, v1, Math.max(plane, plane + out), P.oakDark, MAT_WOOD);
    g.box(u - halfW, vm, Math.min(plane, plane + out), u + halfW, vm, Math.max(plane, plane + out), P.oakDark, MAT_WOOD);

    if (withFlowerBox) {
      const zp0 = Math.min(plane + out, plane + out * 4);
      const zp1 = Math.max(plane + out, plane + out * 4);
      g.box(u - halfW, v0 - 1, zp0, u + halfW, v0 + 1, zp1, P.oakBeam, MAT_WOOD);
      g.box(u - halfW + 1, v0 + 2, zp0, u + halfW - 1, v0 + 4, zp1, P.foliageLeaf, MAT_WOOD);
      g.box(u - halfW + 2, v0 + 4, zp0, u + halfW - 2, v0 + 5, zp1, P.bloomCoral, MAT_WOOD);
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
    const xMin = Math.min(xIn, plane + out * 4);
    const xMax = Math.max(xIn, plane + out * 4);
    const xBack = isRight ? plane - 2 : plane + 2;

    g.box(xMin, v0 - 3, u - halfW - 3, xMax, v0, u + halfW + 3, P.limestoneLight, MAT_STONE);
    g.box(xMin, v1, u - halfW - 3, xMax, v1 + 2, u + halfW + 3, P.oakDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u - halfW - 3, Math.max(plane, plane + out * 2), v1, u - halfW, P.oakDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u + halfW, Math.max(plane, plane + out * 2), v1, u + halfW + 3, P.oakDark, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u - halfW - 6, Math.max(plane + out, plane + out * 2), v1 - 1, u - halfW - 4, P.shutterSage, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u + halfW + 4, Math.max(plane + out, plane + out * 2), v1 - 1, u + halfW + 6, P.shutterSage, MAT_WOOD);

    g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, PAL.windowWarm, MAT_LAMP);
    g.box(Math.min(plane, plane + out), v0, u, Math.max(plane, plane + out), v1, u, P.oakDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out), vm, u - halfW, Math.max(plane, plane + out), vm, u + halfW, P.oakDark, MAT_WOOD);

    panesRaw.push({
      gx: plane + out * 0.5,
      gy: (v0 + v1) * 0.5,
      gz: u,
      rot: [0, Math.PI * 0.5, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: 0xffefc2,
    });
  }

  archRing(stamp, {
    center: u,
    spring: v1 + 1,
    radius: halfW,
    thickness: 2,
    depth: 2,
    stone: P.limestoneLight,
    joint: P.oakDark,
    key: P.brassGold,
  });
}

function buildFoundationAndTerrace(g) {
  // Main building + front outdoor cafe terrace plinth (y = 0..2, bufMinY === 0)
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 1, PLAN_D + 26, P.plinthDeep, MAT_STONE);
  g.box(PLAN_A - 4, 2, PLAN_C - 4, PLAN_B + 4, 2, PLAN_D + 24, P.limestoneMid, MAT_STONE);

  // East kiln-brick bread oven footing
  g.box(PLAN_B, 0, 54, 192, 1, 95, P.plinthDeep, MAT_STONE);
  g.box(PLAN_B, 2, 55, 191, 2, 94, P.limestoneMid, MAT_STONE);

  // Rear flour-delivery threshold apron
  g.box(118, 0, PLAN_C - 10, 154, 2, PLAN_C, P.limestoneMid, MAT_STONE);

  // Interior warm oak bakery floor
  g.box(PLAN_A, 2, PLAN_C, PLAN_B, 2, PLAN_D, P.oakBeam, MAT_WOOD);

  // Outdoor cafe terrace wooden tea tables & flanking flower planters
  for (const tx of [49, 146]) {
    g.box(tx - 5, 3, PLAN_D + 13, tx + 5, 10, PLAN_D + 20, P.oakBeam, MAT_WOOD);
    g.box(tx - 6, 11, PLAN_D + 12, tx + 6, 13, PLAN_D + 22, P.oakHoney, MAT_WOOD);
    g.box(tx - 10, 3, PLAN_D + 22, tx + 10, 7, PLAN_D + 24, P.oakDark, MAT_WOOD);
    g.box(tx - 9, 8, PLAN_D + 22, tx + 9, 9, PLAN_D + 24, P.foliageLeaf, MAT_WOOD);
    g.box(tx - 8, 10, PLAN_D + 23, tx + 8, 10, PLAN_D + 23, P.bloomCoral, MAT_WOOD);
  }
}

function buildBakeryShellAndInterior(g, isLod1, panesRaw, clothRaw) {
  const frontStamp = wallFrame(g, 'front', PLAN_D);
  const rearStamp = wallFrame(g, 'rear', PLAN_C);
  const leftStamp = wallFrame(g, 'left', PLAN_A);
  const rightStamp = wallFrame(g, 'right', PLAN_B);

  // 1F Cream-Limestone Dado (y=3..13) + Warm Sunwheat Plaster (y=14..48)
  g.box(PLAN_A, 3, PLAN_C, PLAN_B, 13, PLAN_D, P.limestoneMid, MAT_STONE);
  g.box(PLAN_A, 14, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, PLAN_D, P.sunwheatPlasterA, MAT_STONE);

  // Moulded limestone & oak bressummer belt at 2F jetty (y=48..51)
  g.box(PLAN_A - 3, 47, PLAN_C - 3, PLAN_B + 3, 48, PLAN_D + 3, P.limestoneLight, MAT_STONE);
  g.box(PLAN_A - 3, 49, PLAN_C - 3, PLAN_B + 3, 51, PLAN_D + 3, P.oakDark, MAT_WOOD);
  // Carve 1F interior cleanly
  g.clearBox(PLAN_A + WALL_T, FLOOR1_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Jettied Sunwheat Plaster & Half-Timbered Tea Parlor (y=52..PLATE)
  g.box(PLAN_A - 1, 52, PLAN_C - 1, PLAN_B + 1, PLATE, PLAN_D + 1, P.sunwheatPlasterB, MAT_STONE);
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F oak floor deck (y=49..50, standing FLOOR2_TOP = 51 -> 3.1875m)
  g.box(PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, PLAN_D - WALL_T, P.oakBeam, MAT_WOOD);

  // 2F Street-Facing Wooden Flower-Box Balcony
  g.box(31, FLOOR2_SLAB, PLAN_D + 1, 164, FLOOR2_SLAB + 1, PLAN_D + 13, P.oakBeam, MAT_WOOD);
  for (const px of [33, 72, 123, 161]) {
    g.box(px - 1, 3, PLAN_D + 10, px + 1, FLOOR2_SLAB - 1, PLAN_D + 13, P.oakDark, MAT_WOOD);
    g.box(px - 3, 3, PLAN_D + 9, px + 3, 6, PLAN_D + 14, P.limestoneLight, MAT_STONE);
    g.box(px - 3, 44, PLAN_D + 9, px + 3, 48, PLAN_D + 14, P.oakHoney, MAT_WOOD);
  }
  // Carved oak balcony railing
  g.box(31, FLOOR2_TOP, PLAN_D + 10, 164, FLOOR2_TOP + 3, PLAN_D + 13, P.oakDark, MAT_WOOD);
  g.box(31, FLOOR2_TOP + 10, PLAN_D + 10, 164, FLOOR2_TOP + 12, PLAN_D + 13, P.oakDark, MAT_WOOD);
  for (let bx = 33; bx <= 161; bx += 6) {
    g.box(bx, FLOOR2_TOP + 3, PLAN_D + 11, bx + 1, FLOOR2_TOP + 10, PLAN_D + 12, P.oakHoney, MAT_WOOD);
  }
  g.box(31, FLOOR2_TOP, PLAN_D + 1, 33, FLOOR2_TOP + 12, PLAN_D + 13, P.oakDark, MAT_WOOD);
  g.box(161, FLOOR2_TOP, PLAN_D + 1, 164, FLOOR2_TOP + 12, PLAN_D + 13, P.oakDark, MAT_WOOD);

  // TRUE CLEARED 2F TEAHOUSE BALCONY DOORWAY
  g.clearBox(85, FLOOR2_TOP, PLAN_D - 5, 109, 87, PLAN_D + 5);
  g.box(83, FLOOR2_TOP, PLAN_D, 84, 88, PLAN_D + 3, P.oakDark, MAT_WOOD);
  g.box(110, FLOOR2_TOP, PLAN_D, 111, 88, PLAN_D + 3, P.oakDark, MAT_WOOD);
  g.box(82, 88, PLAN_D - 1, 112, 91, PLAN_D + 4, P.oakDark, MAT_WOOD);

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK OAK STAIRCASE (NW bay: x=30..92, z=30..64)
  g.clearBox(30, FLOOR2_SLAB - 1, 30, 92, PLATE - 1, 64);

  // Flight 1: ascends West (-X) along z=49..64 (1.0m wide), 24 steps x=92..45, y=3..26
  for (let s = 0; s < 24; s += 1) {
    const sy = FLOOR1_TOP + s;
    const xHi = 92 - s * 2;
    const xLo = xHi - 1;
    if (sy > FLOOR1_TOP) {
      g.box(xLo, FLOOR1_TOP, 49, xHi, sy - 1, 64, P.limestoneDark, MAT_STONE);
    }
    g.box(xLo, sy, 49, xHi, sy, 64, P.oakHoney, MAT_WOOD);
  }
  // West Mid-Landing (x=30..44, z=30..64, top y=26)
  g.box(30, FLOOR1_TOP, 30, 44, 25, 64, P.limestoneDark, MAT_STONE);
  g.box(30, 26, 30, 44, 26, 64, P.oakHoney, MAT_WOOD);

  // Flight 2: ascends East (+X) along z=30..45, 24 steps x=45..92, y=27..50 -> flush at x=93
  for (let s = 0; s < 24; s += 1) {
    const sy = 27 + s;
    const xLo = 45 + s * 2;
    const xHi = xLo + 1;
    g.box(xLo, FLOOR1_TOP, 30, xHi, sy - 1, 45, P.limestoneDark, MAT_STONE);
    g.box(xLo, sy, 30, xHi, sy, 45, P.oakHoney, MAT_WOOD);
  }
  // Protective 2F oak balustrade around stairwell
  g.box(30, FLOOR2_TOP, 65, 93, FLOOR2_TOP + 12, 66, P.oakDark, MAT_WOOD);
  g.box(93, FLOOR2_TOP, 46, 94, FLOOR2_TOP + 12, 66, P.oakDark, MAT_WOOD);

  // 1F Bakery Showroom & Pastry Counters
  g.box(44, 3, 87, 61, 13, 118, P.oakBeam, MAT_WOOD);
  g.box(42, 14, 86, 63, 15, 119, P.limestoneLight, MAT_STONE);
  for (const lz of [91, 101, 111]) {
    g.box(46, 16, lz, 59, 19, lz + 5, P.breadCrust, MAT_WOOD);
    g.box(47, 20, lz + 1, 58, 21, lz + 4, P.wheatGold, MAT_WOOD);
  }
  // Stacked white flour sacks near rear delivery door
  g.box(102, 3, 33, 115, 13, 44, P.flourSack, MAT_WOOD);
  g.box(105, 14, 35, 113, 21, 42, P.flourSack, MAT_WOOD);

  // 2F Sunlit Teahouse Parlor Tables
  for (const [tx, tz] of [[123, 87], [123, 110], [54, 97]]) {
    g.box(tx - 6, FLOOR2_TOP, tz - 5, tx + 6, FLOOR2_TOP + 9, tz + 5, P.oakBeam, MAT_WOOD);
    g.box(tx - 8, FLOOR2_TOP + 10, tz - 6, tx + 8, FLOOR2_TOP + 12, tz + 6, P.oakHoney, MAT_WOOD);
    g.box(tx - 3, FLOOR2_TOP + 13, tz - 3, tx + 3, FLOOR2_TOP + 14, tz + 3, P.shutterSage, MAT_STONE);
  }

  // TRUE CLEARED FRONT MAIN STREET ARCHED DOORWAY + ArchitecturalRelief archRing
  const doorR = 15;
  const doorSpring = 31;
  for (let dx = -doorR; dx <= doorR; dx += 1) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_TOP, PLAN_D - 5, MID_X + dx, topY, PLAN_D + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: doorSpring,
    radius: doorR,
    thickness: 3,
    depth: 3,
    stone: P.limestoneLight,
    joint: P.limestoneDark,
    key: P.brassGold,
  });

  // TRUE CLEARED REAR FLOUR-DELIVERY SERVICE DOORWAY
  g.clearBox(123, FLOOR1_TOP, PLAN_C - 5, 149, 41, PLAN_C + 5);
  g.box(120, FLOOR1_TOP, PLAN_C - 3, 122, 42, PLAN_C + 1, P.oakDark, MAT_WOOD);
  g.box(150, FLOOR1_TOP, PLAN_C - 3, 152, 42, PLAN_C + 1, P.oakDark, MAT_WOOD);
  g.box(119, 42, PLAN_C - 4, 153, 45, PLAN_C + 1, P.oakDark, MAT_WOOD);

  // ArchitecturalRelief stepped corner & bay pilasters + half-timbered oak studs
  for (const px of [PLAN_A + 3, PLAN_B - 3]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 4, half: 2, stone: P.limestoneLight, trim: P.oakDark });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 4, half: 2, stone: P.limestoneLight, trim: P.oakDark });
  }
  steppedPier(leftStamp, { center: MID_Z, base: 0, spring: PLATE - 4, half: 2, stone: P.limestoneLight, trim: P.oakDark });

  for (const px of [61, MID_X, 133]) {
    g.box(px - 1, 51, PLAN_D + 1, px + 1, PLATE, PLAN_D + 3, P.oakDark, MAT_WOOD);
    g.box(px - 1, 51, PLAN_C - 3, px + 1, PLATE, PLAN_C - 1, P.oakDark, MAT_WOOD);
  }
  for (const pz of [PLAN_C + 3, 61, 97, PLAN_D - 3]) {
    g.box(PLAN_A - 3, 51, pz - 1, PLAN_A - 1, PLATE, pz + 1, P.oakDark, MAT_WOOD);
    g.box(PLAN_B + 1, 51, pz - 1, PLAN_B + 3, PLATE, pz + 1, P.oakDark, MAT_WOOD);
  }
  g.box(PLAN_A - 4, PLATE - 2, PLAN_C - 4, PLAN_B + 4, PLATE, PLAN_D + 4, P.oakDark, MAT_WOOD);

  // Forged-Iron Bracket + Hanging Wheat-and-Pretzel Guild Signboard (`sunwheat_pretzel_guild_sign`)
  g.box(136, 46, PLAN_D + 1, 146, 48, PLAN_D + 4, P.forgedIron, MAT_METAL);
  g.box(145, 36, PLAN_D + 1, 147, 46, PLAN_D + 4, P.forgedIron, MAT_METAL);
  g.box(140, 44, PLAN_D + 1, 142, 45, PLAN_D + 4, P.forgedIron, MAT_PRETZEL_SIGN);
  g.box(136, 32, PLAN_D + 1, 146, 42, PLAN_D + 4, P.oakBeam, MAT_PRETZEL_SIGN);
  g.box(137, 35, PLAN_D + 1, 145, 40, PLAN_D + 4, P.wheatGold, MAT_PRETZEL_SIGN);
  g.box(138, 36, PLAN_D + 1, 144, 39, PLAN_D + 4, P.breadCrust, MAT_PRETZEL_SIGN);

  // Warm-Gold & Cream Striped Tea-Terrace Awnings & Banners
  g.box(33, 46, PLAN_D + 1, 69, 48, PLAN_D + 12, P.oakDark, MAT_WOOD);
  g.box(125, 46, PLAN_D + 1, 161, 48, PLAN_D + 12, P.oakDark, MAT_WOOD);
  g.box(41, 84, PLAN_D + 1, 54, 86, PLAN_D + 5, P.oakDark, MAT_WOOD);
  g.box(141, 84, PLAN_D + 1, 154, 86, PLAN_D + 5, P.oakDark, MAT_WOOD);
  clothRaw.push(
    { gx: 51, gy: 41, gz: PLAN_D + 12.2, rot: [0, 0, 0], size: [+(33 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: PAL.awningGold, pin: 'top', amplitude: 0.045 },
    { gx: 143, gy: 41, gz: PLAN_D + 12.2, rot: [0, 0, 0], size: [+(33 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: PAL.awningCream, pin: 'top', amplitude: 0.045 },
    { gx: 47, gy: 74, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(10 * VS).toFixed(4), +(19 * VS).toFixed(4)], tint: PAL.awningGold, pin: 'top', amplitude: 0.05 },
    { gx: 147, gy: 74, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(10 * VS).toFixed(4), +(19 * VS).toFixed(4)], tint: PAL.awningCream, pin: 'top', amplitude: 0.05 },
  );

  // Warm Nighttime Cafe Wall Lanterns firmly anchored into solid walls
  for (const [lx, ly, lz] of [
    [77, 36, PLAN_D + 3],
    [118, 36, PLAN_D + 3],
    [79, 79, PLAN_D + 3],
    [115, 79, PLAN_D + 3],
    [118, 36, PLAN_C - 3],
    [154, 36, PLAN_C - 3],
    [77, 33, 128],
    [118, 33, 128],
    [77, 79, 128],
    [118, 79, 128],
  ]) {
    stampCafeLantern(g, lx, ly, lz);
  }

  // Four-Sided Warm-Lit Bakery Showcase & Tea-Parlor Windows (`glassPanes` + archRing hoods)
  stampCafeWindow(g, frontStamp, 'front', PLAN_D, 51, 18, 36, 7, true, panesRaw);
  stampCafeWindow(g, frontStamp, 'front', PLAN_D, 143, 18, 36, 7, true, panesRaw);
  stampCafeWindow(g, frontStamp, 'front', PLAN_D, 51, 61, 79, 6, true, panesRaw);
  stampCafeWindow(g, frontStamp, 'front', PLAN_D, 143, 61, 79, 6, true, panesRaw);

  stampCafeWindow(g, rearStamp, 'rear', PLAN_C, 56, 18, 36, 6, false, panesRaw);
  stampCafeWindow(g, rearStamp, 'rear', PLAN_C, 92, 18, 36, 6, false, panesRaw);
  stampCafeWindow(g, rearStamp, 'rear', PLAN_C, 56, 61, 79, 6, true, panesRaw);
  stampCafeWindow(g, rearStamp, 'rear', PLAN_C, 97, 61, 79, 6, true, panesRaw);
  stampCafeWindow(g, rearStamp, 'rear', PLAN_C, 138, 61, 79, 6, true, panesRaw);

  stampCafeWindow(g, leftStamp, 'left', PLAN_A, 54, 18, 36, 6, false, panesRaw);
  stampCafeWindow(g, leftStamp, 'left', PLAN_A, 105, 18, 36, 6, false, panesRaw);
  stampCafeWindow(g, leftStamp, 'left', PLAN_A, 54, 61, 79, 6, true, panesRaw);
  stampCafeWindow(g, leftStamp, 'left', PLAN_A, 105, 61, 79, 6, true, panesRaw);

  stampCafeWindow(g, rightStamp, 'right', PLAN_B, 110, 18, 36, 6, false, panesRaw);
  stampCafeWindow(g, rightStamp, 'right', PLAN_B, 46, 61, 79, 6, false, panesRaw);
  stampCafeWindow(g, rightStamp, 'right', PLAN_B, 110, 61, 79, 6, false, panesRaw);

  if (!isLod1) {
    g.box(70, 3, PLAN_D + 3, 74, 15, PLAN_D + 6, P.wheatGold, MAT_WOOD);
    g.box(120, 3, PLAN_D + 3, 124, 15, PLAN_D + 6, P.wheatGold, MAT_WOOD);
  }
}

function buildRoofDormersAndBreadOven(g, panesRaw) {
  const roofBaseY = PLATE;
  const ridgeZ = MID_Z;
  const halfDepth = (PLAN_D - PLAN_C) >> 1; // 53
  const roofH = 49;

  for (let h = 0; h <= roofH; h += 1) {
    const spanZ = Math.max(0, Math.round((halfDepth + 6) * (1 - h / roofH)));
    const z0 = ridgeZ - spanZ;
    const z1 = ridgeZ + spanZ;
    const ry = roofBaseY + h;
    const tileCol = ((h >> 1) & 1) === 0 ? P.terracotta : P.terracottaB;
    g.box(PLAN_A - 5, ry, z0, PLAN_B + 5, ry, z0 + 4, tileCol, MAT_STONE);
    g.box(PLAN_A - 5, ry, z1 - 4, PLAN_B + 5, ry, z1, tileCol, MAT_STONE);
    if (spanZ > 5) {
      g.box(PLAN_A - 1, ry, z0 + 4, PLAN_A + 1, ry, z1 - 4, P.sunwheatPlasterB, MAT_STONE);
      g.box(PLAN_B - 1, ry, z0 + 4, PLAN_B + 1, ry, z1 - 4, P.sunwheatPlasterB, MAT_STONE);
      g.box(PLAN_A - 5, ry, z0, PLAN_A - 3, ry, z0 + 3, P.oakDark, MAT_WOOD);
      g.box(PLAN_A - 5, ry, z1 - 3, PLAN_A - 3, ry, z1, P.oakDark, MAT_WOOD);
      g.box(PLAN_B + 3, ry, z0, PLAN_B + 5, ry, z0 + 3, P.oakDark, MAT_WOOD);
      g.box(PLAN_B + 3, ry, z1 - 3, PLAN_B + 5, ry, z1, P.oakDark, MAT_WOOD);
    }
  }
  g.box(PLAN_A - 5, roofBaseY + roofH, ridgeZ - 3, PLAN_B + 5, roofBaseY + roofH + 3, ridgeZ + 3, P.slateRidge, MAT_STONE);

  // 3 Front-Facing Attic Dormer Windows with warm glow
  for (const dx of [56, MID_X, 138]) {
    g.box(dx - 8, 108, 108, dx + 8, 125, 124, P.sunwheatPlasterA, MAT_STONE);
    g.box(dx - 9, 125, 106, dx + 9, 128, 125, P.terracotta, MAT_STONE);
    g.box(dx - 6, 129, 108, dx + 6, 131, 124, P.terracottaB, MAT_STONE);
    g.box(dx - 4, 132, 109, dx + 4, 133, 123, P.terracotta, MAT_STONE);
    g.box(dx - 4, 110, 123, dx + 4, 122, 124, PAL.windowWarm, MAT_LAMP);
    g.box(dx, 110, 124, dx, 122, 124, P.oakDark, MAT_WOOD);
    panesRaw.push({
      gx: dx,
      gy: 116,
      gz: 124.8,
      rot: [0, 0, 0],
      size: [+(8 * VS).toFixed(4), +(12 * VS).toFixed(4)],
      tint: 0xffefc2,
    });
  }

  // East Kiln-Brick Bread Oven Housing
  g.box(PLAN_B - 3, 3, 56, 189, 36, 92, P.brick, MAT_STONE);
  for (let s = 0; s < 6; s += 1) {
    g.box(PLAN_B, 37 + s, 56 + s, 190 - s * 2, 37 + s, 92 - s, s % 2 === 0 ? P.terracotta : P.terracottaB, MAT_STONE);
  }
  // Hollow bread oven firebox opening into 1F bakery (-X) with glowing red-charcoal embers
  g.clearBox(PLAN_B - 5, 8, 65, 182, 23, 83);
  g.box(PLAN_B - 1, 6, 67, 180, 8, 82, PAL.emberGlow, MAT_LAMP);

  // Tall Kiln-Brick Baking Chimney Stack with corbeled limestone crown
  g.box(170, 3, 68, 183, CHIMNEY_TOP_Y, 81, P.brick, MAT_STONE);
  g.box(169, CHIMNEY_TOP_Y - 12, 67, 184, CHIMNEY_TOP_Y - 10, 82, P.forgedIron, MAT_METAL);
  g.box(169, CHIMNEY_TOP_Y - 5, 67, 184, CHIMNEY_TOP_Y - 3, 82, P.limestoneMid, MAT_STONE);
  g.box(168, CHIMNEY_TOP_Y - 2, 66, 185, CHIMNEY_TOP_Y, 83, P.limestoneLight, MAT_STONE);
  // Continuous unobstructed hollow vertical chimney flue from oven chamber to open crown
  g.clearBox(FLUE_X0, 9, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 4, FLUE_Z1);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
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

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,11,9],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.35,"hz":3.6,"floorY":0,"ceiling":9.35}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
