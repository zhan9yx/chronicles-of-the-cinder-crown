/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/hm_03_sugar_cauldron_stove.js
 * Skill 15 Mastercraft Hearth & Metallurgy module (HM-03 Seat 4):
 * `c6_home_sugar_iron_cauldron_stove` (熬糖铁锅灶 / Country Brick Cast-Iron Cane Sugar Boiling Stove).
 *
 * Rural homestead cane-sugar boiling stove architecture:
 * - Grounded flagstone and brick homestead apron at y = 0 supporting a dual-chamber
 *   red-brick boiling stove with warm lime-plastered masonry sides and red-brick quoins.
 * - Recessed wide cast-iron boiling cauldron with amber-caramel rim residue and long
 *   wooden stirring paddle, paired with a secondary cast-iron clarifying pan.
 * - Arched front stoking firebox (zero baked fire or smoke voxels) connected internally
 *   to a tall rear red-brick chimney stack with a TRUE unobstructed vertical chimney flue.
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

// Footprint spans x = 4..111, z = 4..87, y = 0..127 -> center (58, 0, 46)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'sugar_boiling_stove_rear_flue',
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
      fireboxCenter: localPos(44, 15, 44),
      cauldronCenter: localPos(44, 38, 43),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      topOutlet: localPos(58, FLUE_TOP_V, 16),
      supportsCooking: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'country_sugar_boiling_stove',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  bakedFireOrSmoke: false,
  bakedWaterVoxels: false,
  materials: Object.freeze(['red_brick_lime_plaster_wood_ceramic', 'cast_iron_and_wrought_iron']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '熬糖铁锅灶',
  nameZh: '熬糖铁锅灶',
  nameEn: 'Country Brick Cast-Iron Cane Sugar Boiling Stove',
  archetype: 'PlaceableInteriorFurnishingBase',
  category: 'furnishing',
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

function setSafe(g, x, y, z, col, mat = 'stone') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'stone') {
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
  boxSafe(g, 4, 0, 4, 111, 2, 87, PAL.stoneDark, 'stone');
  for (let bx = 4; bx <= 104; bx += 12) {
    for (let bz = 4; bz <= 80; bz += 12) {
      const h = hash2(bx, bz);
      const col = h < 0.35 ? PAL.stoneDark : h < 0.78 ? PAL.stoneMid : PAL.stoneLight;
      boxSafe(g, bx, 3, bz, Math.min(111, bx + 10), 4, Math.min(87, bz + 10), col, 'ashlar');
    }
  }
  // Swept brick hearth pad directly in front of the arched firebox
  boxSafe(g, 30, 3, 62, 60, 4, 78, PAL.brickDeep, 'tile');
}

/**
 * 2. Dual-chamber red-brick stove body with lime-plastered sides, arched firebox & wood bay.
 */
