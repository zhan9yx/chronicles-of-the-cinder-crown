/**
 * @file src/content/packs/premises/p3b_c1_prem_emeraldbough_silk_florist_pavilion.js
 * Unified Variant B Upgrade:
 * `c1_prem_emeraldbough_silk_florist_pavilion` (翠环曲木花艺锦衣雅轩 / Emeraldbough Silk Florist Pavilion)
 *
 * Preserves the Concord of the Emerald Bough T-wing pale travertine & curved ash-wood bentwood
 * silhouette at 0.0625m (1/16m) pitch with `paint()` surface craft & `ArchitecturalRelief`:
 * emerald-tiled intersecting pavilion roofs with exposed eave rafters, glazed botanical skylight
 * lantern, floral lattice conservatory windows, stepped stone piers & relieving arches,
 * emerald-and-ivory silk awnings, tiered flower buckets, and forged-iron flower-branch signboard,
 * while maintaining `levels_disconnected = 0` via a continuous walkable 1:2 switchback ash-wood
 * staircase and true unobstructed front, rear, and 2F floral balcony doorways.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../core/ArchitecturalRelief.js';

export const entryId = 'c1_prem_emeraldbough_silk_florist_pavilion';

const VS = 0.0625; // 1/16m Unified Variant B craft pitch (S = 1.28 vs 0.08m baseline)
const S = (v) => Math.round(v * 1.28);

const W = 205; // 12.8125m
const H = 190; // 11.875m
const D = 170; // 10.625m

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

// T-wing geometry: Main hall (x=20..184, z=23..97) + South Pavilion Wing (x=61..143, z=97..141)
const PLAN_A = 20;
const PLAN_B = 184;
const PLAN_C = 23;
const MAIN_Z1 = 97;
const WING_X0 = 61;
const WING_X1 = 143;
const PLAN_D = 141;
const MID_X = 102;
const WALL_T = 4;

const FLOOR1_TOP = 3;
const FLOOR2_SLAB = 49;
const FLOOR2_TOP = 51;
const PLATE = 97;

const FLUE_X0 = 40;
const FLUE_X1 = 45;
const FLUE_Z0 = 22;
const FLUE_Z1 = 27;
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
const MAT_FLOWER_SIGN = 'florist_flower_branch_sign';

const PAL = Object.freeze({
  plinthDeep: 0x6b655c,
  travertineDark: 0xc4b59e,
  travertineMid: 0xdcd0bc,
  travertineLight: 0xebe2d2,
  floorIvory: 0xe3d8c5,
  floorSageTile: 0x8ea692,
  ashDark: 0x5c3e26,
  ashMid: 0x7d5738,
  ashLight: 0xa87e58,
  emeraldTileA: 0x1f6b4e,
  emeraldTileB: 0x2a805e,
  emeraldDeep: 0x154d38,
  shutterSage: 0x557d62,
  brassGold: 0xd6a640,
  forgedIron: 0x2b3038,
  silkEmerald: 0x267a5a,
  silkIvory: 0xf2ead7,
  silkRose: 0xc95a72,
  bloomRose: 0xde647c,
  bloomLavender: 0x9b6ec2,
  bloomMarigold: 0xebb846,
  foliageLeaf: 0x3b7a48,
  lanternGlow: 0xffe6a3,
  windowWarm: 0xffd788,
  emberGlow: 0xff8229,
});

const pPlinthDeep = paint('ashlar', PAL.plinthDeep);
const pTravDark = paint('ashlar', PAL.travertineDark);
const pTravMid = paint('ashlar', PAL.travertineMid);
const pTravLight = paint('ashlar', PAL.travertineLight);
const pFloorIvory = paint('ashlar', PAL.floorIvory);
const pFloorSage = paint('glaze', PAL.floorSageTile);
const pAshDark = paint('timber', PAL.ashDark);
const pAshMid = paint('timber', PAL.ashMid);
const pAshLight = paint('timber', PAL.ashLight);
const pEmeraldA = paint('tile', PAL.emeraldTileA);
const pEmeraldB = paint('tile', PAL.emeraldTileB);
const pEmeraldDeep = paint('tile', PAL.emeraldDeep);
const pShutterSage = paint('timber', PAL.shutterSage);
const pBrassGold = paint('metal', PAL.brassGold);
const pForgedIron = paint('metal', PAL.forgedIron);
const pSilkEmerald = paint('silk', PAL.silkEmerald);
const pSilkIvory = paint('silk', PAL.silkIvory);
const pSilkRose = paint('silk', PAL.silkRose);
const pFoliage = paint('plaster', PAL.foliageLeaf);

function travertineCourse(x, y, z) {
  const h = ((x >> 2) + (y >> 2) + (z >> 2)) % 3;
  if (h === 0) return pTravLight(x, y, z);
  if (h === 1) return pTravMid(x, y, z);
  return pTravDark(x, y, z);
}

function emeraldRoof(x, y, z) {
  return ((y >> 1) & 1) === 0 ? pEmeraldA(x, y, z) : pEmeraldB(x, y, z);
}

function mosaicFloor(x, y, z) {
  return (((x >> 2) + (z >> 2)) & 1) === 0 ? pFloorIvory(x, y, z) : pFloorSage(x, y, z);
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
  name: '翠环曲木花艺锦衣雅轩',
  nameZh: '翠环曲木花艺锦衣雅轩',
  nameEn: 'Emeraldbough Silk Florist Pavilion',
  lore: '翠环林地匠人以浅色石灰华与曲木白蜡木营造的T翼双层花艺锦衣雅轩，立面排布雕花檐托、曲木壁柱、内凹花格玻璃橱窗与盛放花箱，翠绿象牙双色精品雨棚下悬花枝锻铁招牌与分层鲜花木桶。',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  category: 'building',
  premisesCategory: 'street_general_shop',
  polityId: 'concord_emerald_bough',
  stories: 2,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  minY: 0,
  doorW: +(31 * VS).toFixed(4),
  doorH: +(41 * VS).toFixed(4),
  voxelSizeMeters: VS,
});

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'main_pavilion_entrance',
      side: 'front',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_D),
      clearWidthM: +(31 * VS).toFixed(4),
      clearHeightM: +(41 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_garden_service_door',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(27 * VS).toFixed(4),
      clearHeightM: +(39 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_balcony_terrace_door',
      side: 'front',
      floor: 1,
      x: toX(S(33)),
      y: FLOOR2_M,
      z: toZ(MAIN_Z1),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_balcony_terrace_door',
      side: 'front',
      floor: 1,
      x: toX(S(127)),
      y: FLOOR2_M,
      z: toZ(MAIN_Z1),
      clearWidthM: +(22 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_ashwood_switchback_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(117), y: FLOOR1_M, z: toZ(54) }),
      exitLocal: Object.freeze({ x: toX(117), y: FLOOR2_M, z: toZ(35) }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_botanical_hearth_flue',
      unobstructed: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(FLUE_X0), y: toY(8), z: toZ(FLUE_Z0) }),
        max: Object.freeze({ x: toX(FLUE_X1), y: toY(CHIMNEY_TOP_Y), z: toZ(FLUE_Z1) }),
      }),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_floral_silk_showroom',
      name: '一楼花艺锦衣正厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: FLOOR1_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: FLOOR2_M, z: toZ(MAIN_Z1 - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'ground_pavilion_display_bay',
      name: '一楼南翼曲木花艺展厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(WING_X0 + WALL_T), y: FLOOR1_M, z: toZ(MAIN_Z1 - WALL_T) }),
        max: Object.freeze({ x: toX(WING_X1 - WALL_T), y: FLOOR2_M, z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'second_silk_atelier_hall',
      name: '二楼裁锦绘样工坊正厅',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(PLAN_A + WALL_T), y: FLOOR2_M, z: toZ(PLAN_C + WALL_T) }),
        max: Object.freeze({ x: toX(PLAN_B - WALL_T), y: toY(PLATE), z: toZ(MAIN_Z1 - WALL_T) }),
      }),
    }),
    Object.freeze({
      id: 'second_botanical_conservatory_bay',
      name: '二楼南翼花艺调香雅室',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(WING_X0 + WALL_T), y: FLOOR2_M, z: toZ(MAIN_Z1 - WALL_T) }),
        max: Object.freeze({ x: toX(WING_X1 - WALL_T), y: toY(PLATE), z: toZ(PLAN_D - WALL_T) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'silk_floral_counter', role: 'counter', x: toX(S(56)), y: FLOOR1_M, z: toZ(S(56)) }),
    Object.freeze({ id: 'botanical_display_island', role: 'display', x: toX(MID_X), y: FLOOR1_M, z: toZ(S(88)) }),
    Object.freeze({ id: 'upper_embroidery_table', role: 'workbench', x: toX(S(62)), y: FLOOR2_M, z: toZ(S(52)) }),
    Object.freeze({ id: 'upper_conservatory_planters', role: 'display', x: toX(MID_X), y: FLOOR2_M, z: toZ(S(92)) }),
  ]),
});

const SIGN_PIVOT = Object.freeze([toX(S(104)), toY(S(35)), toZ(PLAN_D + 10)]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: MAT_FLOWER_SIGN,
    mode: 'hinge',
    axis: Object.freeze([0, 0, 1]),
    pivot: SIGN_PIVOT,
    amplitude: 0.08,
    speed: 1.1,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_florist_main_entrance',
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D + 15)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D - 13)],
    ),
    makeSocket(
      'sock_florist_rear_door',
      [toX(MID_X), FLOOR1_M, toZ(PLAN_C - 13)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_C)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_C + 13)],
    ),
    makeSocket(
      'sock_florist_flower_sign',
      [toX(S(104)), FLOOR1_M, toZ(PLAN_D + 18)],
      [toX(S(104)), toY(S(28)), toZ(PLAN_D + 10)],
      [toX(S(104)), FLOOR1_M, toZ(PLAN_D + 20)],
      MAT_FLOWER_SIGN,
    ),
    makeSocket(
      'sock_florist_silk_counter',
      [toX(S(66)), FLOOR1_M, toZ(S(56))],
      [toX(S(56)), toY(14), toZ(S(56))],
      [toX(S(68)), FLOOR1_M, toZ(S(56))],
    ),
    makeSocket(
      'sock_florist_botanical_hearth',
      [toX(S(33)), FLOOR1_M, toZ(S(32))],
      [toX(S(33)), toY(10), toZ(S(24))],
      [toX(S(33)), FLOOR1_M, toZ(S(36))],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'main_pavilion_entrance',
      kind: 'door',
      socket: 'sock_florist_main_entrance',
      at: Object.freeze([toX(MID_X), FLOOR1_M, toZ(PLAN_D)]),
    }),
    Object.freeze({
      id: 'rear_garden_service_door',
      kind: 'door',
      socket: 'sock_florist_rear_door',
      at: Object.freeze([toX(MID_X), FLOOR1_M, toZ(PLAN_C)]),
    }),
    Object.freeze({
      id: 'flower_branch_sign_control',
      kind: 'control',
      node: MAT_FLOWER_SIGN,
      socket: 'sock_florist_flower_sign',
      at: Object.freeze([SIGN_PIVOT[0], toY(S(28)), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'silk_florist_counter',
      kind: 'counter',
      socket: 'sock_florist_silk_counter',
      at: Object.freeze([toX(S(56)), toY(14), toZ(S(56))]),
    }),
    Object.freeze({
      id: 'botanical_hearth_light',
      kind: 'light',
      socket: 'sock_florist_botanical_hearth',
      at: Object.freeze([toX(S(33)), toY(10), toZ(S(24))]),
    }),
  ]),
});

/**
 * Helper: stamp a tiered wooden flower bucket overflowing with colorful blooms.
 */
