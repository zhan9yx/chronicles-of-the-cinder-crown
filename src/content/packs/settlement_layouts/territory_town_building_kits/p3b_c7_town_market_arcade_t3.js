/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p3b_c7_town_market_arcade_t3.js
 * Phase 3 (S2_PHASE3) Wave P3B15 Seat 3 (`neon03`) Dedicated Rework Module:
 * `c7_town_market_arcade_t3` (长廊百货街 / Colonnade Grand Emporium Street Tier 3)
 *
 * Key Upgrades:
 *  1. Zero `levels_disconnected`: Continuous 1:2 switchback stone-and-oak staircase in the NW wing
 *     connects 1F Grand Bazaar Promenade (0.16m) flush to 2F Wrap-Around Emporium Gallery (3.20m)
 *     with unobstructed >= 2.72m headroom while keeping all 4 axial colonnade portals wide open;
 *     South/North triumphal portals (1.92m wide x 2.56m tall) and West/East colonnade portals
 *     (1.60m x 2.40m) carved cleanly via `g.clearBox` with zero glass in passage.
 *  2. T3 Market Arcade Heritage & Nighttime Glow: Preserves cut-limestone 5-bay/3-bay arched colonnades,
 *     verdigris-copper cornice belts, slate-and-copper hipped roof with transverse gabled pediments and
 *     raised bronze-ribbed skylight clerestory, interior merchant stalls, and East-Rear guild hearth with
 *     true continuous vertical hollow flue; adds 8 warm brass arcade lanterns, atrium chandelier, hearth
 *     embers (`emissive_lamp`), and 20 warm-lit 2F emporium display windows (`glassPanes`).
 *  3. Real Named Movable Guild Sign & Top-Level AtomicSpec: Hanging gilded-bronze guild sign
 *     (`market_south_guild_sign`, `hinge`) suspended from the South entrance canopy, resolvable via
 *     `handle.object3D.getObjectByName` with real geometry buffers, bound to `kineticParts` and
 *     `atomicSpec` (`control` port); top-level static `entryId`, `spec`, `facadePlan`, `interiorMeta`,
 *     `atomicSpec`, `furnishingMeta`, `kineticParts`, `WATER_LAYOUT_V2`.
 *  4. Grounded Flush at y=0 (`bufMinY === 0`, `groundOffsetY === 0`), dry-carved central plaza fountain
 *     basin (`WATER_LAYOUT_V2`, zero baked water voxels), 8 rod-anchored wind-swaying striped bazaar
 *     awnings (`clothParts`, `pin: 'top'`), zero external IP names, zero emoji.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_market_arcade_t3';

const VS = 0.08;
const W = 168;
const H = 132;
const D = 144;

const PLAN_A = 16;
const PLAN_B = 152;
const PLAN_C = 18;
const PLAN_D = 126;
const MID_X = 84;
const MID_Z = 72;

const FLOOR1_TOP = 2; // 0.16m
const FLOOR2_SLAB = 38;
const FLOOR2_TOP = 40; // 3.20m
const PLATE = 74; // 5.92m

// East-rear guild master warming hearth & unobstructed vertical chimney flue
const HEARTH_FLUE = Object.freeze({ x0: 138, x1: 141, z0: 24, z1: 27, topY: 118 });

// Symmetric bluestone promenade footprint x = 8..160, z = 8..136 -> nominal center (84.5, 72.5)
const NOMINAL_CX = 84.5;
const NOMINAL_CZ = 72.5;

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
export const WATER_LAYOUT_V2 = Object.freeze({
  version: 2,
  bakedWaterVoxels: false,
  basins: Object.freeze([
    Object.freeze({
      id: 'arcade_crossing_plaza_fountain',
      shape: 'rect',
      minX: lx(MID_X - 7),
      maxX: lx(MID_X + 7),
      minZ: lz(MID_Z - 7),
      maxZ: lz(MID_Z + 7),
      floorY: ly(FLOOR1_TOP + 1),
      rimY: ly(FLOOR1_TOP + 7),
      surfaceY: ly(FLOOR1_TOP + 5.5),
      inlet: Object.freeze({ x: lx(MID_X), y: ly(FLOOR1_TOP + 14), z: lz(MID_Z) }),
      outlet: Object.freeze({ x: lx(MID_X), y: ly(FLOOR1_TOP + 1), z: lz(MID_Z) }),
    }),
  ]),
});

