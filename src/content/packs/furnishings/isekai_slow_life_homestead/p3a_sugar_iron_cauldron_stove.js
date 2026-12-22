/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/p3a_sugar_iron_cauldron_stove.js
 * Phase 3 Wave P3A08 (HM Hearth Rework - missing_glow fix):
 * `c6_home_sugar_iron_cauldron_stove` (熬糖铁锅灶 / Country Brick Cast-Iron Cane Sugar Boiling Stove).
 *
 * Rural homestead cane-sugar boiling stove architecture grounded at y = 0:
 * - Grounded flagstone and brick homestead apron supporting a dual-chamber
 *   red-brick boiling stove with warm lime-plastered masonry sides and red-brick quoins.
 * - Recessed wide cast-iron boiling cauldron with amber-caramel rim residue and long
 *   wooden stirring paddle, paired with a secondary cast-iron clarifying pan.
 * - Arched front stoking firebox housing a bright glowing charcoal bed, incandescent
 *   embers, and roaring flame tongues (`emissive_lamp`, >= 2x2x2 even-aligned fire core
 *   preserved in both LOD0 and LOD1 for vivid moonlight visibility), connected internally
 *   to a tall rear red-brick chimney stack with a TRUE unobstructed vertical chimney flue
 *   (`interiorMeta.flueChannels` & `facilities.hearths` with `flueTopPos`).
 * - West bundle of segmented sugarcane stalks and split firewood, east glazed earthen
 *   syrup jars, and front-right woven bamboo strainer basket on a low timber bench.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c6_home_sugar_iron_cauldron_stove';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 116; // 2.32m
const DIM_Y = 132; // 2.64m
const DIM_Z = 92; // 1.84m
const CX = 58;
const CZ = 46;

// Rear brick chimney unobstructed vertical flue coordinates
const FLUE_X0 = 54;
const FLUE_X1 = 62;
const FLUE_Z0 = 12;
const FLUE_Z1 = 20;
const FLUE_BOTTOM_V = 16;
const FLUE_TOP_V = 127;

