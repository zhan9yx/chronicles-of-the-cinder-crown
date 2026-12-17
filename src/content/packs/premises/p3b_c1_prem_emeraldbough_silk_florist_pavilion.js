/**
 * @file src/content/packs/premises/p3b_c1_prem_emeraldbough_silk_florist_pavilion.js
 * Phase 3 Wave P3B19 Seat 2 (`neon03`):
 * `c1_prem_emeraldbough_silk_florist_pavilion` (翠环曲木花艺锦衣雅轩 / Emeraldbough Silk Florist Pavilion)
 *
 * Preserves the Concord of the Emerald Bough T-wing pale travertine & curved ash-wood bentwood
 * silhouette, emerald-tiled intersecting pavilion roofs, glazed botanical skylight lantern,
 * floral lattice conservatory windows, emerald-and-ivory silk awnings, tiered flower buckets,
 * and forged-iron flower-branch signboard, while fixing `levels_disconnected` with a continuous
 * walkable 1:2 switchback ash-wood staircase, carving true unobstructed front, rear, and 2F
 * floral balcony doorways, adding warm nighttime floral lanterns & conservatory glow, and
 * exporting full top-level static `atomicSpec`, `furnishingMeta`, and `kineticParts`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_emeraldbough_silk_florist_pavilion';

const VS = 0.08;
const W = 160;
const H = 148;
const D = 132;

const NOMINAL_CX = W * 0.5 + 0.5;
const NOMINAL_CZ = D * 0.5 + 0.5;

// T-wing geometry: Main hall (x=16..144, z=18..76) + South Pavilion Wing (x=48..112, z=76..110)
const PLAN_A = 16;
const PLAN_B = 144;
const PLAN_C = 18;
const MAIN_Z1 = 76;
const WING_X0 = 48;
const WING_X1 = 112;
const PLAN_D = 110;
const MID_X = 80;
const WALL_T = 3;

const FLOOR1_TOP = 2;
const FLOOR2_SLAB = 38;
const FLOOR2_TOP = 40;
const PLATE = 76;

const FLUE_X0 = 31;
const FLUE_X1 = 35;
const FLUE_Z0 = 17;
const FLUE_Z1 = 21;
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

function travertineCourse(x, y, z) {
  const h = ((x >> 2) + (y >> 2) + (z >> 2)) % 3;
  if (h === 0) return PAL.travertineLight;
  if (h === 1) return PAL.travertineMid;
  return PAL.travertineDark;
}

function emeraldRoof(_x, y, _z) {
  return ((y >> 1) & 1) === 0 ? PAL.emeraldTileA : PAL.emeraldTileB;
}

function mosaicFloor(x, _y, z) {
  return (((x >> 2) + (z >> 2)) & 1) === 0 ? PAL.floorIvory : PAL.floorSageTile;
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
  doorW: +(25 * VS).toFixed(4),
  doorH: +(32 * VS).toFixed(4),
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
      clearWidthM: +(25 * VS).toFixed(4),
      clearHeightM: +(32 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'rear_garden_service_door',
      side: 'rear',
      x: toX(MID_X),
      y: FLOOR1_M,
      z: toZ(PLAN_C),
      clearWidthM: +(21 * VS).toFixed(4),
      clearHeightM: +(31 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'west_balcony_terrace_door',
      side: 'front',
      floor: 1,
      x: toX(33),
      y: FLOOR2_M,
      z: toZ(MAIN_Z1),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'east_balcony_terrace_door',
      side: 'front',
      floor: 1,
      x: toX(127),
      y: FLOOR2_M,
      z: toZ(MAIN_Z1),
      clearWidthM: +(17 * VS).toFixed(4),
      clearHeightM: +(29 * VS).toFixed(4),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'east_ashwood_switchback_stair',
      fromFloor: 0,
      toFloor: 1,
      fromY: FLOOR1_M,
      toY: FLOOR2_M,
      entryLocal: Object.freeze({ x: toX(91), y: FLOOR1_M, z: toZ(42) }),
      exitLocal: Object.freeze({ x: toX(91), y: FLOOR2_M, z: toZ(27) }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'west_botanical_hearth_flue',
      unobstructed: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(FLUE_X0), y: toY(6), z: toZ(FLUE_Z0) }),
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
        min: Object.freeze({ x: toX(19), y: FLOOR1_M, z: toZ(21) }),
        max: Object.freeze({ x: toX(141), y: FLOOR2_M, z: toZ(73) }),
      }),
    }),
    Object.freeze({
      id: 'ground_pavilion_display_bay',
      name: '一楼南翼曲木花艺展厅',
      floor: 0,
      floorY: FLOOR1_M,
      ceilingY: FLOOR2_M,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(51), y: FLOOR1_M, z: toZ(74) }),
        max: Object.freeze({ x: toX(109), y: FLOOR2_M, z: toZ(107) }),
      }),
    }),
    Object.freeze({
      id: 'second_silk_atelier_hall',
      name: '二楼裁锦绘样工坊正厅',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(19), y: FLOOR2_M, z: toZ(21) }),
        max: Object.freeze({ x: toX(141), y: toY(PLATE), z: toZ(73) }),
      }),
    }),
    Object.freeze({
      id: 'second_botanical_conservatory_bay',
      name: '二楼南翼花艺调香雅室',
      floor: 1,
      floorY: FLOOR2_M,
      ceilingY: toY(PLATE),
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(51), y: FLOOR2_M, z: toZ(74) }),
        max: Object.freeze({ x: toX(109), y: toY(PLATE), z: toZ(107) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'silk_floral_counter', role: 'counter', x: toX(56), y: FLOOR1_M, z: toZ(56) }),
    Object.freeze({ id: 'botanical_display_island', role: 'display', x: toX(80), y: FLOOR1_M, z: toZ(88) }),
    Object.freeze({ id: 'upper_embroidery_table', role: 'workbench', x: toX(62), y: FLOOR2_M, z: toZ(52) }),
    Object.freeze({ id: 'upper_conservatory_planters', role: 'display', x: toX(80), y: FLOOR2_M, z: toZ(92) }),
  ]),
});

const SIGN_PIVOT = Object.freeze([toX(104), toY(35), toZ(PLAN_D + 8)]);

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
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D + 12)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_D - 10)],
    ),
    makeSocket(
      'sock_florist_rear_door',
      [toX(MID_X), FLOOR1_M, toZ(PLAN_C - 10)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_C)],
      [toX(MID_X), FLOOR1_M, toZ(PLAN_C + 10)],
    ),
    makeSocket(
      'sock_florist_flower_sign',
      [toX(104), FLOOR1_M, toZ(PLAN_D + 14)],
      [toX(104), toY(28), toZ(PLAN_D + 8)],
      [toX(104), FLOOR1_M, toZ(PLAN_D + 16)],
      MAT_FLOWER_SIGN,
    ),
    makeSocket(
      'sock_florist_silk_counter',
      [toX(66), FLOOR1_M, toZ(56)],
      [toX(56), toY(11), toZ(56)],
      [toX(68), FLOOR1_M, toZ(56)],
    ),
    makeSocket(
      'sock_florist_botanical_hearth',
      [toX(33), FLOOR1_M, toZ(32)],
      [toX(33), toY(8), toZ(24)],
      [toX(33), FLOOR1_M, toZ(36)],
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
      at: Object.freeze([SIGN_PIVOT[0], toY(28), SIGN_PIVOT[2]]),
    }),
    Object.freeze({
      id: 'silk_florist_counter',
      kind: 'counter',
      socket: 'sock_florist_silk_counter',
      at: Object.freeze([toX(56), toY(11), toZ(56)]),
    }),
    Object.freeze({
      id: 'botanical_hearth_light',
      kind: 'light',
      socket: 'sock_florist_botanical_hearth',
      at: Object.freeze([toX(33), toY(8), toZ(24)]),
    }),
  ]),
});

/**
 * Helper: stamp a tiered wooden flower bucket overflowing with colorful blooms.
 */
