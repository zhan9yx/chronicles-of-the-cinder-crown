/**
 * LA12 Seat 9 - Frontier Guild Belltower Sentry Post
 * (c6_guild_belltower_sentry_post / 钟楼岗亭)
 *
 * Independent standalone Voxel V3 architecture module.
 * Architectural composition:
 *  1. Solid Grounded Foundation & Corner Buttresses (minY = -1.0m):
 *     1.0m solid rough-stone subterranean foundation skirt with battered anti-ram
 *     plinth, moss-veined stonework, and projecting corner stone buttresses.
 *  2. Ground Floor Arched Guardhouse & Frontier Checkpoint (Floor 0):
 *     Walkable stone-and-timber duty hall with arched stone entry doorway,
 *     cantilevered timber rain-canopy awning with striped valances (`clothParts`),
 *     forged-iron checkpoint gateposts, halberd rack, recessed duty window
 *     (`glassPanes`), East-wall hearth fireplace with real continuous through-flue
 *     chimney stack, and solid interior staircase up to Floor 1.
 *  3. Jettied Half-Timbered Watchroom (Floor 1):
 *     Corbel-supported cantilevered upper story with oak X-braced timber framing,
 *     deep-recessed shuttered watch windows & arrow slits (`glassPanes`), guild
 *     vigilance banners (`clothParts`), patrol lanterns, and solid interior
 *     staircase climbing to the Belfry Gallery.
 *  4. Open Heavy-Timber Belfry Gallery, Great Bronze Alarm Bell & Steep Spire Roof (Floor 2):
 *     Walkable 4-sided open arched timber colonnade with balustrades, heavy oak
 *     headstock yoke suspending a sculpted hollow cast-bronze alarm bell (with
 *     `kineticParts` bell sway and rooftop weathervane spin), steep pyramidal
 *     slate-tile spire roof with gilded ridge ribs, and guild wind-vane finial.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, plaster, timber, tile, iron, brass (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c6_guild_belltower_sentry_post';

const VS = 1 / 16; // 0.0625m human-scale voxel grain
const GRADE = 16; // 1.00m solid subterranean stone foundation -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';

const DIM_X = 148;
const DIM_Y = 236;
const DIM_Z = 148;

const CX = 74;
const CZ = 74;

const PLAN_A = 28;
const PLAN_B = 120;
const PLAN_C = 28;
const PLAN_D = 120;

const FLOOR1_Y = 18; // +0.125m ground sentry guardhouse floor
const FLOOR2_Y = 64; // +3.000m jettied watchroom floor
const FLOOR3_Y = 110; // +5.875m open belfry gallery deck
const PLATE = 158; // +8.875m belfry eave plate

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
  voxelSizeMeters: VS,
  id: entryId,
  name: '钟楼岗亭',
  nameEn: 'Belltower Sentry Post',
  districtId: 'kingdom_morningstar_frontier_guild',
  paletteKey: 'guild_stone_timber_slate',
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  span: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  minY: ORIGIN_Y,
  doorW: 20 / 16,
  doorH: 36 / 16,
});

const HALF_X = DIM_X * 0.5;
const HALF_Z = DIM_Z * 0.5;
const toX = (gx) => +((gx - HALF_X) * VS).toFixed(4);
const toY = (gy) => +((gy - GRADE) * VS).toFixed(4);
const toZ = (gz) => +((gz - HALF_Z) * VS).toFixed(4);

const F1_M = toY(FLOOR1_Y);
const F2_M = toY(FLOOR2_Y);
const F3_M = toY(FLOOR3_Y);
const PLATE_M = toY(PLATE);

const STORY1_H = +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4);
const STORY2_H = +((FLOOR3_Y - FLOOR2_Y) * VS).toFixed(4);
const STORY3_H = +((PLATE - FLOOR3_Y) * VS).toFixed(4);

export const interiorMeta = Object.freeze({
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  walkable: true,
  storyHeightsMeters: Object.freeze([STORY1_H, STORY2_H, STORY3_H]),
  entrances: Object.freeze([
    Object.freeze({
      id: 'sentry_south_archway',
      side: 'front',
      x: toX(CX),
      y: F1_M,
      z: toZ(114),
      clearWidthM: +(20 * VS).toFixed(4),
      clearHeightM: +(36 * VS).toFixed(4),
    }),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_sentry_guardhouse',
      name: '底层值班哨所',
      floor: 0,
      floorY: F1_M,
      ceilingY: toY(62),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(38), y: F1_M, z: toZ(38) }),
        max: Object.freeze({ x: toX(110), y: toY(62), z: toZ(110) }),
      }),
    }),
    Object.freeze({
      id: 'mid_frontier_watchroom',
      name: '中层悬挑瞭望值守室',
      floor: 1,
      floorY: F2_M,
      ceilingY: toY(108),
      openAir: false,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(32), y: F2_M, z: toZ(32) }),
        max: Object.freeze({ x: toX(116), y: toY(108), z: toZ(116) }),
      }),
    }),
    Object.freeze({
      id: 'top_belfry_ringing_deck',
      name: '顶层重木悬钟阁',
      floor: 2,
      floorY: F3_M,
      ceilingY: PLATE_M,
      openAir: true,
      bounds: Object.freeze({
        min: Object.freeze({ x: toX(34), y: F3_M, z: toZ(34) }),
        max: Object.freeze({ x: toX(114), y: PLATE_M, z: toZ(114) }),
      }),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'guardhouse_to_watchroom_stair',
      fromFloor: 0,
      toFloor: 1,
      start: Object.freeze({ x: toX(42), y: F1_M, z: toZ(76) }),
      end: Object.freeze({ x: toX(42), y: F2_M, z: toZ(40) }),
      widthM: +(12 * VS).toFixed(4),
    }),
    Object.freeze({
      id: 'watchroom_to_belfry_stair',
      fromFloor: 1,
      toFloor: 2,
      start: Object.freeze({ x: toX(40), y: F2_M, z: toZ(98) }),
      end: Object.freeze({ x: toX(40), y: F3_M, z: toZ(62) }),
      widthM: +(12 * VS).toFixed(4),
    }),
  ]),
  furnitureZones: Object.freeze([
    Object.freeze({ id: 'sentry_duty_desk', role: 'desk', floor: 0, x: toX(92), y: F1_M, z: toZ(54) }),
    Object.freeze({ id: 'hearth_warming_zone', role: 'hearth', floor: 0, x: toX(104), y: F1_M, z: toZ(74) }),
    Object.freeze({ id: 'watchroom_map_table', role: 'table', floor: 1, x: toX(86), y: F2_M, z: toZ(74) }),
    Object.freeze({ id: 'belfry_rope_station', role: 'bell_pull', floor: 2, x: toX(74), y: F3_M, z: toZ(92) }),
  ]),
});

// Palette sourced from guildFrontierSpecs.js (c6_guild_belltower_sentry_post)
const PAL = Object.freeze({
  foundMain: 0x545963,
  foundAlt: 0x41464f,
  mossPlinth: 0x4e614d,
  quoinStone: 0x878d99,
  stoneLight: 0xa2a8b3,
  wallCream: 0xdfd8c8,
  wallWarm: 0xc4bba8,
  timberDark: 0x543c29,
  timberMid: 0x6c4f37,
  floorA: 0xb59c7b,
  floorB: 0x8c7558,
  threshold: 0x6b707a,
  shutter: 0x3b4d63,
  awningRed: 0x87322b,
  awningCream: 0xebe3d2,
  lanternGlow: 0xffc44f,
  emberGlow: 0xff7e33,
  bronzeDark: 0x7a5c28,
  bronzeMid: 0xb48836,
  bronzeBright: 0xd9a848,
  steel: 0x8c96a1,
  roofMain: 0x465261,
  roofAlt: 0x586678,
  roofRidge: 0x9e8452,
  iron: 0x2c3038,
  bannerBlue: 0x2a4569,
});

function hash3(x, y, z) {
  let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  n = (n ^ (n >> 13)) * 1274126177;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function blockTone(base, x, y, z, amp = 0.08, sx = 4, sy = 3, sz = 4) {
  const bx = Math.floor(x / sx);
  const by = Math.floor(y / sy);
  const bz = Math.floor(z / sz);
  const q = Math.round(hash3(bx, by, bz) * 4) / 4;
  return shadeColorHex(base, 1 + (q * 2 - 1) * amp);
}

const MAT_BY_HEX = new Map([
  [PAL.foundMain, 'ashlar'],
  [PAL.foundAlt, 'ashlar'],
  [PAL.mossPlinth, 'foliage'],
  [PAL.quoinStone, 'ashlar'],
  [PAL.stoneLight, 'ashlar'],
  [PAL.wallCream, 'plaster'],
  [PAL.wallWarm, 'plaster'],
  [PAL.timberDark, 'timber'],
  [PAL.timberMid, 'timber'],
  [PAL.floorA, 'timber'],
  [PAL.floorB, 'timber'],
  [PAL.threshold, 'ashlar'],
  [PAL.shutter, 'timber'],
  [PAL.awningRed, 'fabric'],
  [PAL.awningCream, 'fabric'],
  [PAL.lanternGlow, 'emissive_rune'],
  [PAL.emberGlow, 'emissive_rune'],
  [PAL.bronzeDark, 'brass'],
  [PAL.bronzeMid, 'brass'],
  [PAL.bronzeBright, 'brass'],
  [PAL.steel, 'iron'],
  [PAL.roofMain, 'tile'],
  [PAL.roofAlt, 'tile'],
  [PAL.roofRidge, 'brass'],
  [PAL.iron, 'iron'],
  [PAL.bannerBlue, 'fabric'],
]);
const MAT_ALIAS = new Map([
  ['glow', 'emissive_rune'],
  ['emissive_lamp', 'emissive_rune'],
  ['wood', 'timber'],
  ['bronze', 'brass'],
  ['steel', 'iron'],
  ['cloth', 'fabric'],
  ['stone_ashlar', 'ashlar'],
  ['roof', 'tile'],
  ['slate', 'tile'],
  ['shingle', 'tile'],
  ['moss', 'foliage'],
]);
function resolveMat(mat, color) {
  if (typeof mat === 'string' && mat.length > 0) return MAT_ALIAS.get(mat) || mat;
  if (typeof color === 'number') return MAT_BY_HEX.get(color) || 'ashlar';
  return 'ashlar';
}

function setVox(g, x, y, z, color, mat = null) {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, color, resolveMat(mat, color));
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = null) {
  const xa = Math.max(0, Math.min(x0, x1));
  const xb = Math.min(DIM_X - 1, Math.max(x0, x1));
  const ya = Math.max(0, Math.min(y0, y1));
  const yb = Math.min(DIM_Y - 1, Math.max(y0, y1));
  const za = Math.max(0, Math.min(z0, z1));
  const zb = Math.min(DIM_Z - 1, Math.max(z0, z1));
  const isFn = typeof colorFn === 'function';
  for (let y = ya; y <= yb; y++) {
    for (let z = za; z <= zb; z++) {
      for (let x = xa; x <= xb; x++) {
        const c = isFn ? colorFn(x, y, z) : colorFn;
        g.set(x, y, z, c, resolveMat(mat, isFn ? colorFn : c));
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
 * 1. Solid subterranean stone foundation (minY = -1.0m), anti-ram batter plinth & corner buttresses
 */
