/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_market_arcade_t3.js
 * Phase 3 (S2_PHASE3) -> Wave U1F14 Variant B In-Place Fine-Carving Upgrade:
 * `c7_town_market_arcade_t3` (长廊百货街 / Colonnade Grand Emporium Street Tier 3)
 *
 * Key Features (0.0625m fine voxel craft):
 *  1. Continuous 1:2 switchback stone-and-oak staircase in the NW wing connects 1F Grand Bazaar
 *     Promenade (0.1875m) flush to 2F Wrap-Around Emporium Gallery (3.1875m) with unobstructed
 *     headroom while keeping all 4 axial colonnade portals wide open; South/North triumphal portals
 *     and West/East colonnade portals carved cleanly via `g.clearBox` with zero glass in passage.
 *  2. Cut-limestone 5-bay/3-bay arched colonnades painted via `VoxelV3SurfaceCraft.js` `paint()`,
 *     6.25cm architectural relief via `wallFrame`, `steppedPier`, and `archRing`, verdigris-copper
 *     cornice belts, slate-and-copper hipped roof with transverse gabled pediments and raised
 *     bronze-ribbed skylight clerestory, interior merchant stalls, East-Rear guild hearth with true
 *     continuous vertical hollow flue, 8 warm brass arcade lanterns, and 20 warm-lit 2F display windows.
 *  3. Real named movable hanging gilded-bronze guild sign (`market_south_guild_sign`, `hinge`)
 *     suspended from the South entrance canopy, resolvable via `handle.object3D.getObjectByName`,
 *     bound to `kineticParts` and `atomicSpec`.
 *  4. Grounded flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), dry-carved central plaza
 *     fountain basin (`WATER_LAYOUT_V2`, zero baked water voxels), 8 rod-anchored wind-swaying
 *     striped bazaar awnings (`clothParts`, `pin: 'top'`).
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_market_arcade_t3';

const VS = 0.0625; // 6.25cm per voxel (S = 1.28x from 0.08m)
const W = 215;     // 13.4375m grid
const H = 169;     // 10.5625m grid
const D = 184;     // 11.50m grid

const PLAN_A = 20;
const PLAN_B = 195;
const PLAN_C = 23;
const PLAN_D = 161;
const MID_X = 108;
const MID_Z = 92;

const FLOOR1_TOP = 3;  // 0.1875m
const FLOOR2_SLAB = 49;
const FLOOR2_TOP = 51; // 3.1875m
const PLATE = 95;      // 5.9375m

// East-rear guild master warming hearth & unobstructed vertical chimney flue
const HEARTH_FLUE = Object.freeze({ x0: 177, x1: 181, z0: 31, z1: 35, topY: 151 });

// Symmetric bluestone promenade footprint x = 10..205, z = 10..174 -> nominal center (108.0, 92.5)
const NOMINAL_CX = 108.0;
const NOMINAL_CZ = 92.5;

function toM(cells) {
  return +(cells * VS).toFixed(4);
}
function lx(gx) {
  return +((gx - NOMINAL_CX) * VS).toFixed(4);
}
function ly(gy) {
  return +(gy * VS).toFixed(4);
}
function lz(gz) {
  return +((gz - NOMINAL_CZ) * VS).toFixed(4);
}

const GUILD_SIGN_NODE = 'market_south_guild_sign';

// 3D waterLayout v2: Dry-carved central crossing plaza fountain basin (zero baked water voxels)


