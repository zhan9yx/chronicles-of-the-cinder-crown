/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la18_town_market_stalls_t1.js
 * Session 4 LA18 Seat 7 Dedicated Mastercraft Architecture Module:
 * `c7_town_market_stalls_t1` (Open-Air Striped Market Stalls / 领地露天集市摊位群一阶)
 *
 * Lively Tier-1 open-air territory market square featuring a deep grounded cobblestone and
 * dressed-stone terrace with three-sided entry steps, three staggered timber-framed open-air
 * market stalls with colorful striped sloping awnings (a taller north produce and grain main
 * stall, a southwest textile and spice stall, and a southeast provisions and pottery stall),
 * stacked oak barrels, burlap grain sacks, produce crates, terracotta jars, cloth bolts, a
 * central stone-plinth weigh-scale and notice-board standard post with hanging brass balance
 * pans, warm-amber glazed hanging night lanterns, fluttering guild pennants, and wide clear
 * cross walkways engineered for unobstructed pedestrian flow.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero baked water voxels, zero smooth Three.js primitives, zero fake emissive glass voxels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_market_stalls_t1';

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone terrace -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PLAN_A = 18; // West terrace edge
const PLAN_B = 166; // East terrace edge (148 voxels = 9.25m wide)
const PLAN_C = 18; // North terrace edge
const PLAN_D = 132; // South terrace edge (114 voxels = 7.125m deep)
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 92
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 75
const PLATE = 76; // Tallest main stall canopy eave height = 3.75m above grade

const STORY_METERS = +((PLATE - GRADE) * VS).toFixed(4); // 3.75m
const WALK_HALF = 18; // 36 voxels = 2.25m clear south entry walkway
const WALK_H = 44; // 44 voxels = 2.75m clear overhead lantern arch height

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
  name: '领地露天集市摊位群一阶',
  nameEn: 'Open-Air Striped Market Stalls',
  buildingRole: 'territory_market_t1',
  upgradeLineId: 'market_district',
  tier: 1,
  isW01: true,
  isHouse: false,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: 0,
  origin: Object.freeze([10, 10]),
  span: Object.freeze([164, 114, 134]),
  minY: ORIGIN_Y,
  doorW: (WALK_HALF * 2) * VS,
  doorH: WALK_H * VS,
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0]),
  rooms: Object.freeze([
    'market_cross_walkway_plaza',
    'north_main_produce_stall',
    'southwest_textile_spice_stall',
    'southeast_provisions_pottery_stall',
  ]),
  storyHeightsMeters: Object.freeze([STORY_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (WALK_HALF * 2) * VS,
    height: WALK_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A) * VS).toFixed(4),
    +((PLAN_D - PLAN_C) * VS).toFixed(4),
  ]),
});

function cobbleBand(baseA, baseB, tile = 8) {
  return (x, y, z) => {
    const cx = Math.floor(x / tile);
    const cz = Math.floor((z + (cx & 1) * Math.floor(tile * 0.5)) / tile);
    return ((cx + cz + (y >> 2)) & 1) === 0 ? baseA : baseB;
  };
}

function tagBrush(fn, matKey) {
  if (typeof fn === 'function') fn._matKey = matKey;
  return fn;
}

function createPalette(lodLevel) {
  const coarse = lodLevel >= 1;
  return {
    // Grounded cobblestone & dressed stone terrace
    plinthDark: 0x54514b,
    plinthMid: coarse ? 0x6c6860 : tagBrush(cobbleBand(0x6c6860, 0x605c55, 10), 'stone'),
    cobbleMain: coarse ? 0x888379 : tagBrush(cobbleBand(0x888379, 0x7b766d, 8), 'stone'),
    cobblePath: coarse ? 0x9c9588 : tagBrush(cobbleBand(0x9c9588, 0x8f887b, 10), 'ashlar'),
    stoneTrim: 0xb0a898,

    // Warm stall timber frames, counters & crates
    oakDark: 0x472f1d,
    oakMid: 0x6b472b,
    oakLight: 0x8f633e,
    cratePine: coarse ? 0xa67c4e : tagBrush(paint('timber', 0xa67c4e), 'timber'),
    wickerTan: 0xc29e68,

    // Colorful striped market awnings & cloth bolts
    crimson: 0xa63129,
    cream: 0xe8dac0,
    cobalt: 0x2f5a87,
    ochre: 0xd1942e,
    forestGreen: 0x3b6e42,
    plum: 0x763b66,

    // Market goods: sacks, produce, pottery & parchment
    burlap: coarse ? 0xbda57c : tagBrush(paint('silk', 0xbda57c), 'fabric'),
    terracotta: coarse ? 0xa85233 : tagBrush(paint('plaster', 0xa85233), 'tile'),
    glazedBlue: coarse ? 0x49768c : tagBrush(paint('glaze', 0x49768c), 'glaze'),
    appleRed: 0xc93b2b,
    melonGold: 0xdeaa38,
    leafGreen: 0x4f8239,
    parchment: 0xeadfc4,

    // Forged iron scale hardware, brass pans & warm lantern glow
    ironDark: 0x2c3036,
    ironMid: 0x474d56,
    brassGold: coarse ? 0xcfa042 : tagBrush(paint('metal', 0xcfa042), 'brass'),
    amberGlow: 0xffcc6e,
  };
}