function buildFoundationAndButtresses(g) {
  // Solid subterranean foundation y = 0..17
  fillBox(g, 28, 0, 28, 120, GRADE - 1, 120, (x, y, z) => {
    const isOuter = x <= 30 || x >= 118 || z <= 30 || z >= 118;
    if (!isOuter) return PAL.foundAlt;
    const isMoss = y >= 11 && y <= 14 && hash3(Math.floor(x / 3), 1, Math.floor(z / 3)) > 0.65;
    return isMoss ? PAL.mossPlinth : blockTone(y % 4 === 0 ? PAL.foundAlt : PAL.foundMain, x, y, z, 0.07);
  });

  // Ground podium slab y = 16..18 with stepped anti-ram plinth apron
  fillBox(g, 28, 16, 28, 120, 17, 120, (x, y, z) =>
    blockTone(PAL.foundMain, x, y, z, 0.06));
  // Front entry threshold apron steps y = 16..18 at south (z = 121..126)
  fillBox(g, 58, 16, 121, 90, 17, 124, (x, y, z) =>
    blockTone(PAL.threshold, x, y, z, 0.05));
  fillBox(g, 60, 16, 125, 88, 16, 127, (x, y, z) =>
    blockTone(PAL.stoneLight, x, y, z, 0.04));

  // Four stepped stone corner buttresses rising from y = 16..60
  const corners = [
    { x: 34, z: 34, sx: -1, sz: -1 },
    { x: 114, z: 34, sx: 1, sz: -1 },
    { x: 34, z: 114, sx: -1, sz: 1 },
    { x: 114, z: 114, sx: 1, sz: 1 },
  ];
  for (const c of corners) {
    for (let y = 16; y <= 60; y++) {
      const reach = y < 28 ? 6 : y < 44 ? 4 : 2;
      const x0 = c.sx < 0 ? c.x - reach : c.x - 2;
      const x1 = c.sx < 0 ? c.x + 2 : c.x + reach;
      const z0 = c.sz < 0 ? c.z - reach : c.z - 2;
      const z1 = c.sz < 0 ? c.z + 2 : c.z + reach;
      const isCap = y === 27 || y === 43 || y === 60;
      fillBox(g, x0, y, z0, x1, y, z1, (x, yy, z) =>
        blockTone(isCap ? PAL.stoneLight : PAL.quoinStone, x, yy, z, 0.06));
    }
  }
}