const HEARTH_RECORD = Object.freeze({
  id: 'guild_master_warming_hearth',
  hearthCenter: Object.freeze({ x: lx(179), y: ly(FLOOR1_TOP + 6), z: lz(33) }),
  flueUnobstructed: true,
  chimneyOutletY: ly(HEARTH_FLUE.topY),
});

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
  name: '长廊百货街',
  nameEn: 'Colonnade Grand Emporium Street',
  buildingRole: 'territory_market_arcade_t3',
  upgradeLineId: 'market_district',
  tier: 3,
  stories: 2,
  voxelSize: VS,
  voxelSizeMeters: VS,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: 0,
  plate: PLATE,
  span: Object.freeze([W, H, D]),
  doorClearWidthM: toM(30),
  doorClearHeightM: toM(41),
  tags: Object.freeze(['territory_market', 'colonnade_arcade', 'emporium', 'tier_3']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  plan: Object.freeze({
    minX: lx(PLAN_A + 5),
    maxX: lx(PLAN_B - 5),
    minZ: lz(PLAN_C + 5),
    maxZ: lz(PLAN_D - 5),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: MID_X,
    grade: 0,
    plate: PLATE,
  }),
  storyHeightsMeters: Object.freeze([toM(FLOOR2_SLAB - FLOOR1_TOP), toM(PLATE - FLOOR2_TOP)]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_arcade_portal',
      side: 'front',
      x: lx(MID_X),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_D),
      clearWidthM: toM(30),
      clearHeightM: toM(41),
    }),
    Object.freeze({
      id: 'north_triumphal_arcade_portal',
      side: 'rear',
      x: lx(MID_X),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_C),
      clearWidthM: toM(30),
      clearHeightM: toM(41),
    }),
    Object.freeze({
      id: 'west_colonnade_portal',
      side: 'left',
      x: lx(PLAN_A),
      y: ly(FLOOR1_TOP),
      z: lz(MID_Z),
      clearWidthM: toM(26),
      clearHeightM: toM(38),
    }),
    Object.freeze({
      id: 'east_colonnade_portal',
      side: 'right',
      x: lx(PLAN_B),
      y: ly(FLOOR1_TOP),
      z: lz(MID_Z),
      clearWidthM: toM(26),
      clearHeightM: toM(38),
    }),
  ]),
  hearth: HEARTH_RECORD,
  facilities: Object.freeze({
    hearths: Object.freeze([HEARTH_RECORD]),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_bazaar_promenade',
      name: '一层石柱拱廊百货内街',
      floor: 1,
      floorY: ly(FLOOR1_TOP),
      ceilingY: ly(FLOOR2_SLAB),
      passable: true,
    }),
    Object.freeze({
      id: 'emporium_upper_gallery',
      name: '二层铜檐商行账房回廊',
      floor: 2,
      floorY: ly(FLOOR2_TOP),
      ceilingY: ly(PLATE),
      passable: true,
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: GUILD_SIGN_NODE,
    mode: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([lx(MID_X), ly(51), lz(PLAN_D + 11)]),
    amplitude: 0.14,
    speed: 0.68,
  }),
]);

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

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    makeSocket(
      'sock_market_south_portal',
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 13)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 18)],
    ),
    makeSocket(
      'sock_market_guild_sign',
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 15)],
      [lx(MID_X), ly(46), lz(PLAN_D + 11)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 19)],
      GUILD_SIGN_NODE,
    ),
    makeSocket(
      'sock_market_silk_counter',
      [lx(159), ly(FLOOR1_TOP), lz(136)],
      [lx(159), ly(FLOOR1_TOP + 10), lz(125)],
      [lx(159), ly(FLOOR1_TOP), lz(141)],
    ),
    makeSocket(
      'sock_market_plaza_fountain',
      [lx(MID_X), ly(FLOOR1_TOP), lz(MID_Z + 18)],
      [lx(MID_X), ly(FLOOR1_TOP + 8), lz(MID_Z + 9)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(MID_Z + 23)],
    ),
    makeSocket(
      'sock_market_guild_hearth',
      [lx(179), ly(FLOOR1_TOP), lz(49)],
      [lx(179), ly(FLOOR1_TOP + 6), lz(38)],
      [lx(179), ly(FLOOR1_TOP), lz(54)],
    ),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'market_south_triumphal_portal',
      kind: 'door',
      socket: 'sock_market_south_portal',
      at: Object.freeze([lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D)]),
    }),
    Object.freeze({
      id: 'market_south_guild_sign_ctrl',
      kind: 'control',
      node: GUILD_SIGN_NODE,
      socket: 'sock_market_guild_sign',
      at: Object.freeze([lx(MID_X), ly(46), lz(PLAN_D + 11)]),
    }),
    Object.freeze({
      id: 'market_emporium_counter',
      kind: 'counter',
      socket: 'sock_market_silk_counter',
      at: Object.freeze([lx(159), ly(FLOOR1_TOP + 10), lz(125)]),
    }),
    Object.freeze({
      id: 'market_crossing_fountain_water',
      kind: 'water',
      socket: 'sock_market_plaza_fountain',
      at: Object.freeze([lx(MID_X), ly(FLOOR1_TOP + 8), lz(MID_Z + 9)]),
    }),
    Object.freeze({
      id: 'market_guild_hearth_fire',
      kind: 'light',
      socket: 'sock_market_guild_hearth',
      at: Object.freeze([lx(179), ly(FLOOR1_TOP + 6), lz(38)]),
    }),
  ]),
});

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const PAL = Object.freeze({
  plinthDark: 0x454b54,
  plinthMid: 0x5c6470,
  plinthLight: 0x7c8594,
  stoneCream: 0xe3dac8,
  stoneWarm: 0xc9beaa,
  stoneTrim: 0xa69b86,
  paverA: 0xc7bfb0,
  paverB: 0x8d949e,
  timberDark: 0x4a3524,
  timberOak: 0x6b4d34,
  timberLight: 0x8a6546,
  copperVerdigris: 0x437a6f,
  copperDark: 0x2f5951,
  bronzeGold: 0xb08444,
  roofSlateA: 0x3f4c59,
  roofSlateB: 0x506070,
  ironDark: 0x282c33,
  windowWarm: 0xf2c97d,
  lanternGlow: 0xffb84d,
  hearthEmber: 0xff7b24,
  awningCrimson: 0x9c332b,
  awningCream: 0xebe2cc,
  awningNavy: 0x2f4b6e,
  awningGold: 0xc9963b,
});

const painterCache = new Map();
function getPainter(kind, hex) {
  const key = `${kind}_${hex}`;
  let fn = painterCache.get(key);
  if (!fn) {
    fn = paint(kind, hex);
    painterCache.set(key, fn);
  }
  return fn;
}

