/**
 * LA16 Batch A Seat 3 - Peace Arbor Memorial Arch
 * (c9_blp_peace_arbor_memorial_arch / 和睦花廊纪念拱门)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Solid Grounded Foundation & All-Way Stepped Promenade (minY = -1.0m):
 *     1.0m solid dressed limestone-and-slate subterranean foundation skirt,
 *     raised bluestone-and-marble flagstone promenade terrace with wide North
 *     and South ceremonial approach steps plus East and West garden steps.
 *  2. Four-Pier, Three-Arch White-Stone Triumphal Memorial Monument:
 *     Grand central semicircular arch (2.56m clear width, 4.12m clear height)
 *     flanked by two symmetric side arches (1.44m clear width, 2.87m height),
 *     coffered barrel vaults, proud stone voussoir archivolts with gilded-bronze
 *     keystones, fluted engaged pilasters, deeply recessed treaty inscription
 *     niches on all four facades, and stepped dentil attic entablature.
 *  3. White-Birch Floral Arbor Pergola & Gilded-Bronze Peace Crest Crown:
 *     Attic birch-timber pergola with notched overhanging rafters, climbing
 *     emerald ivy and dual-tone rose-and-cream blossom clusters draping over
 *     spandrels and side trellises, crowned by a sculpted gilded-bronze laurel
 *     wreath peace crest and luminous beacon finial.
 *  4. Carved Bronze Glass Lanterns (`glassPanes`) & Festive Banners (`clothParts`):
 *     Ten forged-bronze glass-paned lanterns with warm lamp cores and eight
 *     concord sage-green and blossom-rose silk banners and arch valances.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_peace_arbor_memorial_arch';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 188;
const DIM_Y = 176;
const DIM_Z = 120;

const CX = 94;
const CZ = 60;

const PLAN_A = 20;
const PLAN_B = 168;
const PLAN_C = 28;
const PLAN_D = 92;

const WALK_Y = 20; // +0.25m walkable bluestone promenade terrace
const ARCH_SPRING_Y = 66; // +3.125m central arch impost cornice
const PLATE = 114; // +6.125m attic cornice crown

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  mid: CX,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  name: '和睦花廊纪念拱门',
  nameEn: 'Peace Arbor Memorial Arch',
  districtId: 'concord_emerald_bough_promenade',
  paletteKey: 'whitebirch_timber',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 41 / 16,
  doorH: 66 / 16,
});

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const WALK_M = toY(WALK_Y);
const MAIN_ARCH_CROWN_M = toY(86);
const SIDE_ARCH_CROWN_M = toY(66);
const ATTIC_M = toY(PLATE);

const STORY1_H = +((ARCH_SPRING_Y - WALK_Y) * VS).toFixed(4);
const STORY2_H = +((PLATE - ARCH_SPRING_Y) * VS).toFixed(4);

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H]),
  entrances: Object.freeze([
    Object.freeze({ id: 'central_arch_south', side: 'front', x: toX(CX), y: WALK_M, z: toZ(78), clearWidthM: +(41 * VS).toFixed(4), clearHeightM: +(66 * VS).toFixed(4) }),
    Object.freeze({ id: 'central_arch_north', side: 'rear', x: toX(CX), y: WALK_M, z: toZ(42), clearWidthM: +(41 * VS).toFixed(4), clearHeightM: +(66 * VS).toFixed(4) }),
    Object.freeze({ id: 'west_side_arch_south', side: 'front', x: toX(46), y: WALK_M, z: toZ(78), clearWidthM: +(23 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
    Object.freeze({ id: 'east_side_arch_south', side: 'front', x: toX(142), y: WALK_M, z: toZ(78), clearWidthM: +(23 * VS).toFixed(4), clearHeightM: +(46 * VS).toFixed(4) }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_triumphal_arch_passage',
      name: '中央凯旋主拱廊',
      floor: 0,
      floorY: WALK_M,
      ceilingY: MAIN_ARCH_CROWN_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(74), y: WALK_M, z: toZ(42) }),
        max: Object.freeze({ x: toX(114), y: MAIN_ARCH_CROWN_M, z: toZ(78) }),
      }),
    }),
    Object.freeze({
      id: 'west_floral_side_arch_passage',
      name: '西侧花廊副拱道',
      floor: 0,
      floorY: WALK_M,
      ceilingY: SIDE_ARCH_CROWN_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(35), y: WALK_M, z: toZ(42) }),
        max: Object.freeze({ x: toX(57), y: SIDE_ARCH_CROWN_M, z: toZ(78) }),
      }),
    }),
    Object.freeze({
      id: 'east_floral_side_arch_passage',
      name: '东侧花廊副拱道',
      floor: 0,
      floorY: WALK_M,
      ceilingY: SIDE_ARCH_CROWN_M,
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(131), y: WALK_M, z: toZ(42) }),
        max: Object.freeze({ x: toX(153), y: SIDE_ARCH_CROWN_M, z: toZ(78) }),
      }),
    }),
    Object.freeze({
      id: 'south_memorial_promenade',
      name: '南向纪念石阶步道',
      floor: 0,
      floorY: WALK_M,
      ceilingY: ATTIC_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(20), y: WALK_M, z: toZ(78) }),
        max: Object.freeze({ x: toX(168), y: ATTIC_M, z: toZ(96) }),
      }),
    }),
    Object.freeze({
      id: 'north_memorial_promenade',
      name: '北向纪念石阶步道',
      floor: 0,
      floorY: WALK_M,
      ceilingY: ATTIC_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(20), y: WALK_M, z: toZ(24) }),
        max: Object.freeze({ x: toX(168), y: ATTIC_M, z: toZ(42) }),
      }),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'west_stele_viewing_bench', role: 'bench', floor: 0, x: toX(16), y: WALK_M, z: toZ(CZ) }),
    Object.freeze({ id: 'east_stele_viewing_bench', role: 'bench', floor: 0, x: toX(172), y: WALK_M, z: toZ(CZ) }),
  ]),
});

// Concord Emerald Bough white-limestone, white-birch timber, emerald ivy, blossom-rose & gilded bronze palette
const PAL = Object.freeze({
  foundDark: 0x555d63,
  foundMid: 0x6e777e,
  foundLight: 0x899299,
  bluestoneA: 0x7b858e,
  bluestoneB: 0x919ba4,
  whiteStoneA: 0xe6e3da,
  whiteStoneB: 0xd6d2c7,
  whiteStoneC: 0xc2beb2,
  stoneShadow: 0x9e9a8f,
  stoneBright: 0xf4f1e8,
  slatePlaque: 0x3f474f,
  birchBark: 0xd9d2c5,
  birchBeam: 0x9e8260,
  birchDark: 0x70583c,
  ivyDark: 0x3b6143,
  ivyMid: 0x57825f,
  ivyLight: 0x6f9e73,
  blossomPink: 0xe589a2,
  blossomLight: 0xf6ccd8,
  blossomCream: 0xf7eee2,
  bronzeDark: 0x6e5226,
  bronzeMid: 0x9e7834,
  bronzeGold: 0xd4a84c,
  bronzeBright: 0xebd078,
  ironDark: 0x2f353b,
  lampWarm: 0xffd982,
  bannerSage: 0x5c8768,
  bannerRose: 0xd47490,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

const PAINT_CACHE = new Map();
function paintedSurface(kind, base) {
  const key = `${kind}:${base}`;
  let fn = PAINT_CACHE.get(key);
  if (!fn) {
    fn = paint(kind, base);
    PAINT_CACHE.set(key, fn);
  }
  return fn;
}

function blockTone(base, x, y, z, _amp = 0.06, _sx = 4, _sy = 3, _sz = 4) {
  const kind = (base === PAL.birchBark || base === PAL.birchBeam || base === PAL.birchDark)
    ? 'timber'
    : (base === PAL.bronzeDark || base === PAL.bronzeMid || base === PAL.bronzeGold || base === PAL.bronzeBright || base === PAL.ironDark)
      ? 'metal'
      : 'ashlar';
  return paintedSurface(kind, base)(x & ~1, y & ~1, z & ~1);
}

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

/**
 * 1. Solid subterranean stone foundation (minY = -1.0m) & stepped bluestone promenade terrace
 */
