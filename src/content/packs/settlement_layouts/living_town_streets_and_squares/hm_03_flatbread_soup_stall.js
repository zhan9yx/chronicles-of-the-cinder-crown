/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/hm_03_flatbread_soup_stall.js
 * Skill 15 Mastercraft Hearth & Metallurgy module (HM-03 Seat 9):
 * `c8_str_flatbread_soup_stall` (烤饼热汤摊 / Clay-Oven Flatbread and Hot Soup Stall).
 *
 * Town-square street-food stall architecture:
 * - Grounded cobblestone square pad at y = 0 with a mortised oak timber stall frame,
 *   sloped terracotta-and-cream striped canvas awning, and two fluttering front awning
 *   valance banners (`clothParts`, `pin: 'top'`).
 * - Beehive clay tandoor flatbread oven capped with a riveted wrought-iron smoke hood
 *   and tall vertical iron flue pipe pierced cleanly through the awning with a TRUE
 *   unobstructed hollow chimney flue rising to y = 127 (zero baked fire or smoke voxels).
 * - Recessed red-brick soup-kettle hearth with hammered-copper stewpot and brass ladle,
 *   planked oak serving counter stacked with golden flatbreads, wooden soup bowls,
 *   glazed spice jars, and overhead hanging dried herb bunches.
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

// Footprint spans x = 4..119, z = 4..87, y = 0..127 -> center (62, 0, 46)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'flatbread_oven_iron_flue_pipe',
  kind: 'chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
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
      fireboxCenter: localPos(OCX, 34, OCZ),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      topOutlet: localPos(OCX, FLUE_TOP_V, OCZ),
      supportsCooking: true,
      bakedFireVoxels: false,
    }),
    Object.freeze({
      id: 'brick_soup_kettle_hearth',
      kind: 'soup_kettle_hearth',
      fireboxCenter: localPos(68, 16, 34),
      cauldronCenter: localPos(68, 36, 34),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      topOutlet: localPos(OCX, FLUE_TOP_V, OCZ),
      supportsCooking: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'street_food_hearth_stall',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 2,
  bakedFireOrSmoke: false,
  bakedWaterVoxels: false,
  materials: Object.freeze(['timber_clay_brick_canvas_ceramic', 'wrought_iron_copper_and_brass']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '烤饼热汤摊',
  nameZh: '烤饼热汤摊',
  nameEn: 'Clay-Oven Flatbread and Hot Soup Stall',
  archetype: 'PlaceableInteriorFurnishingBase',
  category: 'furnishing',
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
 * 1. Grounded cobblestone square pad & oak timber stall frame with striped awning.
 */
function buildStallFrameAndAwning(g) {
  // Grounded cobble pad at y = 0..3
  boxSafe(g, 4, 0, 4, 119, 1, 87, PAL.cobbleDark, 'stone');
  for (let bx = 4; bx <= 112; bx += 10) {
    for (let bz = 4; bz <= 80; bz += 10) {
      const h = hash2(bx, bz);
      const col = h < 0.35 ? PAL.cobbleDark : h < 0.78 ? PAL.cobbleMid : PAL.cobbleLight;
      boxSafe(g, bx, 2, bz, Math.min(119, bx + 8), 3, Math.min(87, bz + 8), col, 'stone');
    }
  }

  // Four sturdy mortised oak corner stall posts (rear posts higher for sloped awning)
  boxSafe(g, 8, 4, 10, 12, 101, 14, PAL.oakDeep, 'timber');
  boxSafe(g, 110, 4, 10, 114, 101, 14, PAL.oakDeep, 'timber');
  boxSafe(g, 8, 4, 72, 12, 89, 76, PAL.oakDeep, 'timber');
  boxSafe(g, 110, 4, 72, 114, 89, 76, PAL.oakDeep, 'timber');

  // Horizontal eaves beams & hanging herb crossbar
  boxSafe(g, 8, 99, 10, 114, 102, 14, PAL.oakMid, 'timber');
  boxSafe(g, 8, 87, 72, 114, 90, 76, PAL.oakMid, 'timber');
  boxSafe(g, 10, 82, 66, 112, 84, 68, PAL.oakWarm, 'timber');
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
      // Leave clean circular clearance around the vertical iron flue pipe
      if (Math.hypot(x - OCX, z - OCZ) <= 7.2) continue;
      const stripe = Math.floor((x - 6) / 10) % 2 === 0;
      const col = stripe ? PAL.awningRed : PAL.awningCream;
      boxSafe(g, x, ay, z, x, ay + 1, z, col, 'fabric');
    }
  }
  // Scalloped front valance trim along z = 84
  for (let x = 6; x <= 116; x++) {
    const stripe = Math.floor((x - 6) / 10) % 2 === 0;
    const drop = (x % 6 < 3) ? 4 : 2;
    boxSafe(g, x, 88 - drop, 84, x, 88, 84, stripe ? PAL.awningRed : PAL.awningCream, 'fabric');
  }
}

/**
 * 2. Beehive clay tandoor flatbread oven, riveted iron smoke hood & tall vertical flue pipe.
 */
function buildClayOvenAndFluePipe(g) {
  // Brick & clay oven plinth (x = 16..48, z = 18..50, y = 4..26)
  boxSafe(g, 16, 4, 18, 48, 26, 50, PAL.brickMid, 'tile');
  boxSafe(g, 15, 25, 17, 49, 26, 51, PAL.clayDark, 'plaster');
  // Lower arched wood-storage alcove in plinth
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
        const col = y === 27 || y === 28 ? PAL.ashDark : (y >> 2) % 2 === 0 ? PAL.clayWarm : PAL.clayMid;
        setSafe(g, x, y, z, col, col === PAL.ashDark ? 'soil' : 'plaster');
      }
    }
  }

  // Front arched clay baking mouth opening (+z, y = 29..42)
  for (let x = OCX - 6; x <= OCX + 6; x++) {
    for (let y = 29; y <= 43; y++) {
      const dx = x - OCX;
      const dy = Math.max(0, y - 36);
      if (Math.hypot(dx, dy) <= 5.5) {
        g.clearBox(x, y, OCZ + 6, x, y, OCZ + 17);
      }
    }
  }
  // Brick oven sill & baker's wooden peel resting beside the oven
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
        const col = y === 55 || y === 72 || y === 98 || y >= 124 ? PAL.ironLight : y % 4 === 0 ? PAL.ironMid : PAL.ironDark;
        setSafe(g, x, y, z, col, 'metal');
      }
    }
  }
}