function stampFlowerBucket(g, cx, cz, bloomCol) {
  g.box(cx - 3, 3, cz - 3, cx + 3, 9, cz + 3, pAshMid, MAT_WOOD);
  g.box(cx - 3, 5, cz - 3, cx + 3, 6, cz + 3, pBrassGold, MAT_METAL);
  g.box(cx - 4, 10, cz - 4, cx + 4, 12, cz + 4, pFoliage, MAT_WOOD);
  g.box(cx - 3, 13, cz - 3, cx + 3, 15, cz + 3, bloomCol, MAT_WOOD);
  g.box(cx - 1, 16, cz - 1, cx + 1, 17, cz + 1, pSilkIvory, MAT_WOOD);
}

/**
 * Helper: stamp a warm brass floral lantern anchored directly to a wall or pillar.
 */
function stampWallLantern(g, lx, ly, lz) {
  g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 2, lz + 1, pBrassGold, MAT_METAL);
  g.box(lx, ly, lz, lx, ly + 1, lz, PAL.lanternGlow, MAT_LAMP);
}

/**
 * Helper: stamp a recessed floral lattice conservatory window with anchored travertine sill,
 * ash-wood mullions, sage shutters, flower planter box, warm glow backing, and glassPane.
 */
function stampFloralWindow(g, face, plane, u, v0, v1, halfW, withPlanter, bloomCol, isLod1, panesRaw) {
  const vm = (v0 + v1) >> 1;
  if (face === 'front' || face === 'rear') {
    const isFront = face === 'front';
    const out = isFront ? 1 : -1;
    const zIn = isFront ? plane - WALL_T : plane + WALL_T;
    const zMin = Math.min(zIn, plane + out * 4);
    const zMax = Math.max(zIn, plane + out * 4);
    const zBack = isFront ? plane - 2 : plane + 2;

    g.box(u - halfW - 3, v0 - 2, zMin, u + halfW + 3, v0, zMax, pTravLight, MAT_STONE);
    g.box(u - halfW - 3, v1, zMin, u + halfW + 3, v1 + 2, zMax, pAshDark, MAT_WOOD);
    g.box(u - halfW - 3, v0, Math.min(plane, plane + out * 2), u - halfW, v1, Math.max(plane, plane + out * 2), pAshDark, MAT_WOOD);
    g.box(u + halfW, v0, Math.min(plane, plane + out * 2), u + halfW + 3, v1, Math.max(plane, plane + out * 2), pAshDark, MAT_WOOD);
    g.box(u - halfW - 6, v0 + 1, Math.min(plane + out, plane + out * 2), u - halfW - 4, v1 - 1, Math.max(plane + out, plane + out * 2), pShutterSage, MAT_WOOD);
    g.box(u + halfW + 4, v0 + 1, Math.min(plane + out, plane + out * 2), u + halfW + 6, v1 - 1, Math.max(plane + out, plane + out * 2), pShutterSage, MAT_WOOD);

    g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, PAL.windowWarm, MAT_LAMP);
    if (!isLod1) {
      g.box(u, v0, Math.min(plane, plane + out), u, v1, Math.max(plane, plane + out), pAshMid, MAT_WOOD);
      g.box(u - halfW, vm, Math.min(plane, plane + out), u + halfW, vm, Math.max(plane, plane + out), pAshMid, MAT_WOOD);
      g.box(u - 1, vm - 1, Math.min(plane, plane + out), u + 1, vm + 1, Math.max(plane, plane + out), pBrassGold, MAT_METAL);
    }

    if (withPlanter) {
      const zp0 = Math.min(plane + out, plane + out * 4);
      const zp1 = Math.max(plane + out, plane + out * 4);
      g.box(u - halfW, v0 - 1, zp0, u + halfW, v0 + 1, zp1, pAshDark, MAT_WOOD);
      g.box(u - halfW + 1, v0 + 2, zp0, u + halfW - 1, v0 + 4, zp1, pFoliage, MAT_WOOD);
      g.box(u - halfW + 2, v0 + 4, zp0, u + halfW - 2, v0 + 5, zp1, bloomCol, MAT_WOOD);
    }

    panesRaw.push({
      gx: u,
      gy: (v0 + v1) * 0.5,
      gz: plane + out * 0.5,
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: 0xfff0c8,
    });
  } else {
    const isRight = face === 'right';
    const out = isRight ? 1 : -1;
    const xIn = isRight ? plane - WALL_T : plane + WALL_T;
    const xMin = Math.min(xIn, plane + out * 4);
    const xMax = Math.max(xIn, plane + out * 4);
    const xBack = isRight ? plane - 2 : plane + 2;

    g.box(xMin, v0 - 2, u - halfW - 3, xMax, v0, u + halfW + 3, pTravLight, MAT_STONE);
    g.box(xMin, v1, u - halfW - 3, xMax, v1 + 2, u + halfW + 3, pAshDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u - halfW - 3, Math.max(plane, plane + out * 2), v1, u - halfW, pAshDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u + halfW, Math.max(plane, plane + out * 2), v1, u + halfW + 3, pAshDark, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u - halfW - 6, Math.max(plane + out, plane + out * 2), v1 - 1, u - halfW - 4, pShutterSage, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u + halfW + 4, Math.max(plane + out, plane + out * 2), v1 - 1, u + halfW + 6, pShutterSage, MAT_WOOD);

    g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, PAL.windowWarm, MAT_LAMP);
    if (!isLod1) {
      g.box(Math.min(plane, plane + out), v0, u, Math.max(plane, plane + out), v1, u, pAshMid, MAT_WOOD);
      g.box(Math.min(plane, plane + out), vm, u - halfW, Math.max(plane, plane + out), vm, u + halfW, pAshMid, MAT_WOOD);
      g.box(Math.min(plane, plane + out), vm - 1, u - 1, Math.max(plane, plane + out), vm + 1, u + 1, pBrassGold, MAT_METAL);
    }

    if (withPlanter) {
      const xp0 = Math.min(plane + out, plane + out * 4);
      const xp1 = Math.max(plane + out, plane + out * 4);
      g.box(xp0, v0 - 1, u - halfW, xp1, v0 + 1, u + halfW, pAshDark, MAT_WOOD);
      g.box(xp0, v0 + 2, u - halfW + 1, xp1, v0 + 4, u + halfW - 1, pFoliage, MAT_WOOD);
      g.box(xp0, v0 + 4, u - halfW + 2, xp1, v0 + 5, u + halfW - 2, bloomCol, MAT_WOOD);
    }

    panesRaw.push({
      gx: plane + out * 0.5,
      gy: (v0 + v1) * 0.5,
      gz: u,
      rot: [0, Math.PI * 0.5, 0],
      size: [+((halfW * 2) * VS).toFixed(4), +((v1 - v0) * VS).toFixed(4)],
      tint: 0xfff0c8,
    });
  }
}

