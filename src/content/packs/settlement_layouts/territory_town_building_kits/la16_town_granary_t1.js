/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la16_town_granary_t1.js
 * Session 4 LA16 Batch A Seat 9 Dedicated Mastercraft Architecture Module:
 * `c7_town_granary_t1` (Timber Frame Small Granary / 领地谷仓一阶)
 *
 * Moisture-proof staddle-stone and timber-framed agricultural town granary featuring a deep
 * grounded fieldstone base with mushroom-capped anti-rodent staddle piers, heavy oak-framed
 * plank walls with stepped buttresses and diagonal wind-braces, a wide-eave steep golden-thatch
 * and cedar-shake gable roof, a front timber unloading ramp and entry steps beneath a
 * knee-braced rain canopy, a projecting upper gable grain-hoist pulley beam and loading hatch,
 * deeply recessed slatted timber ventilation louvers paired with high glazed clerestory windows,
 * granary heraldic banners and burlap dust curtains, and a walkable two-story interior (1F
 * grain sorting and storage hall, solid 17-tread oak staircase to the 2F drying loft).
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_granary_t1';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 24;
const PLAN_B = 172;
const PLAN_C = 24;
const PLAN_D = 140;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 98
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 82

const TREADS = 17;
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS * STAIR_RISE - 1; // 66
const PLATE = 108;

const UPPER_METERS = +((TREADS * STAIR_RISE) * VS).toFixed(4); // 3.1875m
const STORY2_METERS = +((PLATE - FLOOR2_Y) * VS).toFixed(4); // 2.625m

const DOOR_HALF = 16; // 32 voxels = 2.0m clear barn portal width
const DOOR_H = 42; // 42 voxels = 2.625m clear barn portal height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '领地谷仓一阶',
  nameEn: 'Timber Frame Small Granary',
  buildingRole: 'territory_granary_t1',
  upgradeLineId: 'granary_barn',
  tier: 1,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([10, 14]),
  span: Object.freeze([172, 162, 160]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'grain_sorting_and_storage_hall_1f',
    'front_ramp_unloading_porch_1f',
    'moisture_proof_drying_loft_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
  ]),
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x040403,
    base | 0x060504,
    base | 0x030302,
  ];
}

function stoneBand(baseHex, altHex = null, stepY = 26, stepX = 36, kind = 'ashlar') {
  const pA = paint(kind, baseHex);
  const pB = paint(kind, altHex ?? shadeColorHex(baseHex, 0.9));
  return (x, y, z) => {
    const bandY = Math.floor(y / stepY);
    const blk = Math.floor((x + (bandY & 1) * (stepX >> 1)) / stepX) + Math.floor(z / stepX);
    const fn = bandY % 4 === 0 ? pB : pA;
    return fn(x & ~7, y & ~7, z & ~7);
  };
}

function createPalette(lodLevel = 0) {
  const coarse = lodLevel >= 1;
  return {
    // Fieldstone foundation & anti-rodent staddle-stone piers
    stoneDark: coarse ? 0x57524b : stoneBand(0x57524b, 0x4b4640, 28, 42, 'ashlar'),
    stoneMid: coarse ? 0x736c62 : stoneBand(0x736c62, 0x655f56, 28, 42, 'ashlar'),
    stoneCap: coarse ? 0x948c7e : paint('ashlar', 0x948c7e),
    mossBase: coarse ? 0x4f6340 : paint('ashlar', 0x4f6340),

    // Seasoned granary timber boards, heavy oak framing & plank floor
    plankWall: coarse ? 0x9c754a : stoneBand(0x9c754a, 0x8b673f, 22, 48, 'timber'),
    plankUpper: coarse ? 0xb38a5b : stoneBand(0xb38a5b, 0xa17a4d, 22, 48, 'timber'),
    oakDark: coarse ? 0x4a311d : ((fn) => (x, y, z) => fn(x & ~3, y & ~3, z & ~3))(paint('timber', 0x4a311d)),
    oakBeam: coarse ? 0x634227 : ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0x634227)),
    oakFloor: coarse ? 0x8a623c : ((fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1))(paint('timber', 0x8a623c)),
    oakLight: coarse ? 0xb88f60 : paint('timber', 0xb88f60),
    louverShadow: 0x2e1f13,

    // Golden-ochre weathered thatch & cedar-shake steep roof
    thatchRoof: coarse ? 0xb58d46 : stoneBand(0xb58d46, 0xa17b39, 18, 30, 'thatch'),
    thatchDark: coarse ? 0x8c682e : ((fn) => (x, y, z) => fn(x & ~3, y & ~3, z & ~3))(paint('thatch', 0x8c682e)),
    ridgeTimber: coarse ? 0x593b22 : paint('timber', 0x593b22),

    // Iron hardware, burlap sacks, wheat & warm barn lanterns
    ironDark: coarse ? 0x35393f : paint('metal', 0x35393f),
    brassAccent: coarse ? 0xcfa346 : paint('metal', 0xcfa346),
    hempRope: 0xc2ab78,
    burlapSack: 0xc9b282,
    lanternWarm: 0xffdf8c,
  };
}

function buildGranaryWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, tint) {
  const _wf = wallFrame(g, face, wallPos);
  const stamp = (u0, v0, d0, u1, v1, d1, col, key) => _wf(u0, v0, d0, u1, v1, d1, col, key ?? (col === P.thatchDark ? 'thatch' : 'timber'));
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const yTop = yBot + height;
  const wallT = 4;

  if (!side) {
    const z0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 1, z1);
  } else {
    const x0 = dir > 0 ? wallPos - wallT + 1 : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + wallT - 1;
    g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 1, centerU + halfW - 1);
  }

  // Projecting timber sill, corbels & rain-drip hood
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.oakDark);
  stamp(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 2, 2, P.oakBeam);
  stamp(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 2, 2, P.oakBeam);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.oakDark);
  stamp(centerU - halfW - 1, yTop + 3, 0, centerU + halfW + 1, yTop + 4, 2, P.thatchDark);

  // Heavy oak jambs & recessed cross mullions
  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, yTop, 2, P.oakDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, yTop, 2, P.oakDark);
  const yMid = Math.floor((yBot + yTop) * 0.5);
  stamp(centerU, yBot + 1, -2, centerU, yTop - 1, -2, P.oakBeam);
  stamp(centerU - halfW + 1, yMid, -2, centerU + halfW - 1, yMid, -2, P.oakBeam);

  if (!side) {
    panes.push({
      gx: centerU,
      gy: (yBot + yTop) * 0.5,
      gz: wallPos - dir * 0.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 0.5,
      gy: (yBot + yTop) * 0.5,
      gz: centerU,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(((halfW * 2) - 2) * VS).toFixed(4), +((height - 2) * VS).toFixed(4)],
      tint,
    });
  }
}

function buildVentilationLouver(g, face, wallPos, centerU, yBot, halfW, height, P) {
  const _wf = wallFrame(g, face, wallPos);
  const stamp = (u0, v0, d0, u1, v1, d1, col, key) => _wf(u0, v0, d0, u1, v1, d1, col, key ?? 'timber');
  const yTop = yBot + height;

  // Deep recessed oak louver frame & rain hood
  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.oakDark);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.oakDark);
  stamp(centerU - halfW - 2, yBot, 0, centerU - halfW, yTop, 2, P.oakDark);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 2, yTop, 2, P.oakDark);
  // Dark ventilated recess cavity behind wooden slats
  stamp(centerU - halfW + 1, yBot + 1, -1, centerU + halfW - 1, yTop - 1, 0, P.louverShadow);
  // Angled horizontal ventilation louver slats protruding outward
  for (let y = yBot + 3; y <= yTop - 3; y += 4) {
    stamp(centerU - halfW + 1, y, 0, centerU + halfW - 1, y + 1, 2, P.oakLight);
  }
  // Vertical center iron strap stiffener
  stamp(centerU, yBot + 1, 2, centerU, yTop - 1, 2, P.ironDark, MAT_METAL);
}