const HEARTH_RECORD = Object.freeze({
  id: 'guild_master_warming_hearth',
  hearthCenter: Object.freeze({ x: lx(140), y: ly(FLOOR1_TOP + 5), z: lz(26) }),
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
  doorClearWidthM: toM(24),
  doorClearHeightM: toM(32),
  waterLayout: WATER_LAYOUT_V2,
  tags: Object.freeze(['territory_market', 'colonnade_arcade', 'emporium', 'tier_3']),
});

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 2,
  floors: 2,
  walkable: true,
  plan: Object.freeze({
    minX: lx(PLAN_A + 4),
    maxX: lx(PLAN_B - 4),
    minZ: lz(PLAN_C + 4),
    maxZ: lz(PLAN_D - 4),
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: MID_X,
    grade: 0,
    plate: PLATE,
  }),
  storyHeightsMeters: Object.freeze([toM(FLOOR2_SLAB - FLOOR1_TOP), toM(PLATE - FLOOR2_TOP)]),
  waterLayout: WATER_LAYOUT_V2,
  entrances: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_arcade_portal',
      side: 'front',
      x: lx(MID_X),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_D),
      clearWidthM: toM(24),
      clearHeightM: toM(32),
    }),
    Object.freeze({
      id: 'north_triumphal_arcade_portal',
      side: 'rear',
      x: lx(MID_X),
      y: ly(FLOOR1_TOP),
      z: lz(PLAN_C),
      clearWidthM: toM(24),
      clearHeightM: toM(32),
    }),
    Object.freeze({
      id: 'west_colonnade_portal',
      side: 'left',
      x: lx(PLAN_A),
      y: ly(FLOOR1_TOP),
      z: lz(MID_Z),
      clearWidthM: toM(20),
      clearHeightM: toM(30),
    }),
    Object.freeze({
      id: 'east_colonnade_portal',
      side: 'right',
      x: lx(PLAN_B),
      y: ly(FLOOR1_TOP),
      z: lz(MID_Z),
      clearWidthM: toM(20),
      clearHeightM: toM(30),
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
    pivot: Object.freeze([lx(MID_X), ly(40), lz(PLAN_D + 9)]),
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
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 10)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 14)],
    ),
    makeSocket(
      'sock_market_guild_sign',
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 12)],
      [lx(MID_X), ly(36), lz(PLAN_D + 9)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(PLAN_D + 15)],
      GUILD_SIGN_NODE,
    ),
    makeSocket(
      'sock_market_silk_counter',
      [lx(124), ly(FLOOR1_TOP), lz(106)],
      [lx(124), ly(FLOOR1_TOP + 8), lz(98)],
      [lx(124), ly(FLOOR1_TOP), lz(110)],
    ),
    makeSocket(
      'sock_market_plaza_fountain',
      [lx(MID_X), ly(FLOOR1_TOP), lz(MID_Z + 14)],
      [lx(MID_X), ly(FLOOR1_TOP + 6), lz(MID_Z + 7)],
      [lx(MID_X), ly(FLOOR1_TOP), lz(MID_Z + 18)],
    ),
    makeSocket(
      'sock_market_guild_hearth',
      [lx(140), ly(FLOOR1_TOP), lz(38)],
      [lx(140), ly(FLOOR1_TOP + 5), lz(30)],
      [lx(140), ly(FLOOR1_TOP), lz(42)],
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
      at: Object.freeze([lx(MID_X), ly(36), lz(PLAN_D + 9)]),
    }),
    Object.freeze({
      id: 'market_emporium_counter',
      kind: 'counter',
      socket: 'sock_market_silk_counter',
      at: Object.freeze([lx(124), ly(FLOOR1_TOP + 8), lz(98)]),
    }),
    Object.freeze({
      id: 'market_crossing_fountain_water',
      kind: 'water',
      socket: 'sock_market_plaza_fountain',
      at: Object.freeze([lx(MID_X), ly(FLOOR1_TOP + 6), lz(MID_Z + 7)]),
    }),
    Object.freeze({
      id: 'market_guild_hearth_fire',
      kind: 'light',
      socket: 'sock_market_guild_hearth',
      at: Object.freeze([lx(140), ly(FLOOR1_TOP + 5), lz(30)]),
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

function limestoneCourse(x, y, z) {
  const h = ((x >> 3) + (y >> 2) + (z >> 3)) % 3;
  if (h === 0) return PAL.stoneCream;
  if (h === 1) return PAL.stoneWarm;
  return PAL.stoneTrim;
}

function slateTile(x, y, z) {
  return (((x >> 2) + (y >> 1) + (z >> 2)) & 1) === 0 ? PAL.roofSlateA : PAL.roofSlateB;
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

function buildFoundation(g) {
  // Flush bluestone & checkered limestone bazaar promenade seated at y = 0..1 (x = 8..160, z = 8..136)
  g.box(8, 0, 8, 160, 0, 136, PAL.plinthDark);
  fillFn(g, 8, 1, 8, 160, 1, 136, (x, y, z) =>
    (((x >> 3) + (z >> 3)) & 1) === 0 ? PAL.paverA : PAL.paverB
  );
}

function buildArcadeAndEmporiumBody(g, frames, isLod1, rawPanes, rawCloths) {
  // 1. Main 2-story perimeter limestone walls (4 voxels thick, y = 2..PLATE)
  fillFn(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_B, PLATE, PLAN_C + 3, limestoneCourse);
  fillFn(g, PLAN_A, FLOOR1_TOP, PLAN_D - 3, PLAN_B, PLATE, PLAN_D, limestoneCourse);
  fillFn(g, PLAN_A, FLOOR1_TOP, PLAN_C, PLAN_A + 3, PLATE, PLAN_D, limestoneCourse);
  fillFn(g, PLAN_B - 3, FLOOR1_TOP, PLAN_C, PLAN_B, PLATE, PLAN_D, limestoneCourse);

  // Heavy dressed-stone & verdigris-copper horizontal cornice belts
  g.box(PLAN_A - 2, FLOOR2_SLAB - 2, PLAN_C - 2, PLAN_B + 2, FLOOR2_SLAB, PLAN_D + 2, PAL.stoneTrim);
  g.box(PLAN_A - 3, FLOOR2_SLAB + 1, PLAN_C - 3, PLAN_B + 3, FLOOR2_TOP - 1, PLAN_D + 3, PAL.copperVerdigris, MAT_METAL);
  g.box(PLAN_A - 2, PLATE - 3, PLAN_C - 2, PLAN_B + 2, PLATE - 1, PLAN_D + 2, PAL.stoneTrim);
  g.box(PLAN_A - 3, PLATE, PLAN_C - 3, PLAN_B + 3, PLATE + 1, PLAN_D + 3, PAL.copperVerdigris, MAT_METAL);

  // Hollow out grand two-story interior atrium & galleries
  g.clearBox(PLAN_A + 4, FLOOR1_TOP, PLAN_C + 4, PLAN_B - 4, PLATE - 1, PLAN_D - 4);

  // Four-sided rhythmic steppedPier limestone pilasters
  for (const cx of [20, 44, 66, 102, 124, 148]) {
    steppedPier(frames.front, { center: cx, base: FLOOR1_TOP, spring: PLATE - 3, half: 3, stone: PAL.stoneCream, trim: PAL.plinthLight });
    steppedPier(frames.rear, { center: cx, base: FLOOR1_TOP, spring: PLATE - 3, half: 3, stone: PAL.stoneCream, trim: PAL.plinthLight });
  }
  for (const cz of [22, 52, 92, 122]) {
    steppedPier(frames.left, { center: cz, base: FLOOR1_TOP, spring: PLATE - 3, half: 3, stone: PAL.stoneCream, trim: PAL.plinthLight });
    steppedPier(frames.right, { center: cz, base: FLOOR1_TOP, spring: PLATE - 3, half: 3, stone: PAL.stoneCream, trim: PAL.plinthLight });
  }

  // 2. Front & Rear 5-Bay Stone Colonnade Arcades (ALL cleanly carved via g.clearBox, ZERO glass!)
  // Central triumphal portal (1.92m wide x 2.56m tall) on Front & Rear
  g.clearBox(MID_X - 12, FLOOR1_TOP, PLAN_D - 5, MID_X + 12, FLOOR1_TOP + 32, PLAN_D + 4);
  g.clearBox(MID_X - 12, FLOOR1_TOP, PLAN_C - 4, MID_X + 12, FLOOR1_TOP + 32, PLAN_C + 5);
  archRing(frames.front, { center: MID_X, spring: 22, radius: 12, thickness: 3, depth: 3, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.bronzeGold });
  archRing(frames.rear, { center: MID_X, spring: 22, radius: 12, thickness: 3, depth: 3, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.bronzeGold });

  // Four flanking colonnade arches on Front & Rear
  for (const ax of [32, 55, 113, 136]) {
    g.clearBox(ax - 7, FLOOR1_TOP, PLAN_D - 5, ax + 7, FLOOR1_TOP + 28, PLAN_D + 4);
    g.clearBox(ax - 7, FLOOR1_TOP, PLAN_C - 4, ax + 7, FLOOR1_TOP + 28, PLAN_C + 5);
    archRing(frames.front, { center: ax, spring: 20, radius: 7, thickness: 2, depth: 3, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.copperVerdigris });
    archRing(frames.rear, { center: ax, spring: 20, radius: 7, thickness: 2, depth: 3, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.copperVerdigris });
  }

  // Left & Right 3-Bay Stone Colonnade Arcades (central portal z = MID_Z = 72 wide open!)
  for (const az of [37, MID_Z, 107]) {
    const r = az === MID_Z ? 10 : 8;
    const topY = az === MID_Z ? FLOOR1_TOP + 30 : FLOOR1_TOP + 26;
    g.clearBox(PLAN_A - 4, FLOOR1_TOP, az - r, PLAN_A + 5, topY, az + r);
    g.clearBox(PLAN_B - 5, FLOOR1_TOP, az - r, PLAN_B + 4, topY, az + r);
    archRing(frames.left, { center: az, spring: 20, radius: r, thickness: 2, depth: 3, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.bronzeGold });
    archRing(frames.right, { center: az, spring: 20, radius: r, thickness: 2, depth: 3, stone: PAL.stoneCream, joint: PAL.plinthMid, key: PAL.bronzeGold });
  }

  // Projecting stone-and-copper entrance porch canopies + South real named movable guild sign (`GUILD_SIGN_NODE`)
  for (const [zStart, zEnd, signZ, isSouth] of [
    [PLAN_D, PLAN_D + 8, PLAN_D + 9, true],
    [PLAN_C - 8, PLAN_C, PLAN_C - 9, false],
  ]) {
    fillFn(g, MID_X - 18, FLOOR1_TOP, zStart, MID_X - 14, FLOOR2_SLAB - 1, zEnd, limestoneCourse);
    fillFn(g, MID_X + 14, FLOOR1_TOP, zStart, MID_X + 18, FLOOR2_SLAB - 1, zEnd, limestoneCourse);
    g.box(MID_X - 20, FLOOR2_SLAB - 1, zStart - 1, MID_X + 20, FLOOR2_TOP + 2, zEnd + 1, PAL.copperVerdigris, MAT_METAL);
    // Wrought-iron bracket anchored solidly into copper canopy
    g.box(MID_X - 1, FLOOR2_TOP, Math.min(zStart, signZ), MID_X + 1, FLOOR2_TOP + 1, Math.max(zEnd, signZ), PAL.ironDark, MAT_METAL);
    if (isSouth) {
      g.box(MID_X, FLOOR2_TOP - 2, signZ, MID_X, FLOOR2_TOP - 1, signZ, PAL.ironDark, GUILD_SIGN_NODE);
      g.box(MID_X - 4, FLOOR2_TOP - 8, signZ - 1, MID_X + 4, FLOOR2_TOP - 2, signZ + 1, PAL.bronzeGold, GUILD_SIGN_NODE);
      g.box(MID_X - 3, FLOOR2_TOP - 7, signZ + 1, MID_X + 3, FLOOR2_TOP - 3, signZ + 1, PAL.awningCrimson, GUILD_SIGN_NODE);
    } else {
      g.box(MID_X, FLOOR2_TOP - 2, signZ, MID_X, FLOOR2_TOP - 1, signZ, PAL.ironDark, MAT_METAL);
      g.box(MID_X - 4, FLOOR2_TOP - 8, signZ - 1, MID_X + 4, FLOOR2_TOP - 2, signZ + 1, PAL.bronzeGold, MAT_METAL);
    }
  }

  // 8 Warm Nighttime Brass Arcade Lanterns mounted on key piers on all 4 facades
  for (const [lxPos, lyPos, lzPos] of [
    [66, 30, PLAN_D + 3],
    [102, 30, PLAN_D + 3],
    [66, 30, PLAN_C - 3],
    [102, 30, PLAN_C - 3],
    [PLAN_A - 3, 30, 52],
    [PLAN_A - 3, 30, 92],
    [PLAN_B + 3, 30, 52],
    [PLAN_B + 3, 30, 92],
  ]) {
    g.box(lxPos - 1, lyPos + 2, lzPos - 1, lxPos + 1, lyPos + 3, lzPos + 1, PAL.ironDark, MAT_METAL);
    g.box(lxPos - 1, lyPos, lzPos - 1, lxPos + 1, lyPos + 1, lzPos + 1, PAL.lanternGlow, MAT_LAMP);
    g.box(lxPos - 1, lyPos - 1, lzPos - 1, lxPos + 1, lyPos - 1, lzPos + 1, PAL.ironDark, MAT_METAL);
  }

  // 3. Dry-Carved Central Plaza Fountain Basin (ZERO baked water voxels, registered in WATER_LAYOUT_V2)
  g.box(MID_X - 9, FLOOR1_TOP, MID_Z - 9, MID_X + 9, FLOOR1_TOP + 7, MID_Z + 9, PAL.stoneTrim);
  g.box(MID_X - 10, FLOOR1_TOP + 6, MID_Z - 10, MID_X + 10, FLOOR1_TOP + 7, MID_Z + 10, PAL.stoneCream);
  g.clearBox(MID_X - 7, FLOOR1_TOP + 2, MID_Z - 7, MID_X + 7, FLOOR1_TOP + 9, MID_Z + 7);
  g.box(MID_X - 2, FLOOR1_TOP + 1, MID_Z - 2, MID_X + 2, FLOOR1_TOP + 13, MID_Z + 2, PAL.stoneCream);
  g.box(MID_X - 3, FLOOR1_TOP + 12, MID_Z - 3, MID_X + 3, FLOOR1_TOP + 14, MID_Z + 3, PAL.copperVerdigris, MAT_METAL);
  g.box(MID_X - 1, FLOOR1_TOP + 15, MID_Z - 1, MID_X + 1, FLOOR1_TOP + 18, MID_Z + 1, PAL.bronzeGold, MAT_METAL);

  // 4. Interior Merchant Stalls, 2F Wrap-Around Gallery & Continuous 1:2 Switchback Staircase
  for (const [sx, sz, cHex] of [
    [124, 48, PAL.awningNavy],
    [44, 98, PAL.awningGold],
    [124, 98, PAL.awningCrimson],
  ]) {
    g.box(sx - 6, FLOOR1_TOP, sz - 4, sx + 6, FLOOR1_TOP + 7, sz + 4, PAL.timberOak);
    g.box(sx - 7, FLOOR1_TOP + 8, sz - 5, sx + 7, FLOOR1_TOP + 8, sz + 5, PAL.timberLight);
    g.box(sx - 5, FLOOR1_TOP + 9, sz - 2, sx + 5, FLOOR1_TOP + 11, sz + 2, cHex);
  }

  // 2F Wrap-Around Emporium Gallery Deck (y = 38..39, walkable top = FLOOR2_TOP = 40 = 3.20m)
  g.box(PLAN_A + 4, FLOOR2_SLAB, PLAN_C + 4, PLAN_B - 4, FLOOR2_TOP - 1, PLAN_D - 4, PAL.timberOak);
  // Central open double-height skylight atrium (x = 56..112, z = 50..94)
  g.clearBox(56, FLOOR2_SLAB - 1, 50, 112, FLOOR2_TOP + 3, 94);
  // Stone-and-bronze atrium balustrade
  g.box(54, FLOOR2_TOP, 48, 114, FLOOR2_TOP + 7, 96, PAL.stoneTrim);
  g.clearBox(56, FLOOR2_TOP - 1, 50, 112, FLOOR2_TOP + 9, 94);

  // Carve NW Stairwell Cutout (x = 20..69, z = 23..58) clear of ALL 4 axial portals!
  g.clearBox(20, FLOOR2_SLAB - 1, 23, 69, FLOOR2_TOP + 10, 58);

  // Continuous 1:2 Switchback Stone-and-Oak Staircase (1F 0.16m -> 2F 3.20m)
  // Flight 1 (ascending West -X along z = 46..58, width 1.04m): 19 steps (x = 69..32, y_top = 2..20)
  for (let i = 0; i < 19; i += 1) {
    const sx1 = 69 - i * 2;
    const syTop = FLOOR1_TOP + i;
    g.box(sx1 - 1, 0, 46, sx1, syTop - 1, 58, PAL.stoneWarm);
    g.box(sx1 - 1, syTop, 46, sx1, syTop, 58, PAL.timberLight);
  }
  // West Switchback Mid-Landing (x = 20..31, z = 23..58, walkable top = 21)
  g.box(20, 0, 23, 31, 19, 58, PAL.stoneWarm);
  g.box(20, 20, 23, 31, 20, 58, PAL.timberLight);
  // Flight 2 (ascending East +X along z = 23..35, width 1.04m): 19 steps (x = 32..69, y_top = 21..39) -> flush with 2F at x = 70!
  for (let i = 0; i < 19; i += 1) {
    const sx0 = 32 + i * 2;
    const syTop = 21 + i;
    g.box(sx0, 0, 23, sx0 + 1, syTop - 1, 35, PAL.stoneWarm);
    g.box(sx0, syTop, 23, sx0 + 1, syTop, 35, PAL.timberLight);
  }

  // 5. East-Rear Guild Master Warming Hearth & Stone-Copper Chimney (true hollow flue)
  fillFn(g, 135, FLOOR1_TOP, 22, 144, HEARTH_FLUE.topY, 30, limestoneCourse);
  g.box(134, HEARTH_FLUE.topY - 2, 21, 145, HEARTH_FLUE.topY, 31, PAL.copperVerdigris, MAT_METAL);
  g.clearBox(137, FLOOR1_TOP, 25, 142, FLOOR1_TOP + 10, 32);
  g.box(138, FLOOR1_TOP, 25, 141, FLOOR1_TOP + 2, 28, PAL.hearthEmber, MAT_LAMP);

  // 6. 2F Recessed Emporium Display Windows (20 glassPanes, warm nighttime glow, solidly anchored!)
  const addEmporiumWindow = (face, u0, u1, y0, y1, wallPos, outwardSign) => {
    const um = (u0 + u1) >> 1;
    if (face === 'front' || face === 'rear') {
      const zIn = outwardSign > 0 ? wallPos - 3 : wallPos;
      const zOut = outwardSign > 0 ? wallPos : wallPos + 3;
      const zMid = outwardSign > 0 ? wallPos - 1 : wallPos + 1;
      const s0 = Math.min(zIn, wallPos + outwardSign * 2);
      const s1 = Math.max(zOut, wallPos + outwardSign * 2);
      g.clearBox(u0, y0, zIn, u1, y1, zOut);
      g.box(u0 - 2, y0 - 2, s0, u1 + 2, y0 - 1, s1, PAL.stoneCream);
      g.box(u0 - 2, y1 + 1, s0, u1 + 2, y1 + 2, s1, PAL.copperVerdigris, MAT_METAL);
      g.box(um, y0 - 1, zMid, um, y1 + 1, zMid, PAL.timberDark);
      rawPanes.push({
        gx: (u0 + u1) * 0.5 + 0.5,
        gy: (y0 + y1) * 0.5,
        gz: zMid + 0.5,
        rot: [0, outwardSign > 0 ? 0 : Math.PI, 0],
        size: [toM(u1 - u0), toM(y1 - y0)],
        tint: PAL.windowWarm,
      });
    } else {
      const xIn = outwardSign > 0 ? wallPos - 3 : wallPos;
      const xOut = outwardSign > 0 ? wallPos : wallPos + 3;
      const xMid = outwardSign > 0 ? wallPos - 1 : wallPos + 1;
      const s0 = Math.min(xIn, wallPos + outwardSign * 2);
      const s1 = Math.max(xOut, wallPos + outwardSign * 2);
      g.clearBox(xIn, y0, u0, xOut, y1, u1);
      g.box(s0, y0 - 2, u0 - 2, s1, y0 - 1, u1 + 2, PAL.stoneCream);
      g.box(s0, y1 + 1, u0 - 2, s1, y1 + 2, u1 + 2, PAL.copperVerdigris, MAT_METAL);
      g.box(xMid, y0 - 1, um, xMid, y1 + 1, um, PAL.timberDark);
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

  for (const wx of [27, 50, 72, 92, 108, 131]) {
    addEmporiumWindow('front', wx, wx + 10, FLOOR2_TOP + 8, FLOOR2_TOP + 22, PLAN_D, 1);
    addEmporiumWindow('rear', wx, wx + 10, FLOOR2_TOP + 8, FLOOR2_TOP + 22, PLAN_C, -1);
  }
  for (const wz of [32, 58, 78, 102]) {
    addEmporiumWindow('left', wz, wz + 10, FLOOR2_TOP + 8, FLOOR2_TOP + 22, PLAN_A, -1);
    addEmporiumWindow('right', wz, wz + 10, FLOOR2_TOP + 8, FLOOR2_TOP + 22, PLAN_B, 1);
  }

  // 7. 8 Rod-Anchored Colorful Striped Bazaar Awnings (`clothParts`, `pin: 'top'`, active wind sway)
  const awnings = [
    { gx: 32, gy: 32, gz: PLAN_D + 3, rot: [0, 0, 0], tint: PAL.awningCrimson, amp: 0.085, freq: 1.82, phase: 0.2 },
    { gx: 55, gy: 32, gz: PLAN_D + 3, rot: [0, 0, 0], tint: PAL.awningCream, amp: 0.092, freq: 2.02, phase: 1.1 },
    { gx: 113, gy: 32, gz: PLAN_D + 3, rot: [0, 0, 0], tint: PAL.awningNavy, amp: 0.088, freq: 1.94, phase: 2.0 },
    { gx: 136, gy: 32, gz: PLAN_D + 3, rot: [0, 0, 0], tint: PAL.awningGold, amp: 0.095, freq: 2.15, phase: 2.9 },
    { gx: 32, gy: 32, gz: PLAN_C - 3, rot: [0, Math.PI, 0], tint: PAL.awningNavy, amp: 0.086, freq: 1.88, phase: 3.7 },
    { gx: 55, gy: 32, gz: PLAN_C - 3, rot: [0, Math.PI, 0], tint: PAL.awningGold, amp: 0.091, freq: 2.08, phase: 4.5 },
    { gx: 113, gy: 32, gz: PLAN_C - 3, rot: [0, Math.PI, 0], tint: PAL.awningCrimson, amp: 0.089, freq: 1.96, phase: 5.2 },
    { gx: 136, gy: 32, gz: PLAN_C - 3, rot: [0, Math.PI, 0], tint: PAL.awningCream, amp: 0.094, freq: 2.18, phase: 6.0 },
  ];
  for (const aw of awnings) {
    const wallZ = aw.gz > MID_Z ? PLAN_D : PLAN_C;
    const zMin = Math.min(wallZ, aw.gz);
    const zMax = Math.max(wallZ, aw.gz);
    g.box(aw.gx - 6, aw.gy + 3, aw.gz, aw.gx + 6, aw.gy + 3, aw.gz, PAL.ironDark, MAT_METAL);
    g.box(aw.gx - 5, aw.gy + 3, zMin, aw.gx - 5, aw.gy + 3, zMax, PAL.ironDark, MAT_METAL);
    g.box(aw.gx + 5, aw.gy + 3, zMin, aw.gx + 5, aw.gy + 3, zMax, PAL.ironDark, MAT_METAL);
    rawCloths.push({
      gx: aw.gx + 0.5,
      gy: aw.gy,
      gz: aw.gz + (aw.gz > MID_Z ? 0.3 : -0.3),
      rot: aw.rot,
      size: [toM(14), toM(6)],
      tint: aw.tint,
      pin: 'top',
      amplitude: aw.amp,
      frequency: aw.freq,
      phase: aw.phase,
    });
  }

  if (!isLod1) {
    for (const fx of [44, 66, 102, 124]) {
      g.box(fx - 1, FLOOR2_TOP, PLAN_D + 1, fx + 1, FLOOR2_TOP + 3, PLAN_D + 3, PAL.bronzeGold, MAT_METAL);
      g.box(fx - 1, FLOOR2_TOP, PLAN_C - 3, fx + 1, FLOOR2_TOP + 3, PLAN_C - 1, PAL.bronzeGold, MAT_METAL);
    }
  }
}

function buildGrandCopperRoofAndCarveFlue(g) {
  // Pitched slate-and-copper hipped roof (y = PLATE..98)
  for (let s = 0; s <= 12; s += 1) {
    const y0 = PLATE + s * 2;
    const inset = s * 3;
    const x0 = PLAN_A - 5 + inset;
    const x1 = PLAN_B + 5 - inset;
    const z0 = PLAN_C - 5 + inset;
    const z1 = PLAN_D + 5 - inset;
    if (x0 >= x1 - 14 || z0 >= z1 - 14) break;
    if (s <= 1) {
      g.box(x0, y0, z0, x1, y0 + 1, z1, PAL.copperVerdigris, MAT_METAL);
    } else {
      fillFn(g, x0, y0, z0, x1, y0 + 1, z1, slateTile);
    }
  }

  // Transverse Front & Rear Gabled Entrance Pediments
  for (let s = 0; s <= 11; s += 1) {
    const y0 = PLATE + s * 2;
    const x0 = 60 + s * 2;
    const x1 = 108 - s * 2;
    if (x0 >= x1) break;
    if (s === 0) {
      g.box(x0, y0, PLAN_D - 6, x1, y0 + 1, PLAN_D + 5, PAL.copperVerdigris, MAT_METAL);
      g.box(x0, y0, PLAN_C - 5, x1, y0 + 1, PLAN_C + 6, PAL.copperVerdigris, MAT_METAL);
    } else {
      fillFn(g, x0, y0, PLAN_D - 6, x1, y0 + 1, PLAN_D + 5, limestoneCourse);
      fillFn(g, x0, y0, PLAN_C - 5, x1, y0 + 1, PLAN_C + 6, limestoneCourse);
    }
  }

  // Raised Central Bronze-and-Copper Bazaar Skylight Clerestory (x = 48..120, z = 56..88, y = 96..110)
  g.box(48, 96, 56, 120, 104, 88, PAL.copperDark, MAT_METAL);
  g.clearBox(52, 98, 55, 116, 102, 89);
  for (let cx = 54; cx <= 114; cx += 12) {
    g.box(cx, 96, 56, cx + 2, 104, 58, PAL.bronzeGold, MAT_METAL);
    g.box(cx, 96, 86, cx + 2, 104, 88, PAL.bronzeGold, MAT_METAL);
  }
  g.box(46, 104, 54, 122, 106, 90, PAL.copperVerdigris, MAT_METAL);
  g.box(50, 107, 60, 118, 109, 84, PAL.bronzeGold, MAT_METAL);

  // Re-assert East-Rear Guild Hearth Chimney cleanly above roof slope & carve continuous hollow flue
  fillFn(g, 135, PLATE - 2, 22, 144, HEARTH_FLUE.topY, 30, limestoneCourse);
  g.box(134, HEARTH_FLUE.topY - 2, 21, 145, HEARTH_FLUE.topY, 31, PAL.copperVerdigris, MAT_METAL);
  g.clearBox(HEARTH_FLUE.x0, FLOOR1_TOP + 3, HEARTH_FLUE.z0, HEARTH_FLUE.x1, HEARTH_FLUE.topY + 4, HEARTH_FLUE.z1);
}

export function build(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const isLod1 = effectiveCtx.lodLevel === 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS });
  const frames = {
    front: wallFrame(g, 'front', PLAN_D),
    rear: wallFrame(g, 'rear', PLAN_C),
    left: wallFrame(g, 'left', PLAN_A),
    right: wallFrame(g, 'right', PLAN_B),
  };

  const rawPanes = [];
  const rawCloths = [];

  buildFoundation(g);
  buildArcadeAndEmporiumBody(g, frames, isLod1, rawPanes, rawCloths);
  buildGrandCopperRoofAndCarveFlue(g);

  ctx.inspectGrid?.(g, 'root');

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

  const handle = finish(id, g, effectiveCtx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts,
    waterLayout: WATER_LAYOUT_V2,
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
  handle.waterLayout = WATER_LAYOUT_V2;
  handle.paletteAccentHex = shadeColorHex(PAL.copperVerdigris, 1.0);

  return handle;
}