function buildDualChamberStove(g) {
  // Red-brick lower skirt course (y = 5..11)
  boxSafe(g, 22, 5, 22, 94, 11, 64, PAL.brickMid, 'tile');
  boxSafe(g, 22, 11, 22, 94, 11, 64, PAL.mortarPale, 'plaster');

  // Lime-plastered masonry body (y = 12..34)
  boxSafe(g, 22, 12, 22, 94, 34, 64, PAL.plasterCream, 'plaster');
  // Subtle plaster shading & exposed brick corner quoins
  boxSafe(g, 22, 12, 22, 26, 34, 26, PAL.brickMid, 'tile');
  boxSafe(g, 90, 12, 22, 94, 34, 26, PAL.brickMid, 'tile');
  boxSafe(g, 22, 12, 60, 26, 34, 64, PAL.brickWarm, 'tile');
  boxSafe(g, 90, 12, 60, 94, 34, 64, PAL.brickWarm, 'tile');
  // Aged plaster wear bands along lower front
  boxSafe(g, 27, 12, 64, 89, 15, 64, PAL.plasterShade, 'plaster');

  // Stepped red-brick stove deck (y = 35..38) & rear splash curb (z = 22..25, y = 39..44)
  boxSafe(g, 21, 35, 21, 95, 36, 65, PAL.brickDeep, 'tile');
  boxSafe(g, 22, 37, 22, 94, 38, 64, PAL.brickWarm, 'tile');
  boxSafe(g, 22, 39, 22, 94, 43, 25, PAL.plasterCream, 'plaster');
  boxSafe(g, 22, 44, 21, 94, 45, 26, PAL.brickMid, 'tile');

  // Arched front stoking firebox opening (centered at x = 44, z = 34..65, y = 5..25)
  for (let x = 34; x <= 54; x++) {
    for (let y = 5; y <= 26; y++) {
      const dx = x - 44;
      const dy = Math.max(0, y - 16);
      const dist = Math.hypot(dx, dy);
      if (dist <= 7.5) {
        g.clearBox(x, y, 30, x, y, 65);
      } else if (dist <= 10.5) {
        boxSafe(g, x, y, 62, x, y, 65, PAL.brickDeep, 'tile');
      }
    }
  }
  // Cold dark ash bed & forged-iron stoking grate inside firebox (zero fire/smoke!)
  boxSafe(g, 37, 5, 32, 51, 6, 62, PAL.ashDark, 'soil');
  for (let gx = 38; gx <= 50; gx += 3) {
    boxSafe(g, gx, 7, 34, gx, 7, 58, PAL.ironDark, 'metal');
  }
  // Iron stoking frame & ash-draft lip
  boxSafe(g, 35, 5, 63, 36, 17, 65, PAL.ironDark, 'metal');
  boxSafe(g, 52, 5, 63, 53, 17, 65, PAL.ironDark, 'metal');

  // Internal horizontal smoke-draft duct connecting firebox to rear chimney flue
  g.clearBox(42, 16, 16, 60, 24, 34);

  // Secondary arched firewood storage bay on front-right (x = 66..86, z = 44..65, y = 5..23)
  g.clearBox(68, 5, 44, 84, 21, 65);
  boxSafe(g, 66, 21, 62, 86, 23, 65, PAL.brickDeep, 'tile');
  // Neatly stacked split firewood logs inside the storage bay
  for (let row = 0; row < 3; row++) {
    for (let lx = 70; lx <= 82; lx += 4) {
      const col = (lx + row) % 2 === 0 ? PAL.woodMid : PAL.woodBark;
      boxSafe(g, lx, 5 + row * 4, 46, lx + 2, 7 + row * 4, 62, col, 'timber');
      setSafe(g, lx + 1, 6 + row * 4, 62, PAL.woodLight, 'endgrain');
    }
  }
}

/**
 * 3. Recessed wide cast-iron sugar cauldron with caramel rim residue, stirring paddle & clarifying pan.
 */
function buildSugarCauldronAndPan(g) {
  // Primary wide cast-iron boiling cauldron recessed at (44, 44, y = 27..41)
  const PCX = 44;
  const PCZ = 44;
  for (let y = 27; y <= 41; y++) {
    const t = (y - 27) / 14;
    const outerR = 8.5 + Math.pow(t, 0.52) * 9.5; // Wide 18-voxel radius flared cauldron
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
        // Caramelized amber-gold residue along the inner/upper boiling rim
        if (y >= 39 && dist >= outerR - 2.2 && ((x + z) & 2) === 0) {
          setSafe(g, x, y, z, y === 41 ? PAL.caramelGold : PAL.caramelAmber, 'glaze');
        } else if (y === 29 && dist < 8) {
          setSafe(g, x, y, z, PAL.caramelDeep, 'glaze');
        } else {
          setSafe(g, x, y, z, y >= 40 ? PAL.ironLight : PAL.ironDark, 'metal');
        }
      }
    }
  }
  // Twin iron cauldron lift ears
  boxSafe(g, PCX - 19, 39, PCZ - 2, PCX - 17, 41, PCZ + 2, PAL.ironMid, 'metal');
  boxSafe(g, PCX + 17, 39, PCZ - 2, PCX + 19, 41, PCZ + 2, PAL.ironMid, 'metal');

  // Long wooden sugar-stirring paddle resting diagonally out of the cauldron (y = 30..68)
  for (let s = 0; s <= 38; s++) {
    const px = Math.round(PCX - 3 + s * 0.42);
    const py = 30 + s;
    const pz = Math.round(PCZ + 2 - s * 0.25);
    const col = s < 10 ? PAL.caramelAmber : PAL.woodLight;
    boxSafe(g, px, py, pz, px + 1, py, pz + 1, col, s < 10 ? 'glaze' : 'timber');
    if (s <= 9) {
      // Broad stirring paddle blade
      boxSafe(g, px - 2, py, pz - 1, px + 2, py, pz + 1, s < 5 ? PAL.caramelGold : PAL.woodMid, s < 5 ? 'glaze' : 'timber');
    }
  }

  // Secondary recessed cast-iron clarifying pan at (77, 44, y = 32..40)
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
        setSafe(g, x, y, z, col, y === 40 && ((x + z) & 2) === 0 ? 'glaze' : 'metal');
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

  // Lower chimney breast (y = 5..54)
  for (let y = 5; y <= 54; y++) {
    const hw = y <= 38 ? 11 : 10;
    for (let x = HX - hw; x <= HX + hw; x++) {
      for (let z = HZ - hw; z <= HZ + hw; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        const col = y % 4 === 0 ? PAL.mortarPale : (x + y + z) % 3 === 0 ? PAL.brickWarm : PAL.brickMid;
        setSafe(g, x, y, z, col, col === PAL.mortarPale ? 'plaster' : 'tile');
      }
    }
  }

  // Tapered upper red-brick chimney stack (y = 55..127)
  for (let y = 55; y <= FLUE_TOP_V; y++) {
    const t = (y - 55) / (FLUE_TOP_V - 55);
    const hw = Math.round(10 - t * 3); // Tapers from 10 to 7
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
        setSafe(g, x, y, z, col, col === PAL.mortarPale ? 'plaster' : 'tile');
      }
    }
  }
}