function addOakBarrel(g, cx, y0, cz, P) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 11, cz + 3, P.oakMid);
  g.box(cx - 4, y0 + 2, cz - 3, cx + 4, y0 + 9, cz + 3, P.oakLight);
  g.box(cx - 3, y0 + 2, cz - 4, cx + 3, y0 + 9, cz + 4, P.oakLight);
  g.box(cx - 4, y0 + 2, cz - 4, cx + 4, y0 + 2, cz + 4, P.ironDark, MAT_METAL);
  g.box(cx - 4, y0 + 9, cz - 4, cx + 4, y0 + 9, cz + 4, P.ironDark, MAT_METAL);
}

function addGrainSack(g, cx, y0, cz, P) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 7, cz + 3, P.burlap);
  g.box(cx - 2, y0 + 8, cz - 2, cx + 2, y0 + 9, cz + 2, P.wickerTan);
  g.box(cx - 1, y0 + 9, cz - 1, cx + 1, y0 + 10, cz + 1, P.oakDark);
}

function addProduceCrate(g, x0, y0, z0, x1, z1, fillCol, P) {
  g.box(x0, y0, z0, x1, y0 + 6, z1, P.cratePine);
  g.box(x0, y0, z0, x1, y0 + 1, z1, P.oakMid);
  g.box(x0 + 1, y0 + 5, z0 + 1, x1 - 1, y0 + 8, z1 - 1, fillCol);
}

function addPotteryJar(g, cx, y0, cz, glazeCol, P) {
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 2, cz + 2, P.terracotta);
  g.box(cx - 3, y0 + 2, cz - 3, cx + 3, y0 + 6, cz + 3, glazeCol);
  g.box(cx - 1, y0 + 7, cz - 1, cx + 1, y0 + 9, cz + 1, P.terracotta);
}

function addClothBolt(g, x0, y0, z0, lenX, lenZ, col) {
  g.box(x0, y0, z0, x0 + lenX, y0 + 3, z0 + lenZ, col);
}

function addHangingLantern(g, panes, cx, yTop, cz, P, sideSign = 1) {
  // Forged iron chain + lantern cap + warm glowing amber core + 2 crossed glass panes
  g.box(cx, yTop - 3, cz, cx, yTop, cz, P.ironDark, MAT_METAL);
  g.box(cx - 2, yTop - 5, cz - 2, cx + 2, yTop - 4, cz + 2, P.ironDark, MAT_METAL);
  g.box(cx - 1, yTop - 10, cz - 1, cx + 1, yTop - 6, cz + 1, P.amberGlow, MAT_LAMP);
  g.box(cx - 2, yTop - 11, cz - 2, cx + 2, yTop - 11, cz + 2, P.ironDark, MAT_METAL);
  // Corner iron lantern ribs
  g.box(cx - 2, yTop - 10, cz - 2, cx - 2, yTop - 6, cz - 2, P.ironMid, MAT_METAL);
  g.box(cx + 2, yTop - 10, cz - 2, cx + 2, yTop - 6, cz - 2, P.ironMid, MAT_METAL);
  g.box(cx - 2, yTop - 10, cz + 2, cx - 2, yTop - 6, cz + 2, P.ironMid, MAT_METAL);
  g.box(cx + 2, yTop - 10, cz + 2, cx + 2, yTop - 6, cz + 2, P.ironMid, MAT_METAL);

  panes.push(
    { gx: cx, gy: yTop - 8, gz: cz + 5.2, rot: [0, 0, 0], size: [0.25, 0.3125], tint: 0xffd27a },
    { gx: cx + 5.2 * sideSign, gy: yTop - 8, gz: cz, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [0.25, 0.3125], tint: 0xffd27a },
  );
}