/**
 * 1. Grounded flush travertine plinth & flanking forecourt floral terraces (`y = 0..2`).
 */
function buildFoundation(g, isLod1) {
  // Main transverse hall plinth + forecourt terraces under West & East balconies
  g.box(PLAN_A - 5, 0, PLAN_C - 5, PLAN_B + 5, 1, MAIN_Z1 + 33, pPlinthDeep, MAT_STONE);
  g.box(PLAN_A - 4, 2, PLAN_C - 4, PLAN_B + 4, 2, MAIN_Z1 + 32, pTravDark, MAT_STONE);

  // South Pavilion Wing plinth + front entrance apron
  g.box(WING_X0 - 5, 0, MAIN_Z1, WING_X1 + 5, 1, PLAN_D + 13, pPlinthDeep, MAT_STONE);
  g.box(WING_X0 - 4, 2, MAIN_Z1, WING_X1 + 4, 2, PLAN_D + 12, pTravLight, MAT_STONE);

  // Rear garden doorway landing
  g.box(S(64), 0, PLAN_C - 10, S(96), 2, PLAN_C, pTravMid, MAT_STONE);

  // Interior pale ivory & sage checkerboard floor
  fillPatternBox(g, PLAN_A, 2, PLAN_C, PLAN_B, 2, MAIN_Z1, mosaicFloor, MAT_STONE);
  fillPatternBox(g, WING_X0, 2, MAIN_Z1, WING_X1, 2, PLAN_D, mosaicFloor, MAT_STONE);

  // Tiered florist flower buckets on West & East forecourt terraces
  if (!isLod1) {
    stampFlowerBucket(g, S(24), S(92), PAL.bloomRose);
    stampFlowerBucket(g, S(38), S(92), PAL.bloomLavender);
    stampFlowerBucket(g, S(122), S(92), PAL.bloomMarigold);
    stampFlowerBucket(g, S(136), S(92), PAL.bloomRose);
    stampFlowerBucket(g, S(56), PLAN_D + 6, PAL.bloomMarigold);
    stampFlowerBucket(g, S(104), PLAN_D + 6, PAL.bloomLavender);
  }
}

