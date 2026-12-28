/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/p3a_flatbread_soup_stall.js
 * Phase 3 Wave P3A09 (HM Hearth Rework - missing_glow + high-amplitude clothParts):
 * `c8_str_flatbread_soup_stall` (烤饼热汤摊 / Clay-Oven Flatbread and Hot Soup Stall).
 *
 * Town-square street-food stall architecture grounded at y = 0:
 * - Cobblestone square pad with a mortised oak timber stall frame, sloped
 *   terracotta-and-cream striped canvas awning, twin warm hanging eaves lanterns
 *   (`emissive_lamp`), and four high-amplitude fluttering `clothParts` (front valance
 *   curtains + twin corner shop pennants, `amplitude: 0.16..0.19`, preserved in LOD0 & LOD1).
 * - Beehive clay tandoor flatbread oven with glowing ember bed and roaring flame tongues
 *   (`emissive_lamp`, >= 2x2x2 thick fire core), capped with a riveted wrought-iron smoke
 *   hood and tall vertical iron flue pipe housing a TRUE unobstructed hollow chimney flue
 *   (`interiorMeta.flueChannels` & `facilities.hearths` with `flueTopPos`).
 * - Recessed red-brick soup-kettle hearth with glowing firebox coals & flames (`emissive_lamp`),
 *   hammered-copper stewpot and brass ladle, planked oak serving counter stacked with golden
 *   flatbreads, wooden soup bowls, glazed spice jars, and overhead hanging dried herb bunches.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c8_str_flatbread_soup_stall';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 124; // 2.48m
const DIM_Y = 132; // 2.64m
const DIM_Z = 92; // 1.84m
const CX = 62;
const CZ = 46;

// Clay oven iron hood & vertical chimney flue coordinates
const OCX = 32;
const OCZ = 34;
const FLUE_X0 = 29;
const FLUE_X1 = 35;
const FLUE_Z0 = 31;
const FLUE_Z1 = 37;
const FLUE_BOTTOM_V = 36;
const FLUE_TOP_V = 127;

export const facadePlan = Object.freeze({
  a: 4,
  b: 120,
  c: 4,
  d: 88,
  grade: 0,
  plate: 92,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const FLUE_TOP_POS = localPos(OCX, FLUE_TOP_V, OCZ);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'flatbread_oven_iron_flue_pipe',
  kind: 'chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  flueTopPos: FLUE_TOP_POS,
  radius: r4(3.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localPos(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localPos(FLUE_X1 + 1, FLUE_TOP_V + 1, FLUE_Z1 + 1),
  hollow: true,
  openTop: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(90 * VOXEL_SIZE),
    r3((FLUE_TOP_V - 90) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'clay_tandoor_flatbread_oven',
      kind: 'beehive_clay_oven',
      fireboxCenter: localPos(OCX, 34, OCZ + 8),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      flueTopPos: FLUE_TOP_POS,
      topOutlet: FLUE_TOP_POS,
      supportsCooking: true,
      liveShaderFire: true,
      liveShaderSmoke: true,
      emissiveFireGlow: true,
    }),
    Object.freeze({
      id: 'brick_soup_kettle_hearth',
      kind: 'soup_kettle_hearth',
      fireboxCenter: localPos(68, 12, 42),
      cauldronCenter: localPos(68, 36, 34),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      flueTopPos: FLUE_TOP_POS,
      topOutlet: FLUE_TOP_POS,
      supportsCooking: true,
      liveShaderFire: true,
      liveShaderSmoke: true,
      emissiveFireGlow: true,
    }),
  ]),
});

