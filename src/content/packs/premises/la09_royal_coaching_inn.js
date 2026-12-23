/**
 * @file src/content/packs/premises/la09_royal_coaching_inn.js
 * Skill 15 Mastercraft standalone building module for LA09 Premises (Seat 7):
 * `c1_prem_royal_road_coaching_inn_yard` (王家大道马厩四合驿栈 / Royal Road Coaching Inn Yard).
 *
 * Royal Road L-wing 2-story coaching inn and stabled caravan yard:
 * - Grounded warm fieldstone plinth and cobbled coaching yard apron from y = 0 to grade
 *   with perimeter stone curbs, carriage bollards, hitching rail, and stacked hay bales.
 * - L-wing massing (`wingSide: 'right'`): two-story north coaching inn hall paired with a
 *   projecting east stable and guest wing enclosing a sheltered southwest carriage yard.
 * - Carved timber bracket gallery along the second-floor yard facade with cantilever oak
 *   corbels, turned balusters, overhanging eave brackets, and blooming flower boxes.
 * - Ochre-and-cream striped welcome awnings (`clothParts`) on forged-iron brackets and a
 *   corner-mounted hanging spoked carriage-wheel signboard with brass hub and spokes.
 * - Clean dry-stone recessed stable watering trough cavity in the yard recorded in both
 *   `spec.waterBasin` and `interiorMeta.waterCavities` (zero baked water planes).
 * - Inn hearth with a TRUE hollow unobstructed vertical chimney flue rising from the clean
 *   firebox throat through the chimney crown (`interiorMeta.flueChannels`, zero static fire or smoke).
 * - Walkable 2-story interior: ground inn common hall with taproom bar and dining tables,
 *   ground east stable bay with timber stalls, interior oak staircase, and upper guest
 *   gallery chambers with balcony access.
 */

import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_prem_royal_road_coaching_inn_yard';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 243; // 15.1875m (~15.19m)
const DIM_Y = 179; // 11.1875m (~11.19m)
const DIM_Z = 169; // 10.5625m (~10.56m)

export const facadePlan = Object.freeze({
  a: 18,
  b: 224,
  c: 18,
  d: 144,
  grade: 10,
  plate: 112,
});

// L-wing inner corner coordinates (right/east wing projects forward to z = 144)
const WING_X0 = 136;
const MAIN_Z1 = 102;

const FLOOR1_Y = facadePlan.grade; // 10 -> 0.625m
const FLOOR2_Y = 64; // 4.0m (slab y = 62..64, clear 1F height y = 11..61 = 3.1875m)
const PLATE_Y = facadePlan.plate; // 112 -> 7.0m
const CHIMNEY_TOP_Y = 178; // 11.1875m crown

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 0..242 (cx = 121.5), z = 0..168 (cz = 84.5), y = 0..178 (minY = 0)
const NOMINAL_CX = DIM_X * 0.5;
const NOMINAL_CZ = DIM_Z * 0.5;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const STABLE_WATERING_TROUGH = Object.freeze({
  id: 'yard_stone_stable_watering_trough',
  kind: 'watering_trough',
  bedY: r4(12 * VOXEL_SIZE),
  lipY: r4(20 * VOXEL_SIZE),
  surfaceY: r4(18.2 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 106, y0: 12, z0: 124, x1: 126, y1: 20, z1: 132 }),
  min: localPos(106, 12, 124),
  max: localPos(127, 20.5, 133),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((FLOOR2_Y - 2 - FLOOR1_Y) * VOXEL_SIZE),
    r3((PLATE_Y - FLOOR2_Y) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_inn_common_hall',
      name: '一楼驿栈食肆大堂',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 218, y0: 11, y1: 61, z0: 24, z1: 96 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'ground_stable_bay',
      name: '一楼东翼车马厩棚',
      floor: 1,
      floorYMeters: r3(FLOOR1_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 142, x1: 218, y0: 11, y1: 61, z0: 97, z1: 138 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_guest_gallery_hall',
      name: '二楼长廊客房主厅',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 24, x1: 218, y0: 65, y1: 111, z0: 24, z1: 96 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'second_east_hayloft_chambers',
      name: '二楼东翼商队客房与草料阁',
      floor: 2,
      floorYMeters: r3(FLOOR2_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 142, x1: 218, y0: 65, y1: 111, z0: 97, z1: 138 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_f1_to_f2_northeast',
      fromFloor: 1,
      toFloor: 2,
      boundsVoxels: Object.freeze({ x0: 194, x1: 216, y0: FLOOR1_Y, y1: FLOOR2_Y, z0: 32, z1: 88 }),
      direction: 'north',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'main_inn_yard_portal',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(30 * VOXEL_SIZE),
      clearHeightMeters: r3(44 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 82, x1: 111, y0: 11, y1: 54, z0: 96, z1: 108 }),
    }),
    Object.freeze({
      id: 'stable_carriage_arch',
      face: 'left',
      floor: 1,
      clearWidthMeters: r3(26 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 132, x1: 144, y0: 11, y1: 52, z0: 110, z1: 135 }),
    }),
    Object.freeze({
      id: 'rear_post_road_door',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(24 * VOXEL_SIZE),
      clearHeightMeters: r3(42 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 158, x1: 181, y0: 11, y1: 52, z0: 14, z1: 24 }),
    }),
    Object.freeze({
      id: 'upper_gallery_balcony_door',
      face: 'front',
      floor: 2,
      clearWidthMeters: r3(18 * VOXEL_SIZE),
      clearHeightMeters: r3(36 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 88, x1: 105, y0: 65, y1: 100, z0: 96, z1: 106 }),
    }),
  ]),
  flueChannels: Object.freeze([
    Object.freeze({
      id: 'north_inn_hearth_flue',
      hearthBoundsVoxels: Object.freeze({ x0: 54, x1: 74, y0: 11, y1: 36, z0: 16, z1: 32 }),
      boundsVoxels: Object.freeze({ x0: 61, x1: 67, y0: 16, y1: CHIMNEY_TOP_Y, z0: 16, z1: 22 }),
      hollow: true,
      hearthFloors: Object.freeze([0]),
    }),
  ]),
  waterCavities: Object.freeze([STABLE_WATERING_TROUGH]),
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
  footprintW: r3(DIM_X * VOXEL_SIZE),
  footprintD: r3(DIM_Z * VOXEL_SIZE),
  wallHeightM: r3(PLATE_Y * VOXEL_SIZE),
  totalHeightM: r3(DIM_Y * VOXEL_SIZE),
  roofStyle: 'hipped_heavy',
  massingTopology: 'L_wing',
  wingSide: 'right',
  hasUpperBalcony: true,
  signatureFeature: 'carved_timber_gallery_carriage_wheel_sign_and_watering_trough',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: STABLE_WATERING_TROUGH,
  tags: Object.freeze(['premises', 'coaching_inn', 'stable_yard', 'leasable', 'royal_road']),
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

// Coarse-quantized painter preserves tonal warmth while allowing greedy meshing
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addWallLantern(g, cx, topY, cz, brass, iron, glow) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, brass, 'forged_metal');
  clampBox(g, cx - 2, topY - 9, cz - 2, cx + 2, topY - 5, cz + 2, glow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 9, cz + dz, cx + dx, topY - 5, cz + dz, iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 10, cz + 2, brass, 'forged_metal');
  clampBox(g, cx, topY - 11, cz, cx, topY - 11, cz, brass, 'forged_metal');
}