/**
 * 2. T-Wing Two-Story Travertine & Ash-Wood Bentwood Shell, Flanking 2F Floral Balconies,
 *    Continuous 1:2 Switchback Staircase, Cleared Doorways, Interior Furnishings & Relief.
 */
function buildPavilionShellAndInterior(g, isLod1, panesRaw, clothRaw) {
  // 1F Travertine Shell (Main hall + South Pavilion Wing, y = 3..48)
  fillPatternBox(g, PLAN_A, 3, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, MAIN_Z1, travertineCourse, MAT_STONE);
  fillPatternBox(g, WING_X0, 3, MAIN_Z1 - 3, WING_X1, FLOOR2_SLAB - 1, PLAN_D, travertineCourse, MAT_STONE);

  // Moulded travertine & ash-wood belt course at 2F floor line (y = 48..51)
  g.box(PLAN_A - 3, FLOOR2_SLAB - 1, PLAN_C - 3, PLAN_B + 3, FLOOR2_SLAB - 1, MAIN_Z1 + 3, pTravLight, MAT_STONE);
  g.box(PLAN_A - 3, FLOOR2_SLAB, PLAN_C - 3, PLAN_B + 3, FLOOR2_TOP, MAIN_Z1 + 3, pAshDark, MAT_WOOD);
  g.box(WING_X0 - 3, FLOOR2_SLAB - 1, MAIN_Z1, WING_X1 + 3, FLOOR2_SLAB - 1, PLAN_D + 3, pTravLight, MAT_STONE);
  g.box(WING_X0 - 3, FLOOR2_SLAB, MAIN_Z1, WING_X1 + 3, FLOOR2_TOP, PLAN_D + 3, pAshDark, MAT_WOOD);

  // Carve 1F interior cleanly across T-wing (zero interior partition blocking the T-junction!)
  g.clearBox(PLAN_A + WALL_T, 3, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, MAIN_Z1 - WALL_T);
  g.clearBox(WING_X0 + WALL_T, 3, MAIN_Z1 - WALL_T - 1, WING_X1 - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Curved Ash-Wood & Ivory-Plaster Atelier Story (y = 52..PLATE)
  g.box(PLAN_A - 1, FLOOR2_TOP + 1, PLAN_C - 1, PLAN_B + 1, PLATE, MAIN_Z1 + 1, pTravLight, MAT_STONE);
  g.box(WING_X0 - 1, FLOOR2_TOP + 1, MAIN_Z1 - 1, WING_X1 + 1, PLATE, PLAN_D + 1, pTravLight, MAT_STONE);

  // Carve 2F interior cleanly from FLOOR2_TOP (y = 51) to PLATE
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, MAIN_Z1 - WALL_T);
  g.clearBox(WING_X0 + WALL_T, FLOOR2_TOP, MAIN_Z1 - WALL_T - 1, WING_X1 - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F ash-wood deck (y = 49..50, standing FLOOR2_TOP = 51 -> 3.1875m)
  g.box(PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, MAIN_Z1 - WALL_T, pAshMid, MAT_WOOD);
  g.box(WING_X0 + WALL_T, FLOOR2_SLAB, MAIN_Z1 - WALL_T, WING_X1 - WALL_T, FLOOR2_SLAB + 1, PLAN_D - WALL_T, pAshMid, MAT_WOOD);

  // Flanking West & East 2F Floral Garden Balconies supported by bentwood corner columns
  const balZ = S(98); // 125
  for (const [bx0, bx1, colX] of [[PLAN_A, WING_X0 - 1, PLAN_A + 3], [WING_X1 + 1, PLAN_B, PLAN_B - 3]]) {
    // Grounded bentwood columns supporting balcony deck
    g.box(colX - 2, 3, balZ - 4, colX + 1, FLOOR2_SLAB - 1, balZ - 1, pAshDark, MAT_WOOD);
    g.box(colX - 3, 3, balZ - 5, colX + 2, 7, balZ, pTravLight, MAT_STONE);
    g.box(colX - 3, FLOOR2_SLAB - 5, balZ - 5, colX + 2, FLOOR2_SLAB - 1, balZ, pAshLight, MAT_WOOD);
    // Solid balcony deck (y = 49..50, flush with FLOOR2_TOP = 51)
    g.box(bx0, FLOOR2_SLAB, MAIN_Z1 + 1, bx1, FLOOR2_SLAB + 1, balZ, pAshMid, MAT_WOOD);
    // Carved travertine & ash-wood balcony balustrade
    g.box(bx0, FLOOR2_TOP, balZ - 2, bx1, FLOOR2_TOP + 11, balZ, pTravLight, MAT_STONE);
    g.box(bx0, FLOOR2_TOP + 11, balZ - 2, bx1, FLOOR2_TOP + 13, balZ, pAshDark, MAT_WOOD);
    const outerX = colX === PLAN_A + 3 ? bx0 : bx1 - 2;
    g.box(outerX, FLOOR2_TOP, MAIN_Z1 + 1, outerX + 2, FLOOR2_TOP + 11, balZ, pTravLight, MAT_STONE);
    g.box(outerX, FLOOR2_TOP + 11, MAIN_Z1 + 1, outerX + 2, FLOOR2_TOP + 13, balZ, pAshDark, MAT_WOOD);
  }

  // TRUE CLEARED 2F WEST & EAST FLORAL BALCONY DOORWAYS (z = MAIN_Z1 = 97, y = 51..87)
  for (const [dx0, dx1] of [[32, 53], [152, 173]]) {
    g.clearBox(dx0, FLOOR2_TOP, MAIN_Z1 - 5, dx1, 87, MAIN_Z1 + 5);
    g.box(dx0 - 2, FLOOR2_TOP, MAIN_Z1, dx0 - 1, 88, MAIN_Z1 + 3, pAshDark, MAT_WOOD);
    g.box(dx1 + 1, FLOOR2_TOP, MAIN_Z1, dx1 + 2, 88, MAIN_Z1 + 3, pAshDark, MAT_WOOD);
    g.box(dx0 - 3, 88, MAIN_Z1 - 1, dx1 + 3, 91, MAIN_Z1 + 4, pAshDark, MAT_WOOD);
  }

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK ASH-WOOD STAIRCASE (East hall: x=118..180, z=27..61)
  g.clearBox(118, FLOOR2_SLAB - 1, 27, 180, PLATE - 1, 61);

  // Flight 1: ascends East (+X) along z=46..61 (width 1.00m), 24 steps x=118..165, y=3..26
  for (let s = 0; s < 24; s += 1) {
    const sy = 3 + s;
    const xLo = 118 + s * 2;
    const xHi = xLo + 1;
    if (sy > 3) {
      g.box(xLo, 3, 46, xHi, sy - 1, 61, pTravDark, MAT_STONE);
    }
    g.box(xLo, sy, 46, xHi, sy, 61, pAshLight, MAT_WOOD);
  }
  // East Mid-Landing (x=166..180, z=27..61, depth 0.94m, top y=26 -> standing y=27)
  g.box(166, 3, 27, 180, 25, 61, pTravDark, MAT_STONE);
  g.box(166, 26, 27, 180, 26, 61, pAshLight, MAT_WOOD);

  // Flight 2: ascends West (-X) along z=27..42 (width 1.00m), 24 steps x=165..118, y=27..50 -> flush at x=117
  for (let s = 0; s < 24; s += 1) {
    const sy = 27 + s;
    const xHi = 165 - s * 2;
    const xLo = xHi - 1;
    g.box(xLo, 3, 27, xHi, sy - 1, 42, pTravDark, MAT_STONE);
    g.box(xLo, sy, 27, xHi, sy, 42, pAshLight, MAT_WOOD);
  }
  // Protective 2F ash-wood balustrade around stairwell (leaving Flight 2 exit x=117, z=27..42 wide open)
  g.box(117, FLOOR2_TOP, 62, 180, FLOOR2_TOP + 12, 64, pAshDark, MAT_WOOD);
  g.box(116, FLOOR2_TOP, 43, 117, FLOOR2_TOP + 12, 64, pAshDark, MAT_WOOD);

  if (!isLod1) {
    // 1F Showroom Furnishings (curved silk & floral counter, silk bolt shelves, central floral island)
    g.box(S(51), 3, S(49), S(61), 13, S(63), pAshMid, MAT_WOOD);
    g.box(S(50), 14, S(48), S(62), 15, S(64), pTravLight, MAT_STONE);
    g.box(S(53), 16, S(52), S(59), 19, S(55), pSilkEmerald, MAT_WOOD);
    g.box(S(53), 16, S(57), S(59), 19, S(60), pSilkRose, MAT_WOOD);
    // Central botanical floral display island in South Pavilion bay
    g.box(S(74), 3, S(84), S(86), 10, S(92), pTravLight, MAT_STONE);
    g.box(S(75), 11, S(85), S(85), 13, S(91), pFoliage, MAT_WOOD);
    g.box(S(76), 14, S(86), S(80), 17, S(90), PAL.bloomRose, MAT_WOOD);
    g.box(S(81), 14, S(86), S(84), 17, S(90), PAL.bloomMarigold, MAT_WOOD);
    // West wall silk bolt display racks
    g.box(S(20), 3, S(42), S(25), 36, S(68), pAshDark, MAT_WOOD);
    g.clearBox(S(22), 5, S(44), S(26), 33, S(66));
    for (const [ry, fn] of [[8, pSilkEmerald], [18, pSilkRose], [28, pSilkIvory]]) {
      g.box(S(21), ry, S(44), S(25), ry + 4, S(66), fn, MAT_WOOD);
    }

    // 2F Silk Atelier & Botanical Conservatory Furnishings
    g.box(S(55), FLOOR2_TOP, S(47), S(69), FLOOR2_TOP + 10, S(57), pAshMid, MAT_WOOD);
    g.box(S(54), FLOOR2_TOP + 11, S(46), S(70), FLOOR2_TOP + 13, S(58), pAshLight, MAT_WOOD);
    g.box(S(57), FLOOR2_TOP + 14, S(49), S(67), FLOOR2_TOP + 14, S(55), pSilkEmerald, MAT_WOOD);
    g.box(S(72), FLOOR2_TOP, S(88), S(88), FLOOR2_TOP + 9, S(96), pTravLight, MAT_STONE);
    g.box(S(73), FLOOR2_TOP + 10, S(89), S(87), FLOOR2_TOP + 13, S(95), pFoliage, MAT_WOOD);
    g.box(S(75), FLOOR2_TOP + 14, S(90), S(85), FLOOR2_TOP + 15, S(94), PAL.bloomLavender, MAT_WOOD);
  }

  // ArchitecturalRelief: stepped piers & relieving arches on 6.25cm facades
  const fSouthWing = wallFrame(g, 'front', PLAN_D);
  const fRear = wallFrame(g, 'rear', PLAN_C);
  const fLeftMain = wallFrame(g, 'left', PLAN_A);
  const fRightMain = wallFrame(g, 'right', PLAN_B);

  if (!isLod1) {
    // Stepped travertine corner piers on South Wing, Rear North Wall, and West/East Main Hall
    for (const u of [WING_X0 + 4, WING_X1 - 4]) {
      steppedPier(fSouthWing, { center: u, base: 3, spring: FLOOR2_SLAB - 2, half: 3, stone: pTravMid, trim: pTravLight });
    }
    for (const u of [PLAN_A + 5, WING_X0 + 2, WING_X1 - 2, PLAN_B - 5]) {
      steppedPier(fRear, { center: u, base: 3, spring: FLOOR2_SLAB - 2, half: 3, stone: pTravMid, trim: pTravLight });
    }
    for (const u of [PLAN_C + 5, MAIN_Z1 - 5]) {
      steppedPier(fLeftMain, { center: u, base: 3, spring: FLOOR2_SLAB - 2, half: 3, stone: pTravMid, trim: pTravLight });
      steppedPier(fRightMain, { center: u, base: 3, spring: FLOOR2_SLAB - 2, half: 3, stone: pTravMid, trim: pTravLight });
    }
  }

  // TRUE CLEARED FRONT MAIN PAVILION ARCHED ENTRANCE (z=PLAN_D=141, x=87..117, y=3..46)
  const doorR = 15;
  const doorSpring = 31;
  for (let dx = -doorR; dx <= doorR; dx += 1) {
    const topY = doorSpring + Math.floor(Math.sqrt(Math.max(0, doorR * doorR - dx * dx)));
    g.clearBox(MID_X + dx, 3, PLAN_D - 5, MID_X + dx, topY, PLAN_D + 5);
  }
  // Sculpted stone & brass arch ring framing front main pavilion portal
  archRing(fSouthWing, {
    center: MID_X,
    spring: doorSpring,
    radius: doorR + 1,
    thickness: 3,
    depth: 3,
    stone: pAshDark,
    joint: pBrassGold,
  });

  // Curved bentwood porch hood & emerald-and-ivory awning over front entrance
  g.box(S(62), 48, PLAN_D + 1, S(98), 50, PLAN_D + 12, pAshDark, MAT_WOOD);
  for (let s = 0; s < 5; s += 1) {
    fillPatternBox(g, S(61), 51 + s, PLAN_D + 1 + s * 2, S(99), 51 + s, PLAN_D + 13 - s, emeraldRoof, MAT_STONE);
  }
  clothRaw.push({
    gx: MID_X,
    gy: 45,
    gz: PLAN_D + 11.8,
    rot: [0, 0, 0],
    size: [+(38 * VS).toFixed(4), +(8 * VS).toFixed(4)],
    tint: 0x1f6b4e,
    pin: 'top',
    amplitude: 0.045,
  });

  // TRUE CLEARED REAR GARDEN SERVICE DOORWAY (z=PLAN_C=23, x=89..115, y=3..41)
  g.clearBox(89, 3, PLAN_C - 5, 115, 41, PLAN_C + 5);
  g.box(86, 3, PLAN_C - 3, 88, 42, PLAN_C + 1, pAshDark, MAT_WOOD);
  g.box(116, 3, PLAN_C - 3, 118, 42, PLAN_C + 1, pAshDark, MAT_WOOD);
  g.box(85, 42, PLAN_C - 4, 119, 44, PLAN_C + 1, pAshDark, MAT_WOOD);
  if (!isLod1) {
    archRing(fRear, {
      center: MID_X,
      spring: 44,
      radius: 13,
      thickness: 2,
      depth: 2,
      stone: pTravLight,
      joint: pAshDark,
    });
    // Relieving arch crowning 2F South Wing central conservatory window
    archRing(fSouthWing, {
      center: MID_X,
      spring: S(64) + 3,
      radius: 8,
      thickness: 2,
      depth: 2,
      stone: pTravLight,
      joint: pBrassGold,
    });
  }

  // Curved Ash-Wood Corner & Bay Pilasters + Eaves Corbels on all facades
  for (const px of [PLAN_A + 3, WING_X0, WING_X1, PLAN_B - 3]) {
    g.box(px - 1, 3, PLAN_C - 3, px + 1, PLATE, PLAN_C - 1, pAshDark, MAT_WOOD);
  }
  for (const px of [WING_X0 + 3, WING_X1 - 3]) {
    g.box(px - 1, 3, PLAN_D + 1, px + 1, PLATE, PLAN_D + 3, pAshDark, MAT_WOOD);
  }
  for (const pz of [PLAN_C + 3, S(47), MAIN_Z1 - 3]) {
    g.box(PLAN_A - 3, 3, pz - 1, PLAN_A - 1, PLATE, pz + 1, pAshDark, MAT_WOOD);
    g.box(PLAN_B + 1, 3, pz - 1, PLAN_B + 3, PLATE, pz + 1, pAshDark, MAT_WOOD);
  }
  // Eaves cornice rails
  g.box(PLAN_A - 4, PLATE - 2, PLAN_C - 4, PLAN_B + 4, PLATE, MAIN_Z1 + 4, pAshDark, MAT_WOOD);
  g.box(WING_X0 - 4, PLATE - 2, MAIN_Z1, WING_X1 + 4, PLATE, PLAN_D + 4, pAshDark, MAT_WOOD);

  // Forged-iron bracket + attached swinging flower-branch guild signboard (`florist_flower_branch_sign`)
  const sx = S(104);
  g.box(sx - 1, 46, PLAN_D + 1, sx + 1, 48, PLAN_D + 15, pForgedIron, MAT_METAL);
  g.box(sx - 1, 36, PLAN_D + 1, sx + 1, 46, PLAN_D + 4, pForgedIron, MAT_METAL);
  g.box(sx - 1, 43, PLAN_D + 6, sx + 1, 45, PLAN_D + 8, pForgedIron, MAT_FLOWER_SIGN);
  g.box(sx - 1, 43, PLAN_D + 11, sx + 1, 45, PLAN_D + 13, pForgedIron, MAT_FLOWER_SIGN);
  g.box(sx - 1, 32, PLAN_D + 5, sx + 1, 42, PLAN_D + 14, pSilkIvory, MAT_FLOWER_SIGN);
  g.box(sx - 2, 35, PLAN_D + 8, sx + 2, 40, PLAN_D + 11, PAL.bloomRose, MAT_FLOWER_SIGN);
  g.box(sx - 2, 33, PLAN_D + 6, sx + 2, 36, PLAN_D + 13, pFoliage, MAT_FLOWER_SIGN);

  // Emerald & Ivory Silk Boutique Awnings & Banners anchored to solid wood crossbars
  g.box(S(22), 46, MAIN_Z1 + 1, S(44), 48, MAIN_Z1 + 6, pAshDark, MAT_WOOD);
  g.box(S(116), 46, MAIN_Z1 + 1, S(138), 48, MAIN_Z1 + 6, pAshDark, MAT_WOOD);
  g.box(S(52), 84, PLAN_D + 1, S(61), 86, PLAN_D + 5, pAshDark, MAT_WOOD);
  g.box(S(99), 84, PLAN_D + 1, S(108), 86, PLAN_D + 5, pAshDark, MAT_WOOD);
  clothRaw.push(
    { gx: S(33), gy: 41, gz: MAIN_Z1 + 5.8, rot: [0, 0, 0], size: [+(26 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: 0x267a5a, pin: 'top', amplitude: 0.045 },
    { gx: S(127), gy: 41, gz: MAIN_Z1 + 5.8, rot: [0, 0, 0], size: [+(26 * VS).toFixed(4), +(9 * VS).toFixed(4)], tint: 0xf2ead7, pin: 'top', amplitude: 0.045 },
    { gx: S(56.5), gy: 74, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)], tint: 0x267a5a, pin: 'top', amplitude: 0.055 },
    { gx: S(103.5), gy: 74, gz: PLAN_D + 4.5, rot: [0, 0, 0], size: [+(9 * VS).toFixed(4), +(20 * VS).toFixed(4)], tint: 0xc95a72, pin: 'top', amplitude: 0.055 },
  );

  // Warm Nighttime Floral Wall Lanterns (firmly anchored into solid walls!)
  for (const [lx, ly, lz] of [
    [S(64), S(28), PLAN_D + 3],
    [S(96), S(28), PLAN_D + 3],
    [S(66), S(28), PLAN_C - 3],
    [S(94), S(28), PLAN_C - 3],
    [S(45), S(58), MAIN_Z1 + 3],
    [S(115), S(58), MAIN_Z1 + 3],
    [S(52), S(26), S(106)],
    [S(108), S(26), S(106)],
    [S(52), S(62), S(106)],
    [S(108), S(62), S(106)],
  ]) {
    stampWallLantern(g, lx, ly, lz);
  }

  // Four-Sided Floral Lattice Conservatory Windows (with warm glow + glassPanes)
  stampFloralWindow(g, 'front', PLAN_D, S(64), S(48), S(64), 6, true, PAL.bloomRose, isLod1, panesRaw);
  stampFloralWindow(g, 'front', PLAN_D, MID_X, S(48), S(64), 8, true, PAL.bloomMarigold, isLod1, panesRaw);
  stampFloralWindow(g, 'front', PLAN_D, S(96), S(48), S(64), 6, true, PAL.bloomLavender, isLod1, panesRaw);
  stampFloralWindow(g, 'front', MAIN_Z1, S(33), S(14), S(28), 8, true, PAL.bloomRose, isLod1, panesRaw);
  stampFloralWindow(g, 'front', MAIN_Z1, S(127), S(14), S(28), 8, true, PAL.bloomMarigold, isLod1, panesRaw);

  // Rear North Wall windows (clear of rear door on 1F and chimney)
  stampFloralWindow(g, 'rear', PLAN_C, S(54), S(14), S(28), 6, false, PAL.bloomRose, isLod1, panesRaw);
  stampFloralWindow(g, 'rear', PLAN_C, S(116), S(14), S(28), 8, false, PAL.bloomLavender, isLod1, panesRaw);
  stampFloralWindow(g, 'rear', PLAN_C, S(54), S(48), S(64), 8, true, PAL.bloomRose, isLod1, panesRaw);
  stampFloralWindow(g, 'rear', PLAN_C, MID_X, S(48), S(64), 8, true, PAL.bloomMarigold, isLod1, panesRaw);
  stampFloralWindow(g, 'rear', PLAN_C, S(116), S(48), S(64), 8, true, PAL.bloomLavender, isLod1, panesRaw);

  // West & East Side Walls (Main Hall + South Pavilion Wing sides)
  stampFloralWindow(g, 'left', PLAN_A, S(47), S(14), S(28), 8, true, PAL.bloomLavender, isLod1, panesRaw);
  stampFloralWindow(g, 'left', PLAN_A, S(47), S(48), S(64), 8, true, PAL.bloomRose, isLod1, panesRaw);
  stampFloralWindow(g, 'right', PLAN_B, S(47), S(14), S(28), 8, true, PAL.bloomMarigold, isLod1, panesRaw);
  stampFloralWindow(g, 'right', PLAN_B, S(47), S(48), S(64), 8, true, PAL.bloomLavender, isLod1, panesRaw);

  stampFloralWindow(g, 'left', WING_X0, S(93), S(14), S(28), 6, false, PAL.bloomRose, isLod1, panesRaw);
  stampFloralWindow(g, 'left', WING_X0, S(93), S(48), S(64), 6, true, PAL.bloomMarigold, isLod1, panesRaw);
  stampFloralWindow(g, 'right', WING_X1, S(93), S(14), S(28), 6, false, PAL.bloomLavender, isLod1, panesRaw);
  stampFloralWindow(g, 'right', WING_X1, S(93), S(48), S(64), 6, true, PAL.bloomRose, isLod1, panesRaw);

  if (!isLod1) {
    // Extra decorative 2F balcony corner flower urns
    g.box(S(20), FLOOR2_TOP, S(91), S(24), FLOOR2_TOP + 6, S(95), pTravLight, MAT_STONE);
    g.box(S(21), FLOOR2_TOP + 7, S(92), S(23), FLOOR2_TOP + 10, S(94), PAL.bloomRose, MAT_WOOD);
    g.box(S(136), FLOOR2_TOP, S(91), S(140), FLOOR2_TOP + 6, S(95), pTravLight, MAT_STONE);
    g.box(S(137), FLOOR2_TOP + 7, S(92), S(139), FLOOR2_TOP + 10, S(94), PAL.bloomMarigold, MAT_WOOD);
  }
}

/**
 * 3. Intersecting Emerald-Tiled T-Wing Pavilion Roofs, Central Glazed Botanical Skylight
 *    Lantern, and West Botanical Hearth with True Unobstructed Hollow Chimney Flue.
 */
function buildRoofSkylightAndHearth(g, isLod1, panesRaw) {
  const roofBaseY = PLATE;
  const mainRidgeZ = (PLAN_C + MAIN_Z1) >> 1; // 60
  const mainHalfD = (MAIN_Z1 - PLAN_C) >> 1; // 37
  const roofH = 44;

  // Main Transverse Emerald-Tiled Gable Roof (running East-West)
  for (let h = 0; h <= roofH; h += 1) {
    const spanZ = Math.max(0, Math.round((mainHalfD + 6) * (1 - h / roofH)));
    const z0 = mainRidgeZ - spanZ;
    const z1 = mainRidgeZ + spanZ;
    const ry = roofBaseY + h;
    fillPatternBox(g, PLAN_A - 5, ry, z0, PLAN_B + 5, ry, z0 + 3, emeraldRoof, MAT_STONE);
    fillPatternBox(g, PLAN_A - 5, ry, z1 - 3, PLAN_B + 5, ry, z1, emeraldRoof, MAT_STONE);
    if (spanZ > 5) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 1, ry, z1 - 3, pTravLight, MAT_STONE);
      g.box(PLAN_B - 1, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, pTravLight, MAT_STONE);
      g.box(PLAN_A - 5, ry, z0, PLAN_A - 3, ry, z0 + 2, pAshDark, MAT_WOOD);
      g.box(PLAN_A - 5, ry, z1 - 2, PLAN_A - 3, ry, z1, pAshDark, MAT_WOOD);
      g.box(PLAN_B + 3, ry, z0, PLAN_B + 5, ry, z0 + 2, pAshDark, MAT_WOOD);
      g.box(PLAN_B + 3, ry, z1 - 2, PLAN_B + 5, ry, z1, pAshDark, MAT_WOOD);
    }
  }
  g.box(PLAN_A - 5, roofBaseY + roofH, mainRidgeZ - 2, PLAN_B + 5, roofBaseY + roofH + 3, mainRidgeZ + 2, pEmeraldDeep, MAT_STONE);

  // Intersecting South Pavilion Wing Cross-Gable Roof (running North-South)
  const wingHalfW = (WING_X1 - WING_X0) >> 1; // 41
  for (let h = 0; h <= roofH; h += 1) {
    const spanX = Math.max(0, Math.round((wingHalfW + 6) * (1 - h / roofH)));
    const x0 = MID_X - spanX;
    const x1 = MID_X + spanX;
    const ry = roofBaseY + h;
    fillPatternBox(g, x0, ry, mainRidgeZ, x0 + 3, ry, PLAN_D + 5, emeraldRoof, MAT_STONE);
    fillPatternBox(g, x1 - 3, ry, mainRidgeZ, x1, ry, PLAN_D + 5, emeraldRoof, MAT_STONE);
    if (spanX > 5) {
      g.box(x0 + 3, ry, PLAN_D - 1, x1 - 3, ry, PLAN_D + 1, pTravLight, MAT_STONE);
      g.box(x0, ry, PLAN_D + 3, x0 + 2, ry, PLAN_D + 5, pAshDark, MAT_WOOD);
      g.box(x1 - 2, ry, PLAN_D + 3, x1, ry, PLAN_D + 5, pAshDark, MAT_WOOD);
    }
  }
  g.box(MID_X - 2, roofBaseY + roofH, mainRidgeZ, MID_X + 2, roofBaseY + roofH + 3, PLAN_D + 5, pEmeraldDeep, MAT_STONE);

  // Exposed ash-wood eave rafters along North/South main eaves & South Wing side eaves
  if (!isLod1) {
    for (let rx = PLAN_A + 6; rx <= PLAN_B - 6; rx += 12) {
      g.box(rx, PLATE - 3, PLAN_C - 6, rx + 1, PLATE - 1, PLAN_C, pAshDark, MAT_WOOD);
      if (rx < WING_X0 - 4 || rx > WING_X1 + 4) {
        g.box(rx, PLATE - 3, MAIN_Z1, rx + 1, PLATE - 1, MAIN_Z1 + 6, pAshDark, MAT_WOOD);
      }
    }
    for (let rz = MAIN_Z1 + 8; rz <= PLAN_D - 4; rz += 12) {
      g.box(WING_X0 - 6, PLATE - 3, rz, WING_X0, PLATE - 1, rz + 1, pAshDark, MAT_WOOD);
      g.box(WING_X1, PLATE - 3, rz, WING_X1 + 6, PLATE - 1, rz + 1, pAshDark, MAT_WOOD);
    }
  }

  // Central Glazed Botanical Skylight Lantern
  const lX0 = S(66);
  const lX1 = S(94);
  const lZ0 = S(33);
  const lZ1 = S(61);
  g.box(lX0, S(102), lZ0, lX1, S(109), lZ1, pAshDark, MAT_WOOD);
  g.clearBox(lX0 + 4, S(102), lZ0 + 4, lX1 - 4, S(122), lZ1 - 4);
  for (const [px, pz] of [[lX0, lZ0], [lX1 - 3, lZ0], [lX0, lZ1 - 3], [lX1 - 3, lZ1 - 3]]) {
    g.box(px, S(109), pz, px + 3, S(123), pz + 3, pAshDark, MAT_WOOD);
  }
  // Warm illuminated skylight core & brass muntins
  g.box(lX0 + 4, S(111), lZ0 + 4, lX1 - 4, S(120), lZ1 - 4, PAL.lanternGlow, MAT_LAMP);
  g.box(MID_X - 1, S(109), lZ0, MID_X + 1, S(123), lZ0 + 1, pBrassGold, MAT_METAL);
  g.box(MID_X - 1, S(109), lZ1 - 1, MID_X + 1, S(123), lZ1, pBrassGold, MAT_METAL);
  g.box(lX0, S(109), mainRidgeZ - 1, lX0 + 1, S(123), mainRidgeZ + 1, pBrassGold, MAT_METAL);
  g.box(lX1 - 1, S(109), mainRidgeZ - 1, lX1, S(123), mainRidgeZ + 1, pBrassGold, MAT_METAL);

  // Skylight emerald pyramidal roof & brass finial
  for (let h = 0; h <= 12; h += 1) {
    const ins = Math.floor(h * 1.5);
    const rx0 = lX0 - 3 + ins;
    const rx1 = lX1 + 3 - ins;
    const rz0 = lZ0 - 3 + ins;
    const rz1 = lZ1 + 3 - ins;
    if (rx0 > rx1 || rz0 > rz1) break;
    fillPatternBox(g, rx0, S(123) + h, rz0, rx1, S(123) + h, rz1, emeraldRoof, MAT_STONE);
  }
  g.box(MID_X - 1, S(133), mainRidgeZ - 1, MID_X + 1, S(138), mainRidgeZ + 1, pBrassGold, MAT_METAL);

  // Skylight glass panes on front & rear faces
  panesRaw.push(
    { gx: MID_X, gy: S(115.5), gz: lZ1 + 0.4, rot: [0, 0, 0], size: [+(28 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xfff2c6 },
    { gx: MID_X, gy: S(115.5), gz: lZ0 - 0.4, rot: [0, 0, 0], size: [+(28 * VS).toFixed(4), +(15 * VS).toFixed(4)], tint: 0xfff2c6 },
  );

  // West Botanical Tea/Dye Hearth & True Unobstructed Hollow Chimney Flue
  fillPatternBox(g, S(28), 3, S(14), S(38), CHIMNEY_TOP_Y, S(24), travertineCourse, MAT_STONE);
  g.box(S(28) - 1, CHIMNEY_TOP_Y - 6, S(14) - 1, S(38) + 1, CHIMNEY_TOP_Y - 4, S(24) + 1, pTravLight, MAT_STONE);
  g.box(S(27), CHIMNEY_TOP_Y - 3, S(13), S(39), CHIMNEY_TOP_Y, S(25), pEmeraldDeep, MAT_STONE);
  // Hearth firebox opening facing 1F showroom (+Z) with glowing embers
  g.clearBox(S(30), 4, S(21), S(36), 18, S(26));
  g.box(S(31), 4, S(19), S(35), 7, S(22), PAL.emberGlow, MAT_LAMP);
  // Continuous hollow vertical flue cleared cleanly to chimney crown
  g.clearBox(FLUE_X0, 8, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 5, FLUE_Z1);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g, isLod1);
  buildPavilionShellAndInterior(g, isLod1, panesRaw, clothRaw);
  buildRoofSkylightAndHearth(g, isLod1, panesRaw);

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
        tint: p.tint ?? 0xfff0c8,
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
        frequency: 1.3,
        phase: +(idx * 0.78).toFixed(2),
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
  handle.paletteAccentHex = shadeColorHex(PAL.emeraldTileA, 1.0);

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,11.125,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.4,"hz":3.65,"floorY":0,"ceiling":9.4562}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