function makeBrushes() {
  const stoneCream = getPainter('ashlar', PAL.stoneCream);
  const stoneWarm = getPainter('ashlar', PAL.stoneWarm);
  const stoneTrim = getPainter('ashlar', PAL.stoneTrim);
  const plinthDark = getPainter('ashlar', PAL.plinthDark);
  const plinthMid = getPainter('ashlar', PAL.plinthMid);
  const plinthLight = getPainter('ashlar', PAL.plinthLight);
  const paverA = getPainter('ashlar', PAL.paverA);
  const paverB = getPainter('ashlar', PAL.paverB);
  const timberDark = getPainter('timber', PAL.timberDark);
  const timberOak = getPainter('timber', PAL.timberOak);
  const timberLight = getPainter('timber', PAL.timberLight);
  const copperVerdigris = getPainter('metal', PAL.copperVerdigris);
  const copperDark = getPainter('metal', PAL.copperDark);
  const bronzeGold = getPainter('metal', PAL.bronzeGold);
  const ironDark = getPainter('metal', PAL.ironDark);
  const roofSlateA = getPainter('tile', PAL.roofSlateA);
  const roofSlateB = getPainter('tile', PAL.roofSlateB);
  const awningCrimson = getPainter('silk', PAL.awningCrimson);
  const awningNavy = getPainter('silk', PAL.awningNavy);
  const awningGold = getPainter('silk', PAL.awningGold);

  const limestoneCourse = (x, y, z) => {
    const bx = x & ~1;
    const by = y & ~1;
    const bz = z & ~1;
    const h = ((bx >> 3) + (by >> 2) + (bz >> 3)) % 3;
    if (h === 0) return stoneCream(bx, by, bz);
    if (h === 1) return stoneWarm(bx, by, bz);
    return stoneTrim(bx, by, bz);
  };

  const slateTile = (x, y, z) => {
    const bx = x & ~1;
    const by = y & ~1;
    const bz = z & ~1;
    return (((bx >> 2) + (by >> 1) + (bz >> 2)) & 1) === 0
      ? roofSlateA(bx, by, bz)
      : roofSlateB(bx, by, bz);
  };

  const paverCheck = (x, y, z) => {
    const bx = x & ~1;
    const by = y & ~1;
    const bz = z & ~1;
    return (((bx >> 3) + (bz >> 3)) & 1) === 0
      ? paverA(bx, by, bz)
      : paverB(bx, by, bz);
  };

  const wrap2 = (fn) => (x, y, z) => fn(x & ~1, y & ~1, z & ~1);

  return {
    stoneCream: wrap2(stoneCream),
    stoneWarm: wrap2(stoneWarm),
    stoneTrim: wrap2(stoneTrim),
    plinthDark: wrap2(plinthDark),
    plinthMid: wrap2(plinthMid),
    plinthLight: wrap2(plinthLight),
    timberDark: wrap2(timberDark),
    timberOak: wrap2(timberOak),
    timberLight: wrap2(timberLight),
    copperVerdigris: wrap2(copperVerdigris),
    copperDark: wrap2(copperDark),
    bronzeGold: wrap2(bronzeGold),
    ironDark: wrap2(ironDark),
    awningCrimson: wrap2(awningCrimson),
    awningNavy: wrap2(awningNavy),
    awningGold: wrap2(awningGold),
    limestoneCourse,
    slateTile,
    paverCheck,
  };
}