// Recessed warm-lit inn dining window with cross-mullions, stone jambs & corbel sill
function addInnDiningWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Warm backlit inn window pane at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Heavy dark timber mullions at d = -3..-1
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(u0, vBase, -3, u0 + 1, v1, -1, P.timberDarkFlat);
  stamp(u1 - 1, vBase, -3, u1, v1, -1, P.timberDarkFlat);
  stamp(u0, vBase, -3, u1, vBase + 1, -1, P.timberDarkFlat);
  stamp(u0, v1 - 1, -3, u1, v1, -1, P.timberDarkFlat);
  stamp(uCenter - 1, vBase, -3, uCenter + 1, v1, -1, P.timberDarkFlat);
  stamp(u0, vMid - 1, -3, u1, vMid + 1, -1, P.timberDarkFlat);
  if (halfW >= 12) {
    const q = Math.round(halfW * 0.5);
    stamp(uCenter - q, vBase, -3, uCenter - q, v1, -2, P.timberDarkFlat);
    stamp(uCenter + q, vBase, -3, uCenter + q, v1, -2, P.timberDarkFlat);
  }

  // Dressed sandstone jambs, projecting sill, corbels & timber lintel hood
  stamp(u0 - 3, vBase, -2, u0 - 1, v1, 2, P.quoinLight);
  stamp(u1 + 1, vBase, -2, u1 + 3, v1, 2, P.quoinLight);
  stamp(u0 - 4, vBase - 2, -2, u1 + 4, vBase - 1, 3, P.quoinLight);
  stamp(u0 - 3, vBase - 5, 1, u0 - 1, vBase - 3, 2, P.stoneDarkFlat);
  stamp(u1 + 1, vBase - 5, 1, u1 + 3, vBase - 3, 2, P.stoneDarkFlat);
  stamp(uCenter - 1, vBase - 5, 1, uCenter + 1, vBase - 3, 2, P.stoneDarkFlat);

  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 2, 3, P.timberDarkFlat);
  stamp(u0 - 3, v1 + 3, 1, u1 + 3, v1 + 4, 2, P.quoinLight);
  stamp(uCenter - 2, v1 + 1, 2, uCenter + 2, v1 + 4, 4, P.quoinAccent);

  // Interior windowsill terracotta pitchers
  stamp(u0 + 3, vBase + 1, -3, u0 + 5, vBase + 4, -2, P.terracottaFlat);
  stamp(u1 - 5, vBase + 1, -3, u1 - 3, vBase + 4, -2, P.brass, 'forged_metal');

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.5,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffd584,
  });
}

// 2F casement window with louvered timber shutters & blooming flower box
function addUpperCasementWindow(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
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

  // Backlit warm guestroom glass at d = -4
  stamp(u0 + 1, vBase + 1, -4, u1 - 1, v1 - 1, -4, P.windowGlow, 'emissive_glass');

  // Timber cross-mullions at d = -3..-2
  const vMid = Math.round((vBase + v1) * 0.5);
  stamp(uCenter, vBase, -3, uCenter, v1, -2, P.timberDarkFlat);
  stamp(u0, vMid, -3, u1, vMid, -2, P.timberDarkFlat);

  // Oak casing & sill
  stamp(u0 - 2, vBase, -2, u0, v1, 2, P.timberDarkFlat);
  stamp(u1, vBase, -2, u1 + 2, v1, 2, P.timberDarkFlat);
  stamp(u0 - 3, v1 + 1, -1, u1 + 3, v1 + 2, 3, P.timberDarkFlat);
  stamp(u0 - 3, vBase - 2, -2, u1 + 3, vBase - 1, 3, P.timberLightFlat);

  // Terracotta flower box with foliage & marigold/crimson blooms
  stamp(u0 - 2, vBase - 5, 1, u1 + 2, vBase - 2, 4, P.terracottaFlat);
  stamp(u0 - 1, vBase - 1, 2, u1 + 1, vBase + 1, 4, P.foliageA);
  stamp(uCenter - 3, vBase, 3, uCenter - 1, vBase + 1, 4, P.flowerBloom);
  stamp(uCenter + 1, vBase, 3, uCenter + 3, vBase + 1, 4, P.brassBright);

  // Flanking louvered cedar shutters with iron strap hinges
  const shutterW = 5;
  for (const dir of [-1, 1]) {
    const su0 = dir < 0 ? u0 - 2 - shutterW : u1 + 3;
    const su1 = dir < 0 ? u0 - 3 : u1 + 2 + shutterW;
    stamp(su0, vBase, 1, su1, v1, 1, P.shutterDark);
    stamp(su0, vBase, 2, su0, v1, 2, P.shutterMain);
    stamp(su1, vBase, 2, su1, v1, 2, P.shutterMain);
    stamp(su0, vBase, 2, su1, vBase + 1, 2, P.shutterMain);
    stamp(su0, v1 - 1, 2, su1, v1, 2, P.shutterMain);
    for (let lv = vBase + 3; lv <= v1 - 3; lv += 3) {
      stamp(su0 + 1, lv, 2, su1 - 1, lv, 3, P.shutterMain);
    }
    stamp(dir < 0 ? su1 - 1 : su0, vBase + 3, 3, dir < 0 ? su1 : su0 + 1, vBase + 4, 3, P.iron, 'forged_metal');
    stamp(dir < 0 ? su1 - 1 : su0, v1 - 4, 3, dir < 0 ? su1 : su0 + 1, v1 - 3, 3, P.iron, 'forged_metal');
  }

  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: -2.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xffd584,
  });
}

// Alternating dressed sandstone corner quoins
function addCornerQuoins(stamp, uEdge, inwardSign, y0, y1, P) {
  for (let y = y0; y <= y1 - 3; y += 5) {
    const longCourse = Math.floor((y - y0) / 5) % 2 === 0;
    const len = longCourse ? 8 : 5;
    const ua = uEdge;
    const ub = uEdge + inwardSign * len;
    stamp(Math.min(ua, ub), y, 1, Math.max(ua, ub), y + 3, longCourse ? 3 : 2, longCourse ? P.quoinLight : P.quoinMid);
  }
}

// Projecting half-timber framing & diagonal knee braces on 2F
function addHalfTimberBand(stamp, u0, u1, y0, y1, studStep, P) {
  const yMid = Math.round((y0 + y1) * 0.5);
  stamp(u0, y0, 1, u1, y0 + 2, 2, P.timberDarkFlat);
  stamp(u0, yMid - 1, 1, u1, yMid + 1, 2, P.timberDarkFlat);
  stamp(u0, y1 - 2, 1, u1, y1, 2, P.timberDarkFlat);

  const studs = [];
  for (let u = u0 + 2; u <= u1 - 2; u += studStep) {
    studs.push(u);
    stamp(u - 1, y0, 1, u + 1, y1, 2, P.timberDarkFlat);
  }
  if (studs[studs.length - 1] < u1 - 5) {
    stamp(u1 - 2, y0, 1, u1, y1, 2, P.timberDarkFlat);
  }

  for (let idx = 0; idx < studs.length - 1; idx += 1) {
    const sa = studs[idx];
    const sb = studs[idx + 1];
    const span = sb - sa;
    if (span < 8) continue;
    const diagH = yMid - y0 - 2;
    const steps = Math.min(span - 2, diagH);
    const dir = idx % 2 === 0 ? 1 : -1;
    for (let s = 0; s <= steps; s += 2) {
      const su = dir > 0 ? sa + 1 + Math.round((s / steps) * (span - 3)) : sb - 1 - Math.round((s / steps) * (span - 3));
      const sv = y0 + 2 + Math.round((s / steps) * (diagH - 2));
      stamp(Math.max(u0, su - 1), sv, 1, Math.min(u1, su + 1), Math.min(yMid, sv + 1), 2, P.timberDarkFlat);
    }
  }
}

// Carved timber jetty bressummer cornice with projecting oak corbels
function addJettyCornice(stamp, u0, u1, y, P) {
  stamp(u0, y, 1, u1, y + 1, 2, P.quoinLight);
  stamp(u0, y + 2, 1, u1, y + 4, 3, P.timberDarkFlat);
  stamp(u0, y + 5, 1, u1, y + 5, 2, P.timberLightFlat);
  for (let u = u0 + 3; u <= u1 - 3; u += 7) {
    stamp(u - 1, y - 3, 1, u + 1, y + 1, 3, P.timberDarkFlat);
    stamp(u, y - 4, 1, u, y - 2, 2, P.timberLightFlat);
  }
}

// Blind relieving stone arch with brass carriage medallion for solid 1F bays
function addBlindStoneArch(stamp, uCenter, vBase, halfW, height, P) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;
  stamp(u0 - 2, vBase, 1, u0 - 1, v1, 2, P.quoinLight);
  stamp(u1 + 1, vBase, 1, u1 + 2, v1, 2, P.quoinLight);
  stamp(u0 - 3, vBase - 2, 1, u1 + 3, vBase - 1, 3, P.quoinLight);
  for (let v = vBase + 4; v <= v1 - 4; v += 6) {
    stamp(u0, v, 1, u1, v + 1, 2, P.stoneDarkFlat);
  }
  const vm = Math.round((vBase + v1) * 0.5);
  stamp(uCenter - 2, vm - 2, 1, uCenter + 2, vm + 2, 3, P.quoinAccent);
  stamp(uCenter - 1, vm - 1, 3, uCenter + 1, vm + 1, 4, P.brass, 'forged_metal');
  if (halfW >= 6) {
    archRing(stamp, {
      center: uCenter,
      spring: v1 - 2,
      radius: halfW - 1,
      thickness: 3,
      depth: 3,
      stone: P.quoinLight,
      joint: P.mortarJoint,
      key: P.quoinAccent,
    });
  }
}

