/**
 * @file src/content/packs/buildings_civic/guild_and_frontier_halls/la07_hotspring_inn.js
 * Skill 15 Mastercraft standalone building module for LA07 Guild and Frontier Halls:
 * `c6_guild_hotspring_bathhouse_inn` (温泉旅社 / Hotspring Bathhouse Inn).
 *
 * Cedar-timber and mossy river-stone hotspring bathhouse inn architecture:
 * - Solid grounded mossy river-stone and dark basalt foundation from y = 0 to grade
 *   with stepped stone piers, stone entry steps, and zero floating geometry.
 * - Two-story walkable cedar-and-plaster inn block: ground reception hall with genkan,
 *   ledger counter, shoe rack, and hearth seating; changing room with robe cubbies and
 *   bath-courtyard archway; carved cedar staircase to a 2nd-floor tatami guest gallery
 *   with tea tables and front/east covered cedar balconies.
 * - Side open-air rock-rimmed thermal bath courtyard enclosed by mossy stone dwarf walls
 *   and slatted cedar privacy screens under tiled coping, featuring a clean carved stone
 *   thermal pool cavity (`interiorMeta.waterCavities`, zero painted water planes) fed by
 *   a cantilevered bamboo-and-stone water-spout inlet.
 * - Tiered deep overhanging cedar eaves with exposed rafter tails, louvered steam-vent
 *   roof cupola, warm lantern-lit shoji/lattice windows (`glassPanes`), welcome noren
 *   curtains (`clothParts`), and a true hollow rear boiler hearth flue (`flueChannels`).
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_guild_hotspring_bathhouse_inn';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 224; // 14.0m
const DIM_Y = 160; // 10.0m
const DIM_Z = 200; // 12.5m

export const facadePlan = Object.freeze({
  a: 16,
  b: 148,
  c: 22,
  d: 158,
  grade: 10,
  plate: 108,
});

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 66; // 4.125m (slab y = 64..66, clear 1F height y = 11..63 = 3.3125m)
const PLATE_Y = facadePlan.plate; // 108 -> 6.75m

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
      id: 'ground_reception_hall',
      name: '一楼迎客大堂',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 142, y0: 11, y1: 63, z0: 88, z1: 151 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_changing_room',
      name: '一楼更衣备汤室',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 142, y0: 11, y1: 63, z0: 28, z1: 84 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'east_hotspring_courtyard',
      name: '东侧露天岩砌汤池院',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 152, x1: 208, y0: 11, y1: 58, z0: 30, z1: 154 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_guest_tatami_gallery',
      name: '二楼杉木榻榻米客廊',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 22, x1: 142, y0: 67, y1: 107, z0: 28, z1: 151 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_west',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 24, x1: 40, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 44, z1: 96 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_south_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(45 * VOXEL_SIZE),
      clearHeightMeters: r3(52 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 60, x1: 104, y0: 11, y1: 62, z0: 152, z1: 162 }),
    }),
    Object.freeze({
      id: 'courtyard_bath_portal',
      face: 'right',
      floor: 1,
      clearWidthMeters: r3(27 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 142, x1: 152, y0: 11, y1: 52, z0: 54, z1: 80 }),
    }),
    Object.freeze({
      id: 'rear_boiler_service_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 96, x1: 119, y0: 11, y1: 52, z0: 18, z1: 28 }),
    }),
    Object.freeze({
      id: 'second_front_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 70, x1: 93, y0: 67, y1: 100, z0: 152, z1: 162 }),
    }),
    Object.freeze({
      id: 'second_east_overlook_door',
      face: 'right',
      floor: 2,
      clearWidthMeters: r3(22 * VOXEL_SIZE),
      clearHeightMeters: r3(34 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 142, x1: 152, y0: 67, y1: 100, z0: 78, z1: 99 }),
    }),
  ]),
  waterCavities: Object.freeze([
    Object.freeze({
      id: 'east_open_air_thermal_pool',
      kind: 'hotspring_thermal_pool',
      bedYMeters: r4(4 * VOXEL_SIZE),
      rimYMeters: r4(16 * VOXEL_SIZE),
      surfaceYMeters: r4(13.5 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 168, x1: 194, y0: 4, y1: 15, z0: 54, z1: 128 }),
      rimBoundsVoxels: Object.freeze({ x0: 162, x1: 200, y0: 4, y1: 19, z0: 48, z1: 134 }),
      spoutVoxels: Object.freeze({ x0: 180, x1: 184, y0: 19, y1: 23, z0: 48, z1: 57 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'rear_boiler_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 46, x1: 68, y0: 11, y1: 34, z0: 20, z1: 36 }),
      boundsVoxels: Object.freeze({ x0: 54, x1: 60, y0: 16, y1: 148, z0: 16, z1: 22 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '温泉旅社',
  nameEn: 'Hotspring Bathhouse Inn',
  lore: '引地脉硫磺暖泉入池的双层杉木石基旅社，侧院露天岩砌汤池围着防风透气木栅，白雾升腾间挂着暖黄迎客灯笼。',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  complexCategory: 'town',
  polityId: 'neutral_mistfen_apothecary_coven',
  stories: 2,
  footprintW: 13.25,
  footprintD: 11.5625,
  wallHeightM: 9.875,
  roofStyle: 'hipped_heavy',
  massingTopology: 'L_wing',
  signatureFeature: 'hotspring_steam_pool',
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

// Coarse-quantized painter keeps rich architectural tonal variation while allowing greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addHangingLantern(g, cx, topY, cz, bronze, wood, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, wood);
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, wood);
    }
  }
  clampBox(g, cx - 2, topY - 11, cz - 2, cx + 2, topY - 11, cz + 2, bronze, 'forged_metal');
  clampBox(g, cx, topY - 13, cz, cx, topY - 12, cz, bronze, 'forged_metal');
}

function addShojiWindowBay(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Recessed warm shoji inner glow strip (deep at d = -4)
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.shojiGlow, 'emissive_glass');

  // Kumiko cedar lattice mullions at d = -3..-2
  for (let u = u0; u <= u1; u += 4) {
    stamp(u, vBase, -3, u, v1, -2, P.cedarLightFlat);
  }
  for (let v = vBase; v <= v1; v += 6) {
    stamp(u0, v, -3, u1, v, -2, P.cedarLightFlat);
  }

  // Outer projecting cedar frame (d = -2..3)
  stamp(u0 - 2, vBase - 2, -2, u1 + 2, vBase - 1, 3, P.cedarDarkFlat);
  stamp(u0 - 1, vBase - 4, 1, u0 + 1, vBase - 3, 2, P.cedarDarkFlat);
  stamp(u1 - 1, vBase - 4, 1, u1 + 1, vBase - 3, 2, P.cedarDarkFlat);
  stamp(u0 - 2, v1 + 1, -2, u1 + 2, v1 + 3, 3, P.cedarDarkFlat);
  stamp(u0 - 2, vBase, -1, u0 - 1, v1, 2, P.cedarDarkFlat);
  stamp(u1 + 1, vBase, -1, u1 + 2, v1, 2, P.cedarDarkFlat);

  // Flanking slatted cedar storm shutters (amado) for strong relief
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 6 : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 6;
    stamp(su0, vBase, 0, su1, v1, 2, P.shutterTealFlat);
    for (let v = vBase + 3; v <= v1 - 2; v += 5) {
      stamp(su0, v, 2, su1, v, 3, P.cedarWarmFlat);
    }
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter + 0.5,
    v: vBase + height * 0.5,
    d: -2.2,
    size: [r4(halfW * 2 * VOXEL_SIZE), r4(height * VOXEL_SIZE)],
    tint: 0xf5d28a,
  });
}

function _s2w6BaseBuild(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich palette with coarse-quantized architectural painters for crisp greedy-meshing vertex budget
  const P = {
    riverStone: coarsePaint('ashlar', 0x4f5754, 4),
    darkBasalt: 0x3b4240,
    mossStone: coarsePaint('ashlar', 0x4a6e52, 4),
    quoinStone: coarsePaint('ashlar', 0x7a8580, 4),
    plasterWarm: coarsePaint('plaster', 0xded3be, 6),
    cedarDark: coarsePaint('timber', 0x543a29, 6),
    cedarWarm: coarsePaint('timber', 0x7c5438, 6),
    cedarLight: coarsePaint('timber', 0xb8966e, 6),
    cedarDarkFlat: 0x543a29,
    cedarWarmFlat: 0x7c5438,
    cedarLightFlat: 0xb8966e,
    shutterTealFlat: 0x3f5e54,
    tatamiMat: 0xb3a56e,
    roofTile: 0x36434a,
    roofTileAlt: 0x475861,
    roofTileShade: 0x2c373d,
    roofRidge: 0x56686e,
    bronze: 0x9b7a44,
    bamboo: 0x628c4e,
    foliageMain: coarsePaint('fur', 0x48824e, 3),
    foliageDark: coarsePaint('fur', 0x2e5933, 3),
    lanternGlow: 0xffc759,
    shojiGlow: 0xf2ca7d,
    hearthEmber: 0xe86b2a,
    towelCream: 0xede5d5,
    towelTeal: 0x385e6b,
    norenIndigo: 0x2f5363,
    norenCream: 0xede5d5,
    bannerRed: 0x8c3b2b,
  };

  const { a, b, c, d, grade, plate } = facadePlan;
  const front = wallFrame(g, 'front', d);
  const rear = wallFrame(g, 'rear', c);
  const left = wallFrame(g, 'left', a);
  const right = wallFrame(g, 'right', b);

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. SOLID GROUNDED FOUNDATION (y = 0..grade) & THERMAL COURTYARD DECK
  // =========================================================================
  clampBox(g, a - 4, 0, c - 4, b + 4, 3, d + 4, P.darkBasalt);
  clampBox(g, a - 2, 4, c - 2, b + 2, grade, d + 2, P.riverStone);
  for (let x = a - 3; x <= b + 3; x += 8) {
    clampBox(g, x, 2, c - 3, x + 3, 5, c - 2, P.mossStone);
    clampBox(g, x, 2, d + 2, x + 3, 5, d + 3, P.mossStone);
  }
  for (let z = c - 3; z <= d + 3; z += 8) {
    clampBox(g, a - 3, 2, z, a - 2, 5, z + 3, P.mossStone);
  }

  // Front entrance porch terrace & stepped stone stairs (z = 158..194)
  clampBox(g, 34, 0, d + 1, 130, grade, 184, P.riverStone);
  clampBox(g, 32, 0, d + 1, 132, 3, 186, P.darkBasalt);
  clampBox(g, 56, 0, 185, 108, 7, 188, P.quoinStone);
  clampBox(g, 56, 0, 189, 108, 4, 191, P.quoinStone);
  clampBox(g, 56, 0, 192, 108, 2, 194, P.riverStone);
  clampBox(g, 38, grade, d + 1, 126, grade, 182, P.cedarLightFlat);

  // East open-air thermal bath courtyard stone foundation (x = 149..214, z = 24..160)
  clampBox(g, b + 1, 0, 24, 214, 3, 160, P.darkBasalt);
  clampBox(g, b + 1, 4, 26, 212, grade, 158, P.riverStone);
  for (let x = 152; x <= 204; x += 10) {
    for (let z = 30; z <= 148; z += 10) {
      clampBox(g, x, grade, z, x + 7, grade, z + 7, (x + z) % 20 === 0 ? P.quoinStone : P.riverStone);
    }
  }

  // =========================================================================
  // 2. MAIN 2-STORY INN SHELL (1F STONE-AND-CEDAR + 2F PLASTER-AND-TIMBER)
  // =========================================================================
  const wallT = 5;
  clampBox(g, a, grade + 1, d - wallT, b, 22, d, P.riverStone);
  clampBox(g, a, 23, d - wallT, b, FLOOR2_Y - 1, d, P.plasterWarm);
  clampBox(g, a, grade + 1, c, b, 22, c + wallT, P.riverStone);
  clampBox(g, a, 23, c, b, FLOOR2_Y - 1, c + wallT, P.plasterWarm);
  clampBox(g, a, grade + 1, c, a + wallT, 22, d, P.riverStone);
  clampBox(g, a, 23, c, a + wallT, FLOOR2_Y - 1, d, P.plasterWarm);
  clampBox(g, b - wallT, grade + 1, c, b, 22, d, P.riverStone);
  clampBox(g, b - wallT, 23, c, b, FLOOR2_Y - 1, d, P.plasterWarm);

  // 2F exterior perimeter walls (y = FLOOR2_Y .. plate = 66..108)
  clampBox(g, a, FLOOR2_Y, d - 4, b, plate, d, P.plasterWarm);
  clampBox(g, a, FLOOR2_Y, c, b, plate, c + 4, P.plasterWarm);
  clampBox(g, a, FLOOR2_Y, c, a + 4, plate, d, P.plasterWarm);
  clampBox(g, b - 4, FLOOR2_Y, c, b, plate, d, P.plasterWarm);

  // Interior Floors
  clampBox(g, a + wallT + 1, grade, c + wallT + 1, b - wallT - 1, grade, d - wallT - 1, P.cedarLightFlat);
  clampBox(g, 58, grade, 134, 106, grade, d - 1, P.quoinStone);

  // 2F floor slab (y = 64..66) with tatami mat grid & dark cedar framing
  clampBox(g, a + 5, FLOOR2_Y - 2, c + 5, b - 5, FLOOR2_Y - 1, d - 5, P.cedarDarkFlat);
  clampBox(g, a + 5, FLOOR2_Y, c + 5, b - 5, FLOOR2_Y, d - 5, P.cedarLightFlat);
  for (let tx = 48; tx <= 132; tx += 18) {
    for (let tz = 34; tz <= 138; tz += 18) {
      clampBox(g, tx + 1, FLOOR2_Y, tz + 1, tx + 15, FLOOR2_Y, tz + 15, P.tatamiMat);
    }
  }
  g.clearBox(23, FLOOR2_Y - 2, 42, 42, FLOOR2_Y + 1, 98);

  // Exposed structural ceiling joists inside 1F & 2F
  for (let z = 38; z <= 144; z += 18) {
    clampBox(g, a + 5, FLOOR2_Y - 3, z, b - 5, FLOOR2_Y - 2, z + 2, P.cedarDarkFlat);
    clampBox(g, a + 5, plate - 3, z, b - 5, plate - 1, z + 2, P.cedarDarkFlat);
  }
  g.clearBox(23, FLOOR2_Y - 4, 42, 42, FLOOR2_Y, 98);

  // =========================================================================
  // 3. FOUR-SIDE ARCHITECTURAL RELIEF (PIERS, HALF-TIMBERING, WINDOWS, DOORS)
  // =========================================================================
  for (const [f, uList] of [
    [front, [a + 3, b - 3]],
    [rear, [a + 3, b - 3]],
    [left, [c + 3, d - 3]],
    [right, [c + 3, d - 3]],
  ]) {
    for (const u of uList) {
      steppedPier(f, {
        center: u,
        base: grade,
        spring: 26,
        half: 3,
        stone: P.quoinStone,
        trim: P.riverStone,
      });
      f(u - 2, 26, 0, u + 2, plate, 3, P.cedarDarkFlat);
    }
  }

  // Horizontal stringcourses, dado rails, and rain-battens on ALL 4 facades
  for (const [f, uMin, uMax] of [
    [front, a, b],
    [rear, a, b],
    [left, c, d],
    [right, c, d],
  ]) {
    f(uMin, 21, 0, uMax, 23, 2, P.quoinStone);
    f(uMin, 63, 0, uMax, 67, 3, P.cedarDarkFlat);
    f(uMin, 102, 0, uMax, 107, 3, P.cedarDarkFlat);
    for (let u = uMin + 8; u <= uMax - 8; u += 10) {
      f(u, 24, 1, u + 1, 62, 2, P.cedarWarmFlat);
    }
    for (let u = uMin + 12; u <= uMax - 12; u += 16) {
      f(u - 1, 68, 0, u + 1, 101, 2, P.cedarDarkFlat);
      f(uMin + 2, 84, 1, uMax - 2, 85, 2, P.cedarWarmFlat);
    }
    for (let u = uMin + 8; u <= uMax - 8; u += 10) {
      f(u, 98, 1, u + 1, 101, 4, P.cedarWarmFlat);
    }
  }

  // --- FRONT FACADE (South, z = d = 158): Main Portal, Shoji Bays, 2F Balcony ---
  g.clearBox(60, 11, d - 8, 104, 62, d + 6);
  front(56, 11, -2, 59, 63, 3, P.cedarDarkFlat);
  front(105, 11, -2, 108, 63, 3, P.cedarDarkFlat);
  front(55, 63, -2, 109, 66, 4, P.cedarDarkFlat);
  archRing(front, {
    center: 82,
    spring: 56,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: P.cedarWarmFlat,
    joint: P.cedarDarkFlat,
    key: P.bronze,
  });

  // Front 1F flanking shoji windows
  addShojiWindowBay(g, front, 'front', d, 36, 26, 9, 24, P, glassSpecs);
  addShojiWindowBay(g, front, 'front', d, 128, 26, 9, 24, P, glassSpecs);

  // Front 2F cantilevered cedar balcony (z = d+1 .. d+12, x = 28..136, y = 66..81)
  clampBox(g, 28, 65, d + 1, 136, 66, d + 12, P.cedarLightFlat);
  // Knee-brackets outside main portal span (x = 32, 44, 56, 108, 120, 132)
  for (const x of [32, 44, 56, 108, 120, 132]) {
    clampBox(g, x, 61, d + 1, x + 2, 64, d + 10, P.cedarDarkFlat);
    clampBox(g, x, 57, d + 1, x + 2, 60, d + 5, P.cedarDarkFlat);
  }
  clampBox(g, 28, 80, d + 11, 136, 81, d + 12, P.cedarDarkFlat);
  clampBox(g, 28, 69, d + 11, 136, 70, d + 12, P.cedarWarmFlat);
  for (let x = 30; x <= 134; x += 6) {
    clampBox(g, x, 67, d + 11, x + 1, 80, d + 12, x % 18 === 0 ? P.cedarDarkFlat : P.cedarWarmFlat);
  }
  clampBox(g, 28, 67, d + 1, 29, 81, d + 12, P.cedarDarkFlat);
  clampBox(g, 135, 67, d + 1, 136, 81, d + 12, P.cedarDarkFlat);

  // Front 2F balcony doorway (x = 70..93, y = 67..100) + flanking 2F shoji windows
  g.clearBox(70, 67, d - 6, 93, 100, d + 4);
  front(68, 67, -2, 69, 101, 2, P.cedarDarkFlat);
  front(94, 67, -2, 95, 101, 2, P.cedarDarkFlat);
  front(67, 101, -2, 96, 103, 3, P.cedarDarkFlat);
  addShojiWindowBay(g, front, 'front', d, 42, 72, 9, 22, P, glassSpecs);
  addShojiWindowBay(g, front, 'front', d, 122, 72, 9, 22, P, glassSpecs);

  // --- REAR FACADE (North, z = c = 22): Boiler Chimney, Service Door, Shoji Bays ---
  g.clearBox(96, 11, c - 4, 119, 52, c + 7);
  rear(93, 11, -1, 95, 53, 3, P.cedarDarkFlat);
  rear(120, 11, -1, 122, 53, 3, P.cedarDarkFlat);
  rear(92, 53, -1, 123, 56, 4, P.cedarDarkFlat);
  clampBox(g, 90, 56, c - 9, 125, 58, c, P.roofTile);
  clampBox(g, 92, 52, c - 7, 94, 55, c - 1, P.cedarDarkFlat);
  clampBox(g, 121, 52, c - 7, 123, 55, c - 1, P.cedarDarkFlat);

  addShojiWindowBay(g, rear, 'rear', c, 32, 26, 7, 22, P, glassSpecs);
  addShojiWindowBay(g, rear, 'rear', c, 134, 26, 7, 22, P, glassSpecs);
  addShojiWindowBay(g, rear, 'rear', c, 36, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, rear, 'rear', c, 84, 72, 9, 22, P, glassSpecs);
  addShojiWindowBay(g, rear, 'rear', c, 126, 72, 9, 22, P, glassSpecs);

  // Rear stacked cedar firewood rack under lean-to shelter (x = 122..144, z = 12..21)
  clampBox(g, 122, 0, 12, 144, grade, 21, P.riverStone);
  for (let lx = 124; lx <= 142; lx += 4) {
    clampBox(g, lx, grade + 1, 14, lx + 2, grade + 10, 20, lx % 8 === 0 ? P.cedarWarmFlat : P.cedarLightFlat);
  }
  clampBox(g, 122, grade + 1, 13, 123, grade + 16, 14, P.cedarDarkFlat);
  clampBox(g, 143, grade + 1, 13, 144, grade + 16, 14, P.cedarDarkFlat);
  clampBox(g, 121, grade + 16, 11, 145, grade + 18, 21, P.roofTile);

  // --- LEFT FACADE (West, x = a = 16): Stepped Piers, Shoji Windows ---
  for (const zu of [56, 90, 124]) {
    steppedPier(left, {
      center: zu,
      base: grade,
      spring: 26,
      half: 3,
      stone: P.quoinStone,
      trim: P.riverStone,
    });
  }
  addShojiWindowBay(g, left, 'left', a, 42, 26, 8, 24, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 74, 26, 8, 24, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 108, 26, 8, 24, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 140, 26, 7, 24, P, glassSpecs);

  addShojiWindowBay(g, left, 'left', a, 42, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 74, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 108, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, left, 'left', a, 140, 72, 7, 22, P, glassSpecs);

  // --- RIGHT FACADE (East, x = b = 148): Courtyard Bath Portal & 2F Overlook Balcony ---
  g.clearBox(b - 7, 11, 54, b + 5, 52, 80);
  right(51, 11, -1, 53, 53, 3, P.cedarDarkFlat);
  right(81, 11, -1, 83, 53, 3, P.cedarDarkFlat);
  right(50, 53, -1, 84, 56, 4, P.cedarDarkFlat);

  addShojiWindowBay(g, right, 'right', b, 38, 26, 7, 22, P, glassSpecs);
  addShojiWindowBay(g, right, 'right', b, 104, 26, 9, 24, P, glassSpecs);
  addShojiWindowBay(g, right, 'right', b, 136, 26, 8, 24, P, glassSpecs);

  // East 2F overlook balcony (x = b+1 .. b+12, z = 52..132, y = 66..81)
  clampBox(g, b + 1, 65, 52, b + 12, 66, 132, P.cedarLightFlat);
  for (let z = 56; z <= 128; z += 14) {
    clampBox(g, b + 1, 61, z, b + 10, 64, z + 2, P.cedarDarkFlat);
    clampBox(g, b + 1, 57, z, b + 5, 60, z + 2, P.cedarDarkFlat);
  }
  clampBox(g, b + 11, 80, 52, b + 12, 81, 132, P.cedarDarkFlat);
  clampBox(g, b + 11, 69, 52, b + 12, 70, 132, P.cedarWarmFlat);
  for (let z = 54; z <= 130; z += 6) {
    clampBox(g, b + 11, 67, z, b + 12, 80, z + 1, z % 18 === 0 ? P.cedarDarkFlat : P.cedarWarmFlat);
  }
  clampBox(g, b + 1, 67, 52, b + 12, 81, 53, P.cedarDarkFlat);
  clampBox(g, b + 1, 67, 131, b + 12, 81, 132, P.cedarDarkFlat);

  g.clearBox(b - 6, 67, 78, b + 4, 100, 99);
  right(76, 67, -2, 77, 101, 2, P.cedarDarkFlat);
  right(100, 67, -2, 101, 101, 2, P.cedarDarkFlat);
  right(75, 101, -2, 102, 103, 3, P.cedarDarkFlat);
  addShojiWindowBay(g, right, 'right', b, 46, 72, 8, 22, P, glassSpecs);
  addShojiWindowBay(g, right, 'right', b, 124, 72, 9, 22, P, glassSpecs);

  // =========================================================================
  // 4. TRUE HOLLOW BOILER HEARTH & CHIMNEY FLUE (interiorMeta.flueChannels)
  // =========================================================================
  clampBox(g, 50, 0, 12, 64, 146, 26, P.riverStone);
  clampBox(g, 48, 0, 10, 66, 36, 27, P.riverStone);
  for (let y = 12; y <= 140; y += 16) {
    clampBox(g, 49, y, 11, 65, y + 2, 26, P.quoinStone);
  }
  clampBox(g, 48, 146, 10, 66, 148, 28, P.quoinStone);
  for (const dx of [50, 63]) {
    for (const dz of [12, 25]) {
      clampBox(g, dx, 149, dz, dx + 1, 154, dz + 1, P.cedarDarkFlat);
    }
  }
  clampBox(g, 48, 155, 10, 66, 157, 28, P.roofTile);
  clampBox(g, 46, 11, 24, 68, 34, 36, P.riverStone);
  g.clearBox(50, 11, 22, 64, 28, 36);
  clampBox(g, 52, 11, 24, 62, 13, 32, P.hearthEmber, 'emissive_glass');
  clampBox(g, 52, 14, 28, 62, 22, 34, P.bronze, 'forged_metal');

  // Carve TRUE 100% HOLLOW vertical flue channel (x = 54..60, y = 16..148, z = 16..22)
  g.clearBox(54, 16, 16, 60, 154, 22);

  // =========================================================================
  // 5. OPEN-AIR ROCK-RIMMED THERMAL BATH COURTYARD & CLEAN POOL CAVITY
  // =========================================================================
  clampBox(g, b + 1, grade + 1, 26, 212, 23, 30, P.riverStone);
  clampBox(g, 208, grade + 1, 26, 212, 23, 158, P.riverStone);
  clampBox(g, b + 1, grade + 1, 154, 212, 23, 158, P.riverStone);
  for (let z = 32; z <= 150; z += 12) {
    clampBox(g, 211, 14, z, 213, 19, z + 4, P.mossStone);
  }
  for (let x = 154; x <= 206; x += 12) {
    clampBox(g, x, 14, 157, x + 4, 19, 159, P.mossStone);
    clampBox(g, x, 14, 25, x + 4, 19, 27, P.mossStone);
  }

  // Slatted cedar privacy screens (y = 24..56) with ventilation gaps
  for (let z = 30; z <= 154; z += 5) {
    const isPost = (z - 30) % 20 === 0;
    clampBox(
      g,
      isPost ? 208 : 209,
      24,
      z,
      isPost ? 212 : 211,
      56,
      z + (isPost ? 2 : 1),
      isPost ? P.cedarDarkFlat : P.cedarWarmFlat
    );
  }
  for (const ry of [25, 40, 55]) {
    clampBox(g, 208, ry, 28, 212, ry + 1, 156, P.cedarDarkFlat);
  }
  for (let x = 152; x <= 208; x += 5) {
    const isPost = (x - 152) % 20 === 0;
    clampBox(
      g,
      x,
      24,
      isPost ? 26 : 27,
      x + (isPost ? 2 : 1),
      56,
      isPost ? 30 : 29,
      isPost ? P.cedarDarkFlat : P.cedarWarmFlat
    );
    clampBox(
      g,
      x,
      24,
      isPost ? 154 : 155,
      x + (isPost ? 2 : 1),
      56,
      isPost ? 158 : 157,
      isPost ? P.cedarDarkFlat : P.cedarWarmFlat
    );
  }
  for (const ry of [25, 40, 55]) {
    clampBox(g, 150, ry, 26, 212, ry + 1, 30, P.cedarDarkFlat);
    clampBox(g, 150, ry, 154, 212, ry + 1, 158, P.cedarDarkFlat);
  }

  // Miniature tiled coping roof atop courtyard privacy walls (y = 57..63)
  for (let step = 0; step < 5; step += 1) {
    const y = 57 + step;
    const tc = step % 2 === 0 ? P.roofTile : P.roofTileAlt;
    clampBox(g, 205 + step, y, 24, 215 - step, y, 160, tc);
    clampBox(g, b + 1, y, 23 + step, 214, y, 33 - step, tc);
    clampBox(g, b + 1, y, 151 + step, 214, y, 161 - step, tc);
  }
  clampBox(g, 209, 62, 24, 211, 63, 160, P.roofRidge, 'forged_metal');
  clampBox(g, b + 1, 62, 27, 212, 63, 29, P.roofRidge, 'forged_metal');
  clampBox(g, b + 1, 62, 155, 212, 63, 157, P.roofRidge, 'forged_metal');

  // --- CARVED STONE THERMAL POOL CAVITY (waterCavities[0], ZERO painted water planes!) ---
  clampBox(g, 162, 4, 48, 200, 16, 134, P.riverStone);
  const boulders = [
    [164, 15, 50, 4, 4, 5],
    [164, 15, 72, 3, 3, 6],
    [164, 15, 114, 4, 4, 6],
    [166, 15, 132, 5, 4, 4],
    [182, 16, 132, 8, 4, 4],
    [198, 16, 126, 4, 5, 6],
    [198, 16, 98, 4, 5, 8],
    [198, 16, 70, 4, 6, 8],
    [196, 18, 50, 6, 7, 5],
    [182, 19, 48, 9, 8, 4],
  ];
  for (const [bx, by, bz, rx, ry, rz] of boulders) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, (bx + bz) % 2 === 0 ? P.mossStone : P.riverStone);
  }
  clampBox(g, 160, 11, 84, 167, 13, 98, P.quoinStone);

  // Dark wet basalt pool bed at y = 0..3
  clampBox(g, 166, 0, 52, 196, 3, 130, P.darkBasalt);
  // Carve 100% CLEAN, EMPTY thermal pool cavity (x = 168..194, y = 4..15, z = 54..128)
  g.clearBox(168, 4, 54, 194, 56, 128);

  // Bamboo & carved stone water-spout inlet (kakehi) at North pool rockery
  g.ellipsoid(182, 18, 42, 10, 9, 6, P.riverStone);
  g.ellipsoid(190, 22, 40, 7, 10, 5, P.mossStone);
  g.ellipsoid(174, 16, 41, 6, 6, 5, P.mossStone);
  clampBox(g, 179, 14, 50, 179, 25, 50, P.bamboo);
  clampBox(g, 185, 14, 50, 185, 25, 50, P.bamboo);
  clampBox(g, 179, 20, 50, 185, 21, 50, P.cedarDarkFlat);
  clampBox(g, 181, 21, 46, 183, 23, 52, P.bamboo);
  clampBox(g, 181, 20, 53, 183, 22, 57, P.bamboo);
  g.clearBox(182, 22, 53, 182, 22, 57);

  // Courtyard rockery pine shrub & stone yukimi-doro garden lantern
  g.ellipsoid(198, 22, 144, 7, 7, 7, P.foliageDark);
  g.ellipsoid(195, 27, 142, 6, 5, 6, P.foliageMain);
  g.ellipsoid(170, 18, 38, 6, 6, 6, P.foliageMain);

  clampBox(g, 167, 11, 141, 171, 13, 145, P.quoinStone);
  clampBox(g, 168, 14, 142, 170, 19, 144, P.riverStone);
  clampBox(g, 167, 20, 141, 171, 24, 145, P.lanternGlow, 'emissive_glass');
  for (const dx of [167, 171]) {
    for (const dz of [141, 145]) {
      clampBox(g, dx, 20, dz, dx, 24, dz, P.quoinStone);
    }
  }
  clampBox(g, 165, 25, 139, 173, 26, 147, P.quoinStone);
  clampBox(g, 167, 27, 141, 171, 28, 145, P.mossStone);

  for (const bz of [96, 110]) {
    clampBox(g, 155, 11, bz, 159, 14, bz + 4, P.cedarLightFlat);
    clampBox(g, 156, 15, bz + 5, 158, 17, bz + 7, P.cedarWarmFlat);
  }

  // =========================================================================
  // 6. WALKABLE INTERIOR FURNISHINGS & CARVED CEDAR STAIRCASE
  // =========================================================================
  const stairSteps = 26;
  for (let i = 0; i < stairSteps; i += 1) {
    const sy = FLOOR1_Y + 1 + Math.round((i * (FLOOR2_Y - FLOOR1_Y)) / stairSteps);
    const sz = 94 - i * 2;
    clampBox(g, 25, sy - 2, sz - 1, 39, sy, sz + 1, P.cedarLightFlat);
    clampBox(g, 39, sy, sz, 40, sy + 12, sz + 1, P.cedarDarkFlat);
  }
  clampBox(g, 42, FLOOR2_Y + 1, 42, 43, FLOOR2_Y + 14, 98, P.cedarDarkFlat);
  g.clearBox(42, FLOOR2_Y + 3, 44, 43, FLOOR2_Y + 11, 96);
  for (let z = 46; z <= 94; z += 6) {
    clampBox(g, 42, FLOOR2_Y + 1, z, 43, FLOOR2_Y + 13, z + 1, P.cedarWarmFlat);
  }

  // 1F Interior partition screen between Reception Hall and Changing Room
  clampBox(g, 46, 11, 85, 67, 58, 87, P.cedarWarmFlat);
  clampBox(g, 97, 11, 85, 141, 58, 87, P.cedarWarmFlat);
  clampBox(g, 67, 52, 85, 97, 58, 87, P.cedarDarkFlat);

  // 1F Reception counter & desk lantern
  clampBox(g, 26, 11, 114, 48, 26, 118, P.cedarDarkFlat);
  clampBox(g, 44, 11, 114, 48, 26, 136, P.cedarDarkFlat);
  clampBox(g, 25, 27, 113, 49, 28, 119, P.cedarLightFlat);
  clampBox(g, 43, 27, 113, 49, 28, 137, P.cedarLightFlat);
  clampBox(g, 45, 29, 124, 47, 34, 126, P.lanternGlow, 'emissive_glass');

  // 1F Changing room wooden robe cubbies & folded towel shelf
  clampBox(g, 76, 11, 29, 134, 42, 35, P.cedarWarmFlat);
  g.clearBox(78, 14, 31, 132, 39, 35);
  for (let sx = 78; sx <= 130; sx += 10) {
    clampBox(g, sx, 14, 30, sx + 1, 40, 35, P.cedarDarkFlat);
    clampBox(g, sx + 3, 20, 31, sx + 7, 23, 34, sx % 20 === 8 ? P.towelCream : P.towelTeal);
    clampBox(g, sx + 3, 30, 31, sx + 7, 33, 34, P.towelCream);
  }
  for (const sy of [19, 29]) {
    clampBox(g, 77, sy, 30, 133, sy, 35, P.cedarLightFlat);
  }
  clampBox(g, 88, 11, 50, 120, 18, 56, P.cedarLightFlat);

  // 2F Guest tatami gallery low cedar tea tables & floor cushions
  for (const [tx, tz] of [
    [68, 54],
    [114, 54],
    [112, 114],
  ]) {
    clampBox(g, tx - 8, FLOOR2_Y + 1, tz - 6, tx + 8, FLOOR2_Y + 6, tz + 6, P.cedarDarkFlat);
    clampBox(g, tx - 9, FLOOR2_Y + 7, tz - 7, tx + 9, FLOOR2_Y + 8, tz + 7, P.cedarWarmFlat);
    clampBox(g, tx - 14, FLOOR2_Y + 1, tz - 3, tx - 10, FLOOR2_Y + 3, tz + 3, P.towelTeal);
    clampBox(g, tx + 10, FLOOR2_Y + 1, tz - 3, tx + 14, FLOOR2_Y + 3, tz + 3, P.towelTeal);
    clampBox(g, tx - 1, FLOOR2_Y + 9, tz - 1, tx + 1, FLOOR2_Y + 11, tz + 1, P.bronze, 'forged_metal');
  }

  // =========================================================================
  // 7. FRONT ENTRY PORCH CANOPY, TIERED OVERHANGING EAVES & HIPPED ROOF
  // =========================================================================
  // Front entry porch grounded heavy cedar columns on stone plinths (z = 180..183)
  const porchCols = [38, 60, 104, 126];
  for (const px of porchCols) {
    clampBox(g, px - 2, grade + 1, 179, px + 2, grade + 5, 183, P.quoinStone);
    clampBox(g, px - 1, grade + 6, 180, px + 1, 61, 182, P.cedarDarkFlat);
    clampBox(g, px - 3, 57, 178, px + 3, 60, 184, P.cedarWarmFlat);
  }
  // Porch tie-beam & noren hanging pole (y = 60..63, z = 180..182)
  clampBox(g, 36, 60, 180, 128, 63, 182, P.cedarDarkFlat);
  clampBox(g, 60, 58, 181, 104, 59, 181, P.bamboo);

  // Hanging warm porch lanterns flanking the entrance
  addHangingLantern(g, 50, 60, 181, P.bronze, P.cedarDarkFlat, P.lanternGlow);
  addHangingLantern(g, 114, 60, 181, P.bronze, P.cedarDarkFlat, P.lanternGlow);
  addHangingLantern(g, b + 6, 54, 67, P.bronze, P.cedarDarkFlat, P.lanternGlow);

  // Front entry porch hipped cedar roof (z = 163..190, x = 30..134, y = 63..72)
  // Kept clear of z = 152..162 below y = 63 so main_south_portal is 100% unobstructed
  for (let step = 0; step <= 8; step += 1) {
    const y = 63 + step;
    const zMax = 190 - step * 3;
    const x0 = 30 + step;
    const x1 = 134 - step;
    if (zMax >= d + 2 && x0 <= x1) {
      clampBox(g, x0, y, d + 2, x1, y + 1, zMax, step % 2 === 0 ? P.roofTile : P.roofTileAlt);
    }
  }
  for (let rx = 34; rx <= 130; rx += 8) {
    clampBox(g, rx, 63, d + 5, rx + 1, 63, 188, P.cedarWarmFlat);
  }

  // --- TIERED INTERMEDIATE EAVE SKIRT (y = 58..65, wrapping Left, Rear, and East-south/north) ---
  for (let step = 0; step < 7; step += 1) {
    const y = 58 + step;
    const out = 8 - step;
    const tc = step % 2 === 0 ? P.roofTile : P.roofTileAlt;
    clampBox(g, a - out, y, c - out, a, y + 1, d + out, tc);
    clampBox(g, a - out, y, c - out, 48, y + 1, c, tc);
    clampBox(g, 66, y, c - out, b + out, y + 1, c, tc);
    clampBox(g, b, y, c - out, b + out, y + 1, 51, tc);
    clampBox(g, b, y, 133, b + out, y + 1, d + out, tc);
  }
  for (let rz = c - 4; rz <= d + 4; rz += 8) {
    clampBox(g, a - 7, 57, rz, a - 1, 57, rz + 1, P.cedarWarmFlat);
  }
  for (let rx = a - 4; rx <= b + 4; rx += 8) {
    if (rx >= 48 && rx <= 66) continue;
    clampBox(g, rx, 57, c - 7, rx + 1, 57, c - 1, P.cedarWarmFlat);
  }

  // --- UPPER MAIN DEEP OVERHANGING HIPPED ROOF (y = 104..152) ---
  const rX0 = a - 12; // 4
  const rX1 = b + 12; // 160
  const rZ0 = c - 12; // 10
  const rZ1 = d + 12; // 170
  const roofCx = (rX0 + rX1) * 0.5; // 82
  const roofCz = (rZ0 + rZ1) * 0.5; // 90

  // Exposed cedar rafter tails under main eaves (y = 104..105)
  for (let x = rX0 + 4; x <= rX1 - 4; x += 8) {
    clampBox(g, x, 104, rZ0 + 1, x + 1, 105, c, P.cedarWarmFlat);
    clampBox(g, x, 104, d, x + 1, 105, rZ1 - 1, P.cedarWarmFlat);
  }
  for (let z = rZ0 + 4; z <= rZ1 - 4; z += 8) {
    clampBox(g, rX0 + 1, 104, z, a, 105, z + 1, P.cedarWarmFlat);
    clampBox(g, b, 104, z, rX1 - 1, 105, z + 1, P.cedarWarmFlat);
  }
  clampBox(g, rX0, 105, rZ0, rX1, 106, rZ0 + 1, P.cedarDarkFlat);
  clampBox(g, rX0, 105, rZ1 - 1, rX1, 106, rZ1, P.cedarDarkFlat);
  clampBox(g, rX0, 105, rZ0, rX0 + 1, 106, rZ1, P.cedarDarkFlat);
  clampBox(g, rX1 - 1, 105, rZ0, rX1, 106, rZ1, P.cedarDarkFlat);

  // Clean stepped-tier sweeping hipped roof (layer-by-layer greedy-friendly geometry)
  // Rises from y = 106 to y = 144 in 2-voxel steps for crisp Japanese kawara tile tiers and low vertex count
  const roofLayers = 19;
  for (let i = 0; i < roofLayers; i += 1) {
    const y0 = 106 + i * 2;
    const y1 = y0 + 1;
    // Slight concave sweep (wider overhang at bottom, tighter slope near ridge)
    const frac = i / (roofLayers - 1);
    const insetZ = Math.round(78 * Math.pow(frac, 0.88));
    const insetX = Math.round(54 * Math.pow(frac, 0.88));
    const lx0 = rX0 + insetX;
    const lx1 = rX1 - insetX;
    const lz0 = rZ0 + insetZ;
    const lz1 = rZ1 - insetZ;
    if (lx0 > lx1 || lz0 > lz1) continue;
    const col = i % 3 === 0 ? P.roofTileAlt : i % 3 === 1 ? P.roofTile : P.roofTileShade;
    // Outer ring of each tier (hollow attic above plate for vertex efficiency, solid cap at top)
    if (i < roofLayers - 2) {
      const band = 5;
      clampBox(g, lx0, y0, lz0, lx1, y1, Math.min(lz1, lz0 + band), col);
      clampBox(g, lx0, y0, Math.max(lz0, lz1 - band), lx1, y1, lz1, col);
      clampBox(g, lx0, y0, lz0, Math.min(lx1, lx0 + band), y1, lz1, col);
      clampBox(g, Math.max(lx0, lx1 - band), y0, lz0, lx1, y1, lz1, col);
    } else {
      clampBox(g, lx0, y0, lz0, lx1, y1, lz1, col);
    }
  }
  // Upturned corner eave tips (subtle curved hip kick at the 4 corners)
  for (const cxTip of [rX0, rX1 - 5]) {
    for (const czTip of [rZ0, rZ1 - 5]) {
      clampBox(g, cxTip, 107, czTip, cxTip + 5, 108, czTip + 5, P.roofTileAlt);
      clampBox(g, cxTip + (cxTip === rX0 ? 0 : 3), 109, czTip + (czTip === rZ0 ? 0 : 3), cxTip + (cxTip === rX0 ? 2 : 5), 110, czTip + (czTip === rZ0 ? 2 : 5), P.bronze, 'forged_metal');
    }
  }

  // Ornamental main ridge beam & upturned bronze-trimmed gable finials (y = 144..154)
  clampBox(g, 54, 144, roofCz - 2, 110, 147, roofCz + 2, P.roofRidge, 'forged_metal');
  clampBox(g, 52, 148, roofCz - 1, 112, 149, roofCz + 1, P.bronze, 'forged_metal');
  for (const fx of [51, 113]) {
    clampBox(g, fx - 1, 146, roofCz - 2, fx + 1, 153, roofCz + 2, P.roofRidge, 'forged_metal');
    clampBox(g, fx, 152, roofCz - 1, fx, 154, roofCz + 1, P.bronze, 'forged_metal');
  }

  // Central louvered steam-vent cupola / roof lantern (x = 70..94, z = 80..100, y = 136..154)
  clampBox(g, 70, 136, 80, 94, 146, 100, P.cedarDarkFlat);
  g.clearBox(73, 138, 83, 91, 144, 97);
  clampBox(g, 74, 139, 84, 90, 143, 96, P.lanternGlow, 'emissive_glass');
  for (let cx = 72; cx <= 92; cx += 4) {
    clampBox(g, cx, 138, 80, cx + 1, 145, 81, P.cedarWarmFlat);
    clampBox(g, cx, 138, 99, cx + 1, 145, 100, P.cedarWarmFlat);
  }
  for (let cz = 82; cz <= 98; cz += 4) {
    clampBox(g, 70, 138, cz, 71, 145, cz + 1, P.cedarWarmFlat);
    clampBox(g, 93, 138, cz, 94, 145, cz + 1, P.cedarWarmFlat);
  }
  for (let step = 0; step < 6; step += 1) {
    clampBox(g, 66 + step * 2, 147 + step, 76 + step * 2, 98 - step * 2, 147 + step, 104 - step * 2, P.roofTile);
  }
  clampBox(g, 80, 153, 88, 84, 154, 92, P.bronze, 'forged_metal');

  // Re-assert clear main portal, hollow chimney flue, and clean pool cavity
  g.clearBox(60, 11, 152, 104, 62, 162);
  g.clearBox(54, 16, 16, 60, 154, 22);
  g.clearBox(168, 4, 54, 194, 56, 128);

  // =========================================================================
  // 8. WELCOME NOREN CURTAINS & BATHHOUSE BANNERS (`clothParts`)
  // =========================================================================
  for (const [idx, nx] of [67, 77, 87, 97].entries()) {
    clothSpecs.push({
      pos: [nx, 51, 181.5],
      size: [0.56, 0.92],
      tint: idx % 2 === 0 ? P.norenIndigo : P.norenCream,
      pin: 'top',
      amplitude: 0.045,
    });
  }
  clothSpecs.push({
    pos: [38.5, 40, 184.2],
    size: [0.52, 1.55],
    tint: P.bannerRed,
    pin: 'top',
    amplitude: 0.055,
  });
  clothSpecs.push({
    pos: [126.5, 40, 184.2],
    size: [0.52, 1.55],
    tint: P.towelTeal,
    pin: 'top',
    amplitude: 0.055,
  });
  clothSpecs.push({
    pos: [b + 3.2, 43, 67.5],
    size: [1.35, 0.78],
    rotation: [0, Math.PI * 0.5, 0],
    tint: P.norenIndigo,
    pin: 'top',
    amplitude: 0.045,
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
        phase: r3(idx * 0.83),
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

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0,"z":6.5313},"yaw":0},"contactLocal":{"position":{"x":0,"y":0,"z":5.6313},"yaw":0},"exitLocal":{"position":{"x":0,"y":0,"z":6.5313},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.3912,"y":0,"z":-0.1172},"yaw":3.1416},"contactLocal":{"position":{"x":-1.3912,"y":0,"z":-0.8672},"yaw":3.1416},"exitLocal":{"position":{"x":-1.3912,"y":0,"z":-0.1172},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.3912,"y":0,"z":1.2703},"yaw":3.1416},"contactLocal":{"position":{"x":1.3912,"y":0,"z":0.5203},"yaw":3.1416},"exitLocal":{"position":{"x":1.3912,"y":0,"z":1.2703},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.3912,"y":0,"z":-0.3406},"yaw":3.1416},"contactLocal":{"position":{"x":1.3912,"y":0,"z":-1.0406},"yaw":3.1416},"exitLocal":{"position":{"x":1.3912,"y":0,"z":-0.3406},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.4,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.4,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":0.6,"z":5.4313},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":0.6,"z":4.5813},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":0.6,"z":5.4313},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0,5.6313]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.3912,0,-0.8672],"domain":"cooking"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.3912,0,0.5203]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.3912,0,-1.0406],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.4,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,0.6,4.5813]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[14.05,10.675,12.3626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.8196,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.4168,"z":0,"hx":2.6182,"hz":4.3938,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.6582,"z":0,"hx":2.3768,"hz":4.3938,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.1077,0,0],[1.4698,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.4168,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.6582,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_common_room","floorId":0,"kind":"hall","x":-2.8196,"z":0,"hx":2.2154,"hz":4.3938,"floorY":0,"ceiling":3.25},{"roomId":"f0_hearth_kitchen","floorId":0,"kind":"kitchen","x":2.2554,"z":0,"hx":2.7796,"hz":4.3938,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_common_room","to":"f0_hearth_kitchen","points":[[-1.7119,0,0],[0.8656,0,0]]}],"targets":[{"id":"target_f0_common_room","kind":"room","at":[-2.8196,0,0]},{"id":"target_f0_hearth_kitchen","kind":"room","at":[2.2554,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_common_room"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
  }
  return handle;
}
export const buildVisual = build;