// High-amplitude fluttering awning valances & twin corner shop pennants (preserved in LOD0 & LOD1)
export const clothParts = Object.freeze([
  Object.freeze({
    position: localPos(32, 87, 85),
    size: Object.freeze([0.52, 0.14]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xb8462c,
    pin: 'top',
    amplitude: 0.16,
    phase: 0.0,
  }),
  Object.freeze({
    position: localPos(92, 87, 85),
    size: Object.freeze([0.52, 0.14]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xede2ca,
    pin: 'top',
    amplitude: 0.16,
    phase: 1.4,
  }),
  Object.freeze({
    position: localPos(2, 73, 75),
    size: Object.freeze([0.14, 0.42]),
    rotation: Object.freeze([0, 0.35, 0]),
    tint: 0xc93b24,
    pin: 'top',
    amplitude: 0.19,
    phase: 0.7,
  }),
  Object.freeze({
    position: localPos(121, 73, 75),
    size: Object.freeze([0.14, 0.42]),
    rotation: Object.freeze([0, -0.35, 0]),
    tint: 0xd99b32,
    pin: 'top',
    amplitude: 0.18,
    phase: 2.3,
  }),
]);

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  functionalSlotType: 'cooking_hearth',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stall_hearth',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.92, z: 0.56 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.18 }) }),
    }),
    Object.freeze({
      id: 'sock_stall_counter',
      role: 'display',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.05 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.96, z: 0.42 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.18 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'flatbread_soup_station',
      kind: 'station',
      domain: 'hearth_cooking',
      socket: 'sock_stall_hearth',
      at: Object.freeze([0, 0.92, 0.56]),
    }),
    Object.freeze({
      id: 'flatbread_soup_display',
      kind: 'display',
      socket: 'sock_stall_counter',
      at: Object.freeze([0.25, 0.96, 0.42]),
      clearanceM: Object.freeze([1.4, 0.45, 0.5]),
      accepts: Object.freeze(['soup', 'bread', 'bowl', 'dish', 'stew', 'flatbread', 'plate']),
    }),
  ]),
});