/**
 * 3. Recessed red-brick soup-kettle hearth with hammered-copper stewpot & brass ladle.
 */
function buildSoupKettleHearth(g) {
  // Brick soup hearth base (x = 52..84, z = 18..48, y = 4..34)
  boxSafe(g, 52, 4, 18, 84, 34, 48, PAL.brickMid, 'tile');
  boxSafe(g, 51, 33, 17, 85, 34, 49, PAL.brickDeep, 'tile');
  // Arched front stoking door & cold ash pan (zero fire/smoke!)
  g.clearBox(62, 4, 34, 74, 18, 49);
  boxSafe(g, 62, 4, 35, 74, 5, 47, PAL.ashDark, 'soil');
  boxSafe(g, 60, 4, 47, 61, 19, 49, PAL.ironDark, 'metal');
  boxSafe(g, 75, 4, 47, 76, 19, 49, PAL.ironDark, 'metal');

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
            // Hearty spiced soup surface with chopped green herb flecks
            const col = ((x + z) % 7 === 0) ? PAL.herbBright : PAL.soupBroth;
            setSafe(g, x, y, z, col, col === PAL.herbBright ? 'foliage' : 'glaze');
          }
          continue;
        }
        const col = y >= 39 ? PAL.brassMid : y % 3 === 0 ? PAL.copperBright : PAL.copperMid;
        setSafe(g, x, y, z, col, 'metal');
      }
    }
  }

  // Brass soup ladle resting on the copper stewpot rim
  for (let s = 0; s <= 15; s++) {
    setSafe(g, PCX + 2 + Math.round(s * 0.6), 37 + Math.round(s * 0.65), PCZ + 2 + Math.round(s * 0.4), PAL.brassMid, 'metal');
  }
}