/**
 * 5. West stacked sugarcane stalks & split kindling logs (x = 6..20, z = 24..64).
 */
function buildSugarcaneAndFirewood(g) {
  // Leaning bundle of tall segmented sugarcane stalks against the west stove wall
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
      boxSafe(g, leanX, y, sz, leanX + 1, y, sz + 1, col, 'timber');
    }
  }
  // Hemp rope binding around the sugarcane bundle at y = 24..26
  boxSafe(g, 10, 24, 29, 20, 26, 45, PAL.bambooDark, 'thatch');

  // Neat stack of kindling firewood beside the stalks (x = 7..19, z = 49..64)
  for (let row = 0; row < 4; row++) {
    for (let lz = 50; lz <= 62; lz += 4) {
      boxSafe(g, 7, 5 + row * 3, lz, 19, 6 + row * 3, lz + 2, row % 2 === 0 ? PAL.woodBark : PAL.woodMid, 'timber');
      setSafe(g, 7, 5 + row * 3, lz + 1, PAL.woodLight, 'endgrain');
    }
  }
}

/**
 * 6. East glazed earthen syrup jars & front-right bamboo strainer basket on bench.
 */
function buildSyrupJarsAndBambooBasket(g) {
  // Three glazed earthenware cane-syrup jars along east apron (x = 102, z = 30, 44, 58)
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
            const col = y >= 5 + jh - 2 ? PAL.clothRed : y > 5 + jh * 0.55 ? PAL.caramelAmber : y % 3 === 0 ? PAL.jarGlazeDark : PAL.jarGlazeMid;
            setSafe(g, x, y, z, col, col === PAL.clothRed ? 'fabric' : 'glaze');
          }
        }
      }
    }
  }

  // Low timber bench on front-right apron (x = 76..108, z = 70..84, y = 5..14)
  boxSafe(g, 78, 5, 72, 81, 12, 82, PAL.woodBark, 'timber');
  boxSafe(g, 103, 5, 72, 106, 12, 82, PAL.woodBark, 'timber');
  boxSafe(g, 76, 13, 70, 108, 14, 84, PAL.woodMid, 'timber');

  // Woven golden-bamboo strainer basket resting on the bench (centered at 92, 77, y = 15..25)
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

export function build(options = {}) {
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  // 1. Grounded flagstone & brick homestead plinth
  buildHomesteadPlinth(g);

  // 2. Dual-chamber red-brick & lime-plastered stove body
  buildDualChamberStove(g);

  // 3. Recessed cast-iron sugar cauldron, caramel rim, stirring paddle & clarifying pan
  buildSugarCauldronAndPan(g);

  // 4. Tall rear red-brick chimney stack
  buildRearBrickChimney(g);

  // 5. Stacked sugarcane stalks & firewood bundle
  buildSugarcaneAndFirewood(g);

  // 6. Glazed earthen syrup jars & woven bamboo strainer basket
  buildSyrupJarsAndBambooBasket(g);

  // 7. Strict unobstructed vertical chimney flue enforcement (zero fire/smoke/water voxels)
  g.clearBox(
    FLUE_X0,
    FLUE_BOTTOM_V,
    FLUE_Z0,
    FLUE_X1,
    FLUE_TOP_V,
    FLUE_Z1
  );

  const kineticParts = Object.freeze([]);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildHm03SugarCauldronStove = build;
export default build;

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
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
