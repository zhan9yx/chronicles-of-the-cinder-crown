/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p3a_redbrick_glass_kiln.js
 * Phase 3 Wave P3A05 HM Hearth & Kiln rework (neon01):
 * `c11_mch_redbrick_glass_kiln` (红砖吹玻璃窑 / Red-Brick Glory-Hole Glassblowing Kiln).
 *
 * Artisan glassblowing workshop furnace grounded at y = 0:
 * - Firebrick and stone workshop plinth supporting a domed refractory red-brick glassblowing
 *   furnace bound by forged-iron tension bands and turnbuckles.
 * - Vivid `emissive_lamp` incandescent furnace glow: blazing molten glass crucible pool,
 *   radiant glory-hole back-wall & hearth embers, glowing ash-pit charcoal bed behind the
 *   iron grate, warm annealing lehr ember strip, and molten glass gathers on active blowpipes
 *   (thick >= 3x3x3 cores ensuring clear glow across LOD0 and LOD1 in nocturnal moonlight).
 * - Unobstructed vertical brick chimney flue rising to y = 131 with `interiorMeta.flueChannels`
 *   and `facilities.hearths` (including `flueTopPos`).
 * - East vaulted annealing lehr with aqua blown glass flasks (`ice_crystal`), south-east
 *   cast-iron marvering bench, west steel blowpipe rack, and north-west oak crucible shelf.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mch_redbrick_glass_kiln';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02;
const DIM_X = 116; // 2.32m
const DIM_Y = 136; // 2.72m
const DIM_Z = 96; // 1.92m
const CX = 58;
const CZ = 48;

// Furnace center & unobstructed vertical flue coordinates
const FCX = 46;
const FCZ = 44;
const FLUE_X0 = 42;
const FLUE_X1 = 50;
const FLUE_Z0 = 40;
const FLUE_Z1 = 48;
const FLUE_BOTTOM_V = 32;
const FLUE_TOP_V = 131;

export const facadePlan = Object.freeze({
  a: 4,
  b: 112,
  c: 4,
  d: 92,
  grade: 0,
  plate: 68,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..111, z = 4..91, y = 0..131 -> center (58, 0, 48)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'redbrick_glass_kiln_main_flue',
  kind: 'chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(4.5 * VOXEL_SIZE),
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
    r3(68 * VOXEL_SIZE),
    r3((FLUE_TOP_V - 68) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'glory_hole_glassblowing_furnace',
      kind: 'glassblowing_kiln',
      fireboxCenter: localPos(FCX, 36, FCZ),
      gloryHolePort: localPos(FCX, 42, FCZ + 23),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      flueTopPos: localPos(FCX, FLUE_TOP_V, FCZ),
      topOutlet: localPos(FCX, FLUE_TOP_V, FCZ),
      supportsGlassblowing: true,
    }),
  ]),
});

export const machineSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'glassblowing_kiln',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  materials: Object.freeze(['refractory_red_brick', 'cast_iron_and_steel', 'emissive_lamp_hearth']),
});

