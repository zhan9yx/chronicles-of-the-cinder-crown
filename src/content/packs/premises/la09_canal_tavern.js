/**
 * @file src/content/packs/premises/la09_canal_tavern.js
 * Skill 15 Mastercraft standalone building module for LA09 Leasable Premises (Seat 3):
 * `c1_prem_canal_hearth_two_story_tavern` (运河暖炉双层风情酒馆 / Canal Hearth Two Story Tavern).
 *
 * Canal-side two-story stone and half-timbered tavern architecture:
 * - Solid grounded canal quay ashlar plinth from y = 0 to grade with recessed relieving
 *   arches, mooring rings, stone entry stairs, and oak ale barrel racks.
 * - Cantilevered river-view timber balcony projecting from the south second-story facade,
 *   supported by carved stepped timber corbels anchored into the ground piers, complete
 *   with turned balustrade, overhanging canopy, and overflowing flower boxes.
 * - Tavern hearth on the north wall with a TRUE hollow unobstructed vertical chimney flue
 *   rising cleanly through the second story and roof crown (zero baked static fire or smoke).
 * - Warm recessed leaded-glass tavern windows with timber mullions, louvered shutters,
 *   hanging forged-iron tankard signboard, and striped tavern awnings (`clothParts`).
 * - Walkable two-story interior: ground bar hall with oak counter and trestle tables,
 *   east timber staircase, upper gallery, west guest room, and river-view balcony.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_canal_hearth_two_story_tavern';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 212; // 13.25m
const DIM_Y = 174; // 10.875m
const DIM_Z = 172; // 10.75m

export const facadePlan = Object.freeze({
  a: 18,
  b: 194,
  c: 20,
  d: 122,
  grade: 12,
  plate: 112,
});

const FLOOR1_Y = facadePlan.grade; // 12 -> 0.75m
const FLOOR2_Y = 66; // 4.125m (slab y = 64..66, clear 1F y = 13..63 = 3.188m)
const PLATE_Y = facadePlan.plate; // 112 -> 7.0m

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_bar_hall',
      name: '一楼运河暖炉酒馆大厅',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 188, y0: 13, y1: 63, z0: 26, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_upper_gallery',
      name: '二楼临河走廊与会客长厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 88, x1: 188, y0: 67, y1: 111, z0: 26, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_west_guest_room',
      name: '二楼西侧旅人雅间',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 84, y0: 67, y1: 111, z0: 26, z1: 116 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_river_balcony',
      name: '二楼南挑观河木阳台',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 62, x1: 150, y0: 67, y1: 108, z0: 123, z1: 151 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_east',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 164, x1: 186, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 36, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_canal_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(34 * VOXEL_SIZE),
      clearHeightMeters: r3(48 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 89, x1: 122, y0: 13, y1: 60, z0: 116, z1: 128 }),
    }),
    Object.freeze({
      id: 'rear_alley_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 132, x1: 155, y0: 13, y1: 54, z0: 16, z1: 26 }),
    }),
    Object.freeze({
      id: 'second_balcony_archway',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(40 * VOXEL_SIZE),
      clearHeightMeters: r3(38 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 86, x1: 125, y0: 67, y1: 104, z0: 116, z1: 126 }),
    }),
    Object.freeze({
      id: 'second_guest_room_door',
      face: 'interior',
      floor: 2,
      clearWidthMeters: r3(20 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 83, x1: 89, y0: 67, y1: 102, z0: 62, z1: 81 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_tavern_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 52, x1: 76, y0: 13, y1: 40, z0: 16, z1: 34 }),
      boundsVoxels: Object.freeze({ x0: 61, x1: 67, y0: 18, y1: 173, z0: 16, z1: 22 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '运河暖炉双层风情酒馆',
  nameZh: '运河暖炉双层风情酒馆',
  nameEn: 'Canal Hearth Two Story Tavern',
  lore: '紧邻内城运河驳岸的挑台双层石木暖炉酒馆，二层雕花牛腿悬挑观河木阳台与百叶鲜花箱，首层凹陷暖光橱窗映出酒桶剪影，门侧锻铁麦酒杯悬招与橡木酒桶迎候八方酒客。',
  category: 'building',
  archetype: 'LeasablePremisesArchetypeBase',
  baseClass: 'LeasablePremisesArchetypeBase',
  polityId: 'kingdom_morningstar',
  stories: 2,
  footprintW: 13.25,
  footprintD: 10.75,
  wallHeightM: 10.875,
  roofStyle: 'steep_canal_gable',
  massingTopology: 'jettied_upper',
  signatureFeature: 'cantilever_river_balcony_and_tankard_sign',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter preserves tonal grain while keeping greedy mesh budgets compact
function coarsePaint(kind, base, step = 18) {
  const s = Math.max(step, 18);
  const k = String(kind || 'ashlar');
  const shade = (hex, f) => {
    const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * f)));
    const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * f)));
    const b = Math.max(0, Math.min(255, Math.round((hex & 255) * f)));
    return (r << 16) | (g << 8) | b;
  };
  return (x, y, z) => {
    const bx = Math.floor(x / s);
    const by = Math.floor(y / s);
    const bz = Math.floor(z / s);
    const h = (((bx * 31 + by * 67 + bz * 131) ^ (bx * 13 + bz * 29)) & 7);
    if (k === 'tile') return shade(base, (by & 1) === 0 ? 1.0 : 0.94);
    if (k === 'timber') return shade(base, h === 0 ? 0.93 : h === 7 ? 1.05 : 1.0);
    return shade(base, h === 0 ? 0.95 : h === 7 ? 1.05 : 1.0);
  };
}

function addTavernLantern(g, cx, topY, cz, bronze, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_lamp');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, bronze, 'forged_metal');
}

function addOakBarrel(g, cx, baseY, cz, P) {
  clampBox(g, cx - 3, baseY, cz - 3, cx + 3, baseY + 1, cz + 3, P.barrelWood);
  clampBox(g, cx - 4, baseY + 2, cz - 4, cx + 4, baseY + 9, cz + 4, P.barrelWood);
  clampBox(g, cx - 3, baseY + 10, cz - 3, cx + 3, baseY + 11, cz + 3, P.barrelWood);
  // Forged iron barrel hoops
  for (const hy of [baseY + 2, baseY + 8]) {
    clampBox(g, cx - 4, hy, cz - 4, cx + 4, hy, cz - 4, P.iron, 'forged_metal');
    clampBox(g, cx - 4, hy, cz + 4, cx + 4, hy, cz + 4, P.iron, 'forged_metal');
    clampBox(g, cx - 4, hy, cz - 4, cx - 4, hy, cz + 4, P.iron, 'forged_metal');
    clampBox(g, cx + 4, hy, cz - 4, cx + 4, hy, cz + 4, P.iron, 'forged_metal');
  }
  // Top recessed lid
  clampBox(g, cx - 2, baseY + 11, cz - 2, cx + 2, baseY + 11, cz + 2, P.timberLightFlat);
}

// Warm recessed leaded-glass tavern window with timber mullions, stone/timber surround,
// louvered shutters, and optional overflowing flower box
function addTavernWindowBay(
  g,
  stamp,
  face,
  plane,
  uCenter,
  vBase,
  halfW,
  height,
  P,
  glassSpecs,
  { arched = true, flowerBox = false } = {}
) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  const c0 = side ? [plane + sign * -6, vBase, u0] : [u0, vBase, plane + sign * -6];
  const c1 = side ? [plane + sign * 2, v1, u1] : [u1, v1, plane + sign * 2];
  g.clearBox(
    Math.min(c0[0], c1[0]),
    Math.min(c0[1], c1[1]),
    Math.min(c0[2], c1[2]),
    Math.max(c0[0], c1[0]),
    Math.max(c0[1], c1[1]),
    Math.max(c0[2], c1[2])
  );

  // Recessed warm glowing tavern leaded glass at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_lamp');

  // Leaded-glass iron and dark timber mullions at d = -3..-2
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -2, P.timberDarkFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -2, P.timberDarkFlat);
  }
  // Central leaded-glass diamond accent crosses
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 1, vm - 1, -3, uCenter + 1, vm + 1, -2, P.iron, 'forged_metal');

  // Jambs and projecting sill with corbels
  const jambCol = arched ? P.stoneQuoin : P.timberDarkFlat;
  stamp(u0 - 2, vBase, -2, u0, v1, 2, jambCol);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, jambCol);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.terracottaFlat);
  stamp(u0 - 3, vBase - 4, 1, u0 - 1, vBase - 3, 3, P.timberDarkFlat);
  stamp(u1 + 1, vBase - 4, 1, u1 + 3, vBase - 3, 3, P.timberDarkFlat);

  // Stone arch ring for 1F or carved timber lintel hood for 2F
  if (arched && halfW >= 7) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 4,
      stone: P.stoneQuoin,
      joint: P.mortarJoint,
      key: P.terracottaFlat,
    });
  } else {
    stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 3, P.timberDarkFlat);
    stamp(u0 - 3, v1 + 3, 1, u1 + 3, v1 + 3, 4, P.terracottaFlat);
  }

  // Louvered burgundy tavern shutters flanking both sides
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterBurgundy);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterBurgundy);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterBurgundy);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterBurgundy);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterBurgundy);
    }
    stamp(
      dir < 0 ? su1 - 1 : su0,
      vBase + 3,
      3,
      dir < 0 ? su1 : su0 + 1,
      vBase + 4,
      3,
      P.iron,
      'forged_metal'
    );
    stamp(
      dir < 0 ? su1 - 1 : su0,
      v1 - 4,
      3,
      dir < 0 ? su1 : su0 + 1,
      v1 - 3,
      3,
      P.iron,
      'forged_metal'
    );
  }

  // Optional timber flower box under window sill with foliage and blooms
  if (flowerBox) {
    stamp(u0 - 2, vBase - 5, 1, u1 + 2, vBase - 2, 5, P.timberLightFlat);
    stamp(u0 - 2, vBase - 5, 5, u1 + 2, vBase - 5, 5, P.timberDarkFlat);
    stamp(u0 - 1, vBase - 1, 2, u1 + 1, vBase + 2, 5, P.foliageA);
    for (let fu = u0; fu <= u1; fu += 4) {
      stamp(fu, vBase, 4, fu + 1, vBase + 2, 6, P.foliageB);
      const bloomCol = Math.abs(fu) % 8 === 0 ? P.bloomCrimson : P.bloomGold;
      stamp(fu, vBase + 2, 5, fu + 1, vBase + 3, 6, bloomCol);
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffdf99,
  });
}

// Blind masonry arch panel with timber frame and bronze medallion for solid bays
function addBlindTavernArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.stoneQuoin);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.stoneQuoin);
  stamp(u0 - 3, vBase - 1, 1, u1 + 3, vBase, 3, P.terracottaFlat);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.wallStoneFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.timberDarkFlat);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.bronze, 'forged_metal');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.stoneQuoin,
      joint: P.mortarJoint,
      key: P.terracottaFlat,
    });
  }
}

// Half-timbered framing overlay on upper story walls (studs, rails, diagonal braces)
function addHalfTimberBay(stamp, u0, u1, y0, y1, P) {
  const um = Math.round((u0 + u1) * 0.5);
  const ym = Math.round((y0 + y1) * 0.5);
  // Perimeter posts and rails
  stamp(u0, y0, 1, u0 + 2, y1, 2, P.timberDarkFlat);
  stamp(u1 - 2, y0, 1, u1, y1, 2, P.timberDarkFlat);
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.timberDarkFlat);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.timberDarkFlat);
  stamp(u0, ym - 1, 1, u1, ym + 1, 2, P.timberDarkFlat);
  stamp(um - 1, y0, 1, um + 1, y1, 2, P.timberDarkFlat);
  // Diagonal timber knee braces
  const steps = 10;
  for (let i = 0; i <= steps; i += 1) {
    const du = Math.round((i / steps) * 10);
    const dv = Math.round((i / steps) * 10);
    if (u0 + 2 + du <= u1 - 2 && y1 - 2 - dv >= y0 + 2) {
      stamp(u0 + 2 + du, y1 - 3 - dv, 1, u0 + 3 + du, y1 - 2 - dv, 2, P.timberLightFlat);
      stamp(u1 - 3 - du, y1 - 3 - dv, 1, u1 - 2 - du, y1 - 2 - dv, 2, P.timberLightFlat);
    }
  }
}

function addStringcourse(stamp, u0, u1, y, P, dentils = true) {
  stamp(u0, y, 1, u1, y + 1, 2, P.stoneQuoin);
  stamp(u0, y + 2, 1, u1, y + 3, 4, P.timberDarkFlat);
  stamp(u0, y + 4, 1, u1, y + 4, 3, P.terracottaFlat);
  if (dentils) {
    for (let u = u0 + 2; u <= u1 - 2; u += 5) {
      stamp(u, y - 1, 1, u + 1, y, 3, P.stoneQuoin);
    }
  }
}

function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 7 : 4;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, 2, P.stoneQuoin);
  }
}

function __arch46OrigBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    quayDark: coarsePaint('ashlar', 0x4f5256, 8),
    quayStone: coarsePaint('ashlar', 0x6c6d6b, 8),
    quayTrim: 0x8d8b84,
    cobbleFloor: coarsePaint('ashlar', 0x8f887d, 8),
    wallStone: coarsePaint('ashlar', 0xc9bca4, 8),
    wallStoneFlat: 0xc9bca4,
    wallPlaster: coarsePaint('plaster', 0xefe5cf, 10),
    wallPlasterWarm: 0xe3d5ba,
    stoneQuoin: 0xa69982,
    mortarJoint: 0x6f675b,
    terracottaFlat: 0xb95838,
    terracottaDark: 0x8f3f26,
    roofSlate: coarsePaint('tile', 0x455364, 8),
    roofSlateAlt: coarsePaint('tile', 0x566578, 8),
    roofRidgeBronze: 0xd4a44a,
    timberDark: coarsePaint('timber', 0x4a311f, 8),
    timberDarkFlat: 0x4a311f,
    timberLight: coarsePaint('timber', 0x7d5635, 8),
    timberLightFlat: 0x7d5635,
    timberPlank: coarsePaint('timber', 0x996b40, 8),
    barrelWood: 0x8b5a2b,
    shutterBurgundy: 0x7a2b32,
    shutterDark: 0x541b21,
    awningBurgundy: 0x852c34,
    awningCream: 0xf4ead4,
    windowGlow: 0xffd275,
    lanternGlow: 0xffe49c,
    iron: 0x30363e,
    bronze: 0xc5933e,
    tankardGold: 0xd69a3a,
    tankardFoam: 0xf9f3e3,
    foliageA: 0x366d36,
    foliageB: 0x59934c,
    bloomCrimson: 0xd6485d,
    bloomGold: 0xf0be43,
    bloomLavender: 0xa87cd6,
    rugBurgundy: 0x782830,
    linenCream: 0xeadfc8,
    bedBlue: 0x395c78,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED CANAL QUAY ASHLAR PLINTH & ENTRY STEPS (y = 0..12)
  // =========================================================================
  // Solid grounded base from y = 0 to grade across the full canal quay footprint
  clampBox(g, 6, 0, 10, 205, 4, 134, P.quayDark);
  clampBox(g, 12, 4, 14, 199, grade, 128, P.quayStone);
  // West & East canal walkway apron ledges reaching x = 2 and x = 209
  clampBox(g, 0, 0, 18, 12, 6, 124, P.quayDark);
  clampBox(g, 4, 6, 20, 14, 11, 120, P.quayStone);
  clampBox(g, 199, 0, 18, 211, 6, 124, P.quayDark);
  clampBox(g, 197, 6, 20, 207, 11, 120, P.quayStone);
  // North alley stone apron reaching z = 4
  clampBox(g, 14, 0, 0, 197, 5, 16, P.quayDark);
  clampBox(g, 18, 5, 6, 193, 10, 18, P.quayStone);
  // South canal embankment quay deck & stepped entry stairs reaching z = 166
  clampBox(g, 62, 0, 128, 150, 4, 158, P.quayDark);
  clampBox(g, 76, 0, 128, 136, 12, 140, P.quayStone);
  clampBox(g, 78, 0, 141, 134, 9, 146, P.quayStone);
  clampBox(g, 80, 0, 147, 132, 6, 152, P.quayStone);
  clampBox(g, 82, 0, 153, 130, 3, 160, P.cobbleFloor);
  // Canal-edge stone bollards & iron mooring rings at z = 162..166
  for (const bx of [66, 146]) {
    clampBox(g, bx - 3, 0, 158, bx + 3, 10, 169, P.quayStone);
    clampBox(g, bx - 4, 10, 157, bx + 4, 12, 170, P.quayTrim);
    clampBox(g, bx - 1, 5, 170, bx + 1, 7, 171, P.iron, 'forged_metal');
  }
  // Entry stair cheek walls with carved stone caps and bronze lanterns
  for (const sx of [76, 132]) {
    clampBox(g, sx, 4, 128, sx + 4, 16, 150, P.stoneQuoin);
    clampBox(g, sx - 1, 17, 147, sx + 5, 18, 151, P.terracottaFlat);
    clampBox(g, sx + 1, 19, 148, sx + 3, 21, 150, P.bronze, 'forged_metal');
  }

  // Carved blind quay relieving arches cut into the plinth skirt on all 4 sides
  for (const ax of [34, 58, 154, 178]) {
    g.clearBox(ax - 6, 2, 125, ax + 6, 9, 134);
    clampBox(g, ax - 7, 9, 126, ax + 7, 11, 129, P.quayTrim);
    g.clearBox(ax - 6, 2, 6, ax + 6, 8, 16);
    clampBox(g, ax - 7, 8, 12, ax + 7, 10, 16, P.quayTrim);
  }
  for (const az of [38, 70, 102]) {
    g.clearBox(4, 2, az - 6, 13, 8, az + 6);
    clampBox(g, 9, 8, az - 7, 13, 10, az + 7, P.quayTrim);
    g.clearBox(198, 2, az - 6, 207, 8, az + 6);
    clampBox(g, 198, 8, az - 7, 202, 10, az + 7, P.quayTrim);
  }

  // =========================================================================
  // 2. MAIN TWO-STORY STONE & HALF-TIMBERED TAVERN SHELL & FLOORS
  // =========================================================================
  // 1F warm dressed sandstone masonry shell (y = 12..64)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 2, d, P.wallStone);
  // 2F warm cream plaster upper shell (y = 64..112)
  clampBox(g, a, FLOOR2_Y - 1, c, b, plate, d, P.wallPlaster);

  // Carve 1F walkable bar hall interior (x = 24..188, y = 13..63, z = 26..116)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve 2F walkable gallery and guest room interior (x = 24..188, y = 67..111, z = 26..116)
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, d - 6);

  // 1F flagstone checker tavern floor
  for (let z = c + 6; z <= d - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = (Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0;
      clampBox(
        g,
        x,
        grade,
        z,
        Math.min(b - 6, x + 7),
        grade,
        Math.min(d - 6, z + 7),
        alt ? P.cobbleFloor : P.wallStoneFlat
      );
    }
  }
  // 2F heavy oak plank floor slab & exposed ceiling rafters (y = 64..66)
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank);
  for (let bx = a + 18; bx <= b - 18; bx += 22) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, d - 6, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, d - 6, P.timberDarkFlat);
  }

  // Interior 1F oak support posts with stone plinths
  for (const px of [72, 138]) {
    for (const pz of [54, 88]) {
      clampBox(g, px - 3, grade + 1, pz - 3, px + 3, grade + 4, pz + 3, P.stoneQuoin);
      clampBox(g, px - 2, grade + 5, pz - 2, px + 2, FLOOR2_Y - 4, pz + 2, P.timberDarkFlat);
      clampBox(g, px - 3, FLOOR2_Y - 5, pz - 3, px + 3, FLOOR2_Y - 3, pz + 3, P.timberLightFlat);
    }
  }

  // Interior 2F half-timbered partition separating West Guest Room (x = 24..84) from Upper Gallery (x = 88..188)
  clampBox(g, 85, FLOOR2_Y + 1, c + 6, 87, plate - 1, d - 6, P.wallPlasterWarm);
  clampBox(g, 85, FLOOR2_Y + 1, c + 6, 87, FLOOR2_Y + 3, d - 6, P.timberDarkFlat);
  clampBox(g, 85, plate - 4, c + 6, 87, plate - 1, d - 6, P.timberDarkFlat);
  // Open guest room doorway (z = 62..81, y = 67..102)
  g.clearBox(83, FLOOR2_Y + 1, 62, 89, 102, 81);
  clampBox(g, 84, FLOOR2_Y + 1, 60, 88, 104, 61, P.timberDarkFlat);
  clampBox(g, 84, FLOOR2_Y + 1, 82, 88, 104, 83, P.timberDarkFlat);
  clampBox(g, 84, 103, 60, 88, 104, 83, P.timberDarkFlat);

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF (wallFrame, steppedPier, archRing)
  // =========================================================================
  const fFront = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeft = wallFrame(g, 'left', a);
  const fRight = wallFrame(g, 'right', b);

  // Continuous plinth cap, stringcourses, timber belt, cornice, and corner quoins on all 4 faces
  for (const [stamp, u0, u1] of [
    [fFront, a, b],
    [fRear, a, b],
    [fLeft, c, d],
    [fRight, c, d],
  ]) {
    stamp(u0, grade, 1, u1, grade + 3, 2, P.quayStone);
    addStringcourse(stamp, u0, u1, grade + 3, P, false);
    // Mid-story stone sill band (y = 32..34) and 2F timber sill rail (y = 75..77)
    stamp(u0, 32, 1, u1, 33, 2, P.stoneQuoin);
    stamp(u0, 75, 1, u1, 76, 2, P.timberDarkFlat);
    // Heavy jettied 1F-to-2F stringcourse & corbel belt (y = 61..65)
    addStringcourse(stamp, u0, u1, 61, P, true);
    // Upper corbelled eave cornice (y = 107..111)
    addStringcourse(stamp, u0, u1, 107, P, true);
    // Rusticated stone corner quoins on 1F + timber corner posts on 2F
    addCornerQuoins(stamp, u0, 1, grade + 8, FLOOR2_Y - 5, P);
    addCornerQuoins(stamp, u1, -1, grade + 8, FLOOR2_Y - 5, P);
    stamp(u0, FLOOR2_Y, 1, u0 + 3, plate - 5, 2, P.timberDarkFlat);
    stamp(u1 - 3, FLOOR2_Y, 1, u1, plate - 5, 2, P.timberDarkFlat);
  }

  // --- FRONT (SOUTH, CANAL-FACING) FACADE ---
  for (const px of [26, 62, 84, 128, 150, 186]) {
    steppedPier(fFront, { center: px, base: grade, spring: 60, half: 3, stone: P.stoneQuoin, trim: P.terracottaFlat });
    steppedPier(fFront, { center: px, base: 66, spring: 106, half: 2, stone: P.timberDarkFlat, trim: P.timberLightFlat });
  }
  addHalfTimberBay(fFront, 26, 62, 66, 106, P);
  addHalfTimberBay(fFront, 150, 186, 66, 106, P);

  // Main Ground Tavern Portal (clear x = 89..122, y = 13..60)
  g.clearBox(89, grade + 1, d - 6, 122, 60, d + 6);
  archRing(fFront, {
    center: 106,
    spring: 44,
    radius: 17,
    thickness: 4,
    depth: 5,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  fFront(85, grade + 1, -2, 88, 60, 3, P.stoneQuoin);
  fFront(123, grade + 1, -2, 126, 60, 3, P.stoneQuoin);

  // Flanking 1F arched tavern showcase windows & 2F leaded windows with flower boxes
  for (const wx of [44, 168]) {
    addTavernWindowBay(g, fFront, 'front', d, wx, 24, 8, 28, P, glassSpecs, { arched: true, flowerBox: false });
    addTavernWindowBay(g, fFront, 'front', d, wx, 74, 8, 24, P, glassSpecs, { arched: false, flowerBox: true });
  }
  // 2F wide archway opening directly onto the cantilevered river-view balcony (x = 86..125, y = 67..104)
  g.clearBox(86, FLOOR2_Y + 1, d - 6, 125, 104, d + 4);
  fFront(83, FLOOR2_Y + 1, -2, 85, 104, 2, P.timberDarkFlat);
  fFront(126, FLOOR2_Y + 1, -2, 128, 104, 2, P.timberDarkFlat);
  fFront(83, 103, -2, 128, 105, 3, P.timberDarkFlat);
  // Flanking small leaded sidelights on the balcony wall
  for (const wx of [73, 139]) {
    addTavernWindowBay(g, fFront, 'front', d, wx, 76, 5, 22, P, glassSpecs, { arched: false, flowerBox: false });
  }

  // --- REAR (NORTH) FACADE ---
  for (const px of [26, 82, 122, 166, 186]) {
    steppedPier(fRear, { center: px, base: grade, spring: 60, half: 3, stone: P.stoneQuoin, trim: P.terracottaFlat });
    steppedPier(fRear, { center: px, base: 66, spring: 106, half: 2, stone: P.timberDarkFlat, trim: P.timberLightFlat });
  }
  addHalfTimberBay(fRear, 26, 52, 66, 106, P);
  addHalfTimberBay(fRear, 82, 122, 66, 106, P);
  addHalfTimberBay(fRear, 122, 166, 66, 106, P);
  addHalfTimberBay(fRear, 166, 186, 66, 106, P);

  // Rear alley service door (x = 132..155, y = 13..54)
  g.clearBox(132, grade + 1, c - 4, 155, 54, c + 6);
  archRing(fRear, {
    center: 144,
    spring: 42,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.stoneQuoin,
    joint: P.mortarJoint,
    key: P.terracottaFlat,
  });
  // Rear leaded windows & blind arch panels
  addTavernWindowBay(g, fRear, 'rear', c, 102, 24, 8, 28, P, glassSpecs, { arched: true });
  addTavernWindowBay(g, fRear, 'rear', c, 102, 74, 8, 24, P, glassSpecs, { arched: false, flowerBox: true });
  addTavernWindowBay(g, fRear, 'rear', c, 144, 74, 8, 24, P, glassSpecs, { arched: false, flowerBox: true });
  addBlindTavernArch(fRear, 39, 24, 6, 26, P);
  addBlindTavernArch(fRear, 39, 74, 5, 22, P);
  addBlindTavernArch(fRear, 176, 24, 5, 26, P);

  // --- LEFT (WEST) FACADE ---
  for (const pz of [28, 56, 86, 114]) {
    steppedPier(fLeft, { center: pz, base: grade, spring: 60, half: 3, stone: P.stoneQuoin, trim: P.terracottaFlat });
    steppedPier(fLeft, { center: pz, base: 66, spring: 106, half: 2, stone: P.timberDarkFlat, trim: P.timberLightFlat });
  }
  addHalfTimberBay(fLeft, 28, 56, 66, 106, P);
  addHalfTimberBay(fLeft, 56, 86, 66, 106, P);
  addHalfTimberBay(fLeft, 86, 114, 66, 106, P);
  for (const wz of [42, 100]) {
    addTavernWindowBay(g, fLeft, 'left', a, wz, 24, 7, 28, P, glassSpecs, { arched: true });
    addTavernWindowBay(g, fLeft, 'left', a, wz, 74, 7, 24, P, glassSpecs, { arched: false, flowerBox: true });
  }
  addBlindTavernArch(fLeft, 71, 24, 6, 28, P);
  addTavernWindowBay(g, fLeft, 'left', a, 71, 74, 7, 24, P, glassSpecs, { arched: false, flowerBox: true });

  // --- RIGHT (EAST) FACADE ---
  for (const pz of [28, 56, 86, 114]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 60, half: 3, stone: P.stoneQuoin, trim: P.terracottaFlat });
    steppedPier(fRight, { center: pz, base: 66, spring: 106, half: 2, stone: P.timberDarkFlat, trim: P.timberLightFlat });
  }
  addHalfTimberBay(fRight, 28, 56, 66, 106, P);
  addHalfTimberBay(fRight, 56, 86, 66, 106, P);
  addHalfTimberBay(fRight, 86, 114, 66, 106, P);
  for (const wz of [42, 100]) {
    addTavernWindowBay(g, fRight, 'right', b, wz, 24, 7, 28, P, glassSpecs, { arched: true });
    addTavernWindowBay(g, fRight, 'right', b, wz, 74, 7, 24, P, glassSpecs, { arched: false, flowerBox: true });
  }
  addBlindTavernArch(fRight, 71, 24, 6, 28, P);
  addTavernWindowBay(g, fRight, 'right', b, 71, 74, 7, 24, P, glassSpecs, { arched: false, flowerBox: true });

  // =========================================================================
  // 4. CANTILEVERED RIVER-VIEW TIMBER BALCONY, CARVED CORBELS & FLOWER BOXES
  // =========================================================================
  const bx0 = 60;
  const bx1 = 152;
  const bz0 = d + 1; // 123
  const bz1 = 152; // 30 voxels = 1.875m cantilevered south river balcony

  // Carved stepped diagonal timber corbels anchored into the south piers (clear of portal x = 89..122)
  for (const kx of [62, 84, 128, 150]) {
    // Wall vertical corbel post
    clampBox(g, kx - 2, 36, d + 1, kx + 2, 63, d + 3, P.timberDarkFlat);
    // Curved stepped carved knee brace rising from (y=38, z=124) to (y=63, z=150)
    for (let step = 0; step <= 24; step += 1) {
      const sy = 38 + step;
      const sz = d + 2 + Math.round((step / 24) * 26);
      clampBox(g, kx - 1, sy, sz - 2, kx + 1, sy + 2, sz + 1, P.timberLightFlat);
    }
    // Carved scroll tip under the cantilever joist
    clampBox(g, kx - 2, 61, d + 1, kx + 2, 64, bz1 + 1, P.timberDarkFlat);
    clampBox(g, kx - 2, 48, d + 1, kx + 2, 49, d + 4, P.iron, 'forged_metal');
  }
  // Outer cross-beam under the balcony lip
  clampBox(g, bx0, 62, bz1 - 2, bx1, 64, bz1, P.timberDarkFlat);

  // River-view timber balcony deck floor (y = 64..66) with terracotta drip fascia
  clampBox(g, bx0, 64, bz0, bx1, 66, bz1, P.timberPlank);
  clampBox(g, bx0 - 1, 64, bz1, bx1 + 1, 65, bz1 + 1, P.terracottaFlat);
  clampBox(g, bx0 - 1, 64, bz0, bx0, 65, bz1 + 1, P.terracottaFlat);
  clampBox(g, bx1, 64, bz0, bx1 + 1, 65, bz1 + 1, P.terracottaFlat);

  // Carved timber balcony columns supporting the overhanging canopy (y = 67..109)
  for (const [cx, cz] of [
    [bx0 + 1, bz0 + 1],
    [bx1 - 1, bz0 + 1],
    [bx0 + 1, bz1 - 1],
    [bx1 - 1, bz1 - 1],
    [88, bz1 - 1],
    [124, bz1 - 1],
    [bx0 + 1, 138],
    [bx1 - 1, 138],
  ]) {
    clampBox(g, cx - 1, 67, cz - 1, cx + 1, 109, cz + 1, P.timberDarkFlat);
    clampBox(g, cx - 2, 67, cz - 2, cx + 2, 69, cz + 2, P.stoneQuoin);
    clampBox(g, cx - 2, 106, cz - 2, cx + 2, 108, cz + 2, P.timberLightFlat);
  }

  // Turned timber balustrade around south, west, and east balcony edges (y = 67..81)
  clampBox(g, bx0 + 2, 67, bz1 - 1, bx1 - 2, 69, bz1, P.timberDarkFlat);
  clampBox(g, bx0 + 2, 80, bz1 - 1, bx1 - 2, 81, bz1, P.timberLightFlat);
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 70, bz1 - 1, x + 1, 79, bz1 - 1, P.timberLightFlat);
  }
  clampBox(g, bx0 + 2, 74, bz1 - 1, bx1 - 2, 75, bz1 - 1, P.timberDarkFlat);
  for (const rx of [bx0 + 1, bx1 - 1]) {
    clampBox(g, rx, 67, bz0 + 2, rx, 69, bz1 - 2, P.timberDarkFlat);
    clampBox(g, rx, 80, bz0 + 2, rx, 81, bz1 - 2, P.timberLightFlat);
    for (let z = bz0 + 4; z <= bz1 - 4; z += 4) {
      clampBox(g, rx, 70, z, rx, 79, z + 1, P.timberLightFlat);
    }
    clampBox(g, rx, 74, bz0 + 2, rx, 75, bz1 - 2, P.timberDarkFlat);
  }

  // Overflowing river-view balcony flower boxes mounted along the south balustrade
  for (const [fx0, fx1] of [
    [bx0 + 5, 84],
    [92, 120],
    [128, bx1 - 5],
  ]) {
    clampBox(g, fx0, 74, bz1 + 1, fx1, 79, bz1 + 5, P.timberLightFlat);
    clampBox(g, fx0, 74, bz1 + 5, fx1, 75, bz1 + 5, P.timberDarkFlat);
    clampBox(g, fx0 + 1, 80, bz1 + 1, fx1 - 1, 83, bz1 + 5, P.foliageA);
    for (let fx = fx0 + 2; fx <= fx1 - 2; fx += 4) {
      clampBox(g, fx, 81, bz1 + 4, fx + 1, 84, bz1 + 6, P.foliageB);
      const bloomCol =
        fx % 12 === 0 ? P.bloomCrimson : fx % 8 === 0 ? P.bloomGold : P.bloomLavender;
      clampBox(g, fx, 83, bz1 + 4, fx + 1, 85, bz1 + 6, bloomCol);
    }
  }

  // Upper open timber frieze & brackets under balcony canopy (y = 101..109)
  clampBox(g, bx0, 108, bz0, bx1, 110, bz1, P.timberDarkFlat);
  g.clearBox(bx0 + 3, 108, bz0 + 1, bx1 - 3, 109, bz1 - 3);
  clampBox(g, bx0 + 2, 101, bz1 - 1, bx1 - 2, 102, bz1, P.timberLightFlat);
  for (let x = bx0 + 4; x <= bx1 - 4; x += 4) {
    clampBox(g, x, 103, bz1 - 1, x + 1, 107, bz1 - 1, P.timberLightFlat);
  }

  // Balcony café tables & timber stools overlooking the canal
  for (const tx of [74, 138]) {
    clampBox(g, tx - 4, 67, 136, tx + 4, 73, 144, P.timberDarkFlat);
    g.clearBox(tx - 2, 67, 138, tx + 2, 71, 142);
    clampBox(g, tx - 3, 74, 137, tx + 3, 74, 143, P.linenCream);
    clampBox(g, tx - 1, 75, 139, tx + 1, 77, 141, P.tankardGold);
  }

  // =========================================================================
  // 5. HANGING FORGED-IRON TANKARD / MUG SIGNBOARD & CANAL OAK BARRELS
  // =========================================================================
  // Projecting scrolled iron bracket on front-left pier (x = 62, y = 46..62, z = 123..142)
  clampBox(g, 61, 59, d + 1, 63, 60, d + 20, P.iron, 'forged_metal');
  clampBox(g, 61, 48, d + 1, 63, 60, d + 2, P.iron, 'forged_metal');
  // Diagonal iron scroll brace
  for (let s = 0; s <= 12; s += 1) {
    clampBox(g, 62, 48 + s, d + 2 + s, 62, 49 + s, d + 3 + s, P.iron, 'forged_metal');
  }
  // Hanging chains
  clampBox(g, 62, 56, d + 7, 62, 59, d + 7, P.iron, 'forged_metal');
  clampBox(g, 62, 56, d + 17, 62, 59, d + 17, P.iron, 'forged_metal');
  // Carved oak signboard plaque (z = d+5 .. d+19, y = 43..55)
  clampBox(g, 61, 43, d + 5, 63, 55, d + 19, P.timberDarkFlat);
  clampBox(g, 60, 44, d + 6, 64, 54, d + 18, P.shutterBurgundy);
  // Sculpted foaming beer tankard / mug emblem in high relief on both sides of the signboard
  clampBox(g, 59, 45, d + 9, 65, 51, d + 15, P.tankardGold);
  // Tankard handle loop
  clampBox(g, 59, 46, d + 15, 65, 50, d + 17, P.bronze, 'forged_metal');
  g.clearBox(60, 47, d + 15, 64, 49, d + 16);
  // Foaming ale crown on top of tankard
  clampBox(g, 59, 52, d + 8, 65, 53, d + 15, P.tankardFoam);
  clampBox(g, 59, 54, d + 10, 65, 54, d + 13, P.tankardFoam);
  // Decorative iron bracket finial
  clampBox(g, 61, 58, d + 20, 63, 61, d + 21, P.bronze, 'forged_metal');

  // Oak ale barrels stacked neatly on the canal quay flanking the tavern entrance
  addOakBarrel(g, 34, grade + 1, d + 5, P);
  addOakBarrel(g, 45, grade + 1, d + 5, P);
  addOakBarrel(g, 166, grade + 1, d + 5, P);
  addOakBarrel(g, 177, grade + 1, d + 5, P);
  addOakBarrel(g, 171, grade + 13, d + 5, P);

  // Hanging tavern bronze lanterns flanking main portal and balcony eaves
  addTavernLantern(g, 84, 60, 127, P.bronze, P.iron, P.lanternGlow);
  addTavernLantern(g, 128, 60, 127, P.bronze, P.iron, P.lanternGlow);
  addTavernLantern(g, 82, 107, 148, P.bronze, P.iron, P.lanternGlow);
  addTavernLantern(g, 130, 107, 148, P.bronze, P.iron, P.lanternGlow);

  // =========================================================================
  // 6. INTERIOR STAIRS, TAVERN HEARTH WITH TRUE HOLLOW FLUE, & FURNISHINGS
  // =========================================================================
  // East timber staircase rising from 1F to 2F (x = 164..186, z = 36..96, y = 12..66)
  g.clearBox(164, FLOOR2_Y - 2, 34, 187, FLOOR2_Y + 1, 94);
  const stairSteps = 27;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 92 - s * 2;
    clampBox(g, 166, FLOOR1_Y + 1, sz - 1, 186, sy, sz, P.timberPlank);
    clampBox(g, 165, sy + 1, sz, 166, sy + 11, sz, P.timberDarkFlat);
    clampBox(g, 165, sy + 11, sz - 1, 166, sy + 12, sz + 1, P.timberLightFlat);
  }
  // 2F stairwell safety balustrade
  clampBox(g, 163, FLOOR2_Y + 1, 34, 164, FLOOR2_Y + 12, 94, P.timberDarkFlat);
  for (let z = 38; z <= 90; z += 6) {
    g.clearBox(163, FLOOR2_Y + 3, z, 164, FLOOR2_Y + 10, z + 3);
  }

  // North Tavern Hearth & Masonry Chimney Stack with TRUE HOLLOW FLUE (ZERO baked fire/smoke!)
  clampBox(g, 52, grade + 1, 14, 76, 40, 34, P.quayStone);
  // Deep arched firebox recess facing south into 1F bar hall (NO static fire or smoke voxels!)
  g.clearBox(57, grade + 2, 23, 71, 31, 35);
  // Clean stone hearth bed and dark forged-iron andirons inside firebox
  clampBox(g, 56, grade + 1, 24, 72, grade + 1, 36, P.quayDark);
  clampBox(g, 60, grade + 2, 26, 61, grade + 4, 30, P.iron, 'forged_metal');
  clampBox(g, 67, grade + 2, 26, 68, grade + 4, 30, P.iron, 'forged_metal');
  clampBox(g, 60, grade + 3, 27, 68, grade + 3, 28, P.iron, 'forged_metal');
  // Carved oak mantelpiece & stone corbels
  clampBox(g, 50, 34, 22, 78, 37, 36, P.timberDarkFlat);
  clampBox(g, 52, 38, 24, 76, 39, 35, P.stoneQuoin);
  // Tapered masonry chimney breast rising through 2F and main roof to crown at y = 171
  clampBox(g, 56, 40, 12, 72, 114, 26, P.quayStone);
  clampBox(g, 57, 115, 13, 71, 166, 25, P.quayStone);
  // Corbelled brick/terracotta chimney crown cap (y = 166..171)
  clampBox(g, 55, 166, 11, 73, 168, 27, P.terracottaFlat);
  clampBox(g, 56, 169, 12, 72, 173, 26, P.stoneQuoin);
  // Carve TRUE unobstructed hollow vertical chimney flue straight through the crown
  g.clearBox(61, 18, 16, 67, 173, 22);

  // 1F Bar Hall: Long Oak Bar Counter along west wall (x = 28..44, z = 44..98)
  clampBox(g, 38, grade + 1, 44, 44, grade + 14, 98, P.timberDarkFlat);
  clampBox(g, 37, grade + 15, 43, 46, grade + 16, 99, P.timberLightFlat);
  // Back-bar ale casks on timber rack
  clampBox(g, 26, grade + 1, 48, 32, grade + 10, 94, P.timberDarkFlat);
  for (const bz of [56, 72, 88]) {
    clampBox(g, 27, grade + 11, bz - 4, 33, grade + 17, bz + 4, P.barrelWood);
    clampBox(g, 33, grade + 13, bz, 34, grade + 14, bz, P.bronze, 'forged_metal');
  }
  // 1F Heavy oak trestle dining tables & benches
  for (const [tx, tz] of [
    [106, 62],
    [106, 92],
  ]) {
    clampBox(g, tx - 14, grade + 1, tz - 7, tx + 14, grade + 10, tz + 7, P.timberLightFlat);
    g.clearBox(tx - 11, grade + 1, tz - 5, tx + 11, grade + 8, tz + 5);
    clampBox(g, tx - 12, grade + 1, tz - 13, tx + 12, grade + 6, tz - 9, P.timberDarkFlat);
    clampBox(g, tx - 12, grade + 1, tz + 9, tx + 12, grade + 6, tz + 13, P.timberDarkFlat);
    // Tankards on the tables
    clampBox(g, tx - 6, grade + 11, tz - 2, tx - 4, grade + 13, tz, P.tankardGold);
    clampBox(g, tx + 5, grade + 11, tz + 1, tx + 7, grade + 13, tz + 3, P.tankardGold);
  }

  // 2F Upper Gallery: Hearth-warmed lounge rug and reading table
  clampBox(g, 102, FLOOR2_Y + 1, 56, 144, FLOOR2_Y + 1, 88, P.rugBurgundy);
  clampBox(g, 114, FLOOR2_Y + 2, 66, 134, FLOOR2_Y + 10, 78, P.timberLightFlat);
  g.clearBox(117, FLOOR2_Y + 2, 69, 131, FLOOR2_Y + 8, 75);

  // 2F West Guest Room: Timber four-poster bed, rug, and writing desk
  clampBox(g, 32, FLOOR2_Y + 1, 34, 58, FLOOR2_Y + 7, 56, P.timberDarkFlat);
  clampBox(g, 34, FLOOR2_Y + 8, 36, 56, FLOOR2_Y + 10, 54, P.bedBlue);
  clampBox(g, 34, FLOOR2_Y + 10, 36, 42, FLOOR2_Y + 12, 54, P.linenCream);
  clampBox(g, 32, FLOOR2_Y + 1, 88, 52, FLOOR2_Y + 10, 102, P.timberLightFlat);
  g.clearBox(35, FLOOR2_Y + 1, 91, 49, FLOOR2_Y + 8, 99);

  // =========================================================================
  // 7. STEEP CANAL-TOWN SLATE GABLE ROOF + BALCONY CANOPY ROOF
  // =========================================================================
  const over = 8;
  const rx0 = a - over;
  const rx1 = b + over;
  const rz0 = c - over;
  const rz1 = d + over;
  const rcx = (a + b) * 0.5;
  const rcz = (c + d) * 0.5;
  const halfSpanZ = (d - c) * 0.5 + over;
  const roofRise = 44; // peaks at y = 112 + 44 = 156

  // Exposed timber rafter tails under north & south eaves
  for (let x = rx0 + 4; x <= rx1 - 4; x += 6) {
    clampBox(g, x, plate - 2, rz0 + 1, x + 1, plate - 1, c, P.timberDarkFlat);
    clampBox(g, x, plate - 2, d, x + 1, plate - 1, rz1 - 1, P.timberDarkFlat);
  }

  // Half-timbered triangular gable end walls at West (x = a..a+5) and East (x = b-5..b)
  for (let z = c; z <= d; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const gh = plate + Math.round(roofRise * Math.max(0, 1 - v));
    if (gh > plate) {
      clampBox(g, a, plate, z, a + 5, gh, z, P.wallPlaster);
      clampBox(g, b - 5, plate, z, b, gh, z, P.wallPlaster);
      // Vertical half-timber gable studs
      if (Math.abs(z - rcz) % 12 <= 1) {
        clampBox(g, a - 1, plate, z, a, gh - 2, z, P.timberDarkFlat);
        clampBox(g, b, plate, z, b + 1, gh - 2, z, P.timberDarkFlat);
      }
    }
  }
  // Small circular attic louver vents on both gable triangles
  for (const gx of [a - 1, b + 1]) {
    clampBox(g, gx, plate + 16, rcz - 4, gx, plate + 24, rcz + 4, P.timberDarkFlat);
    clampBox(g, gx, plate + 18, rcz - 2, gx, plate + 22, rcz + 2, P.shutterDark);
  }

  // Main steep pitched slate tile roof with subtle kicked eaves
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    if (v > 1.02) continue;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v) + 2 * Math.pow(v, 3));
    for (let x = rx0; x <= rx1; x += 1) {
      const tileCol = Math.floor(x / 18) % 2 === 0 ? P.roofSlate : P.roofSlateAlt;
      clampBox(g, x, Math.max(plate, h - 2), z, x, h, z, tileCol);
    }
  }
  // Carved timber bargeboards along West & East gable roof edges
  for (let z = rz0; z <= rz1; z += 1) {
    const v = Math.abs(z - rcz) / halfSpanZ;
    const h = plate + Math.round(roofRise * Math.max(0, 1 - v) + 2 * Math.pow(v, 3));
    clampBox(g, rx0, h - 3, z, rx0 + 2, h + 1, z, P.timberDarkFlat);
    clampBox(g, rx1 - 2, h - 3, z, rx1, h + 1, z, P.timberDarkFlat);
  }
  // Terracotta & bronze ridge cresting along main roof spine (y = 156..162)
  clampBox(g, rx0 + 2, 156, rcz - 2, rx1 - 2, 158, rcz + 2, P.terracottaDark);
  clampBox(g, rx0 + 4, 159, rcz - 1, rx1 - 4, 159, rcz + 1, P.roofRidgeBronze, 'forged_metal');
  for (const fx of [rx0 + 6, Math.round(rcx), rx1 - 6]) {
    clampBox(g, fx - 1, 160, rcz - 1, fx + 1, 163, rcz + 1, P.bronze, 'forged_metal');
  }

  // Cantilevered River-View Balcony Pitched Cross-Gable Canopy Roof (x = 55..157, z = 114..156, y = 110..136)
  const brcx = (bx0 + bx1) * 0.5;
  const bHalfX = (bx1 - bx0) * 0.5 + 6;
  for (let z = 114; z <= 156; z += 1) {
    for (let x = bx0 - 5; x <= bx1 + 5; x += 1) {
      const u = Math.abs(x - brcx) / bHalfX;
      const vSouth = Math.max(0, (z - 126) / (156 - 126));
      const t = Math.max(u, vSouth * 0.85);
      const h = 110 + Math.round(24 * Math.max(0, 1 - t));
      const band = Math.floor(x / 16) % 2 === 0;
      clampBox(g, x, Math.max(110, h - 2), z, x, h, z, band ? P.roofSlate : P.roofSlateAlt);
    }
  }
  // Balcony canopy bronze ridge finial & canal wind-vane mast reaching y = 154
  clampBox(g, brcx - 1, 134, 124, brcx + 1, 136, 138, P.roofRidgeBronze, 'forged_metal');
  clampBox(g, brcx, 136, 137, brcx, 154, 137, P.iron, 'forged_metal');
  clampBox(g, brcx - 2, 152, 137, brcx + 2, 153, 137, P.roofRidgeBronze, 'forged_metal');

  // Re-assert clear portals, balcony archway, guest room door, and TRUE hollow unobstructed flue
  g.clearBox(89, grade + 1, d - 6, 122, 60, d + 6);
  g.clearBox(132, grade + 1, c - 4, 155, 54, c + 6);
  g.clearBox(86, FLOOR2_Y + 1, d - 6, 125, 104, d + 4);
  g.clearBox(83, FLOOR2_Y + 1, 62, 89, 102, 81);
  // Chimney stack walls above roof re-asserted cleanly around the open hollow flue
  clampBox(g, 57, 115, 13, 71, 166, 25, P.quayStone);
  clampBox(g, 55, 166, 11, 73, 168, 27, P.terracottaFlat);
  clampBox(g, 56, 169, 12, 72, 173, 26, P.stoneQuoin);
  g.clearBox(61, 18, 16, 67, 173, 22);

  // =========================================================================
  // 8. STRIPED TAVERN AWNINGS & CANAL PENNANT (`clothParts`)
  // =========================================================================
  for (const ax of [44, 168]) {
    clothSpecs.push({
      pos: [ax - 5, 57, d + 5],
      size: [0.64, 0.68],
      rotation: [0.4, 0, 0],
      tint: P.awningBurgundy,
      pin: 'top',
      amplitude: 0.04,
    });
    clothSpecs.push({
      pos: [ax + 5, 57, d + 5],
      size: [0.64, 0.68],
      rotation: [0.4, 0, 0],
      tint: P.awningCream,
      pin: 'top',
      amplitude: 0.04,
    });
  }
  // Balcony eave scalloped valances
  for (const [idx, vx] of [78, 106, 134].entries()) {
    clothSpecs.push({
      pos: [vx, 107.5, bz1 + 3.2],
      size: [1.36, 0.52],
      rotation: [0.34, 0, 0],
      tint: idx % 2 === 0 ? P.awningBurgundy : P.awningCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  // Canal-breeze tavern pennant flying from balcony canopy mast
  clothSpecs.push({
    pos: [brcx + 7, 149, 137],
    size: [0.92, 0.4],
    tint: P.awningBurgundy,
    pin: 'left',
    amplitude: 0.07,
  });

  // =========================================================================
  // 9. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  return finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});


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