function buildWallLantern(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 3, y + 1, z + dz * 3, P.ironDark, MAT_METAL);
  g.box(x + dx * 3 - 1, y - 4, z + dz * 3 - 1, x + dx * 3 + 1, y - 1, z + dz * 3 + 1, P.lanternWarm, MAT_LAMP);
  g.box(x + dx * 3 - 1, y - 5, z + dz * 3 - 1, x + dx * 3 + 1, y - 5, z + dz * 3 + 1, P.ironDark, MAT_METAL);
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(196, 168, 176, VS);

  const a = PLAN_A; // 24
  const b = PLAN_B; // 172
  const c = PLAN_C; // 24
  const d = PLAN_D; // 140
  const mid = PLAN_MID; // 98
  const zMid = Z_MID; // 82

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED FIELDSTONE BASE & ANTI-RODENT STADDLE PIERS (-1.0m)
  // =========================================================================
  // Solid below-grade stone foundation pad (y = 0..11) + recessed perimeter staddle-stone collar (y = 12..16)
  g.box(a - 4, 0, c - 4, b + 4, 10, d + 4, P.stoneDark, 'ashlar');
  g.box(a - 1, 11, c - 1, b + 1, GRADE - 1, d + 1, P.stoneMid, 'ashlar');
  // Subtle damp moss along lowest footing stones
  for (let x = a - 4; x <= b + 4; x += 8) {
    g.box(x, 0, d + 4, x + 3, 2, d + 4, P.mossBase, 'foliage');
    g.box(x, 0, c - 4, x + 3, 2, c - 4, P.mossBase, 'foliage');
  }

  // Iconic Mushroom-Capped Anti-Rodent Staddle-Stone Piers protruding along all 4 sides
  for (const px of [a, a + 36, a + 74, b - 36, b]) {
    for (const pz of [c - 2, d + 2]) {
      g.box(px - 3, 10, pz - 2, px + 3, GRADE - 2, pz + 2, P.stoneMid, 'ashlar');
      g.box(px - 5, GRADE - 2, pz - 4, px + 5, GRADE, pz + 4, P.stoneCap, 'ashlar');
    }
  }
  for (const pz of [c + 30, zMid, d - 30]) {
    for (const px of [a - 2, b + 2]) {
      g.box(px - 2, 10, pz - 3, px + 2, GRADE - 2, pz + 3, P.stoneMid, 'ashlar');
      g.box(px - 4, GRADE - 2, pz - 5, px + 4, GRADE, pz + 5, P.stoneCap, 'ashlar');
    }
  }

  // Heavy Raised Oak Sill Beams resting atop the staddle-stone piers
  g.box(a - 2, GRADE, c - 2, b + 2, GRADE + 2, d + 2, P.oakDark, 'timber');
  // 1F Slatted Moisture-Proof Oak Floorboard Deck
  g.box(a + 3, GRADE - 1, c + 3, b - 3, GRADE, d - 3, P.oakFloor, 'timber');

  // =========================================================================
  // 2. FRONT UNLOADING DECK, GRAIN-CART RAMP, STEPS & KNEE-BRACED CANOPY
  // =========================================================================
  const porchX0 = mid - 46; // 52
  const porchX1 = mid + 46; // 144
  const porchZ1 = d + 20; // 160
  // Grounded stone sub-foundation under unloading deck & ramp
  g.box(porchX0, 0, d, porchX1, GRADE - 2, porchZ1, P.stoneDark, 'ashlar');
  g.box(porchX0 + 1, GRADE - 1, d, porchX1 - 1, GRADE, porchZ1 - 1, P.oakFloor, 'timber');
  // West sloped timber grain-cart unloading ramp (x = porchX0 + 4..mid - 16, z = porchZ1..porchZ1 + 10)
  for (let s = 0; s < 5; s += 1) {
    const sy = GRADE - s;
    const sz = porchZ1 + s * 2;
    g.box(porchX0 + 4, 0, sz, mid - 16, sy, sz + 1, P.oakLight, 'timber');
  }
  // Central timber entry stairs (x = mid - 12..mid + 18, z = porchZ1..porchZ1 + 6)
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 3 + s;
    const sz = porchZ1 + 6 - s * 2;
    g.box(mid - 12, 0, sz, mid + 18, sy, sz + 1, P.stoneCap, 'ashlar');
  }

  // =========================================================================
  // 3. TIMBER-FRAMED GRANARY PLANK SHELL WALLS (1F + JETTIED 2F LOFT)
  // =========================================================================
  const wallT = 4;
  // 1F Heavy Plank Walls (y = GRADE..FLOOR2_Y)
  g.box(a, GRADE + 1, d - wallT + 1, b, FLOOR2_Y, d, P.plankWall, 'timber');
  g.box(a, GRADE + 1, c, b, FLOOR2_Y, c + wallT - 1, P.plankWall, 'timber');
  g.box(a, GRADE + 1, c, a + wallT - 1, FLOOR2_Y, d, P.plankWall, 'timber');
  g.box(b - wallT + 1, GRADE + 1, c, b, FLOOR2_Y, d, P.plankWall, 'timber');

  // 2F Jetty Tie Beam & Corbel Brackets
  g.box(a - 2, FLOOR2_Y - 1, c - 2, b + 2, FLOOR2_Y + 2, d + 2, P.oakDark, 'timber');
  g.clearBox(a + 3, FLOOR2_Y - 1, c + 3, b - 3, FLOOR2_Y + 2, d - 3);
  for (let x = a + 12; x <= b - 12; x += 18) {
    g.box(x - 1, FLOOR2_Y - 5, d + 1, x + 1, FLOOR2_Y - 1, d + 3, P.oakBeam, 'timber');
    g.box(x - 1, FLOOR2_Y - 5, c - 3, x + 1, FLOOR2_Y - 1, c - 1, P.oakBeam, 'timber');
  }
  for (let z = c + 12; z <= d - 12; z += 18) {
    g.box(a - 3, FLOOR2_Y - 5, z - 1, a - 1, FLOOR2_Y - 1, z + 1, P.oakBeam, 'timber');
    g.box(b + 1, FLOOR2_Y - 5, z - 1, b + 3, FLOOR2_Y - 1, z + 1, P.oakBeam, 'timber');
  }

  // 2F Lighter Drying-Loft Plank Walls (y = FLOOR2_Y + 1..PLATE)
  g.box(a, FLOOR2_Y + 1, d - wallT + 1, b, PLATE, d, P.plankUpper, 'timber');
  g.box(a, FLOOR2_Y + 1, c, b, PLATE, c + wallT - 1, P.plankUpper, 'timber');
  g.box(a, FLOOR2_Y + 1, c, a + wallT - 1, PLATE, d, P.plankUpper, 'timber');
  g.box(b - wallT + 1, FLOOR2_Y + 1, c, b, PLATE, d, P.plankUpper, 'timber');

  // Upper Wall-Plate Beam
  g.box(a - 2, PLATE - 2, c - 2, b + 2, PLATE + 1, d + 2, P.oakDark, 'timber');
  g.clearBox(a + 3, PLATE - 2, c + 3, b - 3, PLATE + 1, d - 3);

  // =========================================================================
  // 4. FOUR-FACADE TIMBER BUTTRESSES, HEAVY POSTS & DIAGONAL WIND-BRACES
  // =========================================================================
  const typedStamp = (s, def) => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? def);
  const fFront = typedStamp(wallFrame(g, 'front', d), 'timber');
  const fRear = typedStamp(wallFrame(g, 'rear', c), 'timber');
  const fLeft = typedStamp(wallFrame(g, 'left', a), 'timber');
  const fRight = typedStamp(wallFrame(g, 'right', b), 'timber');

  // Corner & intermediate timber-and-stone stepped buttresses on all 4 facades
  for (const bx of [a + 2, a + 44, b - 44, b - 2]) {
    steppedPier(fFront, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.oakBeam, trim: P.oakDark });
    steppedPier(fRear, { center: bx, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.oakBeam, trim: P.oakDark });
    fFront(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark);
    fRear(bx - 2, FLOOR2_Y + 2, 0, bx + 2, PLATE, 2, P.oakDark);
  }
  for (const bz of [c + 2, c + 38, d - 38, d - 2]) {
    steppedPier(fLeft, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.oakBeam, trim: P.oakDark });
    steppedPier(fRight, { center: bz, base: GRADE, spring: FLOOR2_Y - 2, half: 3, stone: P.oakBeam, trim: P.oakDark });
    fLeft(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark);
    fRight(bz - 2, FLOOR2_Y + 2, 0, bz + 2, PLATE, 2, P.oakDark);
  }

  // Diagonal timber wind-braces on 1F & 2F corners across all 4 walls
  for (let k = 0; k < 14; k += 2) {
    fFront(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakDark);
    fFront(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakDark);
    fRear(a + 4 + k, FLOOR2_Y + 4 + k, 1, a + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakDark);
    fRear(b - 6 - k, FLOOR2_Y + 4 + k, 1, b - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakDark);
    fLeft(c + 4 + k, FLOOR2_Y + 4 + k, 1, c + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakDark);
    fLeft(d - 6 - k, FLOOR2_Y + 4 + k, 1, d - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakDark);
    fRight(c + 4 + k, FLOOR2_Y + 4 + k, 1, c + 6 + k, FLOOR2_Y + 6 + k, 2, P.oakDark);
    fRight(d - 6 - k, FLOOR2_Y + 4 + k, 1, d - 4 - k, FLOOR2_Y + 6 + k, 2, P.oakDark);
  }

  // =========================================================================
  // 5. FRONT BARN PORTAL, KNEE-BRACED RAIN CANOPY & GABLE HOIST PULLEY BEAM
  // =========================================================================
  const doorSpring = GRADE + DOOR_H - 10;
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorSpring, d + 4);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.6);
    g.clearBox(mid + dx, doorSpring, d - 6, mid + dx, doorSpring + hArc, d + 4);
  }
  g.box(mid - DOOR_HALF - 3, GRADE + 1, d - 1, mid - DOOR_HALF - 1, doorSpring + 2, d + 3, P.oakDark, 'timber');
  g.box(mid + DOOR_HALF + 1, GRADE + 1, d - 1, mid + DOOR_HALF + 3, doorSpring + 2, d + 3, P.oakDark, 'timber');
  archRing(fFront, {
    center: mid,
    spring: doorSpring,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.oakBeam,
    joint: P.oakDark,
    key: P.brassAccent,
  });
  // Folded-back heavy barn doors with iron strap hinges
  g.box(mid - DOOR_HALF, GRADE + 1, d - 11, mid - DOOR_HALF + 2, doorSpring - 2, d - 3, P.oakDark, 'timber');
  g.box(mid + DOOR_HALF - 2, GRADE + 1, d - 11, mid + DOOR_HALF, doorSpring - 2, d - 3, P.oakDark, 'timber');

  // Knee-Braced Unloading Rain Canopy over Front Ramp & Porch (z = d + 1..porchZ1)
  const canY = FLOOR2_Y - 4; // 62
  for (const px of [porchX0 + 4, mid - 20, mid + 20, porchX1 - 4]) {
    g.box(px - 2, GRADE + 1, porchZ1 - 4, px + 2, GRADE + 6, porchZ1, P.stoneCap, 'ashlar');
    g.box(px - 1, GRADE + 7, porchZ1 - 3, px + 1, canY - 2, porchZ1 - 1, P.oakDark, 'timber');
    g.box(px - 5, canY - 8, porchZ1 - 3, px + 5, canY - 5, porchZ1 - 1, P.oakBeam, 'timber');
  }
  g.box(porchX0 + 2, canY - 3, porchZ1 - 4, porchX1 - 2, canY, porchZ1, P.oakDark, 'timber');
  for (let dz = 0; dz <= 20; dz += 2) {
    const ry = canY + 8 - Math.floor(dz * 0.36);
    g.box(porchX0, ry - 1, d + 1 + dz, mid - 14, ry + 1, d + 2 + dz, P.thatchRoof, 'thatch');
    g.box(mid + 14, ry - 1, d + 1 + dz, porchX1, ry + 1, d + 2 + dz, P.thatchRoof, 'thatch');
  }
  buildWallLantern(g, mid - 22, GRADE + 34, d + 1, 0, 1, P);
  buildWallLantern(g, mid + 22, GRADE + 34, d + 1, 0, 1, P);

  // =========================================================================
  // 6. WIDE-EAVE STEEP GABLE ROOF & PROJECTING GRAIN-HOIST GABLE DORMER
  // =========================================================================
  const roofRise = 40; // ridge at PLATE + 40 = 148
  const halfDepth = Math.floor((d - c) / 2); // 58
  for (let dy = 0; dy <= roofRise; dy += 2) {
    const zOff = Math.round(((roofRise - dy) / roofRise) * (halfDepth + 8)); // generous 8-voxel wide eaves!
    const y = PLATE + dy;
    if (zOff >= 2) {
      const z0Wall = Math.max(c, zMid - zOff + 6);
      const z1Wall = Math.min(d, zMid + zOff - 6);
      if (z1Wall > z0Wall) {
        g.box(a, y, z0Wall, a + 3, y + 1, z1Wall, P.plankUpper, 'timber');
        g.box(b - 3, y, z0Wall, b, y + 1, z1Wall, P.plankUpper, 'timber');
      }
    }
    const zSouth = zMid + zOff;
    const zNorth = zMid - zOff;
    g.box(a - 7, y, zSouth - 3, b + 7, y + 2, zSouth + 2, P.thatchRoof, 'thatch');
    g.box(a - 7, y, zNorth - 2, b + 7, y + 2, zNorth + 3, P.thatchRoof, 'thatch');
  }
  // Exposed timber ridge cap & dark oak bargeboards on eaves
  g.box(a - 8, PLATE + roofRise + 1, zMid - 2, b + 8, PLATE + roofRise + 4, zMid + 2, P.ridgeTimber, 'timber');

  // Projecting Front Gable Grain-Hoist Dormer, Pulley Beam & Hanging Grain Sack
  const dormX0 = mid - 16;
  const dormX1 = mid + 16;
  const dormZ1 = d + 6;
  const dormY0 = FLOOR2_Y + 4; // 70
  const dormY1 = PLATE + 18; // 126
  g.box(dormX0, dormY0, d - 6, dormX1, dormY1, dormZ1, P.plankUpper, 'timber');
  g.clearBox(dormX0 + 4, dormY0 + 2, d - 4, dormX1 - 4, dormY1 - 6, dormZ1 - 3);
  g.box(dormX0 - 1, dormY0, dormZ1 - 1, dormX0 + 2, dormY1, dormZ1 + 1, P.oakDark, 'timber');
  g.box(dormX1 - 2, dormY0, dormZ1 - 1, dormX1 + 1, dormY1, dormZ1 + 1, P.oakDark, 'timber');
  for (let py = 0; py <= 14; py += 2) {
    const hs = Math.round(((14 - py) / 14) * 20);
    g.box(mid - hs, dormY1 + py, d - 10, mid + hs, dormY1 + py + 1, dormZ1 + 4, P.plankUpper, 'timber');
    g.box(mid - hs - 2, dormY1 + py, d - 12, mid - hs + 2, dormY1 + py + 2, dormZ1 + 6, P.thatchDark, 'thatch');
    g.box(mid + hs - 2, dormY1 + py, d - 12, mid + hs + 2, dormY1 + py + 2, dormZ1 + 6, P.thatchDark, 'thatch');
  }
  g.box(mid - 2, dormY1 + 14, d - 12, mid + 2, dormY1 + 16, dormZ1 + 6, P.ridgeTimber, 'timber');

  // 2F Double Timber Grain-Loading Hatch Doors & Iron Strap Hinges
  g.box(mid - 9, FLOOR2_Y + 8, dormZ1 - 1, mid + 9, FLOOR2_Y + 32, dormZ1 + 1, P.oakLight, 'timber');
  g.box(mid - 1, FLOOR2_Y + 8, dormZ1, mid + 1, FLOOR2_Y + 32, dormZ1 + 1, P.oakDark, 'timber');
  for (const hy of [FLOOR2_Y + 13, FLOOR2_Y + 26]) {
    g.box(mid - 9, hy, dormZ1 + 1, mid - 3, hy + 1, dormZ1 + 2, P.ironDark, MAT_METAL);
    g.box(mid + 3, hy, dormZ1 + 1, mid + 9, hy + 1, dormZ1 + 2, P.ironDark, MAT_METAL);
  }
  // Projecting oak hoist boom arm, iron pulley sheave, hemp rope & suspended grain sack
  const boomY = dormY1 + 4;
  g.box(mid - 2, boomY, dormZ1 - 4, mid + 2, boomY + 3, dormZ1 + 20, P.oakDark, 'timber');
  g.box(mid - 1, boomY - 6, dormZ1 + 1, mid + 1, boomY, dormZ1 + 7, P.oakBeam, 'timber');
  g.box(mid - 1, boomY - 6, dormZ1 + 15, mid + 1, boomY - 1, dormZ1 + 19, P.brassAccent, MAT_METAL);
  g.box(mid, boomY - 30, dormZ1 + 17, mid, boomY - 6, dormZ1 + 17, P.hempRope, 'fabric');
  g.box(mid - 3, boomY - 37, dormZ1 + 14, mid + 3, boomY - 29, dormZ1 + 20, P.burlapSack, 'fabric');

  // =========================================================================
  // 7. FOUR-FACADE VENTILATION LOUVERS, GLAZED CLERESTORY WINDOWS & BANNERS
  // =========================================================================
  // Front flanking bays: 1F timber ventilation louvers + 2F high glazed windows
  for (const fx of [a + 22, b - 22]) {
    buildVentilationLouver(g, 'front', d, fx, GRADE + 16, 7, 24, P);
    buildGranaryWindow(g, 'front', d, fx, FLOOR2_Y + 10, 7, 22, P, panes, 0xf2e2b4);
  }
  // Rear facade: 1F alternating windows & central ventilation louver + 2F high glazed windows
  for (const rx of [a + 24, b - 24]) {
    buildGranaryWindow(g, 'rear', c, rx, GRADE + 16, 7, 24, P, panes, 0xdbeaf2);
    buildGranaryWindow(g, 'rear', c, rx, FLOOR2_Y + 10, 7, 22, P, panes, 0xf2e2b4);
  }
  buildVentilationLouver(g, 'rear', c, mid, GRADE + 16, 8, 26, P);
  buildGranaryWindow(g, 'rear', c, mid, FLOOR2_Y + 10, 8, 22, P, panes, 0xf2e2b4);
  buildWallLantern(g, mid - 20, GRADE + 34, c - 1, 0, -1, P);
  buildWallLantern(g, mid + 20, GRADE + 34, c - 1, 0, -1, P);

  // East & West facades: 1F slatted ventilation louvers & glazed windows + 2F windows + gable loft windows
  for (const sz of [c + 20, d - 20]) {
    buildVentilationLouver(g, 'left', a, sz, GRADE + 16, 7, 24, P);
    buildVentilationLouver(g, 'right', b, sz, GRADE + 16, 7, 24, P);
    buildGranaryWindow(g, 'left', a, sz, FLOOR2_Y + 10, 7, 22, P, panes, 0xf2e2b4);
    buildGranaryWindow(g, 'right', b, sz, FLOOR2_Y + 10, 7, 22, P, panes, 0xf2e2b4);
  }
  buildGranaryWindow(g, 'left', a, zMid, GRADE + 16, 7, 24, P, panes, 0xdbeaf2);
  buildGranaryWindow(g, 'right', b, zMid, GRADE + 16, 7, 24, P, panes, 0xdbeaf2);
  buildVentilationLouver(g, 'left', a, zMid, FLOOR2_Y + 10, 7, 22, P);
  buildVentilationLouver(g, 'right', b, zMid, FLOOR2_Y + 10, 7, 22, P);
  // Gable attic ventilation windows
  buildGranaryWindow(g, 'left', a, zMid, PLATE + 8, 7, 18, P, panes, 0xf5e5b8);
  buildGranaryWindow(g, 'right', b, zMid, PLATE + 8, 7, 18, P, panes, 0xf5e5b8);
  buildWallLantern(g, a - 1, GRADE + 34, zMid, -1, 0, P);
  buildWallLantern(g, b + 1, GRADE + 34, zMid, 1, 0, P);

  // Agricultural town granary heraldic banners & burlap unloading dust curtains (clothParts)
  clothRaw.push(
    { gx: mid - 32, gy: canY - 11, gz: porchZ1 - 0.5, size: [0.85, 1.05], tint: 0xd9c79e },
    { gx: mid + 32, gy: canY - 11, gz: porchZ1 - 0.5, size: [0.85, 1.05], tint: 0xd9c79e },
    { gx: mid - 22, gy: FLOOR2_Y + 12, gz: d + 3.5, size: [0.55, 1.25], tint: 0x4f6e3a },
    { gx: mid + 22, gy: FLOOR2_Y + 12, gz: d + 3.5, size: [0.55, 1.25], tint: 0xd4a442 },
    { gx: a - 3.5, gy: FLOOR2_Y - 10, gz: zMid, rot: [0, -Math.PI * 0.5, 0], size: [0.55, 1.25], tint: 0x4f6e3a },
    { gx: b + 3.5, gy: FLOOR2_Y - 10, gz: zMid, rot: [0, Math.PI * 0.5, 0], size: [0.55, 1.25], tint: 0xd4a442 }
  );

  // =========================================================================
  // 8. WALKABLE TWO-STORY GRANARY INTERIOR & SOLID 17-TREAD OAK STAIRCASE
  // =========================================================================
  g.box(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y, d - 3, P.oakFloor, 'timber');
  for (let x = a + 16; x <= b - 16; x += 20) {
    g.box(x - 1, FLOOR2_Y - 5, c + 4, x + 1, FLOOR2_Y - 3, d - 4, P.oakDark, 'timber');
  }

  // Solid 17-tread walkable oak staircase along east interior wall (ascending North)
  const stairX0 = b - 4 - STAIR_WIDTH; // 152
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 167
  const stairStartZ = d - 12; // 128
  const stairEndZ = stairStartZ - TREADS * STAIR_RUN; // 60
  g.clearBox(stairX0 - 1, FLOOR2_Y - 5, stairEndZ - 2, stairX1 + 1, FLOOR2_Y + 2, stairStartZ + 2);
  for (let i = 0; i < TREADS; i += 1) {
    const ty = GRADE + 2 + i * STAIR_RISE;
    const tz = stairStartZ - i * STAIR_RUN;
    g.box(stairX0, GRADE, tz - STAIR_RUN + 1, stairX1, ty, tz, P.oakBeam, 'timber');
    g.box(stairX0, ty, tz - STAIR_RUN + 1, stairX1, ty, tz, P.oakLight, 'timber');
  }
  // 2F stairwell protective oak balustrade
  g.box(stairX0 - 2, FLOOR2_Y + 1, stairEndZ, stairX0 - 1, FLOOR2_Y + 13, stairStartZ, P.oakDark, 'timber');
  g.clearBox(stairX0 - 2, FLOOR2_Y + 3, stairEndZ + 4, stairX0 - 1, FLOOR2_Y + 11, stairStartZ - 4);
  for (let bz = stairEndZ + 8; bz <= stairStartZ - 8; bz += 10) {
    g.box(stairX0 - 2, FLOOR2_Y + 1, bz, stairX0 - 1, FLOOR2_Y + 12, bz + 1, P.oakBeam, 'timber');
  }

  // Guarantee zero solid occlusion inside each glazed window opening (recessed mullions remain behind)
  for (const p of panes) {
    const hw = Math.max(1, Math.floor((p.size[0] * 0.42) / VS));
    const hh = Math.max(1, Math.floor((p.size[1] * 0.42) / VS));
    const isSide = Math.abs(Math.sin(p.rot[1] || 0)) > 0.5;
    const gx = Math.round(p.gx);
    const gy = Math.round(p.gy);
    const gz = Math.round(p.gz);
    if (!isSide) {
      g.clearBox(gx - hw, gy - hh, gz - 2, gx + hw, gy + hh, gz + 2);
    } else {
      g.clearBox(gx - 2, gy - hh, gz - hw, gx + 2, gy + hh, gz + hw);
    }
  }

  // =========================================================================
  // 9. INSPECT GRID, COORDINATE NORMALIZATION & DIRECT BUFFER Y ALIGNMENT
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let maxX = -1;
    let minY = g.dimY;
    let maxY = -1;
    let minZ = g.dimZ;
    let maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
          }
        }
      }
    }
    return {
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +((((stairX0 + stairX1) * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((stairEndZ + stairStartZ) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((STAIR_WIDTH * 0.5 * VS).toFixed(4)),
    hz: +(((TREADS * STAIR_RUN * 0.5) * VS).toFixed(4)),
  });

  const doorFront = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const stairs = Object.freeze({
    type: 'straight_oak_granary_stair',
    x: stairX0,
    z: stairStartZ,
    width: STAIR_WIDTH,
    treads: TREADS,
    run: STAIR_RUN,
    rise: STAIR_RISE,
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'grain_sorting_and_storage_hall_1f',
        kind: 'territory_granary_t1_ground',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'moisture_proof_drying_loft_2f',
        kind: 'territory_granary_t1_loft',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xf2e2b4,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        ...(cp.rot ? { rotation: Object.freeze([...cp.rot]) } : {}),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.065,
        phase: cp.phase ?? +(idx * 0.69).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: a + 30, z: c + 28, tag: 'grain_sack_pallet_bay', reservedOnly: true }),
      Object.freeze({ floor: 0, x: mid, z: c + 28, tag: 'grain_weigh_scale_table', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: zMid, tag: 'drying_grain_bin_loft', reservedOnly: true }),
    ]),
  });

  const h = finish(id, g, ctx, {
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  // Shift vertex buffers directly along Y so bufMinY aligns with bounds.min.y = ORIGIN_Y
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.groundOffsetY = 0;
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_granary_t1_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
  }),
  Object.freeze({
    id: 'sock_granary_t1_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'town_granary_t1_station',
      kind: 'station',
      domain: 'granary_storage',
      socket: 'sock_granary_t1_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.5,8.5,8.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"granary_t1_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.4,"hz":2.8,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"granary_t1_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"granary_t1_hall","floorId":0,"kind":"hall","x":-1.5585,"z":0,"hx":1.8415,"hz":2.8,"floorY":0,"ceiling":3.5},{"roomId":"granary_t1_hall_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":1.9665,"z":0,"hx":1.4335,"hz":2.8}],"connectors":[{"id":"door_alt_granary_t1_hall_alcove","kind":"doorway","from":"granary_t1_hall","to":"granary_t1_hall_alcove","points":[[-0.4536,0,0],[1.1064,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.5585,0,0]},{"id":"granary_t1_hall_alcove_target","kind":"room","at":[1.9665,0,0]}],"parts":[{"id":"finish_trim","roomId":"granary_t1_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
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
  }
  return handle;
}
export const buildVisual = build;