/**
 * 2. Floor 0: Stone guardhouse walls, arched doorway, rain awning, checkpoint props & sentry windows
 */
function buildGroundGuardhouse(g, glassPanes, clothParts) {
  const x0 = 34;
  const x1 = 114;
  const z0 = 34;
  const z1 = 114;

  // Interior floor y = 18 (alternating warm oak & stone flagstone)
  fillBox(g, x0 + 4, FLOOR1_Y, z0 + 4, x1 - 4, FLOOR1_Y, z1 - 4, (x, y, z) =>
    ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0 ? PAL.floorA : PAL.floorB));

  const pStoneLight = paint('ashlar', PAL.stoneLight);
  const pQuoinStone = paint('ashlar', PAL.quoinStone);
  const pFoundMain = paint('ashlar', PAL.foundMain);
  const pWallWarm = paint('plaster', PAL.wallWarm);
  const pTimberDark = paint('timber', PAL.timberDark);

  // Stone perimeter walls y = 18..62 (4 voxels thick, 1-voxel paint() sampling)
  for (let y = 18; y <= 62; y++) {
    const isBelt = y === 24 || y === 58 || y === 59;
    const wallFn = (x, yy, z) => {
      const isQuoin = (x <= x0 + 6 || x >= x1 - 6) && (z <= z0 + 6 || z >= z1 - 6);
      if (isBelt) return pStoneLight(x, yy, z);
      if (isQuoin && Math.floor(yy / 5) % 2 === 0) return pQuoinStone(x, yy, z);
      return yy < 26 ? pFoundMain(x, yy, z) : pWallWarm(x, yy, z);
    };
    fillBox(g, x0, y, z0, x1, y, z0 + 3, wallFn);
    fillBox(g, x0, y, z1 - 3, x1, y, z1, wallFn);
    fillBox(g, x0, y, z0, x0 + 3, y, z1, wallFn);
    fillBox(g, x1 - 3, y, z0, x1, y, z1, wallFn);
  }

  // ArchitecturalRelief stepped piers & arched portal surround on ground guardhouse facades
  const frontStamp = wallFrame(g, 'front', z1);
  const rearStamp = wallFrame(g, 'rear', z0);
  const leftStamp = wallFrame(g, 'left', x0);
  const rightStamp = wallFrame(g, 'right', x1);
  steppedPier(rearStamp, { center: CX, base: FLOOR1_Y, spring: 56, half: 2, stone: pQuoinStone, trim: pTimberDark });
  steppedPier(leftStamp, { center: CZ, base: FLOOR1_Y, spring: 56, half: 2, stone: pQuoinStone, trim: pTimberDark });
  steppedPier(rightStamp, { center: CZ, base: FLOOR1_Y, spring: 56, half: 2, stone: pQuoinStone, trim: pTimberDark });
  archRing(frontStamp, {
    center: CX,
    spring: 46,
    radius: 10,
    thickness: 3,
    depth: 2,
    stone: pStoneLight,
    joint: pQuoinStone,
    key: PAL.bronzeBright,
  });

  // Projecting horizontal stone drip belt at y = 58..59
  fillBox(g, x0 - 1, 58, z0 - 1, x1 + 1, 59, z0, PAL.stoneLight);
  fillBox(g, x0 - 1, 58, z1, x1 + 1, 59, z1 + 1, PAL.stoneLight);
  fillBox(g, x0 - 1, 58, z0 - 1, x0, 59, z1 + 1, PAL.stoneLight);
  fillBox(g, x1, 58, z0 - 1, x1 + 1, 59, z1 + 1, PAL.stoneLight);

  // South arched sentry doorway (x = 64..84, y = 19..54)
  clearBox(g, 64, 19, z1 - 4, 84, 46, z1 + 2);
  for (let dx = -10; dx <= 10; dx++) {
    const archH = Math.round(Math.sqrt(Math.max(0, 100 - dx * dx)) * 0.8);
    clearBox(g, CX + dx, 46, z1 - 4, CX + dx, 46 + archH, z1 + 2);
    // Stone voussoir arch ring projecting outward
    for (let r = 1; r <= 3; r++) {
      const yRing = 46 + archH + r;
      setVox(g, CX + dx, yRing, z1 + 1, (dx + r) % 2 === 0 ? PAL.stoneLight : PAL.quoinStone);
      setVox(g, CX + dx, yRing, z1, PAL.quoinStone);
    }
  }
  // Stone door jambs
  fillBox(g, 61, 19, z1, 63, 47, z1 + 1, PAL.quoinStone);
  fillBox(g, 85, 19, z1, 87, 47, z1 + 1, PAL.quoinStone);

  // Cantilevered timber rain-canopy awning over South doorway (x = 54..94, z = 115..128)
  for (let dz = 0; dz <= 13; dz++) {
    const z = z1 + 1 + dz;
    const roofY = 58 - Math.floor(dz * 0.45);
    for (let x = 54; x <= 94; x++) {
      const isStripe = Math.floor((x - 54) / 4) % 2 === 0;
      setVox(g, x, roofY, z, isStripe ? PAL.awningRed : PAL.awningCream);
      setVox(g, x, roofY - 1, z, PAL.timberDark);
    }
  }
  // Timber awning support posts & knee braces at x = 56, 92, z = 126
  for (const px of [56, 92]) {
    fillBox(g, px - 1, 18, 125, px + 1, 52, 127, PAL.timberDark);
    fillBox(g, px - 2, 18, 124, px + 2, 23, 128, PAL.quoinStone);
    for (let k = 0; k <= 5; k++) {
      setVox(g, px, 46 + k, 125 - k, PAL.timberMid);
    }
  }
  // Awning front hanging valance cloth
  clothParts.push(Object.freeze({
    position: Object.freeze([toX(CX), toY(50), toZ(128.4)]),
    rotation: Object.freeze([0, 0, 0]),
    size: Object.freeze([+(38 * VS).toFixed(4), +(6 * VS).toFixed(4)]),
    tint: PAL.awningRed,
    pin: 'top',
    amplitude: 0.04,
    phase: 0.2,
  }));

  // Forged-iron checkpoint barricade posts & halberd rack flanking South entry
  for (const bx of [44, 104]) {
    fillBox(g, bx - 1, 18, 122, bx + 1, 32, 124, PAL.iron, MAT_METAL);
    setVox(g, bx, 33, 123, PAL.bronzeBright, MAT_METAL);
  }
  // Halberd rack at x = 48..54, z = 117
  fillBox(g, 48, 19, 117, 54, 21, 118, PAL.timberDark);
  for (const hx of [49, 51, 53]) {
    fillBox(g, hx, 21, 117, hx, 44, 117, PAL.timberMid);
    fillBox(g, hx, 44, 117, hx + 1, 48, 117, PAL.steel, MAT_METAL);
  }
  // Hanging patrol lantern on East awning post
  fillBox(g, 92, 42, 128, 92, 44, 130, PAL.iron, MAT_METAL);
  fillBox(g, 91, 38, 129, 93, 41, 131, PAL.lanternGlow, MAT_LAMP);

  // Recessed sentry windows on South-East, North, and West walls
  const groundWindows = [
    { side: 'front', x: 100, z: z1, y0: 30, y1: 44, hw: 5 },
    { side: 'rear', x: 56, z: z0, y0: 30, y1: 44, hw: 5 },
    { side: 'rear', x: 92, z: z0, y0: 30, y1: 44, hw: 5 },
    { side: 'left', x: x0, z: 58, y0: 30, y1: 44, hw: 5 },
    { side: 'left', x: x0, z: 90, y0: 30, y1: 44, hw: 5 },
  ];
  for (const w of groundWindows) {
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.x - w.hw, w.y0, w.z - 4, w.x + w.hw, w.y1, w.z + 1);
      // Stone sill & lintel
      fillBox(g, w.x - w.hw - 2, w.y0 - 2, w.z - 1, w.x + w.hw + 2, w.y0 - 1, w.z + dir * 2, PAL.stoneLight);
      fillBox(g, w.x - w.hw - 2, w.y1 + 1, w.z - 1, w.x + w.hw + 2, w.y1 + 2, w.z + dir * 2, PAL.quoinStone);
      // Iron security bars & shutters
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.iron, MAT_METAL);
      fillBox(g, w.x - w.hw, Math.floor((w.y0 + w.y1) / 2), w.z, w.x + w.hw, Math.floor((w.y0 + w.y1) / 2), w.z, PAL.iron, MAT_METAL);
      fillBox(g, w.x - w.hw - 3, w.y0, w.z + dir, w.x - w.hw - 1, w.y1, w.z + dir, PAL.shutter);
      fillBox(g, w.x + w.hw + 1, w.y0, w.z + dir, w.x + w.hw + 3, w.y1, w.z + dir, PAL.shutter);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x), toY((w.y0 + w.y1) * 0.5), toZ(w.z - dir * 1.5)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    } else {
      const dir = -1;
      clearBox(g, w.x - 1, w.y0, w.z - w.hw, w.x + 4, w.y1, w.z + w.hw);
      fillBox(g, w.x + dir * 2, w.y0 - 2, w.z - w.hw - 2, w.x + 1, w.y0 - 1, w.z + w.hw + 2, PAL.stoneLight);
      fillBox(g, w.x + dir * 2, w.y1 + 1, w.z - w.hw - 2, w.x + 1, w.y1 + 2, w.z + w.hw + 2, PAL.quoinStone);
      fillBox(g, w.x, w.y0, w.z, w.x, w.y1, w.z, PAL.iron, MAT_METAL);
      fillBox(g, w.x + dir, w.y0, w.z - w.hw - 3, w.x + dir, w.y1, w.z - w.hw - 1, PAL.shutter);
      fillBox(g, w.x + dir, w.y0, w.z + w.hw + 1, w.x + dir, w.y1, w.z + w.hw + 3, PAL.shutter);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.x - dir * 1.5), toY((w.y0 + w.y1) * 0.5), toZ(w.z)]),
        rotation: Object.freeze([0, -Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((w.y1 - w.y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    }
  }

  // Interior duty desk on North-East quadrant
  fillBox(g, 84, 19, 44, 100, 29, 54, PAL.timberMid);
  clearBox(g, 87, 19, 46, 97, 27, 54);
  fillBox(g, 90, 30, 48, 92, 33, 50, PAL.lanternGlow, MAT_LAMP);
}

/**
 * 3. Real continuous East-wall hearth fireplace & through-flue stone chimney (y = 18..184)
 */
function buildChimneyAndHearth(g) {
  // Ground floor hearth box projecting East (x = 111..124, z = 62..86, y = 16..56)
  fillBox(g, 111, 16, 62, 124, 56, 86, (x, y, z) =>
    blockTone(y % 6 === 0 ? PAL.quoinStone : PAL.foundMain, x, y, z, 0.06));
  // Open firebox cavity facing interior guardhouse (x = 110..119, z = 67..81, y = 19..34)
  clearBox(g, 110, 19, 67, 119, 34, 81);
  // Warm glowing hearth embers inside firebox
  fillBox(g, 115, 19, 71, 118, 21, 77, PAL.emberGlow, MAT_LAMP);
  fillBox(g, 114, 19, 70, 118, 20, 70, PAL.iron, MAT_METAL);
  fillBox(g, 114, 19, 78, 118, 20, 78, PAL.iron, MAT_METAL);

  // Tapered external chimney shaft rising past Floor 2 and Belfry eaves (y = 57..182)
  for (let y = 57; y <= 182; y++) {
    const xOut = y < 110 ? 124 : 122;
    const zHalf = y < 110 ? 9 : 7;
    const isBand = y === 64 || y === 110 || y === 158 || y === 178 || y === 182;
    fillBox(g, 114, y, CZ - zHalf, xOut, y, CZ + zHalf, (x, yy, z) =>
      blockTone(isBand ? PAL.stoneLight : PAL.quoinStone, x, yy, z, 0.06));
    // Real continuous hollow smoke flue shaft!
    clearBox(g, 116, y, CZ - 3, xOut - 2, y, CZ + 3);
  }
  // Chimney crown cap piers with smoke vents at y = 183..186
  for (const [ox, oz] of [[115, CZ - 6], [121, CZ - 6], [115, CZ + 6], [121, CZ + 6]]) {
    fillBox(g, ox, 183, oz, ox + 1, 185, oz + 1, PAL.quoinStone);
  }
  fillBox(g, 114, 186, CZ - 7, 122, 187, CZ + 7, PAL.stoneLight);
}

/**
 * 4. Floor 1: Corbel-jettied half-timbered watchroom, shuttered windows, banners & interior stairs
 */
function buildJettiedWatchroom(g, glassPanes, clothParts) {
  const x0 = 28;
  const x1 = 120;
  const z0 = 28;
  const z1 = 120;

  // Carved timber jetty corbel brackets under overhang (y = 56..63)
  for (let i = 32; i <= 116; i += 12) {
    for (let step = 0; step < 6; step++) {
      const y = 57 + step;
      // South & North corbels
      fillBox(g, i - 1, y, 114, i + 1, y, 114 + step + 1, PAL.timberDark);
      fillBox(g, i - 1, y, 34 - step - 1, i + 1, y, 34, PAL.timberDark);
      // West & East corbels
      fillBox(g, 34 - step - 1, y, i - 1, 34, y, i + 1, PAL.timberDark);
      if (i < 60 || i > 88) {
        fillBox(g, 114, y, i - 1, 114 + step + 1, y, i + 1, PAL.timberDark);
      }
    }
  }

  // Floor 2 oak floor deck y = 63..64
  fillBox(g, x0, 63, z0, x1, FLOOR2_Y, z1, (x, y, z) =>
    (y === 63 ? PAL.timberDark : ((x + z) % 8 < 4 ? PAL.floorA : PAL.floorB)));

  // Half-timbered walls y = 65..108 (4 voxels thick with proud outer timber framing!)
  for (let y = 65; y <= 108; y++) {
    const isRail = y <= 67 || y === 84 || y >= 106;
    const plasterFn = (x, yy, z) => blockTone(PAL.wallCream, x, yy, z, 0.04, 6, 4, 6);
    fillBox(g, x0 + 1, y, z0 + 1, x1 - 1, y, z0 + 3, isRail ? PAL.timberDark : plasterFn);
    fillBox(g, x0 + 1, y, z1 - 3, x1 - 1, y, z1 - 1, isRail ? PAL.timberDark : plasterFn);
    fillBox(g, x0 + 1, y, z0 + 1, x0 + 3, y, z1 - 1, isRail ? PAL.timberDark : plasterFn);
    fillBox(g, x1 - 3, y, z0 + 1, x1 - 1, y, z1 - 1, isRail ? PAL.timberDark : plasterFn);
  }

  // Proud external timber posts, sill beams, and diagonal X-braces projecting +1 voxel on all 4 facades
  const posts = [28, 46, 64, 84, 102, 120];
  for (const p of posts) {
    fillBox(g, p - 1, 64, z1 - 1, p + 1, 108, z1 + 1, PAL.timberDark);
    fillBox(g, p - 1, 64, z0 - 1, p + 1, 108, z0 + 1, PAL.timberDark);
    fillBox(g, x0 - 1, 64, p - 1, x0 + 1, 108, p + 1, PAL.timberDark);
    if (p < 62 || p > 86) {
      fillBox(g, x1 - 1, 64, p - 1, x1 + 1, 108, p + 1, PAL.timberDark);
    }
  }
  // Horizontal external timber rails & projecting molded stringcourses at y = 65..67, 84..85, 105..108
  for (const [ya, yb] of [[65, 67], [84, 85], [105, 108]]) {
    fillBox(g, x0 - 1, ya, z1, x1 + 1, yb, z1 + 1, PAL.timberDark);
    fillBox(g, x0 - 1, ya, z0 - 1, x1 + 1, yb, z0, PAL.timberDark);
    fillBox(g, x0 - 1, ya, z0 - 1, x0, yb, z1 + 1, PAL.timberDark);
    fillBox(g, x1, ya, z0 - 1, x1 + 1, yb, z1 + 1, PAL.timberDark);
  }
  // Projecting pent-eave window hoods (y = 102..105) & corbelled flower/signal ledges (y = 82..84) on all 4 facades
  for (const dir of [-1, 1]) {
    const zf = dir > 0 ? z1 : z0;
    fillBox(g, 48, 103, zf + dir, 100, 105, zf + dir * 3, PAL.roofMain);
    fillBox(g, 52, 82, zf + dir, 96, 84, zf + dir * 3, PAL.timberMid);
    const xf = dir > 0 ? x1 : x0;
    fillBox(g, xf + dir, 103, 36, xf + dir * 3, 105, 112, PAL.roofMain);
    fillBox(g, xf + dir, 82, 36, xf + dir * 3, 84, 112, PAL.timberMid);
  }
  // Intermediate stone pilasters on Floor 0 Rear, Left & East flanking bays for deeper lower-wall relief
  fillBox(g, CX - 4, 18, 31, CX + 4, 58, 34, (x, y, z) => blockTone(PAL.quoinStone, x, y, z, 0.05));
  fillBox(g, 31, 18, CZ - 4, 34, 58, CZ + 4, (x, y, z) => blockTone(PAL.quoinStone, x, y, z, 0.05));
  fillBox(g, 114, 18, 45, 117, 58, 53, (x, y, z) => blockTone(PAL.quoinStone, x, y, z, 0.05));
  fillBox(g, 114, 18, 95, 117, 58, 103, (x, y, z) => blockTone(PAL.quoinStone, x, y, z, 0.05));
  // Diagonal X-bracing in corner bays (y = 68..83)
  for (let k = 0; k < 16; k++) {
    const y = 68 + k;
    // South & North corner bays
    setVox(g, 30 + k, y, z1, PAL.timberMid);
    setVox(g, 45 - k, y, z1, PAL.timberMid);
    setVox(g, 103 + k, y, z1, PAL.timberMid);
    setVox(g, 118 - k, y, z1, PAL.timberMid);
    setVox(g, 30 + k, y, z0, PAL.timberMid);
    setVox(g, 45 - k, y, z0, PAL.timberMid);
    setVox(g, 103 + k, y, z0, PAL.timberMid);
    setVox(g, 118 - k, y, z0, PAL.timberMid);
    // West & East corner bays
    setVox(g, x0, y, 30 + k, PAL.timberMid);
    setVox(g, x0, y, 45 - k, PAL.timberMid);
    setVox(g, x0, y, 103 + k, PAL.timberMid);
    setVox(g, x0, y, 118 - k, PAL.timberMid);
    setVox(g, x1, y, 30 + k, PAL.timberMid);
    setVox(g, x1, y, 45 - k, PAL.timberMid);
    setVox(g, x1, y, 103 + k, PAL.timberMid);
    setVox(g, x1, y, 118 - k, PAL.timberMid);
  }

  // Deep-recessed watchroom windows with brass mullions, shutters & glassPanes on all 4 facades
  const midWindows = [
    { side: 'front', cx: CX, cz: z1, hw: 7 },
    { side: 'rear', cx: CX, cz: z0, hw: 7 },
    { side: 'left', cx: x0, cz: CZ, hw: 7 },
    { side: 'right', cx: x1, cz: 46, hw: 5 },
    { side: 'right', cx: x1, cz: 102, hw: 5 },
  ];
  for (const w of midWindows) {
    const y0 = 86;
    const y1 = 102;
    if (w.side === 'front' || w.side === 'rear') {
      const dir = w.side === 'front' ? 1 : -1;
      clearBox(g, w.cx - w.hw, y0, w.cz - 4, w.cx + w.hw, y1, w.cz + 1);
      fillBox(g, w.cx - w.hw - 2, y0 - 2, w.cz - 1, w.cx + w.hw + 2, y0 - 1, w.cz + dir * 2, PAL.timberDark);
      fillBox(g, w.cx - w.hw - 2, y1 + 1, w.cz - 1, w.cx + w.hw + 2, y1 + 2, w.cz + dir * 2, PAL.timberDark);
      // Brass mullions
      fillBox(g, w.cx, y0, w.cz - dir, w.cx, y1, w.cz - dir, PAL.bronzeBright, MAT_METAL);
      fillBox(g, w.cx - w.hw, 94, w.cz - dir, w.cx + w.hw, 94, w.cz - dir, PAL.bronzeBright, MAT_METAL);
      // Open wooden shutters
      fillBox(g, w.cx - w.hw - 4, y0, w.cz + dir, w.cx - w.hw - 1, y1, w.cz + dir, PAL.shutter);
      fillBox(g, w.cx + w.hw + 1, y0, w.cz + dir, w.cx + w.hw + 4, y1, w.cz + dir, PAL.shutter);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.cx), toY((y0 + y1) * 0.5), toZ(w.cz - dir * 1.6)]),
        rotation: Object.freeze([0, dir > 0 ? 0 : Math.PI, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    } else {
      const dir = w.side === 'right' ? 1 : -1;
      clearBox(g, w.cx - 4, y0, w.cz - w.hw, w.cx + 4, y1, w.cz + w.hw);
      fillBox(g, w.cx - 1, y0 - 2, w.cz - w.hw - 2, w.cx + dir * 2, y0 - 1, w.cz + w.hw + 2, PAL.timberDark);
      fillBox(g, w.cx - 1, y1 + 1, w.cz - w.hw - 2, w.cx + dir * 2, y1 + 2, w.cz + w.hw + 2, PAL.timberDark);
      fillBox(g, w.cx - dir, y0, w.cz, w.cx - dir, y1, w.cz, PAL.bronzeBright, MAT_METAL);
      fillBox(g, w.cx - dir, 94, w.cz - w.hw, w.cx - dir, 94, w.cz + w.hw, PAL.bronzeBright, MAT_METAL);
      fillBox(g, w.cx + dir, y0, w.cz - w.hw - 4, w.cx + dir, y1, w.cz - w.hw - 1, PAL.shutter);
      fillBox(g, w.cx + dir, y0, w.cz + w.hw + 1, w.cx + dir, y1, w.cz + w.hw + 4, PAL.shutter);
      glassPanes.push(Object.freeze({
        position: Object.freeze([toX(w.cx - dir * 1.6), toY((y0 + y1) * 0.5), toZ(w.cz)]),
        rotation: Object.freeze([0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]),
        size: Object.freeze([+(w.hw * 2 * VS).toFixed(4), +((y1 - y0) * VS).toFixed(4)]),
        tint: 0xffe4a8,
      }));
    }
  }

  // Four frontier guild vigilance banners hanging from Floor 2 brackets (1 per facade)
  const banners = [
    { x: 55, z: z1 + 3, rotY: 0, tint: PAL.awningRed },
    { x: 93, z: z1 + 3, rotY: 0, tint: PAL.bannerBlue },
    { x: CX, z: z0 - 3, rotY: Math.PI, tint: PAL.awningRed },
    { x: x0 - 3, z: CZ, rotY: -Math.PI * 0.5, tint: PAL.bannerBlue },
    { x: x1 + 3, z: 46, rotY: Math.PI * 0.5, tint: PAL.awningRed },
  ];
  banners.forEach((bn, idx) => {
    const isZ = bn.rotY === 0 || Math.abs(bn.rotY - Math.PI) < 0.01;
    if (isZ) {
      fillBox(g, bn.x - 4, 83, bn.z, bn.x + 4, 83, bn.z, PAL.bronzeMid, MAT_METAL);
    } else {
      fillBox(g, bn.x, 83, bn.z - 4, bn.x, 83, bn.z + 4, PAL.bronzeMid, MAT_METAL);
    }
    clothParts.push(Object.freeze({
      position: Object.freeze([toX(bn.x), toY(72), toZ(bn.z)]),
      rotation: Object.freeze([0, bn.rotY, 0]),
      size: Object.freeze([+(8 * VS).toFixed(4), +(20 * VS).toFixed(4)]),
      tint: bn.tint,
      pin: 'top',
      amplitude: 0.06,
      phase: +(idx * 0.71).toFixed(2),
    }));
  });

  // Solid interior staircase 1: Ground Floor (y = 18) -> Watchroom (y = 64) along West wall
  clearBox(g, 38, 63, 38, 50, 65, 62); // stairwell hatch opening in Floor 2 deck
  for (let step = 0; step < 23; step++) {
    const sy = 19 + step * 2;
    const sz = 78 - Math.floor(step * 1.6);
    fillBox(g, 39, sy - 1, sz - 2, 49, sy, sz, PAL.timberMid);
  }
}