function stampFlowerBucket(g, cx, cz, bloomCol) {
  g.box(cx - 2, 2, cz - 2, cx + 2, 7, cz + 2, PAL.ashMid, MAT_WOOD);
  g.box(cx - 2, 4, cz - 2, cx + 2, 4, cz + 2, PAL.brassGold, MAT_METAL);
  g.box(cx - 3, 8, cz - 3, cx + 3, 9, cz + 3, PAL.foliageLeaf, MAT_WOOD);
  g.box(cx - 2, 10, cz - 2, cx + 2, 12, cz + 2, bloomCol, MAT_WOOD);
  g.box(cx - 1, 13, cz - 1, cx + 1, 13, cz + 1, PAL.silkIvory, MAT_WOOD);
}

/**
 * Helper: stamp a warm brass floral lantern anchored directly to a wall or pillar.
 */
function stampWallLantern(g, lx, ly, lz) {
  g.box(lx - 1, ly - 1, lz - 1, lx + 1, ly + 1, lz + 1, PAL.brassGold, MAT_METAL);
  g.box(lx, ly - 1, lz, lx, ly + 1, lz, PAL.lanternGlow, MAT_LAMP);
}

/**
 * Helper: stamp a recessed floral lattice conservatory window with anchored travertine sill,
 * ash-wood mullions, sage shutters, flower planter box, warm glow backing, and glassPane.
 */