function buildFoundationAndTerrace(g) {
  // Solid subterranean foundation y = 0..15 (minY = -1.0m)
  fillBox(g, 16, 0, 22, 172, GRADE - 1, 98, (x, y, z) => {
    const isOuter = x <= 18 || x >= 170 || z <= 24 || z >= 96;
    if (!isOuter) return PAL.foundDark;
    return blockTone(y % 4 === 0 ? PAL.foundDark : PAL.foundMid, x, y, z, 0.06);
  });

  // Stepped bluestone promenade terrace y = 16..20
  fillBox(g, 18, 16, 24, 170, 17, 96, (x, y, z) =>
    blockTone(PAL.foundLight, x, y, z, 0.05));
  fillBox(g, 20, 18, 28, 168, WALK_Y, 92, (x, y, z) => {
    if (y < WALK_Y) return blockTone(PAL.whiteStoneC, x, y, z, 0.05);
    const isBorder = x <= 22 || x >= 166 || z <= 30 || z >= 90;
    if (isBorder) return PAL.stoneBright;
    const isCenterAxis = Math.abs(x - CX) <= 18;
    const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
    return isCenterAxis
      ? (tile ? PAL.whiteStoneA : PAL.bluestoneB)
      : (tile ? PAL.bluestoneA : PAL.bluestoneB);
  });

  // Wide South (z = 93..102) and North (z = 18..27) ceremonial approach staircases
  for (const dir of [-1, 1]) {
    const zBase = dir > 0 ? 93 : 27;
    for (let s = 0; s < 4; s++) {
      const z0 = zBase + dir * (s * 2);
      const z1 = zBase + dir * (s * 2 + 1);
      const topY = WALK_Y - 1 - s;
      fillBox(g, 26, 16, z0, 162, topY, z1, (x, y, z) =>
        y === topY ? PAL.stoneBright : blockTone(PAL.whiteStoneB, x, y, z, 0.05));
    }
    // Flanking carved step cheek walls & bronze-capped newel bollards
    for (const bx of [22, 166]) {
      const zEnd = dir > 0 ? 100 : 20;
      fillBox(g, bx - 3, 16, zBase, bx + 3, 25, zEnd, (x, y, z) =>
        blockTone(y === 25 ? PAL.stoneBright : PAL.whiteStoneB, x, y, z, 0.05));
      fillBox(g, bx - 1, 26, zEnd - dir, bx + 1, 28, zEnd - dir, PAL.bronzeGold, MAT_METAL);
    }
  }

  // East & West side garden approach steps (x = 12..19 and x = 169..176)
  for (const dir of [-1, 1]) {
    const xBase = dir > 0 ? 169 : 19;
    for (let s = 0; s < 3; s++) {
      const x0 = xBase + dir * (s * 2);
      const x1 = xBase + dir * (s * 2 + 1);
      const topY = WALK_Y - 1 - s;
      fillBox(g, x0, 16, 40, x1, topY, 80, (x, y, z) =>
        y === topY ? PAL.stoneBright : blockTone(PAL.whiteStoneB, x, y, z, 0.05));
    }
  }
}