/**
 * 5. Floor 2: Open heavy-timber belfry gallery, great cast-bronze alarm bell & steep slate spire roof
 */
function buildBelfryAndSpireRoof(g) {
  const x0 = 30;
  const x1 = 118;
  const z0 = 30;
  const z1 = 118;

  // Belfry deck y = 109..110 with molded outer cornice trim
  fillBox(g, x0 - 2, 109, z0 - 2, x1 + 2, FLOOR3_Y, z1 + 2, (x, y, z) => {
    const isOuter = x <= x0 || x >= x1 || z <= z0 || z >= z1;
    return isOuter ? PAL.timberDark : ((x + z) % 8 < 4 ? PAL.floorA : PAL.floorB);
  });

  // Solid interior staircase 2: Watchroom (y = 64) -> Belfry Deck (y = 110) along South-West wall
  clearBox(g, 36, 109, 60, 48, 111, 84); // hatch opening in Belfry deck
  for (let step = 0; step < 23; step++) {
    const sy = 65 + step * 2;
    const sz = 100 - Math.floor(step * 1.6);
    fillBox(g, 37, sy - 1, sz - 2, 47, sy, sz, PAL.timberMid);
  }

  // Carved timber balustrades & iron railings around all 4 sides of open belfry (y = 111..124)
  for (let i = x0; i <= x1; i++) {
    const isBaluster = i % 5 === 0;
    // Top & bottom rail
    fillBox(g, i, 123, z0, i, 124, z0 + 2, PAL.timberDark);
    fillBox(g, i, 123, z1 - 2, i, 124, z1, PAL.timberDark);
    fillBox(g, x0, 123, i, x0 + 2, 124, i, PAL.timberDark);
    fillBox(g, x1 - 2, 123, i, x1, 124, i, PAL.timberDark);
    if (isBaluster) {
      fillBox(g, i, 111, z0 + 1, i, 122, z0 + 1, PAL.timberMid);
      fillBox(g, i, 111, z1 - 1, i, 122, z1 - 1, PAL.timberMid);
      fillBox(g, x0 + 1, 111, i, x0 + 1, 122, i, PAL.timberMid);
      fillBox(g, x1 - 1, 111, i, x1 - 1, 122, i, PAL.timberMid);
    }
  }

  // Heavy corner & intermediate belfry timber colonnade piers (y = 111..158) with arched knee-braces
  const belfryPosts = [
    [x0 + 2, z0 + 2], [x1 - 2, z0 + 2], [x0 + 2, z1 - 2], [x1 - 2, z1 - 2],
    [CX - 16, z0 + 2], [CX + 16, z0 + 2], [CX - 16, z1 - 2], [CX + 16, z1 - 2],
    [x0 + 2, CZ - 16], [x0 + 2, CZ + 16], [x1 - 2, CZ - 16], [x1 - 2, CZ + 16],
  ];
  for (const [px, pz] of belfryPosts) {
    fillBox(g, px - 2, 111, pz - 2, px + 2, 158, pz + 2, PAL.timberDark);
    fillBox(g, px - 2, 124, pz - 2, px + 2, 124, pz + 2, PAL.bronzeMid, MAT_METAL);
    fillBox(g, px - 2, 155, pz - 2, px + 2, 155, pz + 2, PAL.bronzeMid, MAT_METAL);
  }
  // Overhead belfry eave beam & curved arch knee-braces
  fillBox(g, x0 - 1, 154, z0 - 1, x1 + 1, 158, z0 + 3, PAL.timberDark);
  fillBox(g, x0 - 1, 154, z1 - 3, x1 + 1, 158, z1 + 1, PAL.timberDark);
  fillBox(g, x0 - 1, 154, z0 - 1, x0 + 3, 158, z1 + 1, PAL.timberDark);
  fillBox(g, x1 - 3, 154, z0 - 1, x1 + 1, 158, z1 + 1, PAL.timberDark);

  // Curved timber arch spandrels between belfry posts (y = 146..153)
  for (let k = 0; k <= 7; k++) {
    const y = 146 + k;
    const span = 7 - k;
    for (const px of [x0 + 4, CX - 14, CX + 14, x1 - 4]) {
      fillBox(g, px - span, y, z1 - 2, px + span, y, z1, PAL.timberMid);
      fillBox(g, px - span, y, z0, px + span, y, z0 + 2, PAL.timberMid);
    }
    for (const pz of [z0 + 4, CZ - 14, CZ + 14, z1 - 4]) {
      fillBox(g, x0, y, pz - span, x0 + 2, y, pz + span, PAL.timberMid);
      fillBox(g, x1 - 2, y, pz - span, x1, y, pz + span, PAL.timberMid);
    }
  }

  // Four glowing corner belfry signal lanterns at y = 142..149
  for (const [lx, lz] of [[x0 - 2, z0 - 2], [x1 + 2, z0 - 2], [x0 - 2, z1 + 2], [x1 + 2, z1 + 2]]) {
    fillBox(g, lx, 148, lz, lx, 153, lz, PAL.iron, MAT_METAL);
    fillBox(g, lx - 1, 143, lz - 1, lx + 1, 147, lz + 1, PAL.lanternGlow, MAT_LAMP);
    fillBox(g, lx - 1, 142, lz - 1, lx + 1, 142, lz + 1, PAL.iron, MAT_METAL);
  }

  // Overhead heavy oak bell-frame yoke & iron straps (y = 148..155)
  fillBox(g, CX - 20, 150, CZ - 3, CX + 20, 154, CZ + 3, PAL.timberDark);
  fillBox(g, CX - 3, 150, CZ - 20, CX + 3, 154, CZ + 20, PAL.timberDark);
  fillBox(g, CX - 5, 148, CZ - 5, CX + 5, 155, CZ + 5, PAL.iron, MAT_METAL);

  // Great Cast-Bronze Alarm Bell (y = 128..148) — hollow flared silhouette + clapper!
  for (let y = 128; y <= 148; y++) {
    const t = (y - 128) / 20; // 0 = mouth, 1 = crown
    const rOut = Math.round(11.5 - t * 6.5 + (y <= 131 ? 1.5 : 0));
    const rIn = Math.max(0, rOut - 2);
    for (let dz = -rOut; dz <= rOut; dz++) {
      for (let dx = -rOut; dx <= rOut; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > rOut + 0.3 || dist < rIn) continue;
        const isBand = y === 130 || y === 138 || y === 145;
        const col = isBand ? PAL.bronzeBright : (y % 3 === 0 ? PAL.bronzeMid : PAL.bronzeDark);
        setVox(g, CX + dx, y, CZ + dz, col, MAT_METAL);
      }
    }
  }
  // Bell clapper ball & pull rod
  fillBox(g, CX, 125, CZ, CX, 144, CZ, PAL.iron, MAT_METAL);
  fillBox(g, CX - 2, 124, CZ - 2, CX + 2, 127, CZ + 2, PAL.bronzeBright, MAT_METAL);

  // Steep pyramidal slate-tile spire roof (y = 158..212) with gilded corner ridge ribs
  for (let y = 158; y <= 212; y++) {
    const t = (y - 158) / 54;
    const hw = Math.max(2, Math.round(52 * (1 - t) + 3 * Math.pow(1 - t, 3)));
    const inner = Math.max(0, hw - 3);
    for (let dz = -hw; dz <= hw; dz++) {
      for (let dx = -hw; dx <= hw; dx++) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax < inner && az < inner) continue;
        const isRidge = Math.abs(ax - az) <= 1 && ax >= hw - 2;
        const isEaveTrim = y <= 160;
        const isShingleStep = (y % 4 === 0) && ((ax + az) % 6 < 3);
        const col = isRidge
          ? PAL.roofRidge
          : isEaveTrim
            ? PAL.timberDark
            : isShingleStep
              ? PAL.roofAlt
              : blockTone(PAL.roofMain, CX + dx, y, CZ + dz, 0.05, 5, 3, 5);
        setVox(g, CX + dx, y, CZ + dz, col, isRidge ? MAT_METAL : null);
      }
    }
  }

  // Rooftop gilded bronze finial lantern & frontier guild weathervane (y = 213..232)
  fillBox(g, CX - 3, 213, CZ - 3, CX + 3, 215, CZ + 3, PAL.bronzeMid, MAT_METAL);
  fillBox(g, CX - 2, 216, CZ - 2, CX + 2, 218, CZ + 2, PAL.bronzeBright, MAT_METAL);
  fillBox(g, CX, 219, CZ, CX, 232, CZ, PAL.iron, MAT_METAL);
  // Weathervane arrow & tail fin at y = 225..228
  fillBox(g, CX - 10, 226, CZ, CX + 10, 227, CZ, PAL.bronzeBright, MAT_METAL);
  fillBox(g, CX - 10, 225, CZ, CX - 7, 229, CZ, PAL.bronzeGold || PAL.bronzeMid, MAT_METAL);
  fillBox(g, CX + 7, 225, CZ, CX + 9, 228, CZ, PAL.bronzeBright, MAT_METAL);
  // Cardinal cross-arms at y = 222
  fillBox(g, CX - 5, 222, CZ, CX + 5, 222, CZ, PAL.bronzeMid, MAT_METAL);
  fillBox(g, CX, 222, CZ - 5, CX, 222, CZ + 5, PAL.bronzeMid, MAT_METAL);
}