export const machineSpec = Object.freeze({
  id: ITEM_ID,
  seat: 'P3A09-neon04',
  kind: 'street_food_hearth_stall',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 2,
  emissiveFireGlow: true,
  bakedWaterVoxels: false,
  materials: Object.freeze([
    'timber_clay_brick_canvas_ceramic',
    'wrought_iron_copper_and_brass',
    'emissive_lamp',
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '烤饼热汤摊',
  nameZh: '烤饼热汤摊',
  nameEn: 'Clay-Oven Flatbread and Hot Soup Stall',
  lore: '城镇广场石板地上的木架红白条纹遮阳烤饼热汤摊，檐下招幌旗与布幔随风摇曳，双盏暖光吊灯映照摊头；土陶烤馕炉与砖砌热汤炉膛内炽炭红焰熊熊跃动，铁皮直立烟管贯通遮阳顶直排炊烟。',
  archetype: 'PlaceableInteriorFurnishingBase',
  category: 'furnishing',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'furnishings_and_interiors',
  dimensionsMeters: Object.freeze({
    width: r3(116 * VOXEL_SIZE),
    height: r3(128 * VOXEL_SIZE),
    depth: r3(84 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  cobbleDark: 0x4b5054,
  cobbleMid: 0x666c70,
  cobbleLight: 0x82878a,
  oakDeep: 0x4f3520,
  oakMid: 0x704d2f,
  oakWarm: 0x8f643e,
  oakLight: 0xad7f54,
  clayDark: 0x99673c,
  clayMid: 0xb8814f,
  clayWarm: 0xd19a66,
  brickDeep: 0x753126,
  brickMid: 0x964232,
  ashDark: 0x26282a,
  emberDeep: 0xff5a14,
  flameOrange: 0xff7a20,
  flameGold: 0xffa830,
  flameHot: 0xffd260,
  ironDark: 0x24282e,
  ironMid: 0x3b424b,
  ironLight: 0x57606c,
  copperDark: 0x803f24,
  copperMid: 0xad5834,
  copperBright: 0xd17749,
  brassMid: 0xc2983e,
  awningRed: 0xb8462c,
  awningCream: 0xede2ca,
  breadGold: 0xdba046,
  breadLight: 0xebbf6c,
  breadChar: 0x8f5620,
  soupBroth: 0xc7792a,
  herbGreen: 0x477336,
  herbBright: 0x629146,
  chiliRed: 0xb82b24,
  spiceOchre: 0xd49a35,
  spiceCream: 0xe6dfd0,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function setSafe(g, x, y, z, col, mat = 'timber') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'timber') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

/**
 * 1. Grounded cobblestone square pad, oak timber stall frame, striped awning & eaves lanterns.
 */
function buildStallFrameAndAwning(g) {
  boxSafe(g, 4, 0, 4, 119, 1, 87, PAL.cobbleDark, 'stone');
  for (let bx = 4; bx <= 112; bx += 10) {
    for (let bz = 4; bz <= 80; bz += 10) {
      const h = hash2(bx, bz);
      const col = h < 0.35 ? PAL.cobbleDark : h < 0.78 ? PAL.cobbleMid : PAL.cobbleLight;
      boxSafe(g, bx, 2, bz, Math.min(119, bx + 8), 3, Math.min(87, bz + 8), col, 'stone');
    }
  }

  // Four sturdy mortised oak corner stall posts
  boxSafe(g, 8, 4, 10, 12, 101, 14, PAL.oakDeep, 'timber');
  boxSafe(g, 110, 4, 10, 114, 101, 14, PAL.oakDeep, 'timber');
  boxSafe(g, 8, 4, 72, 12, 89, 76, PAL.oakDeep, 'timber');
  boxSafe(g, 110, 4, 72, 114, 89, 76, PAL.oakDeep, 'timber');

  // Horizontal eaves beams, hanging herb crossbar & corner pennant poles
  boxSafe(g, 8, 99, 10, 114, 102, 14, PAL.oakMid, 'timber');
  boxSafe(g, 8, 87, 72, 114, 90, 76, PAL.oakMid, 'timber');
  boxSafe(g, 10, 82, 66, 112, 84, 68, PAL.oakWarm, 'timber');
  // Outrigger pennant crossbar brackets on front-left and front-right posts
  boxSafe(g, 2, 85, 74, 10, 86, 76, PAL.oakWarm, 'timber');
  boxSafe(g, 112, 85, 74, 120, 86, 76, PAL.oakWarm, 'timber');

  // Side rafters connecting rear posts to front posts
  for (let z = 10; z <= 82; z++) {
    const t = (z - 10) / 72;
    const ry = Math.round(102 - t * 14);
    boxSafe(g, 9, ry - 2, z, 11, ry, z, PAL.oakMid, 'timber');
    boxSafe(g, 111, ry - 2, z, 113, ry, z, PAL.oakMid, 'timber');
    boxSafe(g, 60, ry - 2, z, 62, ry, z, PAL.oakMid, 'timber');
  }

  // Sloped terracotta-and-cream striped canvas awning roof (z = 6..84)
  for (let z = 6; z <= 84; z++) {
    const t = (z - 6) / 78;
    const ay = Math.round(104 - t * 16);
    for (let x = 6; x <= 116; x++) {
      if (Math.hypot(x - OCX, z - OCZ) <= 7.2) continue;
      const stripe = Math.floor((x - 6) / 10) % 2 === 0;
      const col = stripe ? PAL.awningRed : PAL.awningCream;
      boxSafe(g, x, ay, z, x, ay + 1, z, col, 'fabric');
    }
  }
  for (let x = 6; x <= 116; x++) {
    const stripe = Math.floor((x - 6) / 10) % 2 === 0;
    const drop = x % 6 < 3 ? 4 : 2;
    boxSafe(g, x, 88 - drop, 84, x, 88, 84, stripe ? PAL.awningRed : PAL.awningCream, 'fabric');
  }

  // Twin warm hanging stall lanterns suspended cleanly below front eaves (`emissive_glow` 4x7x4 core + `emissive_lamp` rim)
  for (const lx of [20, 100]) {
    boxSafe(g, lx + 1, 79, 73, lx + 2, 87, 74, PAL.ironDark, 'metal');
    boxSafe(g, lx + 1, 77, 73, lx + 2, 79, 80, PAL.ironDark, 'metal');
    boxSafe(g, lx - 1, 75, 77, lx + 4, 76, 82, PAL.ironMid, 'metal');
    boxSafe(g, lx, 68, 78, lx + 3, 74, 81, PAL.flameHot, 'emissive_glow');
    boxSafe(g, lx, 68, 78, lx + 3, 70, 81, PAL.flameOrange, 'emissive_lamp');
    boxSafe(g, lx - 1, 66, 77, lx + 4, 67, 82, PAL.ironDark, 'metal');
  }

  // Sculpted beveled wood-framed hanging flatbread-and-soup sign mounted on front-left post (x=2..10, y=54..72, z=73..76)
  // Forged-iron scroll bracket & twin short suspension rings
  boxSafe(g, 1, 74, 74, 11, 75, 75, PAL.ironDark, 'metal');
  boxSafe(g, 3, 72, 74, 4, 73, 75, PAL.ironMid, 'metal');
  boxSafe(g, 8, 72, 74, 9, 73, 75, PAL.ironMid, 'metal');
  // Beveled dark-oak outer frame with stepped swallowtail bottom
  boxSafe(g, 2, 57, 73, 10, 71, 76, PAL.oakDeep, 'timber');
  boxSafe(g, 2, 55, 73, 4, 56, 76, PAL.oakDeep, 'timber');
  boxSafe(g, 8, 55, 73, 10, 56, 76, PAL.oakDeep, 'timber');
  // Crimson banner inset panel with warm brass trim frame (both +Z and -Z faces)
  boxSafe(g, 3, 58, 73, 9, 70, 76, PAL.awningRed, 'timber');
  boxSafe(g, 3, 70, 73, 9, 70, 76, PAL.brassMid, 'metal');
  boxSafe(g, 3, 58, 73, 9, 58, 76, PAL.brassMid, 'metal');
  // Crisp cream/gold soup-bowl & rising steam emblem centered on sign
  boxSafe(g, 4, 61, 73, 8, 63, 76, PAL.awningCream, 'plaster');
  boxSafe(g, 5, 60, 73, 7, 60, 76, PAL.awningCream, 'plaster');
  boxSafe(g, 5, 63, 73, 7, 63, 76, PAL.soupBroth, 'plaster');
  setSafe(g, 5, 65, 76, PAL.breadLight, 'plaster');
  setSafe(g, 6, 66, 76, PAL.breadLight, 'plaster');
  setSafe(g, 7, 68, 76, PAL.breadLight, 'plaster');
  setSafe(g, 5, 65, 73, PAL.breadLight, 'plaster');
  setSafe(g, 6, 66, 73, PAL.breadLight, 'plaster');
  setSafe(g, 7, 68, 73, PAL.breadLight, 'plaster');
}

/**
 * 2. Beehive clay tandoor flatbread oven with glowing fire (`emissive_lamp`),
 *    riveted iron smoke hood & tall vertical flue pipe.
 */
function buildClayOvenAndFluePipe(g) {
  boxSafe(g, 16, 4, 18, 48, 26, 50, PAL.brickMid, 'tile');
  boxSafe(g, 15, 25, 17, 49, 26, 51, PAL.clayDark, 'tile');
  g.clearBox(23, 4, 34, 41, 18, 51);
  for (let lx = 25; lx <= 39; lx += 4) {
    boxSafe(g, lx, 4, 36, lx + 2, 10, 48, lx % 2 === 0 ? PAL.oakMid : PAL.oakDeep, 'timber');
  }

  // Beehive clay tandoor dome (y = 27..56, centered at OCX = 32, OCZ = 34)
  for (let y = 27; y <= 56; y++) {
    const t = (y - 27) / 29;
    const outerR = 15.5 - t * t * 7.5;
    const innerR = Math.max(4.2, outerR - 3.6);
    const rb = Math.ceil(outerR + 1);
    for (let x = OCX - rb; x <= OCX + rb; x++) {
      for (let z = OCZ - rb; z <= OCZ + rb; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1 && y >= FLUE_BOTTOM_V) continue;
        const dist = Math.hypot(x - OCX, z - OCZ);
        if (dist > outerR) continue;
        if (y >= 29 && dist < innerR) continue;
        const isAsh = y === 27 || y === 28;
        const col = isAsh ? PAL.ashDark : (y >> 2) % 2 === 0 ? PAL.clayWarm : PAL.clayMid;
        setSafe(g, x, y, z, col, isAsh ? 'soil' : 'tile');
      }
    }
  }

  // Front arched clay baking mouth opening (+z, y = 29..42)
  for (let x = OCX - 6; x <= OCX + 6; x++) {
    for (let y = 29; y <= 43; y++) {
      const dx = x - OCX;
      const dy = Math.max(0, y - 36);
      if (Math.hypot(dx, dy) <= 5.8) {
        g.clearBox(x, y, OCZ + 5, x, y, OCZ + 17);
      }
    }
  }

  // GLOWING TANDOOR OVEN COALS & FLAME TONGUES (`emissive_lamp` bed + `emissive_glow` blazing core)
  // Stays south of vertical flue (z >= 38 for y >= 36) so flue remains 100% clear.
  boxSafe(g, 26, 29, 34, 37, 30, 49, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, 28, 31, 38, 35, 34, 49, PAL.flameOrange, 'emissive_glow');
  boxSafe(g, 30, 34, 40, 33, 41, 49, PAL.flameHot, 'emissive_glow');
  boxSafe(g, 28, 33, 40, 29, 39, 47, PAL.flameGold, 'emissive_glow');
  boxSafe(g, 34, 33, 40, 35, 39, 47, PAL.flameGold, 'emissive_glow');
  // Radiant spilled embers on the brick baking sill clearly visible over the serving counter
  boxSafe(g, 28, 29, 48, 35, 32, 51, PAL.flameOrange, 'emissive_glow');

  boxSafe(g, OCX - 7, 27, OCZ + 14, OCX + 7, 28, OCZ + 19, PAL.brickDeep, 'tile');
  for (let s = 0; s <= 32; s++) {
    setSafe(g, 15, 6 + s, 48 + Math.round(s * 0.12), PAL.oakLight, 'timber');
  }
  boxSafe(g, 14, 4, 46, 16, 12, 51, PAL.oakWarm, 'timber');

  // Conical riveted wrought-iron smoke hood (y = 54..72) & tall vertical flue pipe (y = 73..127)
  for (let y = 54; y <= FLUE_TOP_V; y++) {
    const outerR = y <= 72 ? 12.0 - ((y - 54) / 18) * 5.8 : y >= 124 ? 7.6 : 6.2;
    const innerR = 4.2;
    const rb = Math.ceil(outerR + 1);
    for (let x = OCX - rb; x <= OCX + rb; x++) {
      for (let z = OCZ - rb; z <= OCZ + rb; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        const dist = Math.hypot(x - OCX, z - OCZ);
        if (dist > outerR || dist < innerR) continue;
        const col =
          y === 55 || y === 72 || y === 98 || y >= 124
            ? PAL.ironLight
            : y % 4 === 0
              ? PAL.ironMid
              : PAL.ironDark;
        setSafe(g, x, y, z, col, 'metal');
      }
    }
  }
}

/**
 * 3. Recessed red-brick soup-kettle hearth with glowing firebox (`emissive_lamp`) & copper stewpot.
 */
function buildSoupKettleHearth(g) {
  boxSafe(g, 52, 4, 18, 84, 34, 48, PAL.brickMid, 'tile');
  boxSafe(g, 51, 33, 17, 85, 34, 49, PAL.brickDeep, 'tile');
  g.clearBox(62, 4, 34, 74, 19, 49);
  boxSafe(g, 62, 4, 35, 74, 5, 47, PAL.ashDark, 'soil');
  boxSafe(g, 60, 4, 47, 61, 19, 49, PAL.ironDark, 'metal');
  boxSafe(g, 75, 4, 47, 76, 19, 49, PAL.ironDark, 'metal');

  // GLOWING SOUP-KETTLE HEARTH COALS & FLAMES (`emissive_lamp` bed + `emissive_glow` blazing core)
  boxSafe(g, 62, 6, 36, 73, 7, 49, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, 64, 8, 38, 71, 11, 49, PAL.flameOrange, 'emissive_glow');
  boxSafe(g, 66, 12, 40, 69, 17, 49, PAL.flameHot, 'emissive_glow');
  boxSafe(g, 64, 10, 46, 71, 14, 49, PAL.flameGold, 'emissive_glow');
  // Warm glowing ember ring vents visible right under the copper stewpot rim above the brick hearth
  boxSafe(g, 56, 31, 47, 61, 34, 49, PAL.flameOrange, 'emissive_glow');
  boxSafe(g, 75, 31, 47, 80, 34, 49, PAL.flameOrange, 'emissive_glow');

  // Horizontal iron smoke duct linking soup hearth into clay oven flue
  boxSafe(g, 42, 34, 30, 56, 40, 38, PAL.ironDark, 'metal');

  // Recessed hammered-copper soup stewpot centered at (68, 34, y = 26..40)
  const PCX = 68;
  const PCZ = 34;
  for (let y = 26; y <= 40; y++) {
    const t = (y - 26) / 14;
    const outerR = 7.5 + Math.pow(t, 0.5) * 6.0;
    const innerR = y <= 27 ? -1 : outerR - 1.8;
    const rb = Math.ceil(outerR + 1);
    for (let x = PCX - rb; x <= PCX + rb; x++) {
      for (let z = PCZ - rb; z <= PCZ + rb; z++) {
        const dist = Math.hypot(x - PCX, z - PCZ);
        if (dist > outerR) continue;
        if (innerR > 0 && dist < innerR) {
          g.clearBox(x, y, z, x, y, z);
          if (y === 36 || y === 37) {
            const isHerb = (x + z) % 7 === 0;
            const col = isHerb ? PAL.herbBright : PAL.soupBroth;
            setSafe(g, x, y, z, col, isHerb ? 'foliage' : 'glaze');
          }
          continue;
        }
        const col = y >= 39 ? PAL.brassMid : y % 3 === 0 ? PAL.copperBright : PAL.copperMid;
        setSafe(g, x, y, z, col, 'metal');
      }
    }
  }

  for (let s = 0; s <= 15; s++) {
    setSafe(
      g,
      PCX + 2 + Math.round(s * 0.6),
      37 + Math.round(s * 0.65),
      PCZ + 2 + Math.round(s * 0.4),
      PAL.brassMid,
      'metal',
    );
  }
}

/**
 * 4. Oak serving counter stacked with golden flatbreads, wooden soup bowls, spice jars & herbs.
 */
function buildServingCounterAndGoods(g) {
  boxSafe(g, 14, 4, 58, 110, 30, 74, PAL.oakMid, 'timber');
  for (let px = 18; px <= 94; px += 20) {
    boxSafe(g, px, 8, 74, px + 14, 26, 75, PAL.oakDeep, 'timber');
    boxSafe(g, px + 2, 10, 75, px + 12, 24, 75, PAL.oakWarm, 'timber');
  }
  boxSafe(g, 12, 31, 56, 112, 33, 78, PAL.oakLight, 'timber');

  boxSafe(g, 86, 4, 18, 110, 30, 56, PAL.oakMid, 'timber');
  boxSafe(g, 85, 31, 17, 111, 33, 57, PAL.oakLight, 'timber');

  boxSafe(g, 18, 34, 60, 46, 35, 74, PAL.oakDeep, 'timber');
  const stacks = [
    [25, 67, 5],
    [38, 66, 6],
  ];
  for (const [bx, bz, count] of stacks) {
    for (let i = 0; i < count; i++) {
      const y = 36 + i * 2;
      for (let ox = -5; ox <= 5; ox++) {
        for (let oz = -5; oz <= 5; oz++) {
          if (Math.hypot(ox, oz) <= 5.2) {
            const blister = (ox * oz + i) % 5 === 0;
            setSafe(
              g,
              bx + ox,
              y,
              bz + oz,
              blister ? PAL.breadChar : i % 2 === 0 ? PAL.breadGold : PAL.breadLight,
              'plaster',
            );
          }
        }
      }
    }
  }

  for (const bx of [56, 66, 76]) {
    const bz = 67;
    boxSafe(g, bx - 3, 34, bz - 3, bx + 3, 37, bz + 3, PAL.oakDeep, 'timber');
    boxSafe(g, bx - 2, 37, bz - 2, bx + 2, 37, bz + 2, PAL.soupBroth, 'glaze');
    setSafe(g, bx, 37, bz, PAL.herbBright, 'foliage');
  }

  const jars = [
    [89, 64, PAL.chiliRed, 8],
    [97, 64, PAL.spiceOchre, 9],
    [105, 64, PAL.spiceCream, 7],
    [95, 42, PAL.clayWarm, 11],
    [103, 32, PAL.copperMid, 12],
  ];
  for (const [jx, jz, col, jh] of jars) {
    const mat = col === PAL.copperMid ? 'metal' : 'glaze';
    boxSafe(g, jx - 2, 34, jz - 2, jx + 2, 34 + jh - 2, jz + 2, col, mat);
    boxSafe(g, jx - 1, 34 + jh - 1, jz - 1, jx + 1, 34 + jh, jz + 1, PAL.oakWarm, 'timber');
  }

  for (const [hx, col1, col2] of [
    [34, PAL.herbGreen, PAL.herbBright],
    [62, PAL.chiliRed, PAL.chiliRed],
    [88, PAL.herbGreen, PAL.herbBright],
  ]) {
    boxSafe(g, hx, 78, 67, hx, 82, 67, PAL.oakLight, 'timber');
    boxSafe(g, hx - 2, 70, 65, hx + 2, 77, 69, col1, 'foliage');
    boxSafe(g, hx - 1, 68, 66, hx + 1, 74, 68, col2, 'foliage');
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  buildStallFrameAndAwning(g);
  buildClayOvenAndFluePipe(g);
  buildSoupKettleHearth(g);
  buildServingCounterAndGoods(g);

  // Final authoritative carve of TRUE unobstructed vertical chimney flue
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  return finish(ITEM_ID, g, { ...ctx, lodLevel: lod }, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    facilities,
    clothParts,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  machineSpec,
  facadePlan,
  interiorMeta,
  facilities,
  clothParts,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
});