function stampFloralWindow(g, face, plane, u, v0, v1, halfW, withPlanter, bloomCol, panesRaw) {
  const vm = (v0 + v1) >> 1;
  if (face === 'front' || face === 'rear') {
    const isFront = face === 'front';
    const out = isFront ? 1 : -1;
    const zIn = isFront ? plane - WALL_T : plane + WALL_T;
    const zMin = Math.min(zIn, plane + out * 3);
    const zMax = Math.max(zIn, plane + out * 3);
    const zBack = isFront ? plane - 2 : plane + 2;

    g.box(u - halfW - 2, v0 - 2, zMin, u + halfW + 2, v0, zMax, PAL.travertineLight, MAT_STONE);
    g.box(u - halfW - 2, v1, zMin, u + halfW + 2, v1 + 2, zMax, PAL.ashDark, MAT_WOOD);
    g.box(u - halfW - 2, v0, Math.min(plane, plane + out * 2), u - halfW, v1, Math.max(plane, plane + out * 2), PAL.ashDark, MAT_WOOD);
    g.box(u + halfW, v0, Math.min(plane, plane + out * 2), u + halfW + 2, v1, Math.max(plane, plane + out * 2), PAL.ashDark, MAT_WOOD);
    g.box(u - halfW - 5, v0 + 1, Math.min(plane + out, plane + out * 2), u - halfW - 3, v1 - 1, Math.max(plane + out, plane + out * 2), PAL.shutterSage, MAT_WOOD);
    g.box(u + halfW + 3, v0 + 1, Math.min(plane + out, plane + out * 2), u + halfW + 5, v1 - 1, Math.max(plane + out, plane + out * 2), PAL.shutterSage, MAT_WOOD);

    g.box(u - halfW + 1, v0 + 1, zBack, u + halfW - 1, v1 - 1, zBack, PAL.windowWarm, MAT_LAMP);
    g.box(u, v0, Math.min(plane, plane + out), u, v1, Math.max(plane, plane + out), PAL.ashMid, MAT_WOOD);
    g.box(u - halfW, vm, Math.min(plane, plane + out), u + halfW, vm, Math.max(plane, plane + out), PAL.ashMid, MAT_WOOD);
    g.box(u - 1, vm - 1, Math.min(plane, plane + out), u + 1, vm + 1, Math.max(plane, plane + out), PAL.brassGold, MAT_METAL);

    if (withPlanter) {
      const zp0 = Math.min(plane + out, plane + out * 3);
      const zp1 = Math.max(plane + out, plane + out * 3);
      g.box(u - halfW, v0 - 1, zp0, u + halfW, v0 + 1, zp1, PAL.ashDark, MAT_WOOD);
      g.box(u - halfW + 1, v0 + 2, zp0, u + halfW - 1, v0 + 3, zp1, PAL.foliageLeaf, MAT_WOOD);
      g.box(u - halfW + 2, v0 + 3, zp0, u + halfW - 2, v0 + 4, zp1, bloomCol, MAT_WOOD);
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
    const xMin = Math.min(xIn, plane + out * 3);
    const xMax = Math.max(xIn, plane + out * 3);
    const xBack = isRight ? plane - 2 : plane + 2;

    g.box(xMin, v0 - 2, u - halfW - 2, xMax, v0, u + halfW + 2, PAL.travertineLight, MAT_STONE);
    g.box(xMin, v1, u - halfW - 2, xMax, v1 + 2, u + halfW + 2, PAL.ashDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u - halfW - 2, Math.max(plane, plane + out * 2), v1, u - halfW, PAL.ashDark, MAT_WOOD);
    g.box(Math.min(plane, plane + out * 2), v0, u + halfW, Math.max(plane, plane + out * 2), v1, u + halfW + 2, PAL.ashDark, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u - halfW - 5, Math.max(plane + out, plane + out * 2), v1 - 1, u - halfW - 3, PAL.shutterSage, MAT_WOOD);
    g.box(Math.min(plane + out, plane + out * 2), v0 + 1, u + halfW + 3, Math.max(plane + out, plane + out * 2), v1 - 1, u + halfW + 5, PAL.shutterSage, MAT_WOOD);

    g.box(xBack, v0 + 1, u - halfW + 1, xBack, v1 - 1, u + halfW - 1, PAL.windowWarm, MAT_LAMP);
    g.box(Math.min(plane, plane + out), v0, u, Math.max(plane, plane + out), v1, u, PAL.ashMid, MAT_WOOD);
    g.box(Math.min(plane, plane + out), vm, u - halfW, Math.max(plane, plane + out), vm, u + halfW, PAL.ashMid, MAT_WOOD);
    g.box(Math.min(plane, plane + out), vm - 1, u - 1, Math.max(plane, plane + out), vm + 1, u + 1, PAL.brassGold, MAT_METAL);

    if (withPlanter) {
      const xp0 = Math.min(plane + out, plane + out * 3);
      const xp1 = Math.max(plane + out, plane + out * 3);
      g.box(xp0, v0 - 1, u - halfW, xp1, v0 + 1, u + halfW, PAL.ashDark, MAT_WOOD);
      g.box(xp0, v0 + 2, u - halfW + 1, xp1, v0 + 3, u + halfW - 1, PAL.foliageLeaf, MAT_WOOD);
      g.box(xp0, v0 + 3, u - halfW + 2, xp1, v0 + 4, u + halfW - 2, bloomCol, MAT_WOOD);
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
 * 1. Grounded flush travertine plinth & flanking forecourt floral terraces (`y = 0..1`).
 */
function buildFoundation(g) {
  // Main transverse hall plinth + forecourt terraces under West & East balconies
  g.box(PLAN_A - 4, 0, PLAN_C - 4, PLAN_B + 4, 0, MAIN_Z1 + 26, PAL.plinthDeep, MAT_STONE);
  g.box(PLAN_A - 3, 1, PLAN_C - 3, PLAN_B + 3, 1, MAIN_Z1 + 25, PAL.travertineDark, MAT_STONE);

  // South Pavilion Wing plinth + front entrance apron
  g.box(WING_X0 - 4, 0, MAIN_Z1, WING_X1 + 4, 0, PLAN_D + 10, PAL.plinthDeep, MAT_STONE);
  g.box(WING_X0 - 3, 1, MAIN_Z1, WING_X1 + 3, 1, PLAN_D + 9, PAL.travertineLight, MAT_STONE);

  // Rear garden doorway landing
  g.box(64, 0, PLAN_C - 8, 96, 1, PLAN_C, PAL.travertineMid, MAT_STONE);

  // Interior pale ivory & sage checkerboard floor
  fillPatternBox(g, PLAN_A, 1, PLAN_C, PLAN_B, 1, MAIN_Z1, mosaicFloor, MAT_STONE);
  fillPatternBox(g, WING_X0, 1, MAIN_Z1, WING_X1, 1, PLAN_D, mosaicFloor, MAT_STONE);

  // Tiered florist flower buckets on West & East forecourt terraces
  stampFlowerBucket(g, 24, 92, PAL.bloomRose);
  stampFlowerBucket(g, 38, 92, PAL.bloomLavender);
  stampFlowerBucket(g, 122, 92, PAL.bloomMarigold);
  stampFlowerBucket(g, 136, 92, PAL.bloomRose);
  stampFlowerBucket(g, 56, PLAN_D + 5, PAL.bloomMarigold);
  stampFlowerBucket(g, 104, PLAN_D + 5, PAL.bloomLavender);
}

/**
 * 2. T-Wing Two-Story Travertine & Ash-Wood Bentwood Shell, Flanking 2F Floral Balconies,
 *    Continuous 1:2 Switchback Staircase, Cleared Doorways, Interior Furnishings & Relief.
 */
function buildPavilionShellAndInterior(g, isLod1, panesRaw, clothRaw) {
  // 1F Travertine Shell (Main hall + South Pavilion Wing, y = 2..37)
  fillPatternBox(g, PLAN_A, 2, PLAN_C, PLAN_B, FLOOR2_SLAB - 1, MAIN_Z1, travertineCourse, MAT_STONE);
  fillPatternBox(g, WING_X0, 2, MAIN_Z1 - 2, WING_X1, FLOOR2_SLAB - 1, PLAN_D, travertineCourse, MAT_STONE);

  // Moulded travertine & ash-wood belt course at 2F floor line (y = 37..40)
  g.box(PLAN_A - 2, 37, PLAN_C - 2, PLAN_B + 2, 37, MAIN_Z1 + 2, PAL.travertineLight, MAT_STONE);
  g.box(PLAN_A - 2, 38, PLAN_C - 2, PLAN_B + 2, 40, MAIN_Z1 + 2, PAL.ashDark, MAT_WOOD);
  g.box(WING_X0 - 2, 37, MAIN_Z1, WING_X1 + 2, 37, PLAN_D + 2, PAL.travertineLight, MAT_STONE);
  g.box(WING_X0 - 2, 38, MAIN_Z1, WING_X1 + 2, 40, PLAN_D + 2, PAL.ashDark, MAT_WOOD);

  // Carve 1F interior cleanly across T-wing (zero interior partition blocking the T-junction!)
  g.clearBox(PLAN_A + WALL_T, 2, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB - 1, MAIN_Z1 - WALL_T);
  g.clearBox(WING_X0 + WALL_T, 2, MAIN_Z1 - WALL_T - 1, WING_X1 - WALL_T, FLOOR2_SLAB - 1, PLAN_D - WALL_T);

  // 2F Curved Ash-Wood & Ivory-Plaster Atelier Story (y = 41..PLATE)
  g.box(PLAN_A - 1, 41, PLAN_C - 1, PLAN_B + 1, PLATE, MAIN_Z1 + 1, PAL.travertineLight, MAT_STONE);
  g.box(WING_X0 - 1, 41, MAIN_Z1 - 1, WING_X1 + 1, PLATE, PLAN_D + 1, PAL.travertineLight, MAT_STONE);

  // Carve 2F interior cleanly from FLOOR2_TOP (y = 40) to PLATE
  g.clearBox(PLAN_A + WALL_T, FLOOR2_TOP, PLAN_C + WALL_T, PLAN_B - WALL_T, PLATE, MAIN_Z1 - WALL_T);
  g.clearBox(WING_X0 + WALL_T, FLOOR2_TOP, MAIN_Z1 - WALL_T - 1, WING_X1 - WALL_T, PLATE, PLAN_D - WALL_T);

  // Solid walkable 2F ash-wood deck (y = 38..39, standing FLOOR2_TOP = 40 -> 3.20m)
  g.box(PLAN_A + WALL_T, FLOOR2_SLAB, PLAN_C + WALL_T, PLAN_B - WALL_T, FLOOR2_SLAB + 1, MAIN_Z1 - WALL_T, PAL.ashMid, MAT_WOOD);
  g.box(WING_X0 + WALL_T, FLOOR2_SLAB, MAIN_Z1 - WALL_T, WING_X1 - WALL_T, FLOOR2_SLAB + 1, PLAN_D - WALL_T, PAL.ashMid, MAT_WOOD);

  // Flanking West & East 2F Floral Garden Balconies supported by bentwood corner columns
  for (const [bx0, bx1, colX] of [[PLAN_A, WING_X0 - 1, PLAN_A + 2], [WING_X1 + 1, PLAN_B, PLAN_B - 2]]) {
    // Grounded bentwood columns supporting balcony deck
    g.box(colX - 1, 2, 95, colX + 1, FLOOR2_SLAB - 1, 97, PAL.ashDark, MAT_WOOD);
    g.box(colX - 2, 2, 94, colX + 2, 5, 98, PAL.travertineLight, MAT_STONE);
    g.box(colX - 2, 34, 94, colX + 2, 37, 98, PAL.ashLight, MAT_WOOD);
    // Solid balcony deck (y = 38..39, flush with FLOOR2_TOP = 40)
    g.box(bx0, FLOOR2_SLAB, MAIN_Z1 + 1, bx1, FLOOR2_SLAB + 1, 98, PAL.ashMid, MAT_WOOD);
    // Carved travertine & ash-wood balcony balustrade (y = 40..49)
    g.box(bx0, FLOOR2_TOP, 96, bx1, FLOOR2_TOP + 9, 98, PAL.travertineLight, MAT_STONE);
    g.box(bx0, FLOOR2_TOP + 9, 96, bx1, FLOOR2_TOP + 10, 98, PAL.ashDark, MAT_WOOD);
    const outerX = colX === PLAN_A + 2 ? bx0 : bx1 - 2;
    g.box(outerX, FLOOR2_TOP, MAIN_Z1 + 1, outerX + 2, FLOOR2_TOP + 9, 98, PAL.travertineLight, MAT_STONE);
    g.box(outerX, FLOOR2_TOP + 9, MAIN_Z1 + 1, outerX + 2, FLOOR2_TOP + 10, 98, PAL.ashDark, MAT_WOOD);
  }

  // TRUE CLEARED 2F WEST & EAST FLORAL BALCONY DOORWAYS (z = MAIN_Z1 = 76, y = 40..68)
  for (const [dx0, dx1] of [[25, 41], [119, 135]]) {
    g.clearBox(dx0, FLOOR2_TOP, MAIN_Z1 - 4, dx1, 68, MAIN_Z1 + 4);
    g.box(dx0 - 2, FLOOR2_TOP, MAIN_Z1, dx0 - 1, 69, MAIN_Z1 + 2, PAL.ashDark, MAT_WOOD);
    g.box(dx1 + 1, FLOOR2_TOP, MAIN_Z1, dx1 + 2, 69, MAIN_Z1 + 2, PAL.ashDark, MAT_WOOD);
    g.box(dx0 - 2, 69, MAIN_Z1 - 1, dx1 + 2, 71, MAIN_Z1 + 3, PAL.ashDark, MAT_WOOD);
  }

  // CONTINUOUS WALKABLE 1:2 SWITCHBACK ASH-WOOD STAIRCASE (East hall: x=92..141, z=21..48)
  g.clearBox(92, FLOOR2_SLAB - 1, 21, 141, PLATE - 1, 48);

  // Flight 1: ascends East (+X) along z=36..48 (width 1.04m), 19 steps x=92..129, y=2..20
  for (let s = 0; s < 19; s += 1) {
    const sy = 2 + s;
    const xLo = 92 + s * 2;
    const xHi = xLo + 1;
    if (sy > 2) {
      g.box(xLo, 2, 36, xHi, sy - 1, 48, PAL.travertineDark, MAT_STONE);
    }
    g.box(xLo, sy, 36, xHi, sy, 48, PAL.ashLight, MAT_WOOD);
  }
  // East Mid-Landing (x=130..141, z=21..48, depth 0.96m, top y=20 -> standing y=21)
  g.box(130, 2, 21, 141, 19, 48, PAL.travertineDark, MAT_STONE);
  g.box(130, 20, 21, 141, 20, 48, PAL.ashLight, MAT_WOOD);

  // Flight 2: ascends West (-X) along z=21..33 (width 1.04m), 19 steps x=129..92, y=21..39 -> flush at x=91
  for (let s = 0; s < 19; s += 1) {
    const sy = 21 + s;
    const xHi = 129 - s * 2;
    const xLo = xHi - 1;
    g.box(xLo, 2, 21, xHi, sy - 1, 33, PAL.travertineDark, MAT_STONE);
    g.box(xLo, sy, 21, xHi, sy, 33, PAL.ashLight, MAT_WOOD);
  }
  // Protective 2F ash-wood balustrade around stairwell (leaving Flight 2 exit x=91, z=21..33 wide open)
  g.box(91, FLOOR2_TOP, 49, 141, FLOOR2_TOP + 9, 50, PAL.ashDark, MAT_WOOD);
  g.box(90, FLOOR2_TOP, 34, 91, FLOOR2_TOP + 9, 50, PAL.ashDark, MAT_WOOD);

  // 1F Showroom Furnishings (curved silk & floral counter, silk bolt shelves, central floral island)
  // Silk & florist sales counter (West hall, x=50..62, z=48..64)
  g.box(51, 2, 49, 61, 10, 63, PAL.ashMid, MAT_WOOD);
  g.box(50, 11, 48, 62, 12, 64, PAL.travertineLight, MAT_STONE);
  g.box(53, 13, 52, 59, 15, 55, PAL.silkEmerald, MAT_WOOD);
  g.box(53, 13, 57, 59, 15, 60, PAL.silkRose, MAT_WOOD);
  // Central botanical floral display island in South Pavilion bay (x=74..86, z=84..92)
  g.box(74, 2, 84, 86, 8, 92, PAL.travertineLight, MAT_STONE);
  g.box(75, 9, 85, 85, 10, 91, PAL.foliageLeaf, MAT_WOOD);
  g.box(76, 11, 86, 80, 13, 90, PAL.bloomRose, MAT_WOOD);
  g.box(81, 11, 86, 84, 13, 90, PAL.bloomMarigold, MAT_WOOD);
  // West wall silk bolt display racks (x=20..25, z=42..68)
  g.box(20, 2, 42, 25, 28, 68, PAL.ashDark, MAT_WOOD);
  g.clearBox(22, 4, 44, 26, 26, 66);
  for (const [ry, col] of [[6, PAL.silkEmerald], [14, PAL.silkRose], [22, PAL.silkIvory]]) {
    g.box(21, ry, 44, 25, ry + 3, 66, col, MAT_WOOD);
  }

  // 2F Silk Atelier & Botanical Conservatory Furnishings
  // Tailoring & embroidery cutting table (x=54..70, z=46..58)
  g.box(55, FLOOR2_TOP, 47, 69, FLOOR2_TOP + 8, 57, PAL.ashMid, MAT_WOOD);
  g.box(54, FLOOR2_TOP + 9, 46, 70, FLOOR2_TOP + 10, 58, PAL.ashLight, MAT_WOOD);
  g.box(57, FLOOR2_TOP + 11, 49, 67, FLOOR2_TOP + 11, 55, PAL.silkEmerald, MAT_WOOD);
  // 2F South Conservatory indoor planter bench (x=72..88, z=88..96)
  g.box(72, FLOOR2_TOP, 88, 88, FLOOR2_TOP + 7, 96, PAL.travertineLight, MAT_STONE);
  g.box(73, FLOOR2_TOP + 8, 89, 87, FLOOR2_TOP + 10, 95, PAL.foliageLeaf, MAT_WOOD);
  g.box(75, FLOOR2_TOP + 11, 90, 85, FLOOR2_TOP + 12, 94, PAL.bloomLavender, MAT_WOOD);

  // TRUE CLEARED FRONT MAIN PAVILION ARCHED ENTRANCE (z=PLAN_D=110, x=68..92, y=2..33, arch to 36)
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
      const col = Math.abs(dx) <= 2 ? PAL.brassGold : PAL.ashDark;
      const mat = Math.abs(dx) <= 2 ? MAT_METAL : MAT_WOOD;
      g.box(MID_X + dx, yLo, PLAN_D, MID_X + dx, yHi, PLAN_D + 3, col, mat);
    }
  }
  // Curved bentwood porch hood & emerald-and-ivory awning over front entrance
  g.box(62, 37, PLAN_D + 1, 98, 39, PLAN_D + 9, PAL.ashDark, MAT_WOOD);
  for (let s = 0; s < 4; s += 1) {
    fillPatternBox(g, 61, 40 + s, PLAN_D + 1 + s * 2, 99, 40 + s, PLAN_D + 10 - s, emeraldRoof, MAT_STONE);
  }
  clothRaw.push({
    gx: MID_X,
    gy: 35,
    gz: PLAN_D + 9.2,
    rot: [0, 0, 0],
    size: [+(30 * VS).toFixed(4), +(6 * VS).toFixed(4)],
    tint: 0x1f6b4e,
    pin: 'top',
    amplitude: 0.045,
  });

  // TRUE CLEARED REAR GARDEN SERVICE DOORWAY (z=PLAN_C=18, x=70..90, y=2..32)
  g.clearBox(70, 2, PLAN_C - 4, 90, 32, PLAN_C + 4);
  g.box(68, 2, PLAN_C - 2, 69, 33, PLAN_C + 1, PAL.ashDark, MAT_WOOD);
  g.box(91, 2, PLAN_C - 2, 92, 33, PLAN_C + 1, PAL.ashDark, MAT_WOOD);
  g.box(67, 33, PLAN_C - 3, 93, 35, PLAN_C + 1, PAL.ashDark, MAT_WOOD);

  // Curved Ash-Wood Corner & Bay Pilasters + Eaves Corbels on all facades
  for (const px of [PLAN_A + 2, WING_X0, WING_X1, PLAN_B - 2]) {
    g.box(px - 1, 2, PLAN_C - 2, px + 1, PLATE, PLAN_C - 1, PAL.ashDark, MAT_WOOD);
  }
  for (const px of [WING_X0 + 2, WING_X1 - 2]) {
    g.box(px - 1, 2, PLAN_D + 1, px + 1, PLATE, PLAN_D + 2, PAL.ashDark, MAT_WOOD);
  }
  for (const pz of [PLAN_C + 2, 47, MAIN_Z1 - 2]) {
    g.box(PLAN_A - 2, 2, pz - 1, PLAN_A - 1, PLATE, pz + 1, PAL.ashDark, MAT_WOOD);
    g.box(PLAN_B + 1, 2, pz - 1, PLAN_B + 2, PLATE, pz + 1, PAL.ashDark, MAT_WOOD);
  }
  // Eaves cornice rails
  g.box(PLAN_A - 3, PLATE - 1, PLAN_C - 3, PLAN_B + 3, PLATE, MAIN_Z1 + 3, PAL.ashDark, MAT_WOOD);
  g.box(WING_X0 - 3, PLATE - 1, MAIN_Z1, WING_X1 + 3, PLATE, PLAN_D + 3, PAL.ashDark, MAT_WOOD);

  // Forged-iron bracket + attached swinging flower-branch guild signboard (`florist_flower_branch_sign`)
  g.box(103, 36, PLAN_D + 1, 105, 38, PLAN_D + 12, PAL.forgedIron, MAT_METAL);
  g.box(103, 28, PLAN_D + 1, 105, 36, PLAN_D + 3, PAL.forgedIron, MAT_METAL);
  g.box(103, 34, PLAN_D + 5, 105, 35, PLAN_D + 6, PAL.forgedIron, MAT_FLOWER_SIGN);
  g.box(103, 34, PLAN_D + 9, 105, 35, PLAN_D + 10, PAL.forgedIron, MAT_FLOWER_SIGN);
  g.box(103, 25, PLAN_D + 4, 105, 33, PLAN_D + 11, PAL.silkIvory, MAT_FLOWER_SIGN);
  g.box(102, 27, PLAN_D + 6, 106, 31, PLAN_D + 9, PAL.bloomRose, MAT_FLOWER_SIGN);
  g.box(102, 26, PLAN_D + 5, 106, 28, PLAN_D + 10, PAL.foliageLeaf, MAT_FLOWER_SIGN);

  // Emerald & Ivory Silk Boutique Awnings & Banners anchored to solid wood crossbars
  g.box(22, 36, MAIN_Z1 + 1, 44, 37, MAIN_Z1 + 5, PAL.ashDark, MAT_WOOD);
  g.box(116, 36, MAIN_Z1 + 1, 138, 37, MAIN_Z1 + 5, PAL.ashDark, MAT_WOOD);
  g.box(52, 66, PLAN_D + 1, 61, 67, PLAN_D + 4, PAL.ashDark, MAT_WOOD);
  g.box(99, 66, PLAN_D + 1, 108, 67, PLAN_D + 4, PAL.ashDark, MAT_WOOD);
  clothRaw.push(
    { gx: 33, gy: 32, gz: MAIN_Z1 + 4.5, rot: [0, 0, 0], size: [+(20 * VS).toFixed(4), +(7 * VS).toFixed(4)], tint: 0x267a5a, pin: 'top', amplitude: 0.045 },
    { gx: 127, gy: 32, gz: MAIN_Z1 + 4.5, rot: [0, 0, 0], size: [+(20 * VS).toFixed(4), +(7 * VS).toFixed(4)], tint: 0xf2ead7, pin: 'top', amplitude: 0.045 },
    { gx: 56.5, gy: 58, gz: PLAN_D + 3.5, rot: [0, 0, 0], size: [+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)], tint: 0x267a5a, pin: 'top', amplitude: 0.055 },
    { gx: 103.5, gy: 58, gz: PLAN_D + 3.5, rot: [0, 0, 0], size: [+(7 * VS).toFixed(4), +(16 * VS).toFixed(4)], tint: 0xc95a72, pin: 'top', amplitude: 0.055 },
  );

  // Warm Nighttime Floral Wall Lanterns (firmly anchored into solid walls!)
  for (const [lx, ly, lz] of [
    [64, 28, PLAN_D + 2],
    [96, 28, PLAN_D + 2],
    [66, 28, PLAN_C - 2],
    [94, 28, PLAN_C - 2],
    [45, 58, MAIN_Z1 + 2],
    [115, 58, MAIN_Z1 + 2],
    [52, 26, 106],
    [108, 26, 106],
    [52, 62, 106],
    [108, 62, 106],
  ]) {
    stampWallLantern(g, lx, ly, lz);
  }

  // Four-Sided Floral Lattice Conservatory Windows (with warm glow + glassPanes)
  // Front South Pavilion Wing (2F bay windows) + 1F flanking Main Hall windows
  stampFloralWindow(g, 'front', PLAN_D, 64, 48, 64, 5, true, PAL.bloomRose, panesRaw);
  stampFloralWindow(g, 'front', PLAN_D, 80, 48, 64, 6, true, PAL.bloomMarigold, panesRaw);
  stampFloralWindow(g, 'front', PLAN_D, 96, 48, 64, 5, true, PAL.bloomLavender, panesRaw);
  stampFloralWindow(g, 'front', MAIN_Z1, 33, 14, 28, 6, true, PAL.bloomRose, panesRaw);
  stampFloralWindow(g, 'front', MAIN_Z1, 127, 14, 28, 6, true, PAL.bloomMarigold, panesRaw);

  // Rear North Wall windows (clear of rear door at x=70..90 on 1F and chimney at x=28..38)
  stampFloralWindow(g, 'rear', PLAN_C, 54, 14, 28, 5, false, PAL.bloomRose, panesRaw);
  stampFloralWindow(g, 'rear', PLAN_C, 116, 14, 28, 6, false, PAL.bloomLavender, panesRaw);
  stampFloralWindow(g, 'rear', PLAN_C, 54, 48, 64, 6, true, PAL.bloomRose, panesRaw);
  stampFloralWindow(g, 'rear', PLAN_C, 80, 48, 64, 6, true, PAL.bloomMarigold, panesRaw);
  stampFloralWindow(g, 'rear', PLAN_C, 116, 48, 64, 6, true, PAL.bloomLavender, panesRaw);

  // West & East Side Walls (Main Hall + South Pavilion Wing sides)
  stampFloralWindow(g, 'left', PLAN_A, 47, 14, 28, 6, true, PAL.bloomLavender, panesRaw);
  stampFloralWindow(g, 'left', PLAN_A, 47, 48, 64, 6, true, PAL.bloomRose, panesRaw);
  stampFloralWindow(g, 'right', PLAN_B, 47, 14, 28, 6, true, PAL.bloomMarigold, panesRaw);
  stampFloralWindow(g, 'right', PLAN_B, 47, 48, 64, 6, true, PAL.bloomLavender, panesRaw);

  stampFloralWindow(g, 'left', WING_X0, 93, 14, 28, 5, false, PAL.bloomRose, panesRaw);
  stampFloralWindow(g, 'left', WING_X0, 93, 48, 64, 5, true, PAL.bloomMarigold, panesRaw);
  stampFloralWindow(g, 'right', WING_X1, 93, 14, 28, 5, false, PAL.bloomLavender, panesRaw);
  stampFloralWindow(g, 'right', WING_X1, 93, 48, 64, 5, true, PAL.bloomRose, panesRaw);

  if (!isLod1) {
    // Extra decorative 2F balcony corner flower urns
    g.box(20, FLOOR2_TOP, 91, 24, FLOOR2_TOP + 5, 95, PAL.travertineLight, MAT_STONE);
    g.box(21, FLOOR2_TOP + 6, 92, 23, FLOOR2_TOP + 8, 94, PAL.bloomRose, MAT_WOOD);
    g.box(136, FLOOR2_TOP, 91, 140, FLOOR2_TOP + 5, 95, PAL.travertineLight, MAT_STONE);
    g.box(137, FLOOR2_TOP + 6, 92, 139, FLOOR2_TOP + 8, 94, PAL.bloomMarigold, MAT_WOOD);
  }
}

/**
 * 3. Intersecting Emerald-Tiled T-Wing Pavilion Roofs, Central Glazed Botanical Skylight
 *    Lantern, and West Botanical Hearth with True Unobstructed Hollow Chimney Flue.
 */
function buildRoofSkylightAndHearth(g, panesRaw) {
  const roofBaseY = PLATE;
  const mainRidgeZ = (PLAN_C + MAIN_Z1) >> 1; // 47
  const mainHalfD = (MAIN_Z1 - PLAN_C) >> 1; // 29
  const roofH = 34;

  // Main Transverse Emerald-Tiled Gable Roof (running East-West)
  for (let h = 0; h <= roofH; h += 1) {
    const spanZ = Math.max(0, Math.round((mainHalfD + 5) * (1 - h / roofH)));
    const z0 = mainRidgeZ - spanZ;
    const z1 = mainRidgeZ + spanZ;
    const ry = roofBaseY + h;
    fillPatternBox(g, PLAN_A - 4, ry, z0, PLAN_B + 4, ry, z0 + 3, emeraldRoof, MAT_STONE);
    fillPatternBox(g, PLAN_A - 4, ry, z1 - 3, PLAN_B + 4, ry, z1, emeraldRoof, MAT_STONE);
    if (spanZ > 4) {
      g.box(PLAN_A - 1, ry, z0 + 3, PLAN_A + 1, ry, z1 - 3, PAL.travertineLight, MAT_STONE);
      g.box(PLAN_B - 1, ry, z0 + 3, PLAN_B + 1, ry, z1 - 3, PAL.travertineLight, MAT_STONE);
      g.box(PLAN_A - 4, ry, z0, PLAN_A - 2, ry, z0 + 2, PAL.ashDark, MAT_WOOD);
      g.box(PLAN_A - 4, ry, z1 - 2, PLAN_A - 2, ry, z1, PAL.ashDark, MAT_WOOD);
      g.box(PLAN_B + 2, ry, z0, PLAN_B + 4, ry, z0 + 2, PAL.ashDark, MAT_WOOD);
      g.box(PLAN_B + 2, ry, z1 - 2, PLAN_B + 4, ry, z1, PAL.ashDark, MAT_WOOD);
    }
  }
  g.box(PLAN_A - 4, roofBaseY + roofH, mainRidgeZ - 2, PLAN_B + 4, roofBaseY + roofH + 2, mainRidgeZ + 2, PAL.emeraldDeep, MAT_STONE);

  // Intersecting South Pavilion Wing Cross-Gable Roof (running North-South)
  const wingHalfW = (WING_X1 - WING_X0) >> 1; // 32
  for (let h = 0; h <= roofH; h += 1) {
    const spanX = Math.max(0, Math.round((wingHalfW + 5) * (1 - h / roofH)));
    const x0 = MID_X - spanX;
    const x1 = MID_X + spanX;
    const ry = roofBaseY + h;
    fillPatternBox(g, x0, ry, mainRidgeZ, x0 + 3, ry, PLAN_D + 4, emeraldRoof, MAT_STONE);
    fillPatternBox(g, x1 - 3, ry, mainRidgeZ, x1, ry, PLAN_D + 4, emeraldRoof, MAT_STONE);
    if (spanX > 4) {
      g.box(x0 + 3, ry, PLAN_D - 1, x1 - 3, ry, PLAN_D + 1, PAL.travertineLight, MAT_STONE);
      g.box(x0, ry, PLAN_D + 2, x0 + 2, ry, PLAN_D + 4, PAL.ashDark, MAT_WOOD);
      g.box(x1 - 2, ry, PLAN_D + 2, x1, ry, PLAN_D + 4, PAL.ashDark, MAT_WOOD);
    }
  }
  g.box(MID_X - 2, roofBaseY + roofH, mainRidgeZ, MID_X + 2, roofBaseY + roofH + 2, PLAN_D + 4, PAL.emeraldDeep, MAT_STONE);

  // Central Glazed Botanical Skylight Lantern (x=66..94, z=33..61, y=104..132)
  const lX0 = 66;
  const lX1 = 94;
  const lZ0 = 33;
  const lZ1 = 61;
  g.box(lX0, 102, lZ0, lX1, 109, lZ1, PAL.ashDark, MAT_WOOD);
  g.clearBox(lX0 + 3, 102, lZ0 + 3, lX1 - 3, 122, lZ1 - 3);
  for (const [px, pz] of [[lX0, lZ0], [lX1 - 2, lZ0], [lX0, lZ1 - 2], [lX1 - 2, lZ1 - 2]]) {
    g.box(px, 109, pz, px + 2, 123, pz + 2, PAL.ashDark, MAT_WOOD);
  }
  // Warm illuminated skylight core & brass muntins
  g.box(lX0 + 3, 111, lZ0 + 3, lX1 - 3, 120, lZ1 - 3, PAL.lanternGlow, MAT_LAMP);
  g.box(MID_X - 1, 109, lZ0, MID_X + 1, 123, lZ0 + 1, PAL.brassGold, MAT_METAL);
  g.box(MID_X - 1, 109, lZ1 - 1, MID_X + 1, 123, lZ1, PAL.brassGold, MAT_METAL);
  g.box(lX0, 109, mainRidgeZ - 1, lX0 + 1, 123, mainRidgeZ + 1, PAL.brassGold, MAT_METAL);
  g.box(lX1 - 1, 109, mainRidgeZ - 1, lX1, 123, mainRidgeZ + 1, PAL.brassGold, MAT_METAL);

  // Skylight emerald pyramidal roof & brass finial
  for (let h = 0; h <= 9; h += 1) {
    const ins = Math.floor(h * 1.5);
    const rx0 = lX0 - 2 + ins;
    const rx1 = lX1 + 2 - ins;
    const rz0 = lZ0 - 2 + ins;
    const rz1 = lZ1 + 2 - ins;
    if (rx0 > rx1 || rz0 > rz1) break;
    fillPatternBox(g, rx0, 123 + h, rz0, rx1, 123 + h, rz1, emeraldRoof, MAT_STONE);
  }
  g.box(MID_X - 1, 133, mainRidgeZ - 1, MID_X + 1, 138, mainRidgeZ + 1, PAL.brassGold, MAT_METAL);

  // Skylight glass panes on front & rear faces
  panesRaw.push(
    { gx: MID_X, gy: 115.5, gz: lZ1 + 0.3, rot: [0, 0, 0], size: [+(22 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0xfff2c6 },
    { gx: MID_X, gy: 115.5, gz: lZ0 - 0.3, rot: [0, 0, 0], size: [+(22 * VS).toFixed(4), +(12 * VS).toFixed(4)], tint: 0xfff2c6 },
  );

  // West Botanical Tea/Dye Hearth & True Unobstructed Hollow Chimney Flue (x=28..38, z=14..24)
  fillPatternBox(g, 28, 2, 14, 38, CHIMNEY_TOP_Y, 24, travertineCourse, MAT_STONE);
  g.box(27, CHIMNEY_TOP_Y - 2, 13, 39, CHIMNEY_TOP_Y, 25, PAL.emeraldDeep, MAT_STONE);
  // Hearth firebox opening facing 1F showroom (+Z) with glowing embers
  g.clearBox(30, 3, 21, 36, 14, 26);
  g.box(31, 3, 19, 35, 5, 22, PAL.emberGlow, MAT_LAMP);
  // Continuous hollow vertical flue cleared cleanly to chimney crown
  g.clearBox(FLUE_X0, 6, FLUE_Z0, FLUE_X1, CHIMNEY_TOP_Y + 4, FLUE_Z1);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const panesRaw = [];
  const clothRaw = [];

  buildFoundation(g);
  buildPavilionShellAndInterior(g, isLod1, panesRaw, clothRaw);
  buildRoofSkylightAndHearth(g, panesRaw);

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