/**
 * 4. Oak serving counter stacked with golden flatbreads, wooden soup bowls, spice jars & herbs.
 */
function buildServingCounterAndGoods(g) {
  // Front oak serving counter (x = 14..110, z = 58..76, y = 4..32)
  boxSafe(g, 14, 4, 58, 110, 30, 74, PAL.oakMid, 'timber');
  // Recessed decorative front wainscoting panels
  for (let px = 18; px <= 94; px += 20) {
    boxSafe(g, px, 8, 74, px + 14, 26, 75, PAL.oakDeep, 'timber');
    boxSafe(g, px + 2, 10, 75, px + 12, 24, 75, PAL.oakWarm, 'timber');
  }
  // Overhanging planked oak counter slab (y = 31..33)
  boxSafe(g, 12, 31, 56, 112, 33, 78, PAL.oakLight, 'timber');

  // Right-side oak prep counter (x = 86..110, z = 18..58, y = 4..32)
  boxSafe(g, 86, 4, 18, 110, 30, 56, PAL.oakMid, 'timber');
  boxSafe(g, 85, 31, 17, 111, 33, 57, PAL.oakLight, 'timber');

  // Stacked golden blistered flatbreads on wooden serving board (x = 18..46, z = 60..74)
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
            setSafe(g, bx + ox, y, bz + oz, blister ? PAL.breadChar : i % 2 === 0 ? PAL.breadGold : PAL.breadLight, 'thatch');
          }
        }
      }
    }
  }

  // Row of carved wooden soup bowls filled with hot broth (x = 54..80, z = 62..72)
  for (const bx of [56, 66, 76]) {
    const bz = 67;
    boxSafe(g, bx - 3, 34, bz - 3, bx + 3, 37, bz + 3, PAL.oakDeep, 'timber');
    boxSafe(g, bx - 2, 37, bz - 2, bx + 2, 37, bz + 2, PAL.soupBroth, 'glaze');
    setSafe(g, bx, 37, bz, PAL.herbBright, 'foliage');
  }

  // Glazed ceramic spice jars on counter right (x = 86..108, z = 60..72)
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

  // Hanging dried herb & red chili bunches suspended from the front overhead beam (y = 70..82)
  for (const [hx, col1, col2] of [[28, PAL.herbGreen, PAL.herbBright], [62, PAL.chiliRed, PAL.chiliRed], [94, PAL.herbGreen, PAL.herbBright]]) {
    boxSafe(g, hx, 78, 67, hx, 82, 67, PAL.oakLight, 'thatch');
    boxSafe(g, hx - 2, 70, 65, hx + 2, 77, 69, col1, 'foliage');
    boxSafe(g, hx - 1, 68, 66, hx + 1, 74, 68, col2, 'foliage');
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Grounded cobble pad, oak stall frame & striped canvas awning
  buildStallFrameAndAwning(g);

  // 2. Beehive clay tandoor oven, iron smoke hood & tall vertical flue pipe
  buildClayOvenAndFluePipe(g);

  // 3. Recessed brick soup-kettle hearth & copper stewpot
  buildSoupKettleHearth(g);

  // 4. Oak serving counter with flatbreads, soup bowls, spice jars & hanging herbs
  buildServingCounterAndGoods(g);

  // 5. Strict unobstructed vertical chimney flue enforcement (zero fire/smoke/water voxels)
  g.clearBox(
    FLUE_X0,
    FLUE_BOTTOM_V,
    FLUE_Z0,
    FLUE_X1,
    FLUE_TOP_V,
    FLUE_Z1
  );

  // Fluttering front striped awning cloth valance banners (`pin: 'top'`, standard array vectors)
  const clothParts = Object.freeze([
    Object.freeze({
      position: localPos(32, 83, 85),
      size: Object.freeze([0.36, 0.24]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xb8462c,
      pin: 'top',
      amplitude: 0.025,
    }),
    Object.freeze({
      position: localPos(92, 83, 85),
      size: Object.freeze([0.36, 0.24]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xede2ca,
      pin: 'top',
      amplitude: 0.025,
    }),
  ]);

  const kineticParts = Object.freeze([]);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildHm03FlatbreadSoupStall = build;
export default build;