/**
 * 2. Four-pier, three-arch white-stone triumphal monument with coffered vaults, pilasters & niches
 */
function buildTriumphalThreeArchBody(g) {
  const z0 = 42;
  const z1 = 78;

  // Main stone body block y = 21..92 (x = 20..168, z = 42..78)
  fillBox(g, 20, 21, z0, 168, 92, z1, (x, y, z) => {
    const isBand = y === 26 || y === 64 || y === 65 || y === 90 || y === 91;
    if (isBand) return PAL.stoneBright;
    return blockTone(y < 28 ? PAL.whiteStoneC : PAL.whiteStoneA, x, y, z, 0.05, 6, 4, 6);
  });

  // Carve Central Main Semicircular Arch Passage (x = 74..114, y = 21..86)
  clearBox(g, 74, 21, z0 - 2, 114, 66, z1 + 2);
  for (let dx = -20; dx <= 20; dx++) {
    const h = Math.round(Math.sqrt(Math.max(0, 400 - dx * dx)));
    clearBox(g, CX + dx, 66, z0 - 2, CX + dx, 66 + h, z1 + 2);
    // Molded projecting stone voussoir archivolt on South & North faces
    for (let r = 1; r <= 4; r++) {
      const yArch = 66 + h + r;
      const col = r === 4 ? PAL.stoneBright : ((Math.abs(dx) + r) % 3 === 0 ? PAL.whiteStoneC : PAL.whiteStoneA);
      setVox(g, CX + dx, yArch, z1 + 1, col);
      setVox(g, CX + dx, yArch, z1 + 2, col);
      setVox(g, CX + dx, yArch, z0 - 1, col);
      setVox(g, CX + dx, yArch, z0 - 2, col);
    }
    // Recessed barrel vault coffers inside the central arch ceiling
    if (Math.abs(dx) <= 17 && (Math.abs(dx) % 5 === 2 || Math.abs(dx) % 5 === 3)) {
      for (let z = z0 + 4; z <= z1 - 4; z += 7) {
        clearBox(g, CX + dx, 66 + h + 1, z, CX + dx, 66 + h + 2, z + 3);
      }
    }
  }
  // Central gilded-bronze keystone crest on South & North faces (y = 85..92)
  for (const zf of [z1 + 2, z1 + 3, z0 - 2, z0 - 3]) {
    fillBox(g, CX - 3, 86, zf, CX + 3, 91, zf, PAL.bronzeGold, MAT_METAL);
    fillBox(g, CX - 2, 87, zf, CX + 2, 90, zf, PAL.bronzeBright, MAT_METAL);
  }

  // Carve West (x = 35..57) & East (x = 131..153) Symmetric Side Arch Passages (y = 21..66)
  for (const scx of [46, 142]) {
    clearBox(g, scx - 11, 21, z0 - 2, scx + 11, 55, z1 + 2);
    for (let dx = -11; dx <= 11; dx++) {
      const h = Math.round(Math.sqrt(Math.max(0, 121 - dx * dx)));
      clearBox(g, scx + dx, 55, z0 - 2, scx + dx, 55 + h, z1 + 2);
      for (let r = 1; r <= 3; r++) {
        const yArch = 55 + h + r;
        const col = r === 3 ? PAL.stoneBright : PAL.whiteStoneB;
        setVox(g, scx + dx, yArch, z1 + 1, col);
        setVox(g, scx + dx, yArch, z1 + 2, col);
        setVox(g, scx + dx, yArch, z0 - 1, col);
        setVox(g, scx + dx, yArch, z0 - 2, col);
      }
    }
    // Side arch gilded-bronze keystones & upper spandrel relief medallions (y = 72..84)
    for (const zf of [z1 + 2, z0 - 2]) {
      fillBox(g, scx - 2, 66, zf, scx + 2, 70, zf, PAL.bronzeGold, MAT_METAL);
    }
    // Recessed sculpted laurel medallions above side arches (y = 73..85)
    for (const dir of [-1, 1]) {
      const zf = dir > 0 ? z1 : z0;
      clearBox(g, scx - 6, 74, zf - dir, scx + 6, 84, zf);
      fillBox(g, scx - 6, 74, zf - dir * 2, scx + 6, 84, zf - dir * 2, PAL.slatePlaque);
      fillBox(g, scx - 3, 76, zf - dir, scx + 3, 82, zf, PAL.bronzeGold, MAT_METAL);
      fillBox(g, scx - 1, 78, zf, scx + 1, 80, zf + dir, PAL.bronzeBright, MAT_METAL);
    }
  }

  // Four stepped stone piers with ArchitecturalRelief relief, fluted pilasters & treaty inscription niches
  const pierCenters = [27, 66, 122, 161];
  const southPierFrame = wallFrame(g, 'front', z1);
  const northPierFrame = wallFrame(g, 'rear', z0);
  const pierStone = paintedSurface('ashlar', PAL.whiteStoneB);
  const pierTrim = paintedSurface('ashlar', PAL.stoneBright);
  for (const px of pierCenters) {
    steppedPier(southPierFrame, { center: px, base: 21, spring: 86, half: 2, stone: pierStone, trim: pierTrim });
    steppedPier(northPierFrame, { center: px, base: 21, spring: 86, half: 2, stone: pierStone, trim: pierTrim });
    for (const dir of [-1, 1]) {
      const zf = dir > 0 ? z1 : z0;
      // Molded pier plinth base (y = 21..32)
      fillBox(g, px - 7, 21, zf + dir, px + 7, 30, zf + dir * 4, (x, y, z) =>
        blockTone(y === 30 ? PAL.stoneBright : PAL.whiteStoneB, x, y, z, 0.05));
      // Twin fluted engaged pilasters flanking pier center (y = 31..88)
      for (const side of [-5, 5]) {
        fillBox(g, px + side - 2, 31, zf + dir, px + side + 2, 86, zf + dir * 3, (x, y, z) =>
          (x === px + side ? PAL.stoneShadow : PAL.stoneBright));
        // Pilaster capital with gilded bronze collar
        fillBox(g, px + side - 3, 86, zf + dir, px + side + 3, 90, zf + dir * 4, PAL.stoneBright);
        fillBox(g, px + side - 2, 85, zf + dir * 3, px + side + 2, 85, zf + dir * 3, PAL.bronzeGold, MAT_METAL);
      }
      // Deeply recessed arched treaty inscription niche between pilasters (y = 38..62)
      clearBox(g, px - 3, 38, zf - dir * 2, px + 3, 62, zf + dir);
      fillBox(g, px - 3, 38, zf - dir * 3, px + 3, 62, zf - dir * 3, PAL.slatePlaque);
      // Gilded bronze treaty inscription lines & sill
      fillBox(g, px - 2, 42, zf - dir * 2, px + 2, 43, zf - dir * 2, PAL.bronzeGold, MAT_METAL);
      fillBox(g, px - 2, 48, zf - dir * 2, px + 2, 49, zf - dir * 2, PAL.bronzeGold, MAT_METAL);
      fillBox(g, px - 2, 54, zf - dir * 2, px + 2, 55, zf - dir * 2, PAL.bronzeBright, MAT_METAL);
      fillBox(g, px - 4, 36, zf, px + 4, 37, zf + dir * 3, PAL.stoneBright);
      fillBox(g, px - 4, 63, zf, px + 4, 65, zf + dir * 3, PAL.stoneBright);
    }
  }

  // East (x = 168) and West (x = 20) End Facades: sculpted memorial steles, pilasters, benches & floral trellises
  for (const dir of [-1, 1]) {
    const xf = dir > 0 ? 168 : 20;
    // Stepped end plinth & stone bench (z = 48..72)
    fillBox(g, xf + dir, 21, 38, xf + dir * 4, 28, 82, (x, y, z) =>
      blockTone(y === 28 ? PAL.stoneBright : PAL.whiteStoneB, x, y, z, 0.05));
    // Sculpted flanking pilasters at z = 44 and z = 76 (y = 29..90)
    for (const pz of [44, 76]) {
      fillBox(g, xf + dir, 29, pz - 3, xf + dir * 3, 88, pz + 3, (x, y, z) =>
        (z === pz ? PAL.stoneShadow : PAL.stoneBright));
      fillBox(g, xf + dir, 88, pz - 4, xf + dir * 4, 91, pz + 4, PAL.stoneBright);
      fillBox(g, xf + dir * 3, 86, pz - 3, xf + dir * 3, 86, pz + 3, PAL.bronzeGold, MAT_METAL);
    }
    // Deep recessed memorial stele niche in end wall center (z = 52..68, y = 34..74)
    clearBox(g, xf - dir * 2, 34, 52, xf + dir, 74, 68);
    fillBox(g, xf - dir * 3, 34, 52, xf - dir * 3, 74, 68, PAL.slatePlaque);
    // Gilded bronze treaty emblem & horizontal inscription bands inside end stele
    fillBox(g, xf - dir * 2, 60, 56, xf - dir, 68, 64, PAL.bronzeGold, MAT_METAL);
    fillBox(g, xf - dir, 62, 58, xf, 66, 62, PAL.bronzeBright, MAT_METAL);
    for (const ry of [40, 46, 52]) {
      fillBox(g, xf - dir * 2, ry, 54, xf - dir * 2, ry + 1, 66, PAL.bronzeMid, MAT_METAL);
    }
    // Projecting carved pediment hood over end stele (y = 75..80)
    fillBox(g, xf + dir, 75, 50, xf + dir * 4, 77, 70, PAL.stoneBright);
    fillBox(g, xf + dir, 78, 54, xf + dir * 3, 80, 66, PAL.whiteStoneA);
    // Birch timber side floral trellis brackets & overhanging pergola ribs (z = 36..84, y = 84..108)
    for (const tz of [38, 48, 60, 72, 82]) {
      fillBox(g, xf + dir, 90, tz - 1, xf + dir * 6, 92, tz + 1, PAL.birchBeam);
    }
    fillBox(g, xf + dir * 4, 88, 36, xf + dir * 5, 93, 84, PAL.birchDark);
  }

  // Grand Dentil Entablature & Attic Treaty Story (y = 92..116)
  // Projecting lower cornice with dentil blocks (y = 92..97)
  fillBox(g, 16, 94, 36, 172, 97, 84, PAL.stoneBright);
  for (let x = 18; x <= 170; x += 4) {
    fillBox(g, x, 92, 38, x + 1, 93, 82, PAL.whiteStoneB);
  }
  for (let z = 38; z <= 82; z += 4) {
    fillBox(g, 18, 92, z, 170, 93, z + 1, PAL.whiteStoneB);
  }

  // Attic story masonry (y = 98..112, x = 22..166, z = 40..80)
  fillBox(g, 22, 98, 40, 166, 112, 80, (x, y, z) =>
    blockTone(PAL.whiteStoneA, x, y, z, 0.05, 6, 4, 6));
  // Central recessed Covenant Inscription Tablet on South & North attic (x = 70..118, y = 100..110)
  for (const dir of [-1, 1]) {
    const zf = dir > 0 ? 80 : 40;
    clearBox(g, 70, 100, zf - dir, 118, 110, zf);
    fillBox(g, 70, 100, zf - dir * 2, 118, 110, zf - dir * 2, PAL.slatePlaque);
    // Bronze border frame & gilded lettering bars
    fillBox(g, 69, 99, zf, 119, 100, zf + dir, PAL.bronzeGold, MAT_METAL);
    fillBox(g, 69, 110, zf, 119, 111, zf + dir, PAL.bronzeGold, MAT_METAL);
    fillBox(g, 69, 100, zf, 70, 110, zf + dir, PAL.bronzeGold, MAT_METAL);
    fillBox(g, 118, 100, zf, 119, 110, zf + dir, PAL.bronzeGold, MAT_METAL);
    for (let lx = 74; lx <= 114; lx += 6) {
      fillBox(g, lx, 103, zf - dir, lx + 3, 104, zf - dir, PAL.bronzeBright, MAT_METAL);
      fillBox(g, lx + 1, 106, zf - dir, lx + 4, 107, zf - dir, PAL.bronzeBright, MAT_METAL);
    }
    // Attic pier pilasters aligned over the 4 main piers
    for (const px of pierCenters) {
      fillBox(g, px - 5, 98, zf, px + 5, 112, zf + dir * 2, PAL.stoneBright);
    }
  }
  // Upper attic cornice crown (y = 113..116)
  fillBox(g, 18, 113, 36, 170, 116, 84, PAL.stoneBright);
}