export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '红砖吹玻璃窑',
  nameZh: '红砖吹玻璃窑',
  nameEn: 'Red-Brick Glory-Hole Glassblowing Kiln',
  lore: '耐火红砖穹顶玻璃吹制窑坐落于青石地台，铁箍紧束炉膛，炉口与灰坑内炭火余烬与熔融玻璃炽热耀目，直通高耸红砖烟道并连带东侧退火炉、铁滚台与吹管架。',
  archetype: 'PlaceableInteriorFurnishingBase',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'furnishings_and_interiors',
  dimensionsMeters: Object.freeze({
    width: r3(108 * VOXEL_SIZE),
    height: r3(132 * VOXEL_SIZE),
    depth: r3(88 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  stoneDark: 0x45494d,
  stoneMid: 0x5f6468,
  stoneLight: 0x7a8082,
  brickDeep: 0x6e2b22,
  brickMid: 0x913c2e,
  brickWarm: 0xad4c38,
  brickSoot: 0x3b2421,
  firebrickPale: 0xc29e76,
  firebrickMid: 0xa6805a,
  mortarPale: 0xb8ad98,
  ironDark: 0x262b30,
  ironMid: 0x3c434c,
  ironLight: 0x5c6570,
  steelBright: 0x8e97a1,
  brassDial: 0xb89448,
  oakDark: 0x593d26,
  oakMid: 0x7a5638,
  oakLight: 0x996e4b,
  sandSilica: 0xdcccb0,
  sodaAsh: 0xe8e4da,
  cobaltJar: 0x3a6494,
  crucibleClay: 0xb59b7d,
  emberDeep: 0xff440a,
  emberBright: 0xff7018,
  moltenGold: 0xffb030,
  moltenWhiteGold: 0xffdc78,
  glassAqua: 0x74c7c4,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function setSafe(g, x, y, z, col, mat = 'clay_brick') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'clay_brick') {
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
 * 1. Grounded stone & firebrick workshop plinth (y = 0..5).
 */
function buildWorkshopPlinth(g) {
  boxSafe(g, 4, 0, 4, 111, 3, 91, PAL.stoneDark, 'stone_ashlar');
  for (let bx = 4; bx <= 104; bx += 12) {
    for (let bz = 4; bz <= 84; bz += 12) {
      const h = hash2(bx, bz);
      const col = h < 0.35 ? PAL.stoneDark : h < 0.78 ? PAL.stoneMid : PAL.stoneLight;
      boxSafe(g, bx, 4, bz, Math.min(111, bx + 10), 5, Math.min(91, bz + 10), col, 'stone_ashlar');
    }
  }
  boxSafe(g, FCX - 18, 4, FCZ + 16, FCX + 18, 5, FCZ + 36, PAL.firebrickMid, 'refractory_clay');
}

/**
 * 2. Domed refractory red-brick glassblowing furnace, glowing hearth/crucible (`emissive_lamp`),
 *    iron tension bands, glory-hole port, and unobstructed vertical chimney stack.
 */
function buildDomedFurnaceAndStack(g) {
  for (let y = 6; y <= 68; y++) {
    let outerR = 24.5;
    let innerR = y < 22 ? -1 : 15.5;
    if (y > 34) {
      const t = (y - 34) / 34;
      outerR = 24.5 - t * t * 13.5;
      innerR = Math.max(5.5, 15.5 - t * t * 10.0);
    }

    const rBound = Math.ceil(outerR + 2);
    const course = Math.floor(y / 4);
    for (let x = FCX - rBound; x <= FCX + rBound; x++) {
      for (let z = FCZ - rBound; z <= FCZ + rBound; z++) {
        const dx = x - FCX;
        const dz = z - FCZ;
        const dist = Math.hypot(dx, dz);
        if (dist > outerR) continue;
        if (innerR > 0 && dist < innerR) continue;

        const angle = Math.atan2(dz, dx);
        const brickSeg = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 16) + (course % 2);
        const bh = hash2(brickSeg, course);

        let col;
        if (y === 21 && dist < 16) {
          col = PAL.firebrickPale;
        } else if (innerR > 0 && dist < innerR + 2.0) {
          col = y > 52 ? PAL.brickSoot : PAL.firebrickMid;
        } else if (y % 4 === 0 && dist > outerR - 1.2) {
          col = PAL.mortarPale;
        } else {
          col = bh < 0.28 ? PAL.brickDeep : bh < 0.72 ? PAL.brickMid : PAL.brickWarm;
        }

        setSafe(g, x, y, z, col, 'clay_brick');
      }
    }
  }

  // Three forged-iron tension bands with turnbuckle lugs around the furnace drum & dome
  for (const bandY of [24, 38, 54]) {
    const bandR = bandY <= 34 ? 25.0 : 24.5 - Math.pow((bandY - 34) / 34, 2) * 13.5 + 0.6;
    const rBound = Math.ceil(bandR + 1);
    for (let x = FCX - rBound; x <= FCX + rBound; x++) {
      for (let z = FCZ - rBound; z <= FCZ + rBound; z++) {
        const dist = Math.hypot(x - FCX, z - FCZ);
        if (dist >= bandR - 0.9 && dist <= bandR + 0.7) {
          boxSafe(g, x, bandY, z, x, bandY + 2, z, PAL.ironDark, 'forged_metal');
        }
      }
    }
    const lx = Math.round(bandR + 1);
    boxSafe(g, FCX - lx - 1, bandY - 1, FCZ - 2, FCX - lx + 1, bandY + 3, FCZ + 2, PAL.ironLight, 'forged_metal');
    boxSafe(g, FCX + lx - 1, bandY - 1, FCZ - 2, FCX + lx + 1, bandY + 3, FCZ + 2, PAL.ironLight, 'forged_metal');
  }

  // Lower arched draft & ash-pit opening on front (+z, y = 6..18) with glowing charcoal ember bed!
  for (let x = FCX - 7; x <= FCX + 7; x++) {
    for (let y = 6; y <= 18; y++) {
      const dx = x - FCX;
      const archY = y <= 12 ? 0 : y - 12;
      if (Math.hypot(dx, archY) <= 6.5) {
        g.clearBox(x, y, FCZ + 12, x, y, FCZ + 26);
      }
    }
  }
  // Thick blazing charcoal & ember bed visible behind the ash-pit grate (`emissive_lamp`)
  boxSafe(g, FCX - 6, 6, FCZ + 12, FCX + 6, 10, FCZ + 20, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, FCX - 5, 8, FCZ + 14, FCX + 5, 12, FCZ + 20, PAL.emberBright, 'emissive_lamp');
  boxSafe(g, FCX - 3, 10, FCZ + 15, FCX + 3, 13, FCZ + 19, PAL.moltenGold, 'emissive_lamp');
  // Iron ash-pit grate bars framing the glowing coals
  for (let gx = FCX - 5; gx <= FCX + 5; gx += 3) {
    boxSafe(g, gx, 6, FCZ + 22, gx, 15, FCZ + 23, PAL.ironDark, 'forged_metal');
  }

  // Arched Glory-Hole reheating port projecting on the front face (+z, y = 32..54)
  for (let x = FCX - 12; x <= FCX + 12; x++) {
    for (let y = 32; y <= 54; y++) {
      const dx = x - FCX;
      const dy = Math.max(0, y - 42);
      const dist = Math.hypot(dx, dy);
      if (dist <= 7.6) {
        g.clearBox(x, y, FCZ + 10, x, y, FCZ + 30);
      } else if (dist <= 11.4) {
        const isVoussoir = dist <= 9.6;
        const col = isVoussoir ? PAL.firebrickPale : PAL.brickMid;
        boxSafe(g, x, y, FCZ + 18, x, y, FCZ + 28, col, 'refractory_clay');
      }
    }
  }
  // Cast-iron glory-hole marvering sill & blowpipe rest bar
  boxSafe(g, FCX - 13, 30, FCZ + 24, FCX + 13, 32, FCZ + 31, PAL.ironDark, 'forged_metal');
  boxSafe(g, FCX - 11, 33, FCZ + 28, FCX + 11, 33, FCZ + 30, PAL.ironLight, 'forged_metal');

  // Refractory fireclay crucible pot seated on chamber floor (y = 22..31, below FLUE_BOTTOM_V = 32)
  // Filled with a thick blazing molten-glass bath (`emissive_lamp`) visible directly through glory-hole!
  for (let x = FCX - 9; x <= FCX + 9; x++) {
    for (let z = FCZ - 9; z <= FCZ + 9; z++) {
      const d = Math.hypot(x - FCX, z - FCZ);
      if (d <= 8.5 && d >= 6.0) {
        boxSafe(g, x, 22, z, x, 31, z, PAL.crucibleClay, 'refractory_clay');
      } else if (d < 6.0) {
        boxSafe(g, x, 22, z, x, 26, z, PAL.crucibleClay, 'refractory_clay');
        const col = d < 3.0 ? PAL.moltenWhiteGold : d < 4.6 ? PAL.moltenGold : PAL.emberBright;
        boxSafe(g, x, 27, z, x, 31, z, col, 'emissive_lamp');
      }
    }
  }

  // Radiant glowing hearth coal bed & incandescent inner firebox wall facing the glory-hole port
  // Positioned strictly outside the vertical flue shaft (FLUE_X0..FLUE_X1, FLUE_Z0..FLUE_Z1)
  // Rear blazing firebrick glow wall directly visible straight through the glory-hole arch (y = 32..46, z = FCZ-14..FCZ-10)
  boxSafe(g, FCX - 9, 32, FCZ - 14, FCX + 9, 46, FCZ - 10, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, FCX - 7, 34, FCZ - 13, FCX + 7, 44, FCZ - 10, PAL.emberBright, 'emissive_lamp');
  boxSafe(g, FCX - 5, 35, FCZ - 12, FCX + 5, 42, FCZ - 10, PAL.moltenGold, 'emissive_lamp');
  boxSafe(g, FCX - 3, 36, FCZ - 11, FCX + 3, 40, FCZ - 10, PAL.moltenWhiteGold, 'emissive_lamp');

  // Front hearth glowing ember bank right inside the glory-hole sill (y = 30..34, z = FCZ+10..FCZ+17)
  boxSafe(g, FCX - 7, 30, FCZ + 10, FCX + 7, 33, FCZ + 17, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, FCX - 5, 31, FCZ + 11, FCX + 5, 34, FCZ + 16, PAL.emberBright, 'emissive_lamp');
  boxSafe(g, FCX - 3, 32, FCZ + 12, FCX + 3, 34, FCZ + 15, PAL.moltenGold, 'emissive_lamp');

  // Flanking incandescent firebox side ember linings (x = FCX-13..FCX-10 and FCX+10..FCX+13, y = 32..42)
  boxSafe(g, FCX - 13, 32, FCZ - 8, FCX - 10, 42, FCZ + 8, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, FCX - 12, 34, FCZ - 5, FCX - 10, 40, FCZ + 5, PAL.emberBright, 'emissive_lamp');
  boxSafe(g, FCX + 10, 32, FCZ - 8, FCX + 13, 42, FCZ + 8, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, FCX + 10, 34, FCZ - 5, FCX + 12, 40, FCZ + 5, PAL.emberBright, 'emissive_lamp');

  // Tall tapered red-brick chimney stack rising from dome crown (y = 64..131)
  for (let y = 64; y <= FLUE_TOP_V; y++) {
    const t = (y - 64) / (FLUE_TOP_V - 64);
    const halfOuter = Math.round(11 - t * 3.5);
    const course = Math.floor(y / 4);
    const isCrown = y >= 126 && y <= 129;
    const hw = isCrown ? halfOuter + 2 : halfOuter;

    for (let x = FCX - hw; x <= FCX + hw; x++) {
      for (let z = FCZ - hw; z <= FCZ + hw; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;

        let col;
        if (y >= 130) {
          col = PAL.ironDark;
        } else if (isCrown) {
          col = y === 128 ? PAL.firebrickPale : PAL.brickDeep;
        } else if (y % 4 === 0) {
          col = PAL.mortarPale;
        } else {
          const bh = hash2((x >> 2) + course, z >> 2);
          col = y > 116 ? PAL.brickSoot : bh < 0.35 ? PAL.brickDeep : bh < 0.75 ? PAL.brickMid : PAL.brickWarm;
        }
        setSafe(g, x, y, z, col, y >= 130 ? 'forged_metal' : 'clay_brick');
      }
    }

    if (y === 84 || y === 108) {
      const bw = halfOuter + 1;
      boxSafe(g, FCX - bw, y, FCZ - bw, FCX + bw, y + 1, FCZ - bw, PAL.ironDark, 'forged_metal');
      boxSafe(g, FCX - bw, y, FCZ + bw, FCX + bw, y + 1, FCZ + bw, PAL.ironDark, 'forged_metal');
      boxSafe(g, FCX - bw, y, FCZ - bw, FCX - bw, y + 1, FCZ + bw, PAL.ironDark, 'forged_metal');
      boxSafe(g, FCX + bw, y, FCZ - bw, FCX + bw, y + 1, FCZ + bw, PAL.ironDark, 'forged_metal');
    }
  }
}

/**
 * 3. East vaulted red-brick annealing lehr side chamber with ajar cast-iron door & warm hearth glow.
 */
function buildAnnealingLehr(g) {
  boxSafe(g, 64, 24, 32, 74, 38, 46, PAL.brickMid, 'clay_brick');
  boxSafe(g, 65, 25, 31, 73, 39, 47, PAL.firebrickMid, 'refractory_clay');

  boxSafe(g, 72, 6, 18, 107, 22, 50, PAL.brickDeep, 'clay_brick');
  boxSafe(g, 71, 22, 17, 108, 24, 51, PAL.firebrickPale, 'refractory_clay');

  for (let y = 25; y <= 44; y++) {
    const t = Math.max(0, (y - 34) / 10);
    const zInset = Math.round(t * t * 7);
    const col = y % 4 === 0 ? PAL.mortarPale : y > 38 ? PAL.brickDeep : PAL.brickMid;
    boxSafe(g, 72, y, 18 + zInset, 107, y, 50 - zInset, col, 'clay_brick');
  }

  g.clearBox(80, 25, 40, 100, 38, 51);
  // Warm annealing ember strip visible inside the ajar lehr bay (`emissive_lamp`)
  boxSafe(g, 82, 25, 40, 99, 28, 43, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, 86, 26, 41, 98, 28, 43, PAL.emberBright, 'emissive_lamp');

  // Cast-iron door frame & ajar iron door leaf
  boxSafe(g, 78, 24, 49, 102, 40, 51, PAL.ironDark, 'forged_metal');
  g.clearBox(81, 26, 48, 99, 38, 52);
  boxSafe(g, 81, 26, 49, 91, 38, 50, PAL.ironMid, 'forged_metal');
  boxSafe(g, 81, 29, 51, 90, 30, 51, PAL.ironDark, 'forged_metal');
  boxSafe(g, 81, 35, 51, 90, 36, 51, PAL.ironDark, 'forged_metal');
  boxSafe(g, 88, 41, 50, 92, 43, 51, PAL.brassDial, 'forged_metal');

  // Two freshly annealed pale-aqua blown glass flasks (`ice_crystal`)
  for (const fx of [94, 98]) {
    boxSafe(g, fx - 1, 25, 45, fx + 1, 29, 47, PAL.glassAqua, 'ice_crystal');
    setSafe(g, fx, 30, 46, PAL.glassAqua, 'ice_crystal');
    setSafe(g, fx, 31, 46, PAL.glassAqua, 'ice_crystal');
  }
}

/**
 * 4. South-east cast-iron marvering bench & glassblowing shaping tools.
 */
function buildMarveringBench(g) {
  for (const [lx, lz] of [[74, 62], [104, 62], [74, 83], [104, 83]]) {
    boxSafe(g, lx, 6, lz, lx + 2, 32, lz + 2, PAL.ironDark, 'forged_metal');
  }
  boxSafe(g, 74, 14, 63, 106, 15, 64, PAL.ironMid, 'forged_metal');
  boxSafe(g, 74, 14, 83, 106, 15, 84, PAL.ironMid, 'forged_metal');
  boxSafe(g, 75, 14, 63, 76, 15, 84, PAL.ironMid, 'forged_metal');
  boxSafe(g, 104, 14, 63, 105, 15, 84, PAL.ironMid, 'forged_metal');

  boxSafe(g, 76, 16, 65, 104, 17, 82, PAL.oakMid, 'timber_oak');
  boxSafe(g, 72, 33, 60, 107, 34, 86, PAL.ironMid, 'forged_metal');
  boxSafe(g, 73, 35, 61, 106, 35, 85, PAL.steelBright, 'forged_metal');

  boxSafe(g, 77, 36, 66, 84, 38, 73, PAL.oakDark, 'timber_oak');
  boxSafe(g, 90, 36, 65, 102, 36, 66, PAL.ironDark, 'forged_metal');
  boxSafe(g, 90, 36, 69, 102, 36, 70, PAL.ironDark, 'forged_metal');
  boxSafe(g, 101, 36, 66, 103, 37, 70, PAL.ironLight, 'forged_metal');
}

/**
 * 5. West forged-iron blowpipe rack with long steel blowpipes & glowing molten gathers.
 */
function buildBlowpipeRack(g) {
  for (const rz of [56, 84]) {
    boxSafe(g, 9, 6, rz, 11, 46, rz + 1, PAL.ironDark, 'forged_metal');
    boxSafe(g, 19, 6, rz, 21, 30, rz + 1, PAL.ironDark, 'forged_metal');
    boxSafe(g, 10, 28, rz, 20, 29, rz + 1, PAL.ironMid, 'forged_metal');
  }
  boxSafe(g, 10, 44, 56, 11, 45, 85, PAL.ironMid, 'forged_metal');
  boxSafe(g, 19, 28, 56, 20, 29, 85, PAL.ironMid, 'forged_metal');

  const pipeZ = [60, 67, 74, 81];
  for (let i = 0; i < pipeZ.length; i++) {
    const pz = pipeZ[i];
    for (let dy = 0; dy <= 52; dy++) {
      const px = Math.round(19 - (dy / 52) * 9);
      const py = 8 + dy;
      const col = dy > 44 ? PAL.brassDial : PAL.steelBright;
      setSafe(g, px, py, pz, col, 'forged_metal');
      setSafe(g, px, py, pz + 1, PAL.ironLight, 'forged_metal');
    }
    // Glowing molten glass gathers on tips of two active blowpipes (`emissive_lamp`)
    if (i === 1 || i === 2) {
      boxSafe(g, 18, 7, pz - 1, 21, 10, pz + 2, PAL.emberBright, 'emissive_lamp');
      boxSafe(g, 19, 8, pz, 20, 9, pz + 1, PAL.moltenGold, 'emissive_lamp');
    }
  }
}

/**
 * 6. North-west oak sand-and-soda-ash crucible shelf.
 */
function buildCrucibleShelf(g) {
  for (const [px, pz] of [[8, 10], [22, 10], [8, 42], [22, 42]]) {
    boxSafe(g, px, 6, pz, px + 1, 48, pz + 1, PAL.oakDark, 'timber_oak');
  }
  for (const sy of [12, 26, 40]) {
    boxSafe(g, 8, sy, 10, 23, sy + 1, 43, PAL.oakMid, 'timber_oak');
    boxSafe(g, 9, sy + 1, 11, 22, sy + 1, 42, PAL.oakLight, 'timber_oak');
  }

  boxSafe(g, 10, 14, 13, 21, 22, 24, PAL.oakDark, 'timber_oak');
  boxSafe(g, 11, 21, 14, 20, 23, 23, PAL.sandSilica, 'desert_sand');
  boxSafe(g, 10, 14, 28, 21, 22, 39, PAL.oakDark, 'timber_oak');
  boxSafe(g, 11, 21, 29, 20, 23, 38, PAL.sodaAsh, 'desert_sand');

  for (const cz of [15, 25]) {
    boxSafe(g, 11, 28, cz, 19, 36, cz + 7, PAL.crucibleClay, 'refractory_clay');
    boxSafe(g, 13, 35, cz + 2, 17, 36, cz + 5, PAL.brickSoot, 'clay_brick');
  }
  boxSafe(g, 12, 28, 35, 18, 35, 40, PAL.cobaltJar, 'refractory_clay');
  boxSafe(g, 14, 36, 36, 16, 37, 39, PAL.oakLight, 'timber_oak');

  boxSafe(g, 11, 42, 14, 19, 49, 22, PAL.sodaAsh, 'desert_sand');
  boxSafe(g, 12, 42, 26, 18, 48, 32, PAL.sandSilica, 'desert_sand');
  boxSafe(g, 13, 42, 35, 17, 48, 39, PAL.glassAqua, 'ice_crystal');
}

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_glass_kiln',
      kind: 'station',
      domain: 'glassmaking',
      socket: 'sock_c11_mch_redbrick_glass_kiln_operator',
      at: Object.freeze([0, 0.9, 0.56]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishCtx = { ...ctx, lodLevel };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  buildWorkshopPlinth(g);
  buildDomedFurnaceAndStack(g);
  buildAnnealingLehr(g);
  buildMarveringBench(g);
  buildBlowpipeRack(g);
  buildCrucibleShelf(g);

  // Strict unobstructed vertical chimney flue enforcement (y = 32..131)
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V, FLUE_Z1);

  return finish(ITEM_ID, g, finishCtx, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  ITEM_ID,
  entryId,
  facadePlan,
  interiorMeta,
  atomicSpec,
  facilities,
  machineSpec,
  kineticParts,
  spec,
  build,
});