function addKneeBrace(g, x0, y0, z0, x1, y1, z1, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  if (steps <= 0) return;
  for (let i = 0; i <= steps; i += 2) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, col);
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(184, 136, 152, VS);
  g.materialKeys = ['ashlar'];
  g._matIndexByKey = new Map([['ashlar', 1]]);
  const hexMat = new Map([
    [0x54514b, 'stone'], [0x6c6860, 'stone'], [0x888379, 'stone'],
    [0x9c9588, 'ashlar'], [0xb0a898, 'ashlar'],
    [0x472f1d, 'timber'], [0x6b472b, 'timber'], [0x8f633e, 'timber'], [0xa67c4e, 'timber'],
    [0xc29e68, 'thatch'],
    [0xa63129, 'fabric'], [0xe8dac0, 'fabric'], [0x2f5a87, 'fabric'],
    [0xd1942e, 'fabric'], [0x3b6e42, 'fabric'], [0x763b66, 'fabric'],
    [0xbda57c, 'fabric'], [0xeadfc4, 'fabric'],
    [0xa85233, 'tile'], [0x49768c, 'glaze'],
    [0xc93b2b, 'foliage'], [0xdeaa38, 'foliage'], [0x4f8239, 'foliage'],
    [0x2c3036, 'iron'], [0x474d56, 'iron'], [0xcfa042, 'brass'], [0xffcc6e, 'emissive_rune'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) return mat;
    if (typeof col === 'function' && col._matKey) return col._matKey;
    if (typeof col === 'number' && hexMat.has(col)) return hexMat.get(col);
    return 'timber';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat = 1) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat = 1) => origSet(x, y, z, col, resolveMat(col, mat));

  const a = PLAN_A; // 18
  const b = PLAN_B; // 166
  const c = PLAN_C; // 18
  const d = PLAN_D; // 132
  const mid = PLAN_MID; // 92
  const zMid = Z_MID; // 75

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. DEEP GROUNDED COBBLESTONE MARKET TERRACE & 3-SIDED ENTRY STEPS
  // =========================================================================
  g.box(a - 4, 0, c - 4, b + 4, 6, d + 4, P.plinthDark);
  g.box(a - 2, 7, c - 2, b + 2, GRADE - 2, d + 2, P.plinthMid);
  g.box(a - 3, GRADE - 1, c - 3, b + 3, GRADE, d + 3, P.stoneTrim);
  // Cobblestone plaza surface + lighter paved cross walkway runners
  g.box(a + 1, GRADE, c + 1, b - 1, GRADE, d - 1, P.cobbleMain);
  g.box(mid - WALK_HALF, GRADE, c + 34, mid + WALK_HALF, GRADE, d + 1, P.cobblePath);
  g.box(a - 1, GRADE, zMid - 14, b + 1, GRADE, zMid + 14, P.cobblePath);

  // Welcoming stone steps on South, West, and East walkway entrances
  for (let s = 0; s < 3; s += 1) {
    const sy = GRADE - 1 - s * 2;
    g.box(mid - 20 - s, 0, d + 4 + s * 2, mid + 20 + s, sy, d + 5 + s * 2, P.stoneTrim);
    g.box(a - 5 - s * 2, 0, zMid - 14 - s, a - 4 - s * 2, sy, zMid + 14 + s, P.stoneTrim);
    g.box(b + 4 + s * 2, 0, zMid - 14 - s, b + 5 + s * 2, sy, zMid + 14 + s, P.stoneTrim);
  }

  // Grounded stone corner & perimeter curb bollards (strong 3D framing without enclosing walls)
  const stampFront = wallFrame(g, 'front', d);
  const stampRear = wallFrame(g, 'rear', c);
  const stampLeft = wallFrame(g, 'left', a);
  const stampRight = wallFrame(g, 'right', b);
  const bollardCfg = (center) => ({
    center,
    base: 0,
    spring: GRADE + 16,
    half: 3,
    stone: P.plinthMid,
    trim: P.stoneTrim,
  });
  steppedPier(stampFront, bollardCfg(a + 3));
  steppedPier(stampFront, bollardCfg(b - 3));
  steppedPier(stampRear, bollardCfg(a + 3));
  steppedPier(stampRear, bollardCfg(mid));
  steppedPier(stampRear, bollardCfg(b - 3));
  steppedPier(stampLeft, bollardCfg(zMid - 20));
  steppedPier(stampLeft, bollardCfg(zMid + 20));
  steppedPier(stampRight, bollardCfg(zMid - 20));
  steppedPier(stampRight, bollardCfg(zMid + 20));

  // =========================================================================
  // 2. STALL 1: NORTH-CENTER MAIN PRODUCE & GRAIN STALL (TALLEST CANOPY)
  //    x = a + 8..b - 8 (132 vx), z = c..c + 34, eave = PLATE (76)
  // =========================================================================
  const nX0 = a + 8; // 26
  const nX1 = b - 8; // 158
  const nZ0 = c; // 18
  const nZ1 = c + 34; // 52
  const nBackTop = PLATE - 4; // 72
  const nFrontTop = GRADE + 42; // 58

  // Rear timber post-and-slat backscreen + exterior shelving relief along North facade
  const nPostsX = [nX0, nX0 + 33, mid, nX1 - 33, nX1];
  for (const px of nPostsX) {
    g.box(px - 2, GRADE + 1, nZ0, px + 2, GRADE + 7, nZ0 + 4, P.stoneTrim);
    g.box(px - 1, GRADE + 8, nZ0 + 1, px + 1, nBackTop, nZ0 + 3, P.oakDark);
    g.box(px - 2, GRADE + 1, nZ1 - 3, px + 2, GRADE + 6, nZ1 + 1, P.stoneTrim);
    g.box(px - 1, GRADE + 7, nZ1 - 2, px + 1, nFrontTop, nZ1, P.oakDark);
    // Overhead tie beam + knee braces
    g.box(px - 1, nFrontTop - 2, nZ0 + 1, px + 1, nFrontTop + 1, nZ1 + 2, P.oakDark);
    addKneeBrace(g, px, nFrontTop - 10, nZ1 - 1, px, nFrontTop - 2, nZ1 - 9, P.oakMid);
  }
  // Low stone wainscot & timber slatted back wall with exterior timber ledger beams
  g.box(nX0, GRADE + 1, nZ0, nX1, GRADE + 14, nZ0 + 3, P.plinthMid);
  g.box(nX0 - 1, GRADE + 14, nZ0 - 1, nX1 + 1, GRADE + 15, nZ0 + 4, P.stoneTrim);
  for (let sy = GRADE + 20; sy <= nBackTop - 8; sy += 8) {
    g.box(nX0, sy, nZ0 + 1, nX1, sy + 2, nZ0 + 3, P.oakMid);
    g.box(nX0 + 2, sy + 1, nZ0 - 1, nX1 - 2, sy + 2, nZ0, P.oakLight);
  }
  // Exterior rear supply crates, grain sacks & leaning wooden ladder for Rear 3D relief
  addOakBarrel(g, nX0 + 14, GRADE + 1, nZ0 - 5, P);
  addOakBarrel(g, nX1 - 14, GRADE + 1, nZ0 - 5, P);
  addGrainSack(g, nX0 + 26, GRADE + 1, nZ0 - 4, P);
  addGrainSack(g, nX1 - 26, GRADE + 1, nZ0 - 4, P);
  g.box(mid - 20, GRADE + 1, nZ0 - 3, mid - 19, GRADE + 38, nZ0 - 1, P.oakLight);
  g.box(mid - 12, GRADE + 1, nZ0 - 3, mid - 11, GRADE + 38, nZ0 - 1, P.oakLight);
  for (let ry = GRADE + 5; ry <= GRADE + 35; ry += 6) {
    g.box(mid - 19, ry, nZ0 - 3, mid - 12, ry + 1, nZ0 - 2, P.oakMid);
  }

  // Front oak market counter & tiered produce displays (leaving center aisle access open)
  g.box(nX0 + 2, GRADE + 1, nZ1 - 10, mid - 12, GRADE + 15, nZ1 - 2, P.oakMid);
  g.box(nX0 + 1, GRADE + 15, nZ1 - 11, mid - 11, GRADE + 16, nZ1 - 1, P.oakLight);
  g.box(mid + 12, GRADE + 1, nZ1 - 10, nX1 - 2, GRADE + 15, nZ1 - 2, P.oakMid);
  g.box(mid + 11, GRADE + 15, nZ1 - 11, nX1 - 1, GRADE + 16, nZ1 - 1, P.oakLight);

  // Produce crates, grain sacks & pottery displayed on main stall counter & rear shelf
  addProduceCrate(g, nX0 + 6, GRADE + 17, nZ1 - 9, nX0 + 20, nZ1 - 3, P.appleRed, P);
  addProduceCrate(g, nX0 + 24, GRADE + 17, nZ1 - 9, nX0 + 38, nZ1 - 3, P.melonGold, P);
  addProduceCrate(g, nX0 + 42, GRADE + 17, nZ1 - 9, mid - 14, nZ1 - 3, P.leafGreen, P);
  addProduceCrate(g, mid + 15, GRADE + 17, nZ1 - 9, mid + 29, nZ1 - 3, P.melonGold, P);
  addProduceCrate(g, mid + 33, GRADE + 17, nZ1 - 9, mid + 47, nZ1 - 3, P.appleRed, P);
  addGrainSack(g, nX1 - 12, GRADE + 17, nZ1 - 6, P);
  addGrainSack(g, nX0 + 14, GRADE + 1, nZ0 + 9, P);
  addGrainSack(g, nX0 + 24, GRADE + 1, nZ0 + 9, P);
  addPotteryJar(g, nX1 - 16, GRADE + 1, nZ0 + 9, P.glazedBlue, P);
  addPotteryJar(g, nX1 - 26, GRADE + 1, nZ0 + 9, P.terracotta, P);

  // Sloped crimson-and-cream striped main awning roof (z = nZ0 - 4..nZ1 + 6)
  for (let dz = 0; dz <= 44; dz += 1) {
    const z = nZ0 - 4 + dz;
    const ry = PLATE - Math.round(dz * 0.41);
    for (let x = nX0 - 4; x <= nX1 + 4; x += 1) {
      const stripe = Math.floor((x - nX0 + 4) / 8) % 2 === 0 ? P.crimson : P.cream;
      g.set(x, ry, z, stripe);
      g.set(x, ry + 1, z, stripe);
    }
  }
  // Exposed timber fascia beam & rafter tails under north stall awning
  g.box(nX0 - 4, nFrontTop - 1, nZ1 + 4, nX1 + 4, nFrontTop + 1, nZ1 + 6, P.oakDark);
  g.box(nX0 - 4, PLATE - 2, nZ0 - 4, nX1 + 4, PLATE, nZ0 - 2, P.oakDark);

  // =========================================================================
  // 3. STALL 2: SOUTH-WEST TEXTILE & SPICE STALL (STAGGERED COBALT-CREAM)
  //    x = a..a + 52 (18..70), z = zMid + 14..d (89..132)
  // =========================================================================
  const swX0 = a; // 18
  const swX1 = a + 52; // 70
  const swZ0 = zMid + 15; // 90
  const swZ1 = d; // 132
  const swHighY = GRADE + 52; // 68
  const swLowY = GRADE + 38; // 54

  // Timber posts on all 4 corners + midpoint
  for (const [px, pz, topY] of [
    [swX0 + 1, swZ0 + 1, swHighY],
    [swX0 + 1, swZ1 - 1, swHighY],
    [swX1 - 1, swZ0 + 1, swLowY],
    [swX1 - 1, swZ1 - 1, swLowY],
    [swX0 + 26, swZ1 - 1, swLowY + 6],
  ]) {
    g.box(px - 2, GRADE + 1, pz - 2, px + 2, GRADE + 6, pz + 2, P.stoneTrim);
    g.box(px - 1, GRADE + 7, pz - 1, px + 1, topY, pz + 1, P.oakDark);
  }
  // West & South timber slatted display backs + exterior low stone curb
  g.box(swX0, GRADE + 1, swZ0, swX0 + 3, GRADE + 13, swZ1, P.plinthMid);
  g.box(swX0, GRADE + 1, swZ1 - 3, swX1, GRADE + 13, swZ1, P.plinthMid);
  g.box(swX0 - 1, GRADE + 13, swZ0 - 1, swX0 + 4, GRADE + 14, swZ1 + 1, P.stoneTrim);
  g.box(swX0 - 1, GRADE + 13, swZ1 - 4, swX1 + 1, GRADE + 14, swZ1 + 1, P.stoneTrim);
  for (let sy = GRADE + 19; sy <= swLowY - 4; sy += 8) {
    g.box(swX0 + 1, sy, swZ0 + 2, swX0 + 3, sy + 2, swZ1 - 2, P.oakMid);
    g.box(swX0 - 1, sy + 1, swZ0 + 4, swX0, sy + 2, swZ1 - 4, P.oakLight);
    g.box(swX0 + 2, sy, swZ1 - 3, swX1 - 2, sy + 2, swZ1 - 1, P.oakMid);
    g.box(swX0 + 4, sy + 1, swZ1, swX1 - 4, sy + 2, swZ1 + 1, P.oakLight);
  }
  // L-shaped oak textile counter facing central walkway (+X and -Z)
  g.box(swX1 - 11, GRADE + 1, swZ0 + 4, swX1 - 3, GRADE + 15, swZ1 - 6, P.oakMid);
  g.box(swX1 - 12, GRADE + 15, swZ0 + 3, swX1 - 2, GRADE + 16, swZ1 - 5, P.oakLight);
  g.box(swX0 + 6, GRADE + 1, swZ0 + 3, swX1 - 11, GRADE + 15, swZ0 + 11, P.oakMid);
  g.box(swX0 + 5, GRADE + 15, swZ0 + 2, swX1 - 10, GRADE + 16, swZ0 + 12, P.oakLight);

  // Stacked colorful cloth bolts & spice jars on counter and shelves
  addClothBolt(g, swX1 - 10, GRADE + 17, swZ0 + 7, 6, 12, P.crimson);
  addClothBolt(g, swX1 - 10, GRADE + 21, swZ0 + 9, 6, 10, P.ochre);
  addClothBolt(g, swX1 - 10, GRADE + 17, swZ0 + 23, 6, 12, P.cobalt);
  addClothBolt(g, swX1 - 10, GRADE + 21, swZ0 + 25, 6, 10, P.plum);
  addClothBolt(g, swX0 + 10, GRADE + 17, swZ0 + 4, 14, 6, P.forestGreen);
  addClothBolt(g, swX0 + 28, GRADE + 17, swZ0 + 4, 12, 6, P.crimson);
  addPotteryJar(g, swX0 + 14, GRADE + 1, swZ1 + 4, P.glazedBlue, P);
  addOakBarrel(g, swX0 - 5, GRADE + 1, swZ0 + 14, P);
  addGrainSack(g, swX0 - 4, GRADE + 1, swZ1 - 10, P);

  // Sloped cobalt-and-cream striped awning roof (sloping from West high to East low)
  for (let dx = 0; dx <= 58; dx += 1) {
    const x = swX0 - 3 + dx;
    const ry = swHighY - Math.round(dx * 0.26);
    for (let z = swZ0 - 3; z <= swZ1 + 4; z += 1) {
      const stripe = Math.floor((z - swZ0 + 3) / 8) % 2 === 0 ? P.cobalt : P.cream;
      g.set(x, ry, z, stripe);
      g.set(x, ry + 1, z, stripe);
    }
  }
  g.box(swX1 + 1, swLowY - 1, swZ0 - 3, swX1 + 3, swLowY + 1, swZ1 + 4, P.oakDark);

  // =========================================================================
  // 4. STALL 3: SOUTH-EAST PROVISIONS & POTTERY STALL (OCHRE-GREEN STRIPES)
  //    x = b - 52..b (114..166), z = zMid + 15..d (90..132)
  // =========================================================================
  const seX0 = b - 52; // 114
  const seX1 = b; // 166
  const seZ0 = zMid + 15; // 90
  const seZ1 = d; // 132
  const seHighY = GRADE + 52; // 68
  const seLowY = GRADE + 38; // 54

  for (const [px, pz, topY] of [
    [seX1 - 1, seZ0 + 1, seHighY],
    [seX1 - 1, seZ1 - 1, seHighY],
    [seX0 + 1, seZ0 + 1, seLowY],
    [seX0 + 1, seZ1 - 1, seLowY],
    [seX0 + 26, seZ1 - 1, seLowY + 6],
  ]) {
    g.box(px - 2, GRADE + 1, pz - 2, px + 2, GRADE + 6, pz + 2, P.stoneTrim);
    g.box(px - 1, GRADE + 7, pz - 1, px + 1, topY, pz + 1, P.oakDark);
  }
  // East & South timber slatted display backs + exterior low stone curb
  g.box(seX1 - 3, GRADE + 1, seZ0, seX1, GRADE + 13, seZ1, P.plinthMid);
  g.box(seX0, GRADE + 1, seZ1 - 3, seX1, GRADE + 13, seZ1, P.plinthMid);
  g.box(seX1 - 4, GRADE + 13, seZ0 - 1, seX1 + 1, GRADE + 14, seZ1 + 1, P.stoneTrim);
  g.box(seX0 - 1, GRADE + 13, seZ1 - 4, seX1 + 1, GRADE + 14, seZ1 + 1, P.stoneTrim);
  for (let sy = GRADE + 19; sy <= seLowY - 4; sy += 8) {
    g.box(seX1 - 3, sy, seZ0 + 2, seX1 - 1, sy + 2, seZ1 - 2, P.oakMid);
    g.box(seX1, sy + 1, seZ0 + 4, seX1 + 1, sy + 2, seZ1 - 4, P.oakLight);
    g.box(seX0 + 2, sy, seZ1 - 3, seX1 - 2, sy + 2, seZ1 - 1, P.oakMid);
    g.box(seX0 + 4, sy + 1, seZ1, seX1 - 4, sy + 2, seZ1 + 1, P.oakLight);
  }
  // L-shaped oak provisions counter facing central walkway (-X and -Z)
  g.box(seX0 + 3, GRADE + 1, seZ0 + 4, seX0 + 11, GRADE + 15, seZ1 - 6, P.oakMid);
  g.box(seX0 + 2, GRADE + 15, seZ0 + 3, seX0 + 12, GRADE + 16, seZ1 - 5, P.oakLight);
  g.box(seX0 + 11, GRADE + 1, seZ0 + 3, seX1 - 6, GRADE + 15, seZ0 + 11, P.oakMid);
  g.box(seX0 + 10, GRADE + 15, seZ0 + 2, seX1 - 5, GRADE + 16, seZ0 + 12, P.oakLight);

  // Pottery jugs, barrels, produce crates & exterior cart wheel leaning on East side
  addPotteryJar(g, seX0 + 7, GRADE + 17, seZ0 + 10, P.terracotta, P);
  addPotteryJar(g, seX0 + 7, GRADE + 17, seZ0 + 20, P.glazedBlue, P);
  addPotteryJar(g, seX0 + 7, GRADE + 17, seZ0 + 30, P.ochre, P);
  addProduceCrate(g, seX0 + 16, GRADE + 17, seZ0 + 4, seX0 + 30, seZ0 + 10, P.leafGreen, P);
  addProduceCrate(g, seX0 + 34, GRADE + 17, seZ0 + 4, seX1 - 8, seZ0 + 10, P.appleRed, P);
  addOakBarrel(g, seX1 - 14, GRADE + 1, seZ1 - 12, P);
  addOakBarrel(g, seX1 + 5, GRADE + 1, seZ0 + 14, P);
  addGrainSack(g, seX1 + 4, GRADE + 1, seZ1 - 10, P);
  addOakBarrel(g, seX1 - 16, GRADE + 1, seZ1 + 4, P);

  // Sloped ochre-and-forest-green striped awning roof (sloping from East high to West low)
  for (let dx = 0; dx <= 58; dx += 1) {
    const x = seX1 + 3 - dx;
    const ry = seHighY - Math.round(dx * 0.26);
    for (let z = seZ0 - 3; z <= seZ1 + 4; z += 1) {
      const stripe = Math.floor((z - seZ0 + 3) / 8) % 2 === 0 ? P.ochre : P.forestGreen;
      g.set(x, ry, z, stripe);
      g.set(x, ry + 1, z, stripe);
    }
  }
  g.box(seX0 - 3, seLowY - 1, seZ0 - 3, seX0 - 1, seLowY + 1, seZ1 + 4, P.oakDark);

  // =========================================================================
  // 5. CENTRAL WEIGH-SCALE NOTICE POST & SOUTH WALKWAY LANTERN ARCH
  // =========================================================================
  // Market Standard Post tucked cleanly on north edge of central square (z = zMid - 10)
  // leaving 2.25m+ unobstructed cross walkways all around!
  const postX = mid;
  const postZ = zMid - 10; // 65
  const postTopY = GRADE + 92; // 108 (~5.75m above grade)
  g.box(postX - 5, GRADE + 1, postZ - 5, postX + 5, GRADE + 6, postZ + 5, P.plinthMid);
  g.box(postX - 4, GRADE + 7, postZ - 4, postX + 4, GRADE + 10, postZ + 4, P.stoneTrim);
  g.box(postX - 2, GRADE + 11, postZ - 2, postX + 2, postTopY, postZ + 2, P.oakDark);

  // Framed wooden notice board with parchment market decrees (facing South)
  g.box(postX - 9, GRADE + 20, postZ + 2, postX + 9, GRADE + 35, postZ + 4, P.oakMid);
  g.box(postX - 7, GRADE + 22, postZ + 4, postX + 7, GRADE + 33, postZ + 4, P.parchment);
  g.box(postX - 5, GRADE + 30, postZ + 5, postX - 4, GRADE + 31, postZ + 5, P.crimson);
  g.box(postX + 3, GRADE + 26, postZ + 5, postX + 4, GRADE + 27, postZ + 5, P.crimson);
  // Small protective shingle cap over notice board
  g.box(postX - 11, GRADE + 36, postZ + 1, postX + 11, GRADE + 38, postZ + 6, P.oakDark);

  // Forged-iron cantilevered balance weigh-scale arm with twin hanging brass pans
  const scaleY = GRADE + 52;
  g.box(postX - 14, scaleY, postZ, postX + 14, scaleY + 1, postZ, P.ironDark, MAT_METAL);
  g.box(postX - 13, scaleY - 8, postZ, postX - 13, scaleY, postZ, P.ironMid, MAT_METAL);
  g.box(postX + 13, scaleY - 8, postZ, postX + 13, scaleY, postZ, P.ironMid, MAT_METAL);
  g.box(postX - 16, scaleY - 10, postZ - 3, postX - 10, scaleY - 8, postZ + 3, P.brassGold, MAT_METAL);
  g.box(postX + 10, scaleY - 10, postZ - 3, postX + 16, scaleY - 8, postZ + 3, P.brassGold, MAT_METAL);

  // Four-way iron lantern arms high on central market standard + brass finial
  const lampArmY = GRADE + 76;
  g.box(postX - 12, lampArmY, postZ, postX + 12, lampArmY + 1, postZ, P.ironDark, MAT_METAL);
  g.box(postX, lampArmY, postZ - 12, postX, lampArmY + 1, postZ + 12, P.ironDark, MAT_METAL);
  addHangingLantern(g, panes, postX - 11, lampArmY, postZ, P);
  addHangingLantern(g, panes, postX + 11, lampArmY, postZ, P);
  addHangingLantern(g, panes, postX, lampArmY, postZ + 11, P);
  g.box(postX, postTopY + 1, postZ, postX, postTopY + 9, postZ, P.ironDark, MAT_METAL);
  g.box(postX - 2, postTopY + 4, postZ - 2, postX + 2, postTopY + 6, postZ + 2, P.brassGold, MAT_METAL);

  // Welcoming South Walkway Timber Entrance Arch (x = mid-18..mid+18, z = d+1, clear H = 2.75m)
  const archTopY = GRADE + WALK_H + 2; // 62
  for (const ax of [mid - WALK_HALF, mid + WALK_HALF]) {
    g.box(ax - 2, GRADE + 1, d - 1, ax + 2, GRADE + 7, d + 3, P.stoneTrim);
    g.box(ax - 1, GRADE + 8, d, ax + 1, archTopY + 4, d + 2, P.oakDark);
  }
  g.box(mid - WALK_HALF - 4, archTopY, d - 1, mid + WALK_HALF + 4, archTopY + 3, d + 3, P.oakDark);
  g.box(mid - WALK_HALF - 2, archTopY + 4, d, mid + WALK_HALF + 2, archTopY + 6, d + 2, P.oakLight);
  addKneeBrace(g, mid - WALK_HALF + 1, archTopY - 8, d + 1, mid - WALK_HALF + 9, archTopY, d + 1, P.oakMid);
  addKneeBrace(g, mid + WALK_HALF - 1, archTopY - 8, d + 1, mid + WALK_HALF - 9, archTopY, d + 1, P.oakMid);
  // Hanging night lanterns under South entrance arch & main stall corners
  addHangingLantern(g, panes, mid - 12, archTopY, d + 1, P);
  addHangingLantern(g, panes, mid + 12, archTopY, d + 1, P, -1);
  addHangingLantern(g, panes, nX0 + 8, nFrontTop, nZ1 + 2, P);
  addHangingLantern(g, panes, nX1 - 8, nFrontTop, nZ1 + 2, P);

  // =========================================================================
  // 6. COLORFUL STRIPED AWNING VALANCES & GUILD MARKET BANNERS (clothParts)
  // =========================================================================
  // Mounting rails along awning valance top edges so cloth pins rest solidly on support voxels
  g.box(nX0 + 8, nFrontTop, nZ1 + 5, nX0 + 48, nFrontTop + 1, nZ1 + 7, P.oakMid);
  g.box(nX1 - 48, nFrontTop, nZ1 + 5, nX1 - 8, nFrontTop + 1, nZ1 + 7, P.oakMid);
  g.box(mid - 6, archTopY + 1, d + 2, mid + 6, archTopY + 2, d + 4, P.ironDark, MAT_METAL);
  clothRaw.push(
    // North main stall scalloped front awning valances
    { gx: nX0 + 28, gy: nFrontTop - 4, gz: nZ1 + 6.5, size: [3.2, 0.52], tint: P.crimson, amplitude: 0.05, phase: 0.2 },
    { gx: nX1 - 28, gy: nFrontTop - 4, gz: nZ1 + 6.5, size: [3.2, 0.52], tint: P.cream, amplitude: 0.05, phase: 0.9 },
    // South-West stall cobalt awning valance (facing central walkway East & South)
    { gx: swX1 + 3.5, gy: swLowY - 4, gz: (swZ0 + swZ1) * 0.5, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [0.70, 0.50], tint: P.cobalt, amplitude: 0.05, phase: 1.4 },
    { gx: (swX0 + swX1) * 0.5, gy: swLowY + 3, gz: swZ1 + 4.5, size: [0.70, 0.50], tint: P.cobalt, amplitude: 0.05, phase: 2.0 },
    // South-East stall ochre awning valance (facing central walkway West & South)
    { gx: seX0 - 3.5, gy: seLowY - 4, gz: (seZ0 + seZ1) * 0.5, rot: [0, +(Math.PI * 0.5).toFixed(6), 0], size: [0.70, 0.50], tint: P.ochre, amplitude: 0.05, phase: 2.5 },
    { gx: (seX0 + seX1) * 0.5, gy: seLowY + 3, gz: seZ1 + 4.5, size: [0.70, 0.50], tint: P.forestGreen, amplitude: 0.05, phase: 3.1 },
    // Central market standard fluttering guild pennant & South arch welcome banner
    { gx: postX + 9, gy: postTopY - 4, gz: postZ, size: [0.70, 0.48], tint: P.crimson, pin: 'left', amplitude: 0.1, phase: 0.6 },
    { gx: mid, gy: archTopY - 3, gz: d + 3.5, size: [0.70, 0.55], tint: P.ochre, pin: 'top', amplitude: 0.06, phase: 1.8 },
  );

  // Mandatory root grid inspection hook
  ctx.inspectGrid?.(g, 'root');

  const occ = (() => {
    let minX = g.dimX;
    let minY = g.dimY;
    let minZ = g.dimZ;
    let maxX = -1;
    let maxY = -1;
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
      minY,
      minZ,
      maxX,
      maxY,
      maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();

  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const doorSouth = Object.freeze({
    x: lx(mid),
    z: lz(d),
    hx: +(WALK_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'market_cross_walkway_plaza',
        kind: 'territory_market_t1_plaza',
        floorId: 0,
        floorY: 0,
        ceiling: STORY_METERS,
        x: lx(mid),
        z: lz(zMid),
        hx: +((WALK_HALF * VS).toFixed(4)),
        hz: +(((d - c - 36) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([doorSouth]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'north_main_produce_stall',
        kind: 'territory_market_t1_stall',
        floorId: 0,
        floorY: 0,
        ceiling: STORY_METERS,
        x: lx(mid),
        z: lz((nZ0 + nZ1) * 0.5),
        hx: +(((nX1 - nX0) * 0.5 * VS).toFixed(4)),
        hz: +(((nZ1 - nZ0) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'southwest_textile_spice_stall',
        kind: 'territory_market_t1_stall',
        floorId: 0,
        floorY: 0,
        ceiling: +((swHighY - GRADE) * VS).toFixed(4),
        x: lx((swX0 + swX1) * 0.5),
        z: lz((swZ0 + swZ1) * 0.5),
        hx: +(((swX1 - swX0) * 0.5 * VS).toFixed(4)),
        hz: +(((swZ1 - swZ0) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'southeast_provisions_pottery_stall',
        kind: 'territory_market_t1_stall',
        floorId: 0,
        floorY: 0,
        ceiling: +((seHighY - GRADE) * VS).toFixed(4),
        x: lx((seX0 + seX1) * 0.5),
        z: lz((seZ0 + seZ1) * 0.5),
        hx: +(((seX1 - seX0) * 0.5 * VS).toFixed(4)),
        hz: +(((seZ1 - seZ0) * 0.5 * VS).toFixed(4)),
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([]),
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
        tint: p.tint ?? 0xffd27a,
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
        amplitude: cp.amplitude ?? 0.055,
        phase: cp.phase ?? +(idx * 0.63).toFixed(2),
      })
    )
  );

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: lx(mid), z: lz(nZ1 + 6), tag: 'north_stall_customer_browse_zone', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(swX1 + 8), z: lz((swZ0 + swZ1) * 0.5), tag: 'southwest_stall_browse_zone', reservedOnly: true }),
      Object.freeze({ floor: 0, x: lx(seX0 - 8), z: lz((seZ0 + seZ1) * 0.5), tag: 'southeast_stall_browse_zone', reservedOnly: true }),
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
  h.kineticParts = kineticParts;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'market_stalls_south_walkway',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.2 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'town_market_stalls',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'market_stalls_station',
      kind: 'station',
      domain: 'trade',
      socket: 'market_stalls_south_walkway',
      at: Object.freeze([0, 0, 3.2]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.44,6.38,8.32],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"market_cross_walkway_plaza","floorId":0,"floorY":0,"ceiling":3.2,"kind":"market_plaza","x":0,"z":0,"hx":3.8,"hz":3}],"connectors":[],"targets":[{"id":"target_market_stalls","kind":"trade","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"market_cross_walkway_plaza"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"market_cross_walkway_plaza","floorId":0,"floorY":0,"ceiling":3.2,"kind":"market_plaza","x":-1.7345,"z":0,"hx":2.0655,"hz":3},{"roomId":"market_cross_walkway_plaza_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":2.1905,"z":0,"hx":1.6095,"hz":3}],"connectors":[{"id":"door_alt_market_cross_walkway_plaza_alcove","kind":"doorway","from":"market_cross_walkway_plaza","to":"market_cross_walkway_plaza_alcove","points":[[-0.4952,0,0],[1.2248,0,0]]}],"targets":[{"id":"target_market_stalls","kind":"trade","at":[-1.7345,0,0]},{"id":"market_cross_walkway_plaza_alcove_target","kind":"room","at":[2.1905,0,0]}],"parts":[{"id":"finish_trim","roomId":"market_cross_walkway_plaza"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