function _s2w6BaseBuild(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, resolveMat(m, c));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _origBox(x0, y0, z0, x1, y1, z1, c, resolveMat(m, c));
  const glassPanes = [];
  const clothParts = [];

  buildFoundationAndButtresses(g);
  buildGroundGuardhouse(g, glassPanes, clothParts);
  buildChimneyAndHearth(g);
  buildJettiedWatchroom(g, glassPanes, clothParts);
  buildBelfryAndSpireRoof(g);

  ctx.inspectGrid?.(g, 'root');

  const kineticParts = Object.freeze([
    Object.freeze({
      id: 'belfry_great_bronze_bell',
      kind: 'pendulum_sway',
      pivot: Object.freeze([toX(CX), toY(150), toZ(CZ)]),
      axis: Object.freeze([1, 0, 0]),
      amplitudeRad: 0.08,
      frequencyHz: 0.45,
    }),
    Object.freeze({
      id: 'spire_guild_weathervane',
      kind: 'wind_vane',
      pivot: Object.freeze([toX(CX), toY(226), toZ(CZ)]),
      axis: Object.freeze([0, 1, 0]),
      amplitudeRad: 0.35,
      frequencyHz: 0.2,
    }),
  ]);

  const h = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes: Object.freeze(glassPanes),
    clothParts: Object.freeze(clothParts),
    kineticParts,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;
  return h;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":4.2813},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":3.3813},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":4.2813},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.7284,"y":0.125,"z":0.2203},"yaw":3.1416},"contactLocal":{"position":{"x":-0.7284,"y":0.125,"z":-0.5297},"yaw":3.1416},"exitLocal":{"position":{"x":-0.7284,"y":0.125,"z":0.2203},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":0.7284,"y":0.125,"z":1.0678},"yaw":3.1416},"contactLocal":{"position":{"x":0.7284,"y":0.125,"z":0.3178},"yaw":3.1416},"exitLocal":{"position":{"x":0.7284,"y":0.125,"z":1.0678},"yaw":6.2832}},{"id":"sock_ledger_lectern_text","kind":"text","approachLocal":{"position":{"x":0.5203,"y":0.975,"z":0.1703},"yaw":3.1416},"contactLocal":{"position":{"x":0.5203,"y":0.975,"z":-0.5297},"yaw":3.1416},"exitLocal":{"position":{"x":0.5203,"y":0.975,"z":0.1703},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,3.3813]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.7284,0.125,-0.5297],"domain":"scribing"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[0.7284,0.125,0.3178]},{"id":"ledger_lectern_text","kind":"text","socket":"sock_ledger_lectern_text","at":[0.5203,0.975,-0.5297]},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0,1]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[7.7376,15.3625,7.8626],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.4763,0.25,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-1.2654,0.25,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-1.4763,0.25,0],"yaw":0,"sizeM":[0.93,2.95,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.2654,"z":0,"hx":1.3709,"hz":2.6838,"floorY":0.25,"ceiling":2.6},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.4109,"z":0,"hx":1.2254,"hz":2.6838,"floorY":0.25,"ceiling":2.6},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-1.2654,"z":0,"hx":1.3709,"hz":2.6838,"floorY":3,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.4109,"z":0,"hx":1.2254,"hz":2.6838,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.58,0.25,0],[0.7982,0.25,0]]},{"id":"door_plan_primary_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-0.58,3,0],[0.7982,3,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.2654,0.25,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.4109,0.25,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-1.2654,3,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.4109,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.85,"points":[[0,0,-1.15],[0,2.75,1.15]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_main_nave","floorId":0,"kind":"hall","x":-1.4763,"z":0,"hx":1.16,"hz":2.6838,"floorY":0.25,"ceiling":2.6},{"roomId":"f0_archive_alcove","floorId":0,"kind":"storage","x":1.1999,"z":0,"hx":1.4364,"hz":2.6838,"floorY":0.25,"ceiling":2.6},{"roomId":"f1_gallery_walk","floorId":1,"kind":"storage","x":-1.4763,"z":0,"hx":1.16,"hz":2.6838,"floorY":3,"ceiling":3.25},{"roomId":"f1_scribe_chamber","floorId":1,"kind":"bedroom","x":1.1999,"z":0,"hx":1.4364,"hz":2.6838,"floorY":3,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_main_nave","to":"f0_archive_alcove","points":[[-0.8963,0.25,0],[0.4817,0.25,0]]},{"id":"door_plan_alt_f1","kind":"doorway","from":"f1_gallery_walk","to":"f1_scribe_chamber","points":[[-0.8963,3,0],[0.4817,3,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_main_nave","to":"f1_gallery_walk"}],"targets":[{"id":"target_f0_main_nave","kind":"room","at":[-1.4763,0.25,0]},{"id":"target_f0_archive_alcove","kind":"room","at":[1.1999,0.25,0]},{"id":"target_f1_gallery_walk","kind":"room","at":[-1.4763,3,0]},{"id":"target_f1_scribe_chamber","kind":"room","at":[1.1999,3,0]}],"parts":[{"id":"finish_trim","roomId":"f0_main_nave"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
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
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