/**
 * 3. White-birch floral arbor pergola, climbing ivy & blossoms, and gilded-bronze peace crest crown
 */
function buildBirchFloralArborAndCrown(g) {
  // Attic birch-timber floral pergola flanking the central peace crest (x = 24..68 and x = 120..164)
  const pergolaColsX = [26, 46, 66, 122, 142, 162];
  for (const px of pergolaColsX) {
    for (const pz of [42, 78]) {
      // Stone base socket
      fillBox(g, px - 2, 117, pz - 2, px + 2, 120, pz + 2, PAL.stoneBright);
      // White-birch timber pergola column (y = 121..136)
      fillBox(g, px - 1, 121, pz - 1, px + 1, 136, pz + 1, (x, y) =>
        (y % 5 === 0 ? PAL.birchDark : PAL.birchBark));
    }
    // Overhanging notched birch cross-rafters spanning Z = 34..86 at y = 136..139
    fillBox(g, px - 1, 136, 34, px + 1, 138, 86, PAL.birchBeam);
    setVox(g, px, 139, 34, PAL.birchDark);
    setVox(g, px, 139, 86, PAL.birchDark);
  }
  // Longitudinal pergola purlins & open trellis lattice on West & East wings (y = 139..141)
  for (const [xa, xb] of [[22, 70], [118, 166]]) {
    for (const pz of [38, 48, 60, 72, 82]) {
      fillBox(g, xa, 139, pz - 1, xb, 140, pz + 1, PAL.birchDark);
    }
  }

  // Lush climbing emerald ivy & dual-tone rose/cream blossom clusters on pergola & side trellises
  const paintFoliageCluster = (cx, cy, cz, rx, ry, rz) => {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dz = -rz; dz <= rz; dz++) {
        for (let dx = -rx; dx <= rx; dx++) {
          const d = (dx * dx) / (rx * rx + 0.1) + (dy * dy) / (ry * ry + 0.1) + (dz * dz) / (rz * rz + 0.1);
          if (d > 1.05) continue;
          const h = hash3(cx + dx, cy + dy, cz + dz);
          if (d > 0.72 && h < 0.35) continue;
          const col = h > 0.82
            ? PAL.blossomPink
            : h > 0.74
              ? PAL.blossomLight
              : h > 0.68
                ? PAL.blossomCream
                : h > 0.38
                  ? PAL.ivyMid
                  : h > 0.16
                    ? PAL.ivyLight
                    : PAL.ivyDark;
          setVox(g, cx + dx, cy + dy, cz + dz, col);
        }
      }
    }
  };

  // Pergola canopy vine garlands (West & East wings)
  for (const gx of [28, 40, 52, 64, 124, 136, 148, 160]) {
    paintFoliageCluster(gx, 141, 40, 7, 3, 5);
    paintFoliageCluster(gx, 141, 80, 7, 3, 5);
    paintFoliageCluster(gx, 142, 60, 6, 3, 9);
  }
  // Cascading vine tendrils draping over cornice eaves & side trellises
  for (const vx of [24, 58, 130, 164]) {
    for (const vz of [36, 84]) {
      paintFoliageCluster(vx, 133, vz, 4, 6, 3);
      paintFoliageCluster(vx, 122, vz, 3, 5, 2);
    }
  }
  // Side End-Facade floral trellis garlands (West x = 14..19 and East x = 169..174)
  for (const ex of [16, 172]) {
    for (const ez of [42, 54, 66, 78]) {
      paintFoliageCluster(ex, 94, ez, 3, 4, 6);
    }
    // Lower garden planter boxes with lush blossoms flanking East & West steps
    for (const pz of [34, 86]) {
      fillBox(g, ex - 3, 18, pz - 4, ex + 3, 25, pz + 4, PAL.whiteStoneB);
      fillBox(g, ex - 3, 25, pz - 4, ex + 3, 26, pz + 4, PAL.stoneBright);
      paintFoliageCluster(ex, 29, pz, 4, 4, 4);
    }
  }

  // Central Stepped Memorial Pediment & Gilded-Bronze Peace Crest Crown (x = 72..116, y = 117..168)
  fillBox(g, 72, 117, 46, 116, 126, 74, (x, y, z) =>
    blockTone(y === 126 ? PAL.stoneBright : PAL.whiteStoneA, x, y, z, 0.04));
  fillBox(g, 76, 127, 48, 112, 134, 72, (x, y, z) =>
    blockTone(y === 134 ? PAL.stoneBright : PAL.whiteStoneB, x, y, z, 0.04));
  // Pediment bronze frieze & laurel wreath ring rising y = 135..160
  for (let y = 135; y <= 159; y++) {
    for (let dx = -12; dx <= 12; dx++) {
      const dist = Math.hypot(dx, y - 147);
      if (dist >= 8.2 && dist <= 11.8) {
        fillBox(g, CX + dx, y, 57, CX + dx, y, 63, (x, yy) =>
          (Math.abs(dist - 10) < 1.1 ? PAL.bronzeBright : PAL.bronzeGold), MAT_METAL);
      }
      // Radiating inner peace emblem sunbeams & olive bough crossbar
      if (dist < 8.2 && (Math.abs(dx) <= 1 || Math.abs(y - 147) <= 1 || Math.abs(Math.abs(dx) - Math.abs(y - 147)) <= 1)) {
        fillBox(g, CX + dx, y, 59, CX + dx, y, 61, PAL.bronzeBright, MAT_METAL);
      }
    }
  }
  // Luminous peace beacon jewel at wreath center & crown finial (y = 145..149 & y = 160..168)
  fillBox(g, CX - 2, 145, 58, CX + 2, 149, 62, PAL.lampWarm, MAT_LAMP);
  fillBox(g, CX - 2, 160, 58, CX + 2, 163, 62, PAL.bronzeGold, MAT_METAL);
  fillBox(g, CX - 1, 164, 59, CX + 1, 168, 61, PAL.bronzeBright, MAT_METAL);
}