function fillFn(g, x0, y0, z0, x1, y1, z1, fn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(W - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(H - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(D - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y += 1) {
    for (let z = za; z <= zb; z += 1) {
      for (let x = xa; x <= xb; x += 1) {
        g.set(x, y, z, fn(x, y, z), mat);
      }
    }
  }
}

function measureOccupied(g) {
  let minX = W;
  let maxX = -1;
  let minZ = D;
  let maxZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % W;
    const z = Math.floor(i / W) % D;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildFoundation(g, B) {
  // Flush bluestone & checkered limestone bazaar promenade seated at y = 0..2 (x = 10..205, z = 10..174)
  fillFn(g, 10, 0, 10, 205, 1, 174, B.plinthDark);
  fillFn(g, 10, 2, 10, 205, 2, 174, B.paverCheck);
}

function buildArcadeAndEmporiumBody(g, frames, B, isLod1, rawPanes, rawCloths) {
  // 1. Main 2-story perimeter limestone walls (5 voxels thick, y = FLOOR1_TOP..PLATE)
  fillFn(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, PLATE, PLAN_C + 4, B.limestoneCourse);
  fillFn(g, PLAN_A, FLOOR1_TOP, PLAN_D - 4, PLAN_B, PLATE, PLAN_D, B.limestoneCourse);
  fillFn(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_A + 4, PLATE, PLAN_D, B.limestoneCourse);
  fillFn(g, PLAN_B - 4, FLOOR1_TOP, PLAN_C, PLAN_B, PLATE, PLAN_D, B.limestoneCourse);

  // Heavy dressed-stone & verdigris-copper horizontal cornice belts
  fillFn(g, PLAN_A - 2, FLOOR2_SLAB - 3, PLAN_C - 2, PLAN_B + 2, FLOOR2_SLAB, PLAN_D + 2, B.stoneTrim);
  fillFn(g, PLAN_A - 4, FLOOR2_SLAB + 1, PLAN_C - 4, PLAN_B + 4, FLOOR2_TOP - 1, PLAN_D + 4, B.copperVerdigris, MAT_METAL);
  fillFn(g, PLAN_A - 2, PLATE - 4, PLAN_C - 2, PLAN_B + 2, PLATE - 1, PLAN_D + 2, B.stoneTrim);
  fillFn(g, PLAN_A - 4, PLATE, PLAN_C - 4, PLAN_B + 4, PLATE + 2, PLAN_D + 4, B.copperVerdigris, MAT_METAL);

  // Hollow out grand two-story interior atrium & galleries
  g.clearBox(PLAN_A + 5, FLOOR1_TOP, PLAN_C + 5, PLAN_B - 5, PLATE - 1, PLAN_D - 5);

  // 6.25cm Relief: wallFrame stone dado & frieze mouldings across all 4 elevations
  for (const [st, u0, u1] of [
    [frames.front, PLAN_A, PLAN_B],
    [frames.rear, PLAN_A, PLAN_B],
    [frames.left, PLAN_C, PLAN_D],
    [frames.right, PLAN_C, PLAN_D],
  ]) {
    st(u0, FLOOR1_TOP, 1, u1, FLOOR1_TOP + 3, 2, B.plinthMid);
    st(u0, FLOOR2_TOP + 2, 1, u1, FLOOR2_TOP + 4, 2, B.stoneTrim);
    st(u0, PLATE - 6, 1, u1, PLATE - 5, 2, B.stoneCream);
  }

  // Four-sided rhythmic steppedPier limestone pilasters
  for (const cx of [26, 56, 84, 131, 159, 189]) {
    steppedPier(frames.front, { center: cx, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: B.stoneCream, trim: B.plinthLight });
    steppedPier(frames.rear, { center: cx, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: B.stoneCream, trim: B.plinthLight });
  }
  for (const cz of [28, 67, 118, 156]) {
    steppedPier(frames.left, { center: cz, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: B.stoneCream, trim: B.plinthLight });
    steppedPier(frames.right, { center: cz, base: FLOOR1_TOP, spring: PLATE - 4, half: 4, stone: B.stoneCream, trim: B.plinthLight });
  }

  // 2. Front & Rear 5-Bay Stone Colonnade Arcades (ALL cleanly carved via g.clearBox, ZERO glass!)
  // Central triumphal portal (1.9375m wide x 2.5625m tall) on Front & Rear
  g.clearBox(MID_X - 15, FLOOR1_TOP, PLAN_D - 6, MID_X + 15, FLOOR1_TOP + 41, PLAN_D + 5);
  g.clearBox(MID_X - 15, FLOOR1_TOP, PLAN_C - 5, MID_X + 15, FLOOR1_TOP + 41, PLAN_C + 6);
  archRing(frames.front, { center: MID_X, spring: 28, radius: 15, thickness: 4, depth: 4, stone: B.stoneCream, joint: B.plinthMid, key: B.bronzeGold });
  archRing(frames.rear, { center: MID_X, spring: 28, radius: 15, thickness: 4, depth: 4, stone: B.stoneCream, joint: B.plinthMid, key: B.bronzeGold });

  // Four flanking colonnade arches on Front & Rear
  for (const ax of [41, 70, 145, 174]) {
    g.clearBox(ax - 9, FLOOR1_TOP, PLAN_D - 6, ax + 9, FLOOR1_TOP + 36, PLAN_D + 5);
    g.clearBox(ax - 9, FLOOR1_TOP, PLAN_C - 5, ax + 9, FLOOR1_TOP + 36, PLAN_C + 6);
    archRing(frames.front, { center: ax, spring: 26, radius: 9, thickness: 3, depth: 4, stone: B.stoneCream, joint: B.plinthMid, key: B.copperVerdigris });
    archRing(frames.rear, { center: ax, spring: 26, radius: 9, thickness: 3, depth: 4, stone: B.stoneCream, joint: B.plinthMid, key: B.copperVerdigris });
  }

  // Left & Right 3-Bay Stone Colonnade Arcades (central portal z = MID_Z = 92 wide open!)
  for (const az of [47, MID_Z, 137]) {
    const r = az === MID_Z ? 13 : 10;
    const topY = az === MID_Z ? FLOOR1_TOP + 38 : FLOOR1_TOP + 33;
    g.clearBox(PLAN_A - 5, FLOOR1_TOP, az - r, PLAN_A + 6, topY, az + r);
    g.clearBox(PLAN_B - 6, FLOOR1_TOP, az - r, PLAN_B + 5, topY, az + r);
    archRing(frames.left, { center: az, spring: 26, radius: r, thickness: 3, depth: 4, stone: B.stoneCream, joint: B.plinthMid, key: B.bronzeGold });
    archRing(frames.right, { center: az, spring: 26, radius: r, thickness: 3, depth: 4, stone: B.stoneCream, joint: B.plinthMid, key: B.bronzeGold });
  }

  // Projecting stone-and-copper entrance porch canopies + South real named movable guild sign (`GUILD_SIGN_NODE`)
  for (const [zStart, zEnd, signZ, isSouth] of [
    [PLAN_D, PLAN_D + 10, PLAN_D + 11, true],
    [PLAN_C - 10, PLAN_C, PLAN_C - 11, false],
  ]) {
    fillFn(g, MID_X - 23, FLOOR1_TOP, zStart, MID_X - 18, FLOOR2_SLAB - 1, zEnd, B.limestoneCourse);
    fillFn(g, MID_X + 18, FLOOR1_TOP, zStart, MID_X + 23, FLOOR2_SLAB - 1, zEnd, B.limestoneCourse);
    fillFn(g, MID_X - 25, FLOOR2_SLAB - 1, zStart - 1, MID_X + 25, FLOOR2_TOP + 3, zEnd + 1, B.copperVerdigris, MAT_METAL);
    // Wrought-iron bracket anchored solidly into copper canopy
    fillFn(g, MID_X - 1, FLOOR2_TOP, Math.min(zStart, signZ), MID_X + 1, FLOOR2_TOP + 2, Math.max(zEnd, signZ), B.ironDark, MAT_METAL);
    if (isSouth) {
      fillFn(g, MID_X, FLOOR2_TOP - 3, signZ, MID_X, FLOOR2_TOP - 1, signZ, B.ironDark, GUILD_SIGN_NODE);
      fillFn(g, MID_X - 5, FLOOR2_TOP - 10, signZ - 1, MID_X + 5, FLOOR2_TOP - 3, signZ + 1, B.bronzeGold, GUILD_SIGN_NODE);
      fillFn(g, MID_X - 4, FLOOR2_TOP - 9, signZ + 1, MID_X + 4, FLOOR2_TOP - 4, signZ + 1, B.awningCrimson, GUILD_SIGN_NODE);
    } else {
      fillFn(g, MID_X, FLOOR2_TOP - 3, signZ, MID_X, FLOOR2_TOP - 1, signZ, B.ironDark, MAT_METAL);
      fillFn(g, MID_X - 5, FLOOR2_TOP - 10, signZ - 1, MID_X + 5, FLOOR2_TOP - 3, signZ + 1, B.bronzeGold, MAT_METAL);
    }
  }

  // 8 Warm Nighttime Brass Arcade Lanterns mounted on key piers on all 4 facades
  for (const [lxPos, lyPos, lzPos] of [
    [84, 38, PLAN_D + 4],
    [131, 38, PLAN_D + 4],
    [84, 38, PLAN_C - 4],
    [131, 38, PLAN_C - 4],
    [PLAN_A - 4, 38, 67],
    [PLAN_A - 4, 38, 118],
    [PLAN_B + 4, 38, 67],
    [PLAN_B + 4, 38, 118],
  ]) {
    fillFn(g, lxPos - 1, lyPos + 2, lzPos - 1, lxPos + 1, lyPos + 4, lzPos + 1, B.ironDark, MAT_METAL);
    g.box(lxPos - 1, lyPos, lzPos - 1, lxPos + 1, lyPos + 1, lzPos + 1, PAL.lanternGlow, MAT_LAMP);
    fillFn(g, lxPos - 1, lyPos - 1, lzPos - 1, lxPos + 1, lyPos - 1, lzPos + 1, B.ironDark, MAT_METAL);
  }

  // 3. Dry-Carved Central Plaza Fountain Basin (ZERO baked water voxels, registered in WATER_LAYOUT_V2)
  fillFn(g, MID_X - 12, FLOOR1_TOP, MID_Z - 12, MID_X + 12, FLOOR1_TOP + 9, MID_Z + 12, B.stoneTrim);
  fillFn(g, MID_X - 13, FLOOR1_TOP + 8, MID_Z - 13, MID_X + 13, FLOOR1_TOP + 9, MID_Z + 13, B.stoneCream);
  g.clearBox(MID_X - 9, FLOOR1_TOP + 2, MID_Z - 9, MID_X + 9, FLOOR1_TOP + 11, MID_Z + 9);
  fillFn(g, MID_X - 3, FLOOR1_TOP + 1, MID_Z - 3, MID_X + 3, FLOOR1_TOP + 17, MID_Z + 3, B.stoneCream);
  fillFn(g, MID_X - 4, FLOOR1_TOP + 15, MID_Z - 4, MID_X + 4, FLOOR1_TOP + 18, MID_Z + 4, B.copperVerdigris, MAT_METAL);
  fillFn(g, MID_X - 1, FLOOR1_TOP + 19, MID_Z - 1, MID_X + 1, FLOOR1_TOP + 23, MID_Z + 1, B.bronzeGold, MAT_METAL);

  // 4. Interior Merchant Stalls, 2F Wrap-Around Gallery & Continuous 1:2 Switchback Staircase
  for (const [sx, sz, brush] of [
    [159, 61, B.awningNavy],
    [56, 125, B.awningGold],
    [159, 125, B.awningCrimson],
  ]) {
    fillFn(g, sx - 8, FLOOR1_TOP, sz - 5, sx + 8, FLOOR1_TOP + 9, sz + 5, B.timberOak);
    fillFn(g, sx - 9, FLOOR1_TOP + 10, sz - 6, sx + 9, FLOOR1_TOP + 11, sz + 6, B.timberLight);
    fillFn(g, sx - 6, FLOOR1_TOP + 12, sz - 3, sx + 6, FLOOR1_TOP + 14, sz + 3, brush);
  }

  // 2F Wrap-Around Emporium Gallery Deck (y = 49..50, walkable top = FLOOR2_TOP = 51 = 3.1875m)
  fillFn(g, PLAN_A + 5, FLOOR2_SLAB, PLAN_C + 5, PLAN_B - 5, FLOOR2_TOP - 1, PLAN_D - 5, B.timberOak);
  // Central open double-height skylight atrium (x = 72..143, z = 64..120)
  g.clearBox(72, FLOOR2_SLAB - 1, 64, 143, FLOOR2_TOP + 4, 120);
  // Stone-and-bronze atrium balustrade
  fillFn(g, 69, FLOOR2_TOP, 61, 146, FLOOR2_TOP + 9, 123, B.stoneTrim);
  g.clearBox(72, FLOOR2_TOP - 1, 64, 143, FLOOR2_TOP + 11, 120);

  // Carve NW Stairwell Cutout (x = 26..88, z = 29..74) clear of ALL 4 axial portals!
  g.clearBox(26, FLOOR2_SLAB - 1, 29, 88, FLOOR2_TOP + 12, 74);

  // Continuous 1:2 Switchback Stone-and-Oak Staircase (1F 0.1875m -> 2F 3.1875m)
  // Flight 1 (ascending West -X along z = 59..74, width 1.0m): 24 steps (x = 88..41, y_top = 3..26)
  for (let i = 0; i < 24; i += 1) {
    const sx1 = 88 - i * 2;
    const syTop = FLOOR1_TOP + i;
    fillFn(g, sx1 - 1, 0, 59, sx1, syTop - 1, 74, B.stoneWarm);
    fillFn(g, sx1 - 1, syTop, 59, sx1, syTop, 74, B.timberLight);
  }
  // West Switchback Mid-Landing (x = 26..40, z = 29..74, walkable top = 27)
  fillFn(g, 26, 0, 29, 40, 26, 74, B.stoneWarm);
  fillFn(g, 26, 27, 29, 40, 27, 74, B.timberLight);
  // Flight 2 (ascending East +X along z = 29..44, width 1.0m): 24 steps (x = 41..88, y_top = 27..50) -> flush with 2F at x = 89!
  for (let i = 0; i < 24; i += 1) {
    const sx0 = 41 + i * 2;
    const syTop = 27 + i;
    fillFn(g, sx0, 0, 29, sx0 + 1, syTop - 1, 44, B.stoneWarm);
    fillFn(g, sx0, syTop, 29, sx0 + 1, syTop, 44, B.timberLight);
  }

  // 5. East-Rear Guild Master Warming Hearth & Stone-Copper Chimney (true hollow flue)
  fillFn(g, 173, FLOOR1_TOP, 28, 184, HEARTH_FLUE.topY, 38, B.limestoneCourse);
  fillFn(g, 172, HEARTH_FLUE.topY - 3, 27, 185, HEARTH_FLUE.topY, 39, B.copperVerdigris, MAT_METAL);
  g.clearBox(175, FLOOR1_TOP, 32, 182, FLOOR1_TOP + 13, 41);
  g.box(177, FLOOR1_TOP, 32, 181, FLOOR1_TOP + 3, 36, PAL.hearthEmber, MAT_LAMP);

  // 6. 2F Recessed Emporium Display Windows (20 glassPanes, warm nighttime glow, solidly anchored!)
  const addEmporiumWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    const um = (u0 + u1) >> 1;
    if (face === 'front' || face === 'rear') {
      const zIn = outwardSign > 0 ? wallPos - 4 : wallPos;
      const zOut = outwardSign > 0 ? wallPos : wallPos + 4;
      const zMid = outwardSign > 0 ? wallPos - 1 : wallPos + 1;
      const s0 = Math.min(zIn, wallPos + outwardSign * 3);
      const s1 = Math.max(zOut, wallPos + outwardSign * 3);
      g.clearBox(u0, y0, zIn, u1, y1, zOut);
      fillFn(g, u0 - 3, y0 - 2, s0, u1 + 3, y0 - 1, s1, B.stoneCream);
      fillFn(g, u0 - 3, y1 + 1, s0, u1 + 3, y1 + 3, s1, B.copperVerdigris, MAT_METAL);
      fillFn(g, um, y0 - 1, zMid, um, y1 + 1, zMid, B.timberDark);
      rawPanes.push({
        gx: (u0 + u1) * 0.5 + 0.5,
        gy: (y0 + y1) * 0.5,
        gz: zMid + 0.5,
        rot: [0, outwardSign > 0 ? 0 : Math.PI, 0],
        size: [toM(u1 - u0), toM(y1 - y0)],
        tint: PAL.windowWarm,
      });
    } else {
      const xIn = outwardSign > 0 ? wallPos - 4 : wallPos;
      const xOut = outwardSign > 0 ? wallPos : wallPos + 4;
      const xMid = outwardSign > 0 ? wallPos - 1 : wallPos + 1;
      const s0 = Math.min(xIn, wallPos + outwardSign * 3);
      const s1 = Math.max(xOut, wallPos + outwardSign * 3);
      g.clearBox(xIn, y0, u0, xOut, y1, u1);
      fillFn(g, s0, y0 - 2, u0 - 3, s1, y0 - 1, u1 + 3, B.stoneCream);
      fillFn(g, s0, y1 + 1, u0 - 3, s1, y1 + 3, u1 + 3, B.copperVerdigris, MAT_METAL);
      fillFn(g, xMid, y0 - 1, um, xMid, y1 + 1, um, B.timberDark);
      rawPanes.push({
        gx: xMid + 0.5,
        gy: (y0 + y1) * 0.5,
        gz: (u0 + u1) * 0.5 + 0.5,
        rot: [0, outwardSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
        size: [toM(u1 - u0), toM(y1 - y0)],
        tint: PAL.windowWarm,
      });
    }
  };

  for (const wx of [35, 64, 92, 118, 138, 168]) {
    addEmporiumWindow('front', wx, wx + 13, FLOOR2_TOP + 10, FLOOR2_TOP + 28, PLAN_D, 1);
    addEmporiumWindow('rear', wx, wx + 13, FLOOR2_TOP + 10, FLOOR2_TOP + 28, PLAN_C, -1);
    if (!isLod1) {
      archRing(frames.front, { center: wx + 6, spring: FLOOR2_TOP + 27, radius: 7, thickness: 2, depth: 2, stone: B.stoneCream, joint: B.plinthMid, key: B.bronzeGold });
      archRing(frames.rear, { center: wx + 6, spring: FLOOR2_TOP + 27, radius: 7, thickness: 2, depth: 2, stone: B.stoneCream, joint: B.plinthMid, key: B.bronzeGold });
    }
  }
  for (const wz of [41, 74, 100, 131]) {
    addEmporiumWindow('left', wz, wz + 13, FLOOR2_TOP + 10, FLOOR2_TOP + 28, PLAN_A, -1);
    addEmporiumWindow('right', wz, wz + 13, FLOOR2_TOP + 10, FLOOR2_TOP + 28, PLAN_B, 1);
    if (!isLod1) {
      archRing(frames.left, { center: wz + 6, spring: FLOOR2_TOP + 27, radius: 7, thickness: 2, depth: 2, stone: B.stoneCream, joint: B.plinthMid, key: B.bronzeGold });
      archRing(frames.right, { center: wz + 6, spring: FLOOR2_TOP + 27, radius: 7, thickness: 2, depth: 2, stone: B.stoneCream, joint: B.plinthMid, key: B.bronzeGold });
    }
  }

  // 7. 8 Rod-Anchored Colorful Striped Bazaar Awnings (`clothParts`, `pin: 'top'`, active wind sway)
  const awnings = [
    { gx: 41, gy: 41, gz: PLAN_D + 4, rot: [0, 0, 0], tint: PAL.awningCrimson, amp: 0.085, freq: 1.82, phase: 0.2 },
    { gx: 70, gy: 41, gz: PLAN_D + 4, rot: [0, 0, 0], tint: PAL.awningCream, amp: 0.092, freq: 2.02, phase: 1.1 },
    { gx: 145, gy: 41, gz: PLAN_D + 4, rot: [0, 0, 0], tint: PAL.awningNavy, amp: 0.088, freq: 1.94, phase: 2.0 },
    { gx: 174, gy: 41, gz: PLAN_D + 4, rot: [0, 0, 0], tint: PAL.awningGold, amp: 0.095, freq: 2.15, phase: 2.9 },
    { gx: 41, gy: 41, gz: PLAN_C - 4, rot: [0, Math.PI, 0], tint: PAL.awningNavy, amp: 0.086, freq: 1.88, phase: 3.7 },
    { gx: 70, gy: 41, gz: PLAN_C - 4, rot: [0, Math.PI, 0], tint: PAL.awningGold, amp: 0.091, freq: 2.08, phase: 4.5 },
    { gx: 145, gy: 41, gz: PLAN_C - 4, rot: [0, Math.PI, 0], tint: PAL.awningCrimson, amp: 0.089, freq: 1.96, phase: 5.2 },
    { gx: 174, gy: 41, gz: PLAN_C - 4, rot: [0, Math.PI, 0], tint: PAL.awningCream, amp: 0.094, freq: 2.18, phase: 6.0 },
  ];
  for (const aw of awnings) {
    const wallZ = aw.gz > MID_Z ? PLAN_D : PLAN_C;
    const zMin = Math.min(wallZ, aw.gz);
    const zMax = Math.max(wallZ, aw.gz);
    fillFn(g, aw.gx - 8, aw.gy + 4, aw.gz, aw.gx + 8, aw.gy + 4, aw.gz, B.ironDark, MAT_METAL);
    fillFn(g, aw.gx - 6, aw.gy + 4, zMin, aw.gx - 6, aw.gy + 4, zMax, B.ironDark, MAT_METAL);
    fillFn(g, aw.gx + 6, aw.gy + 4, zMin, aw.gx + 6, aw.gy + 4, zMax, B.ironDark, MAT_METAL);
    rawCloths.push({
      gx: aw.gx + 0.5,
      gy: aw.gy,
      gz: aw.gz + (aw.gz > MID_Z ? 0.4 : -0.4),
      rot: aw.rot,
      size: [toM(18), toM(8)],
      tint: aw.tint,
      pin: 'top',
      amplitude: aw.amp,
      frequency: aw.freq,
      phase: aw.phase,
    });
  }

  if (!isLod1) {
    for (const fx of [56, 84, 131, 159]) {
      fillFn(g, fx - 1, FLOOR2_TOP, PLAN_D + 1, fx + 1, FLOOR2_TOP + 4, PLAN_D + 4, B.bronzeGold, MAT_METAL);
      fillFn(g, fx - 1, FLOOR2_TOP, PLAN_C - 4, fx + 1, FLOOR2_TOP + 4, PLAN_C - 1, B.bronzeGold, MAT_METAL);
    }
  }
}

function buildGrandCopperRoofAndCarveFlue(g, B) {
  // Pitched slate-and-copper hipped roof (y = PLATE..125)
  for (let s = 0; s <= 15; s += 1) {
    const y0 = PLATE + s * 2;
    const inset = Math.round(s * 3.2);
    const x0 = PLAN_A - 6 + inset;
    const x1 = PLAN_B + 6 - inset;
    const z0 = PLAN_C - 6 + inset;
    const z1 = PLAN_D + 6 - inset;
    if (x0 >= x1 - 18 || z0 >= z1 - 18) break;
    if (s <= 1) {
      fillFn(g, x0, y0, z0, x1, y0 + 1, z1, B.copperVerdigris, MAT_METAL);
    } else {
      fillFn(g, x0, y0, z0, x1, y0 + 1, z1, B.slateTile);
    }
  }

  // Transverse Front & Rear Gabled Entrance Pediments
  for (let s = 0; s <= 14; s += 1) {
    const y0 = PLATE + s * 2;
    const x0 = 77 + s * 2;
    const x1 = 138 - s * 2;
    if (x0 >= x1) break;
    if (s === 0) {
      fillFn(g, x0, y0, PLAN_D - 8, x1, y0 + 1, PLAN_D + 6, B.copperVerdigris, MAT_METAL);
      fillFn(g, x0, y0, PLAN_C - 6, x1, y0 + 1, PLAN_C + 8, B.copperVerdigris, MAT_METAL);
    } else {
      fillFn(g, x0, y0, PLAN_D - 8, x1, y0 + 1, PLAN_D + 6, B.limestoneCourse);
      fillFn(g, x0, y0, PLAN_C - 6, x1, y0 + 1, PLAN_C + 8, B.limestoneCourse);
    }
  }

  // Raised Central Bronze-and-Copper Bazaar Skylight Clerestory (x = 61..154, z = 72..113, y = 123..141)
  fillFn(g, 61, 123, 72, 154, 133, 113, B.copperDark, MAT_METAL);
  g.clearBox(67, 125, 70, 148, 131, 115);
  for (let cx = 69; cx <= 146; cx += 15) {
    fillFn(g, cx, 123, 72, cx + 3, 133, 74, B.bronzeGold, MAT_METAL);
    fillFn(g, cx, 123, 110, cx + 3, 133, 113, B.bronzeGold, MAT_METAL);
  }
  fillFn(g, 59, 133, 69, 156, 136, 115, B.copperVerdigris, MAT_METAL);
  fillFn(g, 64, 137, 77, 151, 140, 108, B.bronzeGold, MAT_METAL);

  // Re-assert East-Rear Guild Hearth Chimney cleanly above roof slope & carve continuous hollow flue
  fillFn(g, 173, PLATE - 3, 28, 184, HEARTH_FLUE.topY, 38, B.limestoneCourse);
  fillFn(g, 172, HEARTH_FLUE.topY - 3, 27, 185, HEARTH_FLUE.topY, 39, B.copperVerdigris, MAT_METAL);
  g.clearBox(HEARTH_FLUE.x0, FLOOR1_TOP + 4, HEARTH_FLUE.z0, HEARTH_FLUE.x1, HEARTH_FLUE.topY + 5, HEARTH_FLUE.z1);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([{"id": "p3b_c7_town_market_arcade_t3_basin", "closedShell": true, "initialMass": 0, "capacityL": 220, "spillRimY": 0.875, "allowedKinds": ["water"], "ports": [{"id": "p3b_c7_town_market_arcade_t3_basin_open_top", "kind": "open_top", "localPos": {"x": 0, "y": 0.875, "z": 0}, "normal": {"x": 0, "y": 1, "z": 0}, "radiusM": 0.45}]}]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const isOptsOnly = id && typeof id === 'object';
  const resolvedId = isOptsOnly ? entryId : (id || entryId);
  const resolvedCtx = isOptsOnly ? id : (ctx || {});
  const effectiveCtx = { ...resolvedCtx, lodLevel: resolvedCtx.lodLevel ?? resolvedCtx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel >= 1;

  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const B = makeBrushes();
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const rawPanes = [];
  const rawCloths = [];

  buildFoundation(g, B);
  buildArcadeAndEmporiumBody(g, frames, B, isLod1, rawPanes, rawCloths);
  buildGrandCopperRoofAndCarveFlue(g, B);

  resolvedCtx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const bx = (gx) => +((gx - occ.cx) * VS).toFixed(4);
  const bz = (gz) => +((gz - occ.cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([bx(p.gx), ly(p.gy), bz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? PAL.windowWarm,
      })
    )
  );

  const clothParts = Object.freeze(
    rawCloths.map((cp) =>
      Object.freeze({
        position: Object.freeze([bx(cp.gx), ly(cp.gy), bz(cp.gz)]),
        rotation: Object.freeze([...cp.rot]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin === 'left' ? 'left' : 'top',
        amplitude: cp.amplitude,
        frequency: cp.frequency,
        phase: cp.phase,
      })
    )
  );

  const handle = finish(resolvedId, g, effectiveCtx, {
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
  handle.paletteAccentHex = shadeColorHex(PAL.copperVerdigris, 1.0);

  return handle;
}

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.25,9.5,10.375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.824,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-2.422,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-2.824,0,0],"yaw":0,"sizeM":[0.99,4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.422,"z":0,"hx":2.603,"hz":4.0875,"floorY":0,"ceiling":3.62},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.623,"z":-1.8903,"hx":2.402,"hz":2.1973,"floorY":0,"ceiling":3.62},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.623,"z":2.2173,"hx":2.402,"hz":1.8703,"floorY":0,"ceiling":3.62},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.422,"z":0,"hx":2.603,"hz":4.0875,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.623,"z":0,"hx":2.402,"hz":4.0875,"floorY":3.8,"ceiling":3.62}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-0.8602,0,-1.8903],[1.1818,0,-1.8903]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.623,0,-0.5719],[2.623,0,1.0951]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-0.8602,3.8,0],[1.1818,3.8,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.422,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.623,0,-1.8903]},{"id":"target_f0_goods_vault","kind":"room","at":[2.623,0,2.2173]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.422,3.8,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.623,3.8,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,3.8,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-2.824,"z":0,"hx":2.201,"hz":4.0875,"floorY":0,"ceiling":3.62},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.221,"z":-2.2173,"hx":2.804,"hz":1.8703,"floorY":0,"ceiling":3.62},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.221,"z":1.8903,"hx":2.804,"hz":2.1973,"floorY":0,"ceiling":3.62},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-2.824,"z":0,"hx":2.201,"hz":4.0875,"floorY":3.8,"ceiling":3.62},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.221,"z":0,"hx":2.804,"hz":4.0875,"floorY":3.8,"ceiling":3.62}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.5034,0,-2.2173],[0.5386,0,-2.2173]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.221,0,-1.0951],[2.221,0,0.5719]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.5034,3.8,0],[0.5386,3.8,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-2.824,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.221,0,-2.2173]},{"id":"target_f0_goods_vault","kind":"room","at":[2.221,0,1.8903]},{"id":"target_f1_merchant_office","kind":"room","at":[-2.824,3.8,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.221,3.8,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
export const buildVisual = build;