// Grounded stacked hay bale with twine bindings
function addHayBale(g, x0, baseY, z0, w, h, d, P) {
  clampBox(g, x0, baseY, z0, x0 + w, baseY + h, z0 + d, P.hayGold);
  clampBox(g, x0 + Math.round(w * 0.28), baseY, z0, x0 + Math.round(w * 0.28), baseY + h, z0 + d, P.hayDark);
  clampBox(g, x0 + Math.round(w * 0.72), baseY, z0, x0 + Math.round(w * 0.72), baseY + h, z0 + d, P.hayDark);
}

// Oak supply barrel with forged-iron hoops
function addSupplyBarrel(g, cx, baseY, cz, r, h, P) {
  clampBox(g, cx - r, baseY, cz - r, cx + r, baseY + h, cz + r, P.barrelWood);
  for (const dx of [-r, r]) {
    for (const dz of [-r, r]) {
      g.clearBox(cx + dx, baseY, cz + dz, cx + dx, baseY + h, cz + dz);
    }
  }
  clampBox(g, cx - r, baseY + 2, cz - r + 1, cx + r, baseY + 3, cz + r - 1, P.iron, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + 2, cz - r, cx + r - 1, baseY + 3, cz + r, P.iron, 'forged_metal');
  clampBox(g, cx - r, baseY + h - 3, cz - r + 1, cx + r, baseY + h - 2, cz + r - 1, P.iron, 'forged_metal');
  clampBox(g, cx - r + 1, baseY + h - 3, cz - r, cx + r - 1, baseY + h - 2, cz + r, P.iron, 'forged_metal');
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  const { a, b, c, d, grade, plate } = facadePlan;

  const P = {
    plinthDark: coarsePaint('ashlar', 0x4d453d, 4),
    plinthStone: coarsePaint('ashlar', 0x61584e, 4),
    cobbleYard: coarsePaint('ashlar', 0x7a7064, 4),
    mossStone: coarsePaint('ashlar', 0x5e6649, 4),
    stoneWall: coarsePaint('ashlar', 0x8a7d6d, 4),
    stoneDarkFlat: 0x5c5247,
    quoinLight: 0xb2a38e,
    quoinMid: 0x948674,
    quoinAccent: 0xcbc0ae,
    mortarJoint: 0x474038,
    plasterWarm: coarsePaint('plaster', 0xd6c1a3, 5),
    plasterBright: 0xe6d6bc,
    timberDark: coarsePaint('timber', 0x4d3420, 4),
    timberDarkFlat: 0x4d3420,
    timberLight: coarsePaint('timber', 0x7c5534, 4),
    timberLightFlat: 0x7c5534,
    timberPlank: coarsePaint('timber', 0x9d744c, 4),
    floorTileA: 0xa6855e,
    floorTileB: 0x876947,
    barrelWood: 0x694529,
    shutterMain: 0x6e472b,
    shutterDark: 0x4a2f1b,
    roofMain: coarsePaint('tile', 0x6e523b, 4),
    roofAlt: coarsePaint('tile', 0x826248, 4),
    roofRidge: 0x543c29,
    roofCrest: 0x967658,
    awningOchre: 0xb56428,
    awningCream: 0xe8d7b7,
    terracottaFlat: 0xb85a38,
    hayGold: coarsePaint('timber', 0xd4ae57, 4),
    hayDark: 0xa37e32,
    iron: 0x332e29,
    ironHighlight: 0x524b43,
    brass: 0xcf9b3e,
    brassBright: 0xe5b95c,
    windowGlow: 0xffd578,
    lanternGlow: 0xffe49c,
    hearthSoot: 0x2b2724,
    foliageA: 0x4e733b,
    foliageB: 0x6b944f,
    flowerBloom: 0xde6e3a,
    linenCream: 0xede2cc,
    blanketCrimson: 0x9e3a32,
    blanketTeal: 0x37666b,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED FIELDSTONE PLINTH & COBBLED COACHING YARD APRON (y = 0..10)
  // =========================================================================
  // Full road-side foundation pad grounding entire 243x169 footprint at y = 0
  clampBox(g, 0, 0, 0, DIM_X - 1, 2, DIM_Z - 1, P.plinthDark);
  // Cobbled coaching inn forecourt & perimeter apron
  clampBox(g, 4, 2, 4, DIM_X - 5, 5, DIM_Z - 5, P.cobbleYard);
  // Solid fieldstone plinth beneath L-wing massing (y = 0..10)
  clampBox(g, a - 4, 0, c - 4, b + 4, grade, MAIN_Z1 + 4, P.plinthStone);
  clampBox(g, WING_X0 - 4, 0, MAIN_Z1, b + 4, grade, d + 4, P.plinthStone);
  // Raised cobbled coaching yard terrace inside the L-wing court (x = 18..135, z = 103..154)
  clampBox(g, a - 2, 0, MAIN_Z1 + 1, WING_X0 - 1, grade, 146, P.cobbleYard);
  // Stepped carriage entry ramp along south yard edge (z = 147..162)
  clampBox(g, 24, 0, 147, 134, 7, 154, P.plinthStone);
  clampBox(g, 28, 0, 155, 130, 4, 162, P.cobbleYard);
  // South streetfront steps along East Wing (x = 144..216, z = 145..158)
  clampBox(g, 144, 0, 145, 216, 7, 151, P.plinthStone);
  clampBox(g, 148, 0, 152, 212, 4, 158, P.cobbleYard);

  // Moss-trimmed low stone perimeter yard wall along west side of coaching court (x = 14..20, z = 104..148)
  clampBox(g, 14, grade, 106, 20, grade + 12, 146, P.mossStone);
  clampBox(g, 13, grade + 13, 105, 21, grade + 14, 147, P.quoinLight);
  // Yard corner stone coach bollards
  for (const [bx, bz] of [[17, 154], [134, 154], [224, 154], [12, 12], [230, 12]]) {
    clampBox(g, bx - 2, 2, bz - 2, bx + 2, 13, bz + 2, P.quoinMid);
    clampBox(g, bx - 1, 14, bz - 1, bx + 1, 15, bz + 1, P.quoinLight);
  }

  // Timber hitching rail along west yard wall (x = 28..64, z = 136..138)
  for (const hx of [28, 46, 64]) {
    clampBox(g, hx - 1, grade + 1, 136, hx + 1, grade + 15, 138, P.timberDarkFlat);
  }
  clampBox(g, 26, grade + 13, 136, 66, grade + 14, 138, P.timberLightFlat);

  // Arched plinth cellar vents on north and west faces
  for (const ax of [40, 96, 140, 202]) {
    g.clearBox(ax - 5, 2, c - 4, ax + 5, 7, c);
    clampBox(g, ax - 6, 7, c - 4, ax + 6, 8, c, P.quoinLight);
    clampBox(g, ax, 2, c - 3, ax, 7, c - 3, P.iron, 'forged_metal');
  }
  for (const az of [38, 72]) {
    g.clearBox(a - 4, 2, az - 5, a, 7, az + 5);
    clampBox(g, a - 4, 7, az - 6, a, 8, az + 6, P.quoinLight);
    clampBox(g, a - 3, 2, az, a - 3, 7, az, P.iron, 'forged_metal');
  }

  // =========================================================================
  // 2. L-WING TWO-STORY SHELL: 1F WARM STONE + 2F HALF-TIMBER PLASTER
  // =========================================================================
  // 1F Stone masonry exterior shell (y = 10..63)
  clampBox(g, a, grade, c, b, FLOOR2_Y - 1, MAIN_Z1, P.stoneWall);
  clampBox(g, WING_X0, grade, MAIN_Z1, b, FLOOR2_Y - 1, d, P.stoneWall);
  // 2F Warm plaster exterior shell (y = 64..112)
  clampBox(g, a, FLOOR2_Y, c, b, plate, MAIN_Z1, P.plasterWarm);
  clampBox(g, WING_X0, FLOOR2_Y, MAIN_Z1, b, plate, d, P.plasterWarm);

  // Carve walkable 1F interior (wall thickness = 6 voxels)
  g.clearBox(a + 6, grade + 1, c + 6, b - 6, FLOOR2_Y - 3, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, grade + 1, MAIN_Z1 - 6, b - 6, FLOOR2_Y - 3, d - 6);
  // Carve walkable 2F interior
  g.clearBox(a + 6, FLOOR2_Y + 1, c + 6, b - 6, plate - 1, MAIN_Z1 - 6);
  g.clearBox(WING_X0 + 6, FLOOR2_Y + 1, MAIN_Z1 - 6, b - 6, plate - 1, d - 6);

  // 1F Floor finish: warm inn parquet checker in Common Hall + cobbles in Stable Bay
  for (let z = c + 6; z <= MAIN_Z1 - 6; z += 8) {
    for (let x = a + 6; x <= b - 6; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(
        g,
        x,
        grade,
        z,
        Math.min(b - 6, x + 7),
        grade,
        Math.min(MAIN_Z1 - 6, z + 7),
        alt ? P.floorTileA : P.floorTileB
      );
    }
  }
  clampBox(g, WING_X0 + 6, grade, MAIN_Z1 - 5, b - 6, grade, d - 6, P.cobbleYard);

  // 2F Structural oak floor slab (y = 62..64) & heavy exposed ceiling joists
  clampBox(g, a + 6, FLOOR2_Y - 2, c + 6, b - 6, FLOOR2_Y, MAIN_Z1 - 6, P.timberPlank);
  clampBox(g, WING_X0 + 6, FLOOR2_Y - 2, MAIN_Z1 - 6, b - 6, FLOOR2_Y, d - 6, P.timberPlank);
  for (let bx = a + 20; bx <= b - 20; bx += 24) {
    const zEnd = bx >= WING_X0 + 6 ? d - 6 : MAIN_Z1 - 6;
    clampBox(g, bx - 1, FLOOR2_Y - 4, c + 6, bx + 1, FLOOR2_Y - 2, zEnd, P.timberDarkFlat);
    clampBox(g, bx - 1, plate - 3, c + 6, bx + 1, plate - 1, zEnd, P.timberDarkFlat);
  }
  // 1F Interior oak posts supporting the inn ceiling and L-wing junction
  for (const [px, pz] of [[78, 60], [136, 60], [142, 96]]) {
    clampBox(g, px - 2, grade + 1, pz - 2, px + 2, grade + 3, pz + 2, P.quoinMid);
    clampBox(g, px - 1, grade + 4, pz - 1, px + 1, FLOOR2_Y - 3, pz + 1, P.timberDarkFlat);
  }

  // =========================================================================
  // 3. FOUR-SIDE TRUE 3D ARCHITECTURAL RELIEF ON L-WING FACADES
  // =========================================================================
  const fFrontMain = wallFrame(g, 'front', MAIN_Z1);
  const fFrontWing = wallFrame(g, 'front', d);
  const fRear = wallFrame(g, 'rear', c);
  const fLeftMain = wallFrame(g, 'left', a);
  const fLeftWing = wallFrame(g, 'left', WING_X0);
  const fRight = wallFrame(g, 'right', b);

  const segments = [
    [fFrontMain, a, WING_X0],
    [fFrontWing, WING_X0, b],
    [fRear, a, b],
    [fLeftMain, c, MAIN_Z1],
    [fLeftWing, MAIN_Z1, d],
    [fRight, c, d],
  ];

  for (const [stamp, u0, u1] of segments) {
    // Ground plinth dado & coping band (y = 10..15)
    stamp(u0, grade, 1, u1, grade + 3, 2, P.plinthStone);
    stamp(u0, grade + 4, 1, u1, grade + 5, 3, P.quoinLight);
    // Mid-1F rusticated sandstone string course (y = 34..35)
    stamp(u0, 34, 1, u1, 35, 2, P.quoinMid);
    // Heavy oak jetty cornice & corbels between 1F and 2F (y = 59..64)
    addJettyCornice(stamp, u0, u1, 59, P);
    // 2F Half-timber framing & diagonal bracing (y = 65..106)
    addHalfTimberBand(stamp, u0, u1, 65, 106, 12, P);
    // Corbelled upper eave cornice (y = 107..111)
    addJettyCornice(stamp, u0, u1, 107, P);
    // Heavy alternating corner quoins on 1F (y = 16..57)
    addCornerQuoins(stamp, u0, 1, grade + 6, 57, P);
    addCornerQuoins(stamp, u1, -1, grade + 6, 57, P);
  }

  // --- FRONT (SOUTH) MAIN INN HALL FACADE (z = 102, x = 18..136) ---
  for (const px of [28, 76, 120]) {
    steppedPier(fFrontMain, { center: px, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  // Wide 1F warm inn dining window (x = 38..66, y = 20..48)
  addInnDiningWindow(g, fFrontMain, 'front', MAIN_Z1, 52, 20, 14, 28, P, glassSpecs);
  // Main arched inn entrance portal (clear x = 82..111, y = 11..54)
  g.clearBox(82, grade + 1, MAIN_Z1 - 6, 111, 54, MAIN_Z1 + 5);
  archRing(fFrontMain, {
    center: 97,
    spring: 40,
    radius: 15,
    thickness: 3,
    depth: 5,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  fFrontMain(79, grade + 1, -2, 81, 54, 3, P.quoinLight);
  fFrontMain(112, grade + 1, -2, 114, 54, 3, P.quoinLight);
  clampBox(g, 82, grade + 1, MAIN_Z1 - 5, 83, 44, MAIN_Z1 - 1, P.timberDarkFlat);
  clampBox(g, 110, grade + 1, MAIN_Z1 - 5, 111, 44, MAIN_Z1 - 1, P.timberDarkFlat);
  addWallLantern(g, 78, 52, MAIN_Z1 + 5, P.brass, P.iron, P.lanternGlow);
  addWallLantern(g, 115, 52, MAIN_Z1 + 5, P.brass, P.iron, P.lanternGlow);
  // 2F Balcony access doorway onto carved timber gallery (clear x = 88..105, y = 65..100)
  g.clearBox(88, FLOOR2_Y + 1, MAIN_Z1 - 6, 105, 100, MAIN_Z1 + 4);
  fFrontMain(85, FLOOR2_Y + 1, -2, 87, 101, 2, P.timberDarkFlat);
  fFrontMain(106, FLOOR2_Y + 1, -2, 108, 101, 2, P.timberDarkFlat);
  fFrontMain(85, 101, -1, 108, 103, 3, P.timberDarkFlat);
  // 2F Casement window opening onto gallery
  addUpperCasementWindow(g, fFrontMain, 'front', MAIN_Z1, 52, 74, 8, 22, P, glassSpecs);

  // --- FRONT (SOUTH) EAST WING FACADE (z = 144, x = 136..224) ---
  for (const px of [146, 214]) {
    steppedPier(fFrontWing, { center: px, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addInnDiningWindow(g, fFrontWing, 'front', d, 180, 20, 16, 28, P, glassSpecs);
  addUpperCasementWindow(g, fFrontWing, 'front', d, 162, 74, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fFrontWing, 'front', d, 198, 74, 7, 22, P, glassSpecs);

  // --- LEFT (WEST) INNER WING WALL FACING COACHING YARD (x = 136, z = 102..144) ---
  // Wide arched stable carriage & horse bay portal (clear z = 110..135, y = 11..52)
  g.clearBox(WING_X0 - 4, grade + 1, 110, WING_X0 + 6, 52, 135);
  archRing(fLeftWing, {
    center: 122,
    spring: 39,
    radius: 13,
    thickness: 3,
    depth: 5,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  fLeftWing(107, grade + 1, -2, 109, 52, 3, P.quoinLight);
  fLeftWing(136, grade + 1, -2, 138, 52, 3, P.quoinLight);
  // Stable Dutch-door timber jambs tucked inside
  clampBox(g, WING_X0 + 1, grade + 1, 110, WING_X0 + 5, 42, 111, P.timberDarkFlat);
  clampBox(g, WING_X0 + 1, grade + 1, 134, WING_X0 + 5, 42, 135, P.timberDarkFlat);
  addWallLantern(g, WING_X0 - 5, 51, 107, P.brass, P.iron, P.lanternGlow);
  addUpperCasementWindow(g, fLeftWing, 'left', WING_X0, 123, 74, 7, 22, P, glassSpecs);

  // --- LEFT (WEST) ROYAL ROAD WALL (x = 18, z = 18..102) ---
  for (const pz of [28, 60, 92]) {
    steppedPier(fLeftMain, { center: pz, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addInnDiningWindow(g, fLeftMain, 'left', a, 44, 20, 9, 26, P, glassSpecs);
  addInnDiningWindow(g, fLeftMain, 'left', a, 76, 20, 9, 26, P, glassSpecs);
  addUpperCasementWindow(g, fLeftMain, 'left', a, 44, 74, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fLeftMain, 'left', a, 76, 74, 7, 22, P, glassSpecs);

  // --- RIGHT (EAST) CARAVAN LANE WALL (x = 224, z = 18..144) ---
  for (const pz of [28, 64, 100, 134]) {
    steppedPier(fRight, { center: pz, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  addInnDiningWindow(g, fRight, 'right', b, 46, 20, 9, 26, P, glassSpecs);
  addBlindStoneArch(fRight, 82, 20, 8, 26, P);
  addInnDiningWindow(g, fRight, 'right', b, 117, 20, 9, 26, P, glassSpecs);
  addUpperCasementWindow(g, fRight, 'right', b, 46, 74, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRight, 'right', b, 82, 74, 7, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRight, 'right', b, 117, 74, 7, 22, P, glassSpecs);

  // --- REAR (NORTH) POST ROAD WALL (z = 18, x = 18..224) ---
  for (const px of [28, 92, 146, 214]) {
    steppedPier(fRear, { center: px, base: grade, spring: 58, half: 3, stone: P.quoinLight, trim: P.stoneDarkFlat });
  }
  // Rear delivery & post-road door (clear x = 158..181, y = 11..52)
  g.clearBox(158, grade + 1, c - 4, 181, 52, c + 6);
  archRing(fRear, {
    center: 170,
    spring: 40,
    radius: 12,
    thickness: 3,
    depth: 4,
    stone: P.quoinLight,
    joint: P.mortarJoint,
    key: P.quoinAccent,
  });
  addInnDiningWindow(g, fRear, 'rear', c, 119, 20, 10, 26, P, glassSpecs);
  addBlindStoneArch(fRear, 40, 20, 6, 24, P);
  addBlindStoneArch(fRear, 198, 20, 6, 24, P);
  addUpperCasementWindow(g, fRear, 'rear', c, 40, 74, 6, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 119, 74, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 170, 74, 8, 22, P, glassSpecs);
  addUpperCasementWindow(g, fRear, 'rear', c, 198, 74, 6, 22, P, glassSpecs);

  // =========================================================================
  // 4. CARVED TIMBER BRACKET GALLERY (2F OVERLOOKING COACHING YARD)
  // =========================================================================
  // Cantilevered oak gallery deck along Main Hall south wall (x = 24..134, z = 103..117, y = 63..64)
  clampBox(g, 24, FLOOR2_Y - 1, MAIN_Z1 + 1, WING_X0 - 2, FLOOR2_Y, MAIN_Z1 + 15, P.timberPlank);
  clampBox(g, 24, FLOOR2_Y - 2, MAIN_Z1 + 14, WING_X0 - 2, FLOOR2_Y - 1, MAIN_Z1 + 16, P.timberDarkFlat);
  // Carved stepped timber cantilever brackets & diagonal knee braces supporting the gallery
  for (let bx = 28; bx <= 130; bx += 17) {
    clampBox(g, bx - 1, FLOOR2_Y - 4, MAIN_Z1 + 1, bx + 1, FLOOR2_Y - 2, MAIN_Z1 + 14, P.timberDarkFlat);
    clampBox(g, bx - 1, FLOOR2_Y - 7, MAIN_Z1 + 1, bx + 1, FLOOR2_Y - 5, MAIN_Z1 + 9, P.timberDarkFlat);
    clampBox(g, bx - 1, FLOOR2_Y - 10, MAIN_Z1 + 1, bx + 1, FLOOR2_Y - 8, MAIN_Z1 + 5, P.timberLightFlat);
    // Gallery roof support posts rising from outer balcony edge to eave beam
    clampBox(g, bx - 1, FLOOR2_Y + 1, MAIN_Z1 + 14, bx + 1, PLATE_Y - 4, MAIN_Z1 + 16, P.timberDarkFlat);
    // Carved top knee brackets at gallery eave
    clampBox(g, bx - 1, PLATE_Y - 9, MAIN_Z1 + 12, bx + 1, PLATE_Y - 5, MAIN_Z1 + 15, P.timberLightFlat);
  }
  // Gallery continuous top tie-beam & eaves fascia
  clampBox(g, 24, PLATE_Y - 5, MAIN_Z1 + 13, WING_X0 - 1, PLATE_Y - 3, MAIN_Z1 + 16, P.timberDarkFlat);
  // Turned oak balustrade rail & carved balusters along gallery front (z = 116..117, y = 65..78)
  clampBox(g, 24, FLOOR2_Y + 1, MAIN_Z1 + 14, WING_X0 - 2, FLOOR2_Y + 2, MAIN_Z1 + 16, P.timberDarkFlat);
  clampBox(g, 24, FLOOR2_Y + 13, MAIN_Z1 + 14, WING_X0 - 2, FLOOR2_Y + 14, MAIN_Z1 + 16, P.timberLightFlat);
  for (let ux = 26; ux <= 132; ux += 4) {
    clampBox(g, ux, FLOOR2_Y + 3, MAIN_Z1 + 15, ux, FLOOR2_Y + 12, MAIN_Z1 + 15, P.timberDarkFlat);
  }
  // West end return railing on gallery (x = 24..25, z = 103..116)
  clampBox(g, 24, FLOOR2_Y + 13, MAIN_Z1 + 1, 25, FLOOR2_Y + 14, MAIN_Z1 + 16, P.timberLightFlat);
  for (let uz = MAIN_Z1 + 3; uz <= MAIN_Z1 + 13; uz += 4) {
    clampBox(g, 24, FLOOR2_Y + 3, uz, 25, FLOOR2_Y + 12, uz, P.timberDarkFlat);
  }
  // Blooming terracotta flower troughs hung along the gallery handrail
  for (const fx of [42, 72, 118]) {
    clampBox(g, fx - 6, FLOOR2_Y + 10, MAIN_Z1 + 17, fx + 6, FLOOR2_Y + 13, MAIN_Z1 + 19, P.terracottaFlat);
    clampBox(g, fx - 5, FLOOR2_Y + 14, MAIN_Z1 + 17, fx + 5, FLOOR2_Y + 16, MAIN_Z1 + 19, P.foliageA);
    clampBox(g, fx - 3, FLOOR2_Y + 15, MAIN_Z1 + 18, fx - 1, FLOOR2_Y + 16, MAIN_Z1 + 19, P.flowerBloom);
    clampBox(g, fx + 2, FLOOR2_Y + 15, MAIN_Z1 + 18, fx + 4, FLOOR2_Y + 16, MAIN_Z1 + 19, P.brassBright);
  }

  // =========================================================================
  // 5. HANGING SPOKED CARRIAGE-WHEEL SIGNBOARD (COACHING YARD CORNER)
  // =========================================================================
  // Mounted on the East Wing front-west corner (x = 136, z = 144), projecting west into yard entrance
  clampBox(g, WING_X0 - 2, 62, d - 2, WING_X0 - 1, 86, d + 2, P.iron, 'forged_metal');
  // Horizontal forged-iron bracket arm extending west (x = 104..135)
  clampBox(g, WING_X0 - 32, 84, d - 1, WING_X0 - 2, 86, d + 1, P.iron, 'forged_metal');
  // Diagonal forged-iron scroll brace supporting the arm
  for (let s = 0; s <= 18; s += 1) {
    const sx = WING_X0 - 2 - s;
    const sy = 66 + s;
    clampBox(g, sx - 1, sy, d, sx, sy + 1, d, P.iron, 'forged_metal');
  }
  // Finial spear point at west tip of bracket
  clampBox(g, WING_X0 - 36, 84, d, WING_X0 - 33, 85, d, P.brass, 'forged_metal');
  clampBox(g, WING_X0 - 31, 87, d, WING_X0 - 29, 89, d, P.iron, 'forged_metal');
  // Twin iron suspension chains
  for (const cx of [WING_X0 - 25, WING_X0 - 11]) {
    clampBox(g, cx, 79, d, cx, 83, d, P.iron, 'forged_metal');
  }
  // Carved dark oak & iron signboard frame (x = 108..128, y = 60..78, z = d-1..d+1)
  clampBox(g, WING_X0 - 28, 60, d - 1, WING_X0 - 8, 78, d + 1, P.iron, 'forged_metal');
  clampBox(g, WING_X0 - 26, 62, d, WING_X0 - 10, 76, d, P.timberDarkFlat);
  // Sculpted 3D Spoked Carriage Wheel Emblem proud on both front and back faces
  const wcx = WING_X0 - 18;
  const wcy = 69;
  const wr = 6;
  for (let dy = -wr; dy <= wr; dy += 1) {
    for (let dx = -wr; dx <= wr; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist >= wr - 1.2 && dist <= wr + 0.4) {
        clampBox(g, wcx + dx, wcy + dy, d - 2, wcx + dx, wcy + dy, d + 2, P.brass, 'forged_metal');
      }
    }
  }
  // 8 radial spokes (vertical, horizontal, and both 45-degree diagonals)
  clampBox(g, wcx, wcy - wr + 1, d - 2, wcx, wcy + wr - 1, d + 2, P.brassBright, 'forged_metal');
  clampBox(g, wcx - wr + 1, wcy, d - 2, wcx + wr - 1, wcy, d + 2, P.brassBright, 'forged_metal');
  for (let k = -4; k <= 4; k += 1) {
    clampBox(g, wcx + k, wcy + k, d - 2, wcx + k, wcy + k, d + 2, P.brassBright, 'forged_metal');
    clampBox(g, wcx + k, wcy - k, d - 2, wcx + k, wcy - k, d + 2, P.brassBright, 'forged_metal');
  }
  // Central iron-and-brass wheel hub
  clampBox(g, wcx - 1, wcy - 1, d - 3, wcx + 1, wcy + 1, d + 3, P.ironHighlight, 'forged_metal');
  // Corner coaching lantern hung beneath the signboard bracket
  addWallLantern(g, WING_X0 - 5, 62, d + 4, P.brass, P.iron, P.lanternGlow);

  // =========================================================================
  // 6. DRY-STONE STABLE WATERING TROUGH CAVITY, HAY MANGER & AWNING BRACKETS
  // =========================================================================
  // Clean dry-stone recessed watering trough (outer walls x = 104..128, z = 122..134, y = 10..20)
  // Interior cavity x = 106..126, y = 12..20, z = 124..132 is STRICTLY EMPTY (zero baked water!)
  clampBox(g, 104, grade, 122, 128, 20, 134, P.plinthStone);
  clampBox(g, 103, 19, 121, 129, 20, 135, P.quoinLight);
  g.clearBox(106, 12, 124, 126, 21, 132);
  // Stone trough drainage spout notch on west rim
  clampBox(g, 103, 18, 127, 105, 19, 129, P.iron, 'forged_metal');

  // Adjacent timber hay manger & stacked golden hay bales in the yard
  clampBox(g, 76, grade + 1, 126, 98, grade + 10, 134, P.timberDarkFlat);
  g.clearBox(78, grade + 4, 128, 96, grade + 10, 132);
  clampBox(g, 78, grade + 4, 128, 96, grade + 9, 132, P.hayGold);
  addHayBale(g, 24, grade + 1, 114, 12, 8, 10, P);
  addHayBale(g, 38, grade + 1, 115, 11, 8, 9, P);
  addHayBale(g, 28, grade + 9, 115, 10, 7, 9, P);
  addSupplyBarrel(g, 126, grade + 1, 107, 4, 10, P);
  addSupplyBarrel(g, 142, grade + 1, d + 5, 4, 10, P);
  addSupplyBarrel(g, 152, grade + 1, d + 5, 4, 10, P);

  // Forged-iron awning brackets over Main Hall front dining window (x = 34..70, z = 102..114)
  for (const ax of [34, 52, 70]) {
    clampBox(g, ax, 54, MAIN_Z1 + 1, ax, 56, MAIN_Z1 + 12, P.iron, 'forged_metal');
    clampBox(g, ax, 49, MAIN_Z1 + 1, ax, 53, MAIN_Z1 + 2, P.iron, 'forged_metal');
  }
  clampBox(g, 33, 55, MAIN_Z1 + 1, 71, 56, MAIN_Z1 + 2, P.timberDarkFlat);
  // Forged-iron awning brackets over East Wing south dining window (x = 154..206, z = 144..156)
  for (const ax of [154, 180, 206]) {
    clampBox(g, ax, 54, d + 1, ax, 56, d + 12, P.iron, 'forged_metal');
    clampBox(g, ax, 49, d + 1, ax, 53, d + 2, P.iron, 'forged_metal');
  }
  clampBox(g, 153, 55, d + 1, 207, 56, d + 2, P.timberDarkFlat);
  clampBox(g, 153, 51, d + 12, 207, 52, d + 13, P.iron, 'forged_metal');
  // Forged-iron awning brackets over West Roadfront windows (x = 18..6, z = 34..86)
  for (const az of [34, 60, 86]) {
    clampBox(g, a - 12, 54, az, a - 1, 56, az, P.iron, 'forged_metal');
  }
  clampBox(g, a - 2, 55, 33, a - 1, 56, 87, P.timberDarkFlat);

  // =========================================================================
  // 7. WALKABLE 2-STORY INTERIOR: INN HALL, STABLE BAY, HEARTH & STAIRS
  // =========================================================================
  // 1F Taproom Innkeeper Bar Counter (x = 104..154, z = 34..42)
  clampBox(g, 104, grade + 1, 34, 154, grade + 12, 41, P.timberDarkFlat);
  clampBox(g, 103, grade + 13, 33, 155, grade + 14, 42, P.timberPlank);
  addSupplyBarrel(g, 114, grade + 1, 28, 4, 9, P);
  addSupplyBarrel(g, 126, grade + 1, 28, 4, 9, P);
  addSupplyBarrel(g, 138, grade + 1, 28, 4, 9, P);
  // 1F Communal Oak Dining Tables & Benches in Common Hall
  for (const [tx, tz] of [[44, 52], [44, 74], [116, 68]]) {
    clampBox(g, tx - 14, grade + 8, tz - 5, tx + 14, grade + 9, tz + 5, P.timberPlank);
    clampBox(g, tx - 11, grade + 1, tz - 4, tx - 9, grade + 7, tz + 4, P.timberDarkFlat);
    clampBox(g, tx + 9, grade + 1, tz - 4, tx + 11, grade + 7, tz + 4, P.timberDarkFlat);
    clampBox(g, tx - 12, grade + 5, tz - 9, tx + 12, grade + 5, tz - 7, P.timberLightFlat);
    clampBox(g, tx - 12, grade + 5, tz + 7, tx + 12, grade + 5, tz + 9, P.timberLightFlat);
  }

  // 1F East Stable Bay: 3 timber horse stalls along east wall (x = 188..218, z = 98..136)
  for (const sz of [100, 113, 126, 137]) {
    clampBox(g, 188, grade + 1, sz, 217, grade + 18, sz + 1, P.timberDarkFlat);
    clampBox(g, 188, grade + 19, sz, 189, grade + 24, sz + 1, P.timberLightFlat);
  }
  // Hay mangers inside each horse stall
  for (const sz of [104, 117, 130]) {
    clampBox(g, 208, grade + 6, sz, 216, grade + 11, sz + 6, P.timberLightFlat);
    clampBox(g, 209, grade + 9, sz + 1, 215, grade + 12, sz + 5, P.hayGold);
  }

  // Interior Oak Staircase along northeast hall wall (x = 196..216, z = 32..88, y = 10..64)
  g.clearBox(194, FLOOR2_Y - 2, 30, 217, FLOOR2_Y + 1, 86);
  const stairSteps = 27;
  for (let s = 0; s < stairSteps; s += 1) {
    const sy = FLOOR1_Y + 1 + s * 2;
    const sz = 84 - s * 2;
    clampBox(g, 196, FLOOR1_Y + 1, sz - 1, 216, sy, sz, P.timberPlank);
    clampBox(g, 195, sy + 1, sz, 196, sy + 10, sz, P.timberDarkFlat);
    clampBox(g, 195, sy + 10, sz - 1, 196, sy + 11, sz + 1, P.timberLightFlat);
  }
  // 2F Stairwell balustrade
  clampBox(g, 193, FLOOR2_Y + 1, 30, 194, FLOOR2_Y + 12, 86, P.timberDarkFlat);
  for (let z = 34; z <= 82; z += 6) {
    g.clearBox(193, FLOOR2_Y + 3, z, 194, FLOOR2_Y + 10, z + 3);
  }

  // North Inn Hearth & Tall Stone Chimney with TRUE HOLLOW FLUE (ZERO static fire or smoke!)
  clampBox(g, 54, grade + 1, 14, 74, 38, 30, P.plinthStone);
  // Clean open firebox recess facing south into 1F Common Hall
  g.clearBox(59, grade + 2, 22, 69, 30, 32);
  // Clean dark soot-stone hearth bed (NO fire or ember voxels!)
  clampBox(g, 58, grade + 1, 20, 70, grade + 1, 31, P.hearthSoot);
  // Carved stone mantelpiece lintel
  clampBox(g, 52, 31, 21, 76, 35, 32, P.quoinLight);
  // Tapering stone chimney stack rising to CHIMNEY_TOP_Y = 178 (11.19m)
  clampBox(g, 56, 38, 12, 72, 142, 26, P.plinthStone);
  clampBox(g, 57, 143, 13, 71, 173, 25, P.stoneWall);
  // Corbelled stone chimney crown at y = 174..178
  clampBox(g, 55, 173, 11, 73, 176, 27, P.quoinLight);
  clampBox(g, 56, 177, 12, 72, CHIMNEY_TOP_Y, 26, P.roofRidge);
  // Carve TRUE unobstructed hollow flue straight through chimney crown
  g.clearBox(61, 16, 16, 67, CHIMNEY_TOP_Y + 1, 22);

  // 2F Guest Gallery Chambers: timber partitions with open doorways, oak beds & chests
  clampBox(g, 76, FLOOR2_Y + 1, 24, 78, PLATE_Y - 2, 70, P.timberDarkFlat);
  g.clearBox(76, FLOOR2_Y + 1, 52, 78, FLOOR2_Y + 34, 68);
  clampBox(g, 136, FLOOR2_Y + 1, 24, 138, PLATE_Y - 2, 70, P.timberDarkFlat);
  g.clearBox(136, FLOOR2_Y + 1, 52, 138, FLOOR2_Y + 34, 68);
  // Oak guest beds with linen & wool blankets
  for (const [bx, bz, blanket] of [[34, 34, P.blanketCrimson], [96, 34, P.blanketTeal], [156, 108, P.blanketCrimson]]) {
    clampBox(g, bx, FLOOR2_Y + 1, bz, bx + 18, FLOOR2_Y + 6, bz + 12, P.timberDarkFlat);
    clampBox(g, bx + 1, FLOOR2_Y + 7, bz + 1, bx + 17, FLOOR2_Y + 9, bz + 11, P.linenCream);
    clampBox(g, bx + 6, FLOOR2_Y + 8, bz + 1, bx + 17, FLOOR2_Y + 10, bz + 11, blanket);
  }
  addHayBale(g, 192, FLOOR2_Y + 1, 114, 14, 9, 12, P);
  addHayBale(g, 194, FLOOR2_Y + 10, 116, 11, 8, 10, P);

  // =========================================================================
  // 8. HEAVY INTERSECTING TIMBER-SHINGLE L-WING HIPPED/GABLED ROOFS & DORMERS
  // =========================================================================
  const over = 8;
  // Exposed oak rafter tails under wide eaves
  for (let x = a - over + 4; x <= b + over - 4; x += 6) {
    clampBox(g, x, plate - 2, c - over + 1, x + 1, plate - 1, c, P.timberDarkFlat);
    const zSouth = x >= WING_X0 ? d : MAIN_Z1;
    clampBox(g, x, plate - 2, zSouth, x + 1, plate - 1, zSouth + over - 1, P.timberDarkFlat);
  }
  for (let z = c - over + 4; z <= d + over - 4; z += 6) {
    const xWest = z <= MAIN_Z1 ? a : WING_X0;
    clampBox(g, xWest - over + 1, plate - 2, z, xWest, plate - 1, z + 1, P.timberDarkFlat);
    clampBox(g, b, plate - 2, z, b + over - 1, plate - 1, z + 1, P.timberDarkFlat);
  }

  // Main East-West heavy hipped-gable roof (x = a-over..b+over, z = c-over..MAIN_Z1+over+10 over gallery)
  const mainCz = (c + MAIN_Z1) * 0.5; // 60
  const mainHalfZ = (MAIN_Z1 - c) * 0.5 + over; // 50
  const mainRise = 46; // ridge peaks at y = 112 + 46 = 158
  for (let z = c - over; z <= MAIN_Z1 + over; z += 1) {
    const v = Math.abs(z - mainCz) / mainHalfZ;
    const h = plate + Math.round(mainRise * Math.max(0, 1 - v));
    const rib = Math.floor(Math.abs(z - mainCz) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofMain : P.roofAlt;
    // Fill west and east half-timber gable ends cleanly
    if (z >= c && z <= MAIN_Z1) {
      clampBox(g, a, plate, z, a + 5, Math.max(plate, h - 2), z, P.plasterWarm);
      clampBox(g, b - 5, plate, z, b, Math.max(plate, h - 2), z, P.plasterWarm);
      if (Math.abs(z - mainCz) <= 1 || Math.abs(z - mainCz) === 18) {
        clampBox(g, a - 2, plate, z, a, Math.max(plate, h - 2), z, P.timberDarkFlat);
        clampBox(g, b, plate, z, b + 2, Math.max(plate, h - 2), z, P.timberDarkFlat);
      }
    }
    clampBox(g, a - over, Math.max(plate, h - 2), z, b + over, h + rib, z, col);
    // Carved bargeboard verges
    clampBox(g, a - over, Math.max(plate, h - 3), z, a - over + 1, h + 1, z, P.timberDarkFlat);
    clampBox(g, b + over - 1, Math.max(plate, h - 3), z, b + over, h + 1, z, P.timberDarkFlat);
  }
  // Sloped gallery porch roof extension sheltering the 2F carved timber bracket gallery
  for (let dz = 0; dz <= 12; dz += 1) {
    const gy = plate + 1 - Math.round(dz * 0.45);
    const col = Math.floor(dz / 3) % 2 === 0 ? P.roofMain : P.roofAlt;
    clampBox(g, 22, gy - 2, MAIN_Z1 + 6 + dz, WING_X0, gy, MAIN_Z1 + 6 + dz, col);
  }
  // Main roof ridge crest & brass finials
  clampBox(g, a - over, 158, mainCz - 2, b + over, 160, mainCz + 2, P.roofRidge);
  clampBox(g, a - over + 1, 161, mainCz, b + over - 1, 161, mainCz, P.roofCrest);

  // Intersecting North-South pitched roof over East Stable & Guest Wing (x = WING_X0-over..b+over, z = mainCz..d+over)
  const wingCx = (WING_X0 + b) * 0.5; // 180
  const wingHalfX = (b - WING_X0) * 0.5 + over; // 52
  const wingRise = 44; // ridge peaks at y = 112 + 44 = 156
  for (let x = WING_X0 - over; x <= b + over; x += 1) {
    const u = Math.abs(x - wingCx) / wingHalfX;
    const h = plate + Math.round(wingRise * Math.max(0, 1 - u));
    const rib = Math.floor(Math.abs(x - wingCx) / 4) % 2 === 0 ? 1 : 0;
    const col = rib ? P.roofMain : P.roofAlt;
    if (x >= WING_X0 && x <= b) {
      clampBox(g, x, plate, d - 5, x, Math.max(plate, h - 2), d, P.plasterWarm);
      if (Math.abs(x - wingCx) <= 1 || Math.abs(x - wingCx) === 16) {
        clampBox(g, x, plate, d, x, Math.max(plate, h - 2), d + 2, P.timberDarkFlat);
      }
    }
    clampBox(g, x, Math.max(plate, h - 2), mainCz, x, h + rib, d + over, col);
    clampBox(g, x, Math.max(plate, h - 3), d + over - 1, x, h + 1, d + over, P.timberDarkFlat);
  }
  clampBox(g, wingCx - 2, 156, mainCz, wingCx + 2, 158, d + over, P.roofRidge);
  // Decorative hayloft roundel attic window on East Wing south gable
  clampBox(g, wingCx - 5, 126, d - 2, wingCx + 5, 136, d + 2, P.timberDarkFlat);
  clampBox(g, wingCx - 3, 128, d - 1, wingCx + 3, 134, d + 1, P.windowGlow, 'emissive_glass');
  // Gable peak forged-iron weathervane finial on East Wing
  clampBox(g, wingCx, 158, d + 4, wingCx, 170, d + 4, P.iron, 'forged_metal');
  clampBox(g, wingCx - 6, 166, d + 4, wingCx + 6, 167, d + 4, P.brassBright, 'forged_metal');

  // South-facing gabled attic dormer over Main Inn Hall (x = 76..104, z = 78..104)
  clampBox(g, 78, 114, 80, 102, 134, 102, P.plasterWarm);
  clampBox(g, 78, 114, 101, 80, 134, 103, P.timberDarkFlat);
  clampBox(g, 100, 114, 101, 102, 134, 103, P.timberDarkFlat);
  clampBox(g, 82, 118, 100, 98, 130, 101, P.windowGlow, 'emissive_glass');
  clampBox(g, 90, 118, 101, 90, 130, 102, P.timberDarkFlat);
  clampBox(g, 82, 124, 101, 98, 124, 102, P.timberDarkFlat);
  for (let x = 75; x <= 105; x += 1) {
    const du = Math.abs(x - 90) / 15;
    const dh = 132 + Math.round(11 * Math.max(0, 1 - du));
    clampBox(g, x, dh - 2, 78, x, dh, 106, P.roofMain);
  }
  clampBox(g, 89, 143, 78, 91, 144, 106, P.roofRidge);

  // Re-assert clear portals, dry watering trough cavity, and TRUE hollow chimney flue after roof construction
  g.clearBox(82, grade + 1, MAIN_Z1 - 6, 111, 54, MAIN_Z1 + 5);
  g.clearBox(WING_X0 - 4, grade + 1, 110, WING_X0 + 6, 52, 135);
  g.clearBox(158, grade + 1, c - 4, 181, 52, c + 6);
  g.clearBox(88, FLOOR2_Y + 1, MAIN_Z1 - 6, 105, 100, MAIN_Z1 + 4);
  g.clearBox(106, 12, 124, 126, 21, 132);
  g.clearBox(61, 16, 16, 67, CHIMNEY_TOP_Y + 1, 22);

  // =========================================================================
  // 9. OCHRE-AND-CREAM STRIPED WELCOME AWNINGS (`clothParts`)
  // =========================================================================
  // Front Main Hall dining window ochre striped awning (5 stripes)
  for (let i = 0; i < 5; i += 1) {
    const sx = 37 + i * 7.6;
    clothSpecs.push({
      pos: [sx, 54.5, MAIN_Z1 + 6.8],
      size: [0.48, 0.88],
      rotation: [0.46, 0, 0],
      tint: i % 2 === 0 ? P.awningOchre : P.awningCream,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  // East Wing south streetfront ochre striped awning (6 stripes)
  for (let i = 0; i < 6; i += 1) {
    const sx = 158 + i * 8.8;
    clothSpecs.push({
      pos: [sx, 54.5, d + 7.0],
      size: [0.56, 0.92],
      rotation: [0.46, 0, 0],
      tint: i % 2 === 0 ? P.awningOchre : P.awningCream,
      pin: 'top',
      amplitude: 0.035,
    });
  }
  // West Royal Road streetfront ochre striped awning (5 stripes)
  for (let i = 0; i < 5; i += 1) {
    const sz = 40 + i * 9.8;
    clothSpecs.push({
      pos: [a - 6.5, 54.5, sz],
      size: [0.62, 0.88],
      rotation: [0, -Math.PI * 0.5, 0.44],
      tint: i % 2 === 0 ? P.awningOchre : P.awningCream,
      pin: 'top',
      amplitude: 0.035,
    });
  }

  // =========================================================================
  // 10. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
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
        phase: r3(idx * 0.73),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const handle = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;
  return handle;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_coaching_inn_entry',
    role: 'enter_coaching_inn',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0, z: 2.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0.625, z: 1.5 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.5, y: 0, z: 3.4 }) }),
  }),
  Object.freeze({
    id: 'sock_coaching_inn_trough',
    role: 'draw_stable_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 0.625, z: 3.6 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 1.1375, z: 2.75 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.3, y: 0.625, z: 4.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([15.188, 10.563]),
  heightM: 11.188,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'coaching_inn_main_door',
      kind: 'door',
      socket: 'sock_coaching_inn_entry',
      at: Object.freeze([-1.5, 0.625, 1.5]),
    }),
    Object.freeze({
      id: 'coaching_inn_trough_water',
      kind: 'water',
      socket: 'sock_coaching_inn_trough',
      at: Object.freeze([-0.3, 1.1375, 2.75]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: spec.waterBasin.id,
    kind: spec.waterBasin.kind,
    closedShell: true,
    initialMass: 0,
    bedY: spec.waterBasin.bedY,
    lipY: spec.waterBasin.lipY,
    surfaceY: spec.waterBasin.surfaceY,
    boundsVoxels: spec.waterBasin.boundsVoxels,
    min: spec.waterBasin.min,
    max: spec.waterBasin.max,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.188,11.188,10.563],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[-1.5,0.625,1],"yaw":0,"sizeM":[1.8,2.4,0.5],"options":["inn_door"]},{"id":"hall_to_gallery_stairs","kind":"stair","at":[-3,0.625,-1.25],"yaw":0,"sizeM":[1.6,4,4.4],"options":["inn_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0.625,-1.25],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"hall_to_gallery_stairs_alt","kind":"stair","at":[3,0.625,-1.25],"yaw":0,"sizeM":[1.6,4,4.4],"options":["inn_stair_alt"]},{"id":"entry_door_alt","kind":"door","at":[1.5,0.625,1],"yaw":0,"sizeM":[1.8,2.4,0.5],"options":["inn_door_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_inn_common_hall","floorId":0,"kind":"hall","x":0,"z":-1.25,"hx":6.0625,"hz":2.25,"floorY":0.625,"ceiling":3.125},{"roomId":"ground_stable_bay","floorId":0,"kind":"stable","x":3.6875,"z":2.28125,"hx":2.375,"hz":1.28125,"floorY":0.625,"ceiling":3.125},{"roomId":"second_guest_gallery_hall","floorId":1,"kind":"gallery","x":0,"z":-1.25,"hx":6.0625,"hz":2.25,"floorY":4,"ceiling":2.875},{"roomId":"second_east_hayloft_chambers","floorId":1,"kind":"chambers","x":3.6875,"z":2.28125,"hx":2.375,"hz":1.28125,"floorY":4,"ceiling":2.875}],"connectors":[{"id":"hall_to_stable","kind":"door","from":"ground_inn_common_hall","to":"ground_stable_bay","points":[[3.6875,0.625,0.7],[3.6875,0.625,1.4]]},{"id":"gallery_to_hayloft","kind":"door","from":"second_guest_gallery_hall","to":"second_east_hayloft_chambers","points":[[3.6875,4,0.7],[3.6875,4,1.4]]},{"id":"hall_to_gallery_stairs","kind":"stair","from":"ground_inn_common_hall","to":"second_guest_gallery_hall"}],"targets":[{"id":"inn_hall_target","kind":"room","at":[0,0.625,-1.25]},{"id":"stable_target","kind":"room","at":[3.6875,0.625,2.28125]},{"id":"gallery_target","kind":"room","at":[0,4,-1.25]},{"id":"hayloft_target","kind":"room","at":[3.6875,4,2.28125]}],"parts":[{"id":"entry_door","roomId":"ground_inn_common_hall"},{"id":"finish_trim","roomId":"ground_inn_common_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_inn_common_hall","floorId":0,"kind":"hall","x":0,"z":-1.25,"hx":6.0625,"hz":2.25,"floorY":0.625,"ceiling":3.125},{"roomId":"ground_stable_bay","floorId":0,"kind":"stable","x":-3.6875,"z":2.28125,"hx":2.375,"hz":1.28125,"floorY":0.625,"ceiling":3.125},{"roomId":"second_guest_gallery_hall","floorId":1,"kind":"gallery","x":0,"z":-1.25,"hx":6.0625,"hz":2.25,"floorY":4,"ceiling":2.875},{"roomId":"second_east_hayloft_chambers","floorId":1,"kind":"chambers","x":-3.6875,"z":2.28125,"hx":2.375,"hz":1.28125,"floorY":4,"ceiling":2.875}],"connectors":[{"id":"hall_to_stable_alt","kind":"door","from":"ground_inn_common_hall","to":"ground_stable_bay","points":[[-3.6875,0.625,0.7],[-3.6875,0.625,1.4]]},{"id":"gallery_to_hayloft_alt","kind":"door","from":"second_guest_gallery_hall","to":"second_east_hayloft_chambers","points":[[-3.6875,4,0.7],[-3.6875,4,1.4]]},{"id":"hall_to_gallery_stairs_alt","kind":"stair","from":"ground_inn_common_hall","to":"second_guest_gallery_hall"}],"targets":[{"id":"inn_hall_target","kind":"room","at":[0,0.625,-1.25]},{"id":"stable_target","kind":"room","at":[-3.6875,0.625,2.2813]},{"id":"gallery_target","kind":"room","at":[0,4,-1.25]},{"id":"hayloft_target","kind":"room","at":[-3.6875,4,2.2813]}],"parts":[{"id":"entry_door_alt","roomId":"ground_inn_common_hall"},{"id":"finish_trim","roomId":"ground_inn_common_hall"}]},{"id":"inn_door","kind":"door","frame":"timber_arch","sizeM":[1.8,2.4,0.5]},{"id":"inn_stair","kind":"stair","widthM":1,"points":[[0,0,1.4],[0,3.375,-1.4]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"inn_stair_alt","kind":"stair","widthM":1,"points":[[0,0,1.4],[0,3.375,-1.4]]},{"id":"inn_door_alt","kind":"door","frame":"timber_arch","sizeM":[1.8,2.4,0.5]}]};

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  roomKit,
  build,
});

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
function __arch46OrigBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;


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