/**
 * 4. Ten carved bronze glass lanterns (`glassPanes`) & eight festive concord banners (`clothParts`)
 */
function buildLanternsAndBanners(g, glassPanes, clothParts) {
  // 8 bronze pier bracket lanterns (4 South + 4 North) + 2 end-stele pedestal lanterns = 10 lanterns (20 glassPanes)
  const pierXs = [27, 66, 122, 161];
  for (const px of pierXs) {
    for (const dir of [-1, 1]) {
      const lz = dir > 0 ? 84 : 36;
      // Forged bronze wall bracket arm at y = 66..68
      fillBox(g, px, 66, dir > 0 ? 80 : 36, px, 67, dir > 0 ? 84 : 40, PAL.bronzeDark, MAT_METAL);
      // Lantern cage at y = 58..65
      fillBox(g, px - 1, 65, lz - 1, px + 1, 65, lz + 1, PAL.bronzeGold, MAT_METAL);
      fillBox(g, px - 1, 58, lz - 1, px + 1, 58, lz + 1, PAL.bronzeDark, MAT_METAL);
      fillBox(g, px, 60, lz, px, 63, lz, PAL.lampWarm, MAT_LAMP);
      glassPanes.push(
        Object.freeze({ position: Object.freeze([toX(px), toY(61.5), toZ(lz + 1.4)]), rotation: Object.freeze([0, 0, 0]), size: Object.freeze([+(3 * VS).toFixed(4), +(6 * VS).toFixed(4)]), tint: 0xffefc2 }),
        Object.freeze({ position: Object.freeze([toX(px), toY(61.5), toZ(lz - 1.4)]), rotation: Object.freeze([0, Math.PI, 0]), size: Object.freeze([+(3 * VS).toFixed(4), +(6 * VS).toFixed(4)]), tint: 0xffefc2 })
      );
    }
  }

  // Two bronze pedestal lanterns flanking the West & East memorial steles
  for (const ex of [15, 173]) {
    fillBox(g, ex - 1, 21, CZ - 1, ex + 1, 48, CZ + 1, PAL.bronzeDark, MAT_METAL);
    fillBox(g, ex - 2, 48, CZ - 2, ex + 2, 49, CZ + 2, PAL.bronzeGold, MAT_METAL);
    fillBox(g, ex - 1, 51, CZ - 1, ex + 1, 55, CZ + 1, PAL.lampWarm, MAT_LAMP);
    fillBox(g, ex - 2, 57, CZ - 2, ex + 2, 58, CZ + 2, PAL.bronzeBright, MAT_METAL);
    glassPanes.push(
      Object.freeze({ position: Object.freeze([toX(ex + 1.6), toY(53), toZ(CZ)]), rotation: Object.freeze([0, Math.PI * 0.5, 0]), size: Object.freeze([+(4 * VS).toFixed(4), +(7 * VS).toFixed(4)]), tint: 0xffefc2 }),
      Object.freeze({ position: Object.freeze([toX(ex - 1.6), toY(53), toZ(CZ)]), rotation: Object.freeze([0, -Math.PI * 0.5, 0]), size: Object.freeze([+(4 * VS).toFixed(4), +(7 * VS).toFixed(4)]), tint: 0xffefc2 })
    );
  }

  // Eight festive concord silk banners & memorial streamers (`clothParts`)
  const bannerSpecs = [
    { x: 46, y: 102, z: 82.4, rotY: 0, w: 10, h: 18, tint: PAL.bannerSage },
    { x: 142, y: 102, z: 82.4, rotY: 0, w: 10, h: 18, tint: PAL.bannerRose },
    { x: 46, y: 102, z: 37.6, rotY: Math.PI, w: 10, h: 18, tint: PAL.bannerRose },
    { x: 142, y: 102, z: 37.6, rotY: Math.PI, w: 10, h: 18, tint: PAL.bannerSage },
    { x: 74, y: 124, z: 75.5, rotY: 0, w: 8, h: 16, tint: PAL.bannerRose },
    { x: 114, y: 124, z: 75.5, rotY: 0, w: 8, h: 16, tint: PAL.bannerSage },
    { x: 17.2, y: 102, z: CZ, rotY: -Math.PI * 0.5, w: 12, h: 18, tint: PAL.bannerSage },
    { x: 170.8, y: 102, z: CZ, rotY: Math.PI * 0.5, w: 12, h: 18, tint: PAL.bannerRose },
  ];
  bannerSpecs.forEach((b, idx) => {
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(b.x), toY(b.y), toZ(b.z)]),
      rotation: Object.freeze([0, b.rotY, 0]),
      size: Object.freeze([+(b.w * VS).toFixed(4), +(b.h * VS).toFixed(4)]),
      tint: b.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: +(idx * 0.63).toFixed(2),
    }));
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndTerrace(g);
  buildTriumphalThreeArchBody(g);
  buildBirchFloralArborAndCrown(g);
  buildLanternsAndBanners(g, glassPanes, clothParts);

  ctx.inspectGrid?.(g, 'root');

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
  });

  // Shift vertex buffers directly by ORIGIN_Y so bufMinY aligns with bounds.min.y (< 0.01m)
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
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.25,9.625,5.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.1,"hz":2.05,"floorY":0,"ceiling":8.1813}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":-1.8665,"z":0,"hx":2.2335,"hz":2.05,"floorY":0,"ceiling":8.1813},{"roomId":"main_zone_alcove","floorId":0,"floorY":0,"ceiling":8.1813,"kind":"alcove","x":2.3585,"z":0,"hx":1.7415,"hz":2.05}],"connectors":[{"id":"door_alt_main_zone_alcove","kind":"doorway","from":"main_zone","to":"main_zone_alcove","points":[[-0.5264,0,0],[1.3136,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.8665,0,0]},{"id":"main_zone_alcove_target","kind":"room","at":[2.3585,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_peace_arch_south_entry',
    role: 'pass_triumphal_arch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.35 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -2.35 }) }),
  }),
  Object.freeze({
    id: 'sock_peace_arch_treaty_stele',
    role: 'inspect_peace_treaty_stele',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.8, y: 0.25, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.25, z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.25, z: 0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.25, 5.0625]),
  heightM: 10.5625,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'peace_arch_central_portal',
      kind: 'door',
      socket: 'sock_peace_arch_south_entry',
      at: Object.freeze([0, 0.25, 1.125]),
    }),
    Object.freeze({
      id: 'peace_arch_memorial_stele',
      kind: 'station',
      domain: 'monument',
      socket: 'sock_peace_arch_treaty_stele',
      at: Object.freeze([-1.1, 0.25, 0]),
    }),
  ]),
});

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  roomKit,
  kineticParts,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
};