export const facadePlan = Object.freeze({
  a: 4,
  b: 112,
  c: 4,
  d: 88,
  grade: 0,
  plate: 38,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const FLUE_TOP_POS = localPos(58, FLUE_TOP_V, 16);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'sugar_boiling_stove_rear_flue',
  kind: 'chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  flueTopPos: FLUE_TOP_POS,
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
  hollow: true,
  openTop: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(38 * VOXEL_SIZE),
    r3((FLUE_TOP_V - 38) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'cane_sugar_boiling_stove_hearth',
      kind: 'country_sugar_boiling_stove',
      fireboxCenter: localPos(44, 15, 52),
      cauldronCenter: localPos(44, 38, 43),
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

export const kineticParts = Object.freeze([]);

export const machineSpec = Object.freeze({
  id: ITEM_ID,
  seat: 'P3A08-neon04',
  kind: 'country_sugar_boiling_stove',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  emissiveFireGlow: true,
  bakedWaterVoxels: false,
  materials: Object.freeze([
    'red_brick_lime_plaster_wood_ceramic',
    'cast_iron_and_wrought_iron',
    'emissive_lamp',
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '熬糖铁锅灶',
  nameZh: '熬糖铁锅灶',
  nameEn: 'Country Brick Cast-Iron Cane Sugar Boiling Stove',
  lore: '乡间宅院砖砌灰泥熬糖双膛铁锅灶，拱形灶口内炽炭红焰熊熊跃动，上嵌宽口焦糖铸铁熬锅与澄清副锅，后接高耸红砖中空直立烟囱，旁置甘蔗束、劈柴、釉陶糖浆坛与竹编滤篮。',
  archetype: 'PlaceableInteriorFurnishingBase',
  category: 'furnishing',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'furnishings_and_interiors',
  dimensionsMeters: Object.freeze({
    width: r3(108 * VOXEL_SIZE),
    height: r3(128 * VOXEL_SIZE),
    depth: r3(84 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  stoneDark: 0x4b4f52,
  stoneMid: 0x696d6e,
  stoneLight: 0x858987,
  brickDeep: 0x733026,
  brickMid: 0x944032,
  brickWarm: 0xb0513d,
  brickSoot: 0x382522,
  mortarPale: 0xbdb39f,
  plasterCream: 0xe3dac6,
  plasterShade: 0xcfc4ac,
  ashDark: 0x262829,
  emberDeep: 0xff440a,
  flameOrange: 0xff7018,
  flameGold: 0xffb030,
  ironDark: 0x22262b,
  ironMid: 0x3b414a,
  ironLight: 0x58616d,
  caramelDeep: 0x8f4a16,
  caramelAmber: 0xc47222,
  caramelGold: 0xe09b38,
  woodBark: 0x543822,
  woodMid: 0x785334,
  woodLight: 0x9c724b,
  caneGreen: 0x5d873e,
  caneBright: 0x7da64e,
  caneNode: 0xbdb06c,
  jarGlazeDark: 0x5c311c,
  jarGlazeMid: 0x854928,
  clothRed: 0xa62c26,
  bambooLight: 0xc7a45c,
  bambooDark: 0x9c7b3b,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function setSafe(g, x, y, z, col, mat = 'stone_ashlar') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'stone_ashlar') {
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
 * 1. Grounded flagstone & brick homestead apron plinth (y = 0..4).
 */
function buildHomesteadPlinth(g) {
  boxSafe(g, 4, 0, 4, 111, 2, 87, PAL.stoneDark, 'stone_ashlar');
  for (let bx = 4; bx <= 104; bx += 12) {
    for (let bz = 4; bz <= 80; bz += 12) {
      const h = hash2(bx, bz);
      const col = h < 0.35 ? PAL.stoneDark : h < 0.78 ? PAL.stoneMid : PAL.stoneLight;
      boxSafe(g, bx, 3, bz, Math.min(111, bx + 10), 4, Math.min(87, bz + 10), col, 'stone_ashlar');
    }
  }
  boxSafe(g, 30, 3, 62, 60, 4, 78, PAL.brickDeep, 'clay_terracotta');
}

/**
 * 2. Dual-chamber red-brick stove body with lime-plastered sides, arched glowing firebox & wood bay.
 */
function buildDualChamberStove(g) {
  boxSafe(g, 22, 5, 22, 94, 11, 64, PAL.brickMid, 'clay_terracotta');
  boxSafe(g, 22, 11, 22, 94, 11, 64, PAL.mortarPale, 'plaster_lime');

  boxSafe(g, 22, 12, 22, 94, 34, 64, PAL.plasterCream, 'plaster_lime');
  boxSafe(g, 22, 12, 22, 26, 34, 26, PAL.brickMid, 'clay_terracotta');
  boxSafe(g, 90, 12, 22, 94, 34, 26, PAL.brickMid, 'clay_terracotta');
  boxSafe(g, 22, 12, 60, 26, 34, 64, PAL.brickWarm, 'clay_terracotta');
  boxSafe(g, 90, 12, 60, 94, 34, 64, PAL.brickWarm, 'clay_terracotta');
  boxSafe(g, 27, 12, 64, 89, 15, 64, PAL.plasterShade, 'plaster_lime');

  boxSafe(g, 21, 35, 21, 95, 36, 65, PAL.brickDeep, 'clay_terracotta');
  boxSafe(g, 22, 37, 22, 94, 38, 64, PAL.brickWarm, 'clay_terracotta');
  boxSafe(g, 22, 39, 22, 94, 43, 25, PAL.plasterCream, 'plaster_lime');
  boxSafe(g, 22, 44, 21, 94, 45, 26, PAL.brickMid, 'clay_terracotta');

  // Arched front stoking firebox opening (centered at x = 44, z = 30..65, y = 5..25)
  for (let x = 34; x <= 54; x++) {
    for (let y = 5; y <= 26; y++) {
      const dx = x - 44;
      const dy = Math.max(0, y - 16);
      const dist = Math.hypot(dx, dy);
      if (dist <= 7.8) {
        g.clearBox(x, y, 30, x, y, 65);
      } else if (dist <= 10.5) {
        boxSafe(g, x, y, 62, x, y, 65, PAL.brickDeep, 'clay_terracotta');
      }
    }
  }
  boxSafe(g, 37, 5, 32, 51, 6, 62, PAL.ashDark, 'ash_ember');
  for (let gx = 38; gx <= 50; gx += 3) {
    boxSafe(g, gx, 7, 34, gx, 7, 58, PAL.ironDark, 'metal');
  }
  boxSafe(g, 35, 5, 63, 36, 17, 65, PAL.ironDark, 'metal');
  boxSafe(g, 52, 5, 63, 53, 17, 65, PAL.ironDark, 'metal');

  // INCANDESCENT CHARCOAL, EMBERS & ROARING STOVE FLAMES (`emissive_lamp`)
  // Even-aligned >= 2x2x2 thick fire core inside the arched firebox & stoke mouth
  // so warm hearth glow shines vividly in BOTH LOD0 and LOD1 under moonlight.
  boxSafe(g, 38, 8, 36, 49, 9, 63, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, 38, 10, 42, 49, 11, 61, PAL.flameOrange, 'emissive_lamp');
  boxSafe(g, 40, 12, 48, 47, 15, 61, PAL.flameGold, 'emissive_lamp');
  // Central roaring flame tongue & flanking fire licks visible inside the brick arch
  boxSafe(g, 42, 16, 52, 45, 21, 59, PAL.flameGold, 'emissive_lamp');
  boxSafe(g, 38, 12, 50, 41, 17, 59, PAL.flameOrange, 'emissive_lamp');
  boxSafe(g, 46, 12, 50, 49, 17, 59, PAL.flameOrange, 'emissive_lamp');
  boxSafe(g, 40, 16, 54, 47, 19, 61, PAL.flameOrange, 'emissive_lamp');
  // Spilled glowing coals & embers on the brick hearth pad right outside the stoke mouth
  boxSafe(g, 40, 5, 62, 47, 6, 67, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, 42, 6, 64, 45, 7, 67, PAL.flameOrange, 'emissive_lamp');

  // Internal horizontal smoke-draft duct connecting firebox to rear chimney flue
  g.clearBox(42, 16, 16, 60, 24, 34);

  // Secondary arched firewood storage bay on front-right (x = 66..86, z = 44..65, y = 5..23)
  g.clearBox(68, 5, 44, 84, 21, 65);
  boxSafe(g, 66, 21, 62, 86, 23, 65, PAL.brickDeep, 'clay_terracotta');
  for (let row = 0; row < 3; row++) {
    for (let lx = 70; lx <= 82; lx += 4) {
      const col = (lx + row) % 2 === 0 ? PAL.woodMid : PAL.woodBark;
      boxSafe(g, lx, 5 + row * 4, 46, lx + 2, 7 + row * 4, 62, col, 'timber_oak');
      setSafe(g, lx + 1, 6 + row * 4, 62, PAL.woodLight, 'timber_oak');
    }
  }
}

/**
 * 3. Recessed wide cast-iron sugar cauldron with caramel rim residue, stirring paddle & clarifying pan.
 */
function buildSugarCauldronAndPan(g) {
  const PCX = 44;
  const PCZ = 44;
  for (let y = 27; y <= 41; y++) {
    const t = (y - 27) / 14;
    const outerR = 8.5 + Math.pow(t, 0.52) * 9.5;
    const innerR = y <= 29 ? -1 : outerR - 1.8;
    const rb = Math.ceil(outerR + 2);

    for (let x = PCX - rb; x <= PCX + rb; x++) {
      for (let z = PCZ - rb; z <= PCZ + rb; z++) {
        const dist = Math.hypot(x - PCX, z - PCZ);
        if (dist > outerR) continue;
        if (innerR > 0 && dist < innerR) {
          g.clearBox(x, y, z, x, y, z);
          continue;
        }
        if (y >= 39 && dist >= outerR - 2.2 && ((x + z) & 2) === 0) {
          setSafe(g, x, y, z, y === 41 ? PAL.caramelGold : PAL.caramelAmber, 'amber_resin');
        } else if (y === 29 && dist < 8) {
          setSafe(g, x, y, z, PAL.caramelDeep, 'amber_resin');
        } else {
          setSafe(g, x, y, z, y >= 40 ? PAL.ironLight : PAL.ironDark, 'metal');
        }
      }
    }
  }
  boxSafe(g, PCX - 19, 39, PCZ - 2, PCX - 17, 41, PCZ + 2, PAL.ironMid, 'metal');
  boxSafe(g, PCX + 17, 39, PCZ - 2, PCX + 19, 41, PCZ + 2, PAL.ironMid, 'metal');

  for (let s = 0; s <= 38; s++) {
    const px = Math.round(PCX - 3 + s * 0.42);
    const py = 30 + s;
    const pz = Math.round(PCZ + 2 - s * 0.25);
    const col = s < 10 ? PAL.caramelAmber : PAL.woodLight;
    boxSafe(g, px, py, pz, px + 1, py, pz + 1, col, s < 10 ? 'amber_resin' : 'timber_oak');
    if (s <= 9) {
      boxSafe(g, px - 2, py, pz - 1, px + 2, py, pz + 1, s < 5 ? PAL.caramelGold : PAL.woodMid, s < 5 ? 'amber_resin' : 'timber_oak');
    }
  }

  const SCX = 77;
  const SCZ = 44;
  for (let y = 32; y <= 40; y++) {
    const t = (y - 32) / 8;
    const outerR = 6.5 + t * 5.0;
    const innerR = y <= 33 ? -1 : outerR - 1.6;
    const rb = Math.ceil(outerR + 1);
    for (let x = SCX - rb; x <= SCX + rb; x++) {
      for (let z = SCZ - rb; z <= SCZ + rb; z++) {
        const dist = Math.hypot(x - SCX, z - SCZ);
        if (dist > outerR) continue;
        if (innerR > 0 && dist < innerR) {
          g.clearBox(x, y, z, x, y, z);
          continue;
        }
        const col = y === 40 && ((x + z) & 2) === 0 ? PAL.caramelAmber : PAL.ironMid;
        setSafe(g, x, y, z, col, y === 40 && ((x + z) & 2) === 0 ? 'amber_resin' : 'metal');
      }
    }
  }
}

/**
 * 4. Tall rear red-brick chimney stack with TRUE hollow unobstructed vertical flue (y = 5..127).
 */
function buildRearBrickChimney(g) {
  const HX = 58;
  const HZ = 16;

  for (let y = 5; y <= 54; y++) {
    const hw = y <= 38 ? 11 : 10;
    for (let x = HX - hw; x <= HX + hw; x++) {
      for (let z = HZ - hw; z <= HZ + hw; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        const col = y % 4 === 0 ? PAL.mortarPale : (x + y + z) % 3 === 0 ? PAL.brickWarm : PAL.brickMid;
        setSafe(g, x, y, z, col, y % 4 === 0 ? 'plaster_lime' : 'clay_terracotta');
      }
    }
  }

  for (let y = 55; y <= FLUE_TOP_V; y++) {
    const t = (y - 55) / (FLUE_TOP_V - 55);
    const hw = Math.round(10 - t * 3);
    const isCap = y >= 122 && y <= 125;
    const effW = isCap ? hw + 2 : hw;

    for (let x = HX - effW; x <= HX + effW; x++) {
      for (let z = HZ - effW; z <= HZ + effW; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        let col;
        if (y >= 126) col = PAL.brickSoot;
        else if (isCap) col = y === 124 ? PAL.mortarPale : PAL.brickDeep;
        else if (y % 4 === 0) col = PAL.mortarPale;
        else col = y > 112 ? PAL.brickSoot : (x + y + z) % 3 === 0 ? PAL.brickWarm : PAL.brickMid;
        setSafe(g, x, y, z, col, (isCap && y === 124) || y % 4 === 0 ? 'plaster_lime' : 'clay_terracotta');
      }
    }
  }
}

/**
 * 5. West stacked sugarcane stalks & split kindling logs (x = 6..20, z = 24..64).
 */
function buildSugarcaneAndFirewood(g) {
  const stalks = [
    [10, 30, 52],
    [13, 34, 56],
    [16, 32, 48],
    [11, 38, 54],
    [15, 39, 50],
    [12, 43, 55],
  ];
  for (const [sx, sz, h] of stalks) {
    for (let y = 5; y <= h; y++) {
      const leanX = sx + Math.round(((y - 5) / h) * 5);
      const col = y % 7 === 0 ? PAL.caneNode : (sx + y) % 2 === 0 ? PAL.caneGreen : PAL.caneBright;
      boxSafe(g, leanX, y, sz, leanX + 1, y, sz + 1, col, 'foliage_moss');
    }
  }
  boxSafe(g, 10, 24, 29, 20, 26, 45, PAL.bambooDark, 'timber_oak');

  for (let row = 0; row < 4; row++) {
    for (let lz = 50; lz <= 62; lz += 4) {
      boxSafe(
        g,
        7,
        5 + row * 3,
        lz,
        19,
        6 + row * 3,
        lz + 2,
        row % 2 === 0 ? PAL.woodBark : PAL.woodMid,
        'timber_oak',
      );
      setSafe(g, 7, 5 + row * 3, lz + 1, PAL.woodLight, 'timber_oak');
    }
  }
}

/**
 * 6. East glazed earthen syrup jars & front-right bamboo strainer basket on bench.
 */
function buildSyrupJarsAndBambooBasket(g) {
  const jarCoords = [
    [102, 30, 18],
    [102, 44, 21],
    [102, 58, 17],
  ];
  for (const [jx, jz, jh] of jarCoords) {
    for (let y = 5; y <= 5 + jh; y++) {
      const t = (y - 5) / jh;
      const r = t < 0.2 ? 4.2 + t * 8 : t < 0.75 ? 5.6 : 5.6 - (t - 0.75) * 10;
      const rb = Math.ceil(r + 1);
      for (let x = jx - rb; x <= jx + rb; x++) {
        for (let z = jz - rb; z <= jz + rb; z++) {
          if (Math.hypot(x - jx, z - jz) <= r) {
            const col =
              y >= 5 + jh - 2
                ? PAL.clothRed
                : y > 5 + jh * 0.55
                  ? PAL.caramelAmber
                  : y % 3 === 0
                    ? PAL.jarGlazeDark
                    : PAL.jarGlazeMid;
            setSafe(g, x, y, z, col, y >= 5 + jh - 2 ? 'cloth_linen' : (y > 5 + jh * 0.55 ? 'amber_resin' : 'glazed_ceramic'));
          }
        }
      }
    }
  }

  boxSafe(g, 78, 5, 72, 81, 12, 82, PAL.woodBark, 'timber_oak');
  boxSafe(g, 103, 5, 72, 106, 12, 82, PAL.woodBark, 'timber_oak');
  boxSafe(g, 76, 13, 70, 108, 14, 84, PAL.woodMid, 'timber_oak');

  const bx = 92;
  const bz = 77;
  for (let y = 15; y <= 24; y++) {
    const outerR = 5.5 + ((y - 15) / 9) * 3.0;
    const innerR = y <= 16 ? -1 : outerR - 1.5;
    const rb = Math.ceil(outerR + 1);
    for (let x = bx - rb; x <= bx + rb; x++) {
      for (let z = bz - rb; z <= bz + rb; z++) {
        const dist = Math.hypot(x - bx, z - bz);
        if (dist > outerR) continue;
        if (innerR > 0 && dist < innerR) continue;
        const weave = ((x + y + z) & 2) === 0 ? PAL.bambooLight : PAL.bambooDark;
        setSafe(g, x, y, z, weave, 'thatch');
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_sugar_boiling',
      kind: 'station',
      domain: 'sugar_boiling',
      socket: 'sock_c6_home_sugar_iron_cauldron_stove_skim_cane_syrup',
      at: Object.freeze([-0.12, 0.92, 0.56]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildHomesteadPlinth(g);
  buildDualChamberStove(g);
  buildSugarCauldronAndPan(g);
  buildRearBrickChimney(g);
  buildSugarcaneAndFirewood(g);
  buildSyrupJarsAndBambooBasket(g);

  // Final authoritative carve of TRUE unobstructed vertical chimney flue
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  return finish(ITEM_ID, g, { ...ctx, lodLevel: lod }, {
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
  spec,
  machineSpec,
  atomicSpec,
  facadePlan,
  interiorMeta,
  facilities,
  kineticParts,
  build,
});

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
