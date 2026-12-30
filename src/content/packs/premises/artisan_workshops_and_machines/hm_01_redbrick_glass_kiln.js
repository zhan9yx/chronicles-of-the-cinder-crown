/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/hm_01_redbrick_glass_kiln.js
 * Skill 15 Mastercraft Hearth & Metallurgy module (HM-01 Seat 8):
 * `c11_mch_redbrick_glass_kiln` (红砖吹玻璃窑 / Red-Brick Glory-Hole Glassblowing Kiln).
 *
 * Artisan glassblowing workshop furnace architecture:
 * - Grounded firebrick and stone workshop plinth at y = 0 supporting a domed refractory
 *   red-brick glassblowing furnace bound by forged-iron tension bands and turnbuckles.
 * - Arched front glory-hole reheating port with pale fireclay voussoirs and cast-iron sill
 *   opening into a hollow melting chamber connected to a TRUE unobstructed vertical brick
 *   chimney flue rising to y = 131 (zero baked fire or smoke voxels).
 * - East vaulted red-brick annealing lehr side chamber with cast-iron door, south-east
 *   cast-iron marvering bench with shaping tools, west forged-iron blowpipe rack holding
 *   long steel blowpipes, and north-west oak sand-and-soda-ash crucible shelf.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mch_redbrick_glass_kiln';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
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
      topOutlet: localPos(FCX, FLUE_TOP_V, FCZ),
      supportsGlassblowing: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'glassblowing_kiln',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  bakedFireOrSmoke: false,
  materials: Object.freeze(['refractory_red_brick', 'cast_iron_and_steel', 'molten_glass_accent']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '红砖吹玻璃窑',
  nameZh: '红砖吹玻璃窑',
  nameEn: 'Red-Brick Glory-Hole Glassblowing Kiln',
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
  moltenOrange: 0xff8c2b,
  moltenGold: 0xffd066,
  glassAqua: 0x74c7c4,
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
 * 1. Grounded stone & firebrick workshop plinth (y = 0..5).
 */
function buildWorkshopPlinth(g) {
  boxSafe(g, 4, 0, 4, 111, 3, 91, PAL.stoneDark, 'stone');
  for (let bx = 4; bx <= 104; bx += 12) {
    for (let bz = 4; bz <= 84; bz += 12) {
      const h = hash2(bx, bz);
      const col = h < 0.35 ? PAL.stoneDark : h < 0.78 ? PAL.stoneMid : PAL.stoneLight;
      boxSafe(g, bx, 4, bz, Math.min(111, bx + 10), 5, Math.min(91, bz + 10), col, 'ashlar');
    }
  }
  // Refractory firebrick hearth apron immediately in front of the furnace glory-hole
  boxSafe(g, FCX - 18, 4, FCZ + 16, FCX + 18, 5, FCZ + 36, PAL.firebrickMid, 'tile');
}

/**
 * 2. Domed refractory red-brick glassblowing furnace, iron tension bands, and glory-hole port.
 */
function buildDomedFurnaceAndStack(g) {
  // Cylindrical base (y = 6..34) and domed refractory crown (y = 35..68)
  for (let y = 6; y <= 68; y++) {
    let outerR = 24.5;
    let innerR = y < 22 ? -1 : 15.5;
    if (y > 34) {
      const t = (y - 34) / 34;
      outerR = 24.5 - t * t * 13.5; // Tapers smoothly from 24.5 to 11.0 at dome crown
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
          // Refractory fireclay melting floor
          col = PAL.firebrickPale;
        } else if (innerR > 0 && dist < innerR + 2.0) {
          // Refractory firebrick inner lining
          col = y > 52 ? PAL.brickSoot : PAL.firebrickMid;
        } else if (y % 4 === 0 && dist > outerR - 1.2) {
          col = PAL.mortarPale;
        } else {
          col = bh < 0.28 ? PAL.brickDeep : bh < 0.72 ? PAL.brickMid : PAL.brickWarm;
        }

        setSafe(g, x, y, z, col, col === PAL.mortarPale ? 'plaster' : 'tile');
      }
    }
  }

  // Three forged-iron tension bands with turnbuckle lugs around the furnace drum & dome (`metal`)
  for (const bandY of [24, 38, 54]) {
    const bandR = bandY <= 34 ? 25.0 : 24.5 - Math.pow((bandY - 34) / 34, 2) * 13.5 + 0.6;
    const rBound = Math.ceil(bandR + 1);
    for (let x = FCX - rBound; x <= FCX + rBound; x++) {
      for (let z = FCZ - rBound; z <= FCZ + rBound; z++) {
        const dist = Math.hypot(x - FCX, z - FCZ);
        if (dist >= bandR - 0.9 && dist <= bandR + 0.7) {
          boxSafe(g, x, bandY, z, x, bandY + 2, z, PAL.ironDark, 'metal');
        }
      }
    }
    // East & west turnbuckle lugs
    const lx = Math.round(bandR + 1);
    boxSafe(g, FCX - lx - 1, bandY - 1, FCZ - 2, FCX - lx + 1, bandY + 3, FCZ + 2, PAL.ironLight, 'metal');
    boxSafe(g, FCX + lx - 1, bandY - 1, FCZ - 2, FCX + lx + 1, bandY + 3, FCZ + 2, PAL.ironLight, 'metal');
  }

  // Lower arched draft & ash-pit opening on front (+z, y = 6..18)
  for (let x = FCX - 7; x <= FCX + 7; x++) {
    for (let y = 6; y <= 18; y++) {
      const dx = x - FCX;
      const archY = y <= 12 ? 0 : y - 12;
      if (Math.hypot(dx, archY) <= 6.5) {
        g.clearBox(x, y, FCZ + 16, x, y, FCZ + 26);
      }
    }
  }
  // Iron ash-pit grate bars
  for (let gx = FCX - 5; gx <= FCX + 5; gx += 3) {
    boxSafe(g, gx, 6, FCZ + 22, gx, 15, FCZ + 23, PAL.ironDark, 'metal');
  }

  // Arched Glory-Hole reheating port projecting on the front face (+z, y = 32..54)
  for (let x = FCX - 12; x <= FCX + 12; x++) {
    for (let y = 32; y <= 54; y++) {
      const dx = x - FCX;
      const dy = Math.max(0, y - 42);
      const dist = Math.hypot(dx, dy);
      if (dist <= 7.2) {
        // Hollow unobstructed glory-hole reheating port opening straight into the melting chamber
        g.clearBox(x, y, FCZ + 12, x, y, FCZ + 30);
      } else if (dist <= 11.2) {
        const isVoussoir = dist <= 9.6;
        const col = isVoussoir ? PAL.firebrickPale : PAL.brickMid;
        boxSafe(g, x, y, FCZ + 18, x, y, FCZ + 28, col, 'tile');
      }
    }
  }
  // Cast-iron glory-hole marvering sill & blowpipe rest bar (`metal`)
  boxSafe(g, FCX - 13, 30, FCZ + 24, FCX + 13, 32, FCZ + 31, PAL.ironDark, 'metal');
  boxSafe(g, FCX - 11, 33, FCZ + 28, FCX + 11, 33, FCZ + 30, PAL.ironLight, 'metal');

  // Refractory fireclay crucible pot seated on chamber floor (`y = 22..29`, below FLUE_BOTTOM_V = 32)
  for (let x = FCX - 8; x <= FCX + 8; x++) {
    for (let z = FCZ - 8; z <= FCZ + 8; z++) {
      const d = Math.hypot(x - FCX, z - FCZ);
      if (d <= 7.5 && d >= 5.0) {
        boxSafe(g, x, 22, z, x, 29, z, PAL.crucibleClay, 'tile');
      } else if (d < 5.0) {
        boxSafe(g, x, 22, z, x, 25, z, PAL.crucibleClay, 'tile');
        // Glowing molten glass pool inside the fireclay crucible (not fire or smoke!)
        boxSafe(g, x, 26, z, x, 27, z, d < 2.8 ? PAL.moltenGold : PAL.moltenOrange, 'emissive_glass');
      }
    }
  }

  // Tall tapered red-brick chimney stack rising from dome crown (y = 64..131)
  for (let y = 64; y <= FLUE_TOP_V; y++) {
    const t = (y - 64) / (FLUE_TOP_V - 64);
    const halfOuter = Math.round(11 - t * 3.5); // Tapers from 11 (23x23) to 7 (15x15)
    const course = Math.floor(y / 4);
    const isCrown = y >= 126 && y <= 129;
    const hw = isCrown ? halfOuter + 2 : halfOuter;

    for (let x = FCX - hw; x <= FCX + hw; x++) {
      for (let z = FCZ - hw; z <= FCZ + hw; z++) {
        // Keep central flue hollow!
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
        setSafe(g, x, y, z, col, y >= 130 ? 'metal' : (col === PAL.mortarPale ? 'plaster' : 'tile'));
      }
    }

    // Iron stack brace bands at y = 84 and y = 108
    if (y === 84 || y === 108) {
      const bw = halfOuter + 1;
      boxSafe(g, FCX - bw, y, FCZ - bw, FCX + bw, y + 1, FCZ - bw, PAL.ironDark, 'metal');
      boxSafe(g, FCX - bw, y, FCZ + bw, FCX + bw, y + 1, FCZ + bw, PAL.ironDark, 'metal');
      boxSafe(g, FCX - bw, y, FCZ - bw, FCX - bw, y + 1, FCZ + bw, PAL.ironDark, 'metal');
      boxSafe(g, FCX + bw, y, FCZ - bw, FCX + bw, y + 1, FCZ + bw, PAL.ironDark, 'metal');
    }
  }
}

/**
 * 3. East vaulted red-brick annealing lehr side chamber with cast-iron door (x = 70..107, z = 18..50).
 */
function buildAnnealingLehr(g) {
  // Brick heat-transfer duct connecting furnace to annealing lehr
  boxSafe(g, 64, 24, 32, 74, 38, 46, PAL.brickMid, 'tile');
  boxSafe(g, 65, 25, 31, 73, 39, 47, PAL.firebrickMid, 'tile');

  // Annealing lehr brick plinth & arched vault body
  boxSafe(g, 72, 6, 18, 107, 22, 50, PAL.brickDeep, 'tile');
  boxSafe(g, 71, 22, 17, 108, 24, 51, PAL.firebrickPale, 'tile');

  // Vaulted brick chamber (y = 25..44)
  for (let y = 25; y <= 44; y++) {
    const t = Math.max(0, (y - 34) / 10);
    const zInset = Math.round(t * t * 7);
    const col = y % 4 === 0 ? PAL.mortarPale : y > 38 ? PAL.brickDeep : PAL.brickMid;
    boxSafe(g, 72, y, 18 + zInset, 107, y, 50 - zInset, col, col === PAL.mortarPale ? 'plaster' : 'tile');
  }

  // Hollow interior annealing bay visible behind recessed cast-iron door on front (+z)
  g.clearBox(80, 25, 42, 100, 38, 51);
  // Cast-iron door frame & hinged iron door (`metal`)
  boxSafe(g, 78, 24, 49, 102, 40, 51, PAL.ironDark, 'metal');
  g.clearBox(81, 26, 48, 99, 38, 52);
  // Partially ajar iron door leaf on the left hinge
  boxSafe(g, 81, 26, 49, 91, 38, 50, PAL.ironMid, 'metal');
  boxSafe(g, 81, 29, 51, 90, 30, 51, PAL.ironDark, 'metal');
  boxSafe(g, 81, 35, 51, 90, 36, 51, PAL.ironDark, 'metal');
  // Brass dial thermometer above the lehr arch
  boxSafe(g, 88, 41, 50, 92, 43, 51, PAL.brassDial, 'metal');

  // Two freshly annealed pale-aqua blown glass flasks resting on the lehr hearth shelf
  for (const fx of [94, 98]) {
    boxSafe(g, fx - 1, 25, 44, fx + 1, 29, 46, PAL.glassAqua, 'emissive_glass');
    setSafe(g, fx, 30, 45, PAL.glassAqua, 'emissive_glass');
    setSafe(g, fx, 31, 45, PAL.glassAqua, 'emissive_glass');
  }
}

/**
 * 4. South-east cast-iron marvering bench & glassblowing shaping tools (x = 72..107, z = 60..86).
 */
function buildMarveringBench(g) {
  // Four sturdy forged-iron bench legs & stretcher rails
  for (const [lx, lz] of [[74, 62], [104, 62], [74, 83], [104, 83]]) {
    boxSafe(g, lx, 6, lz, lx + 2, 32, lz + 2, PAL.ironDark, 'metal');
  }
  boxSafe(g, 74, 14, 63, 106, 15, 64, PAL.ironMid, 'metal');
  boxSafe(g, 74, 14, 83, 106, 15, 84, PAL.ironMid, 'metal');
  boxSafe(g, 75, 14, 63, 76, 15, 84, PAL.ironMid, 'metal');
  boxSafe(g, 104, 14, 63, 105, 15, 84, PAL.ironMid, 'metal');

  // Lower oak tool shelf
  boxSafe(g, 76, 16, 65, 104, 17, 82, PAL.oakMid, 'timber');
  // Thick polished cast-iron marvering slab (`metal`, y = 33..35)
  boxSafe(g, 72, 33, 60, 107, 34, 86, PAL.ironMid, 'metal');
  boxSafe(g, 73, 35, 61, 106, 35, 85, PAL.steelBright, 'metal');

  // Wet cherry-wood shaping block & steel glassblowing jacks resting on the marver
  boxSafe(g, 77, 36, 66, 84, 38, 73, PAL.oakDark, 'timber');
  boxSafe(g, 90, 36, 65, 102, 36, 66, PAL.ironDark, 'metal');
  boxSafe(g, 90, 36, 69, 102, 36, 70, PAL.ironDark, 'metal');
  boxSafe(g, 101, 36, 66, 103, 37, 70, PAL.ironLight, 'metal');
}

/**
 * 5. West forged-iron blowpipe rack with long steel blowpipes (x = 8..22, z = 54..86).
 */
function buildBlowpipeRack(g) {
  // Forged-iron A-frame rack uprights & notched crossbars (`metal`)
  for (const rz of [56, 84]) {
    boxSafe(g, 9, 6, rz, 11, 46, rz + 1, PAL.ironDark, 'metal');
    boxSafe(g, 19, 6, rz, 21, 30, rz + 1, PAL.ironDark, 'metal');
    boxSafe(g, 10, 28, rz, 20, 29, rz + 1, PAL.ironMid, 'metal');
  }
  boxSafe(g, 10, 44, 56, 11, 45, 85, PAL.ironMid, 'metal');
  boxSafe(g, 19, 28, 56, 20, 29, 85, PAL.ironMid, 'metal');

  // Four long steel blowpipes resting diagonally in the rack (y = 8..62)
  const pipeZ = [60, 67, 74, 81];
  for (let i = 0; i < pipeZ.length; i++) {
    const pz = pipeZ[i];
    for (let dy = 0; dy <= 52; dy++) {
      const px = Math.round(19 - (dy / 52) * 9);
      const py = 8 + dy;
      const col = dy > 44 ? PAL.brassDial : PAL.steelBright;
      setSafe(g, px, py, pz, col, 'metal');
      setSafe(g, px, py, pz + 1, PAL.ironLight, 'metal');
    }
    // Glowing molten glass gather on the tips of two active blowpipes (`emissive_glass`)
    if (i === 1 || i === 2) {
      boxSafe(g, 18, 7, pz - 1, 21, 10, pz + 2, PAL.moltenOrange, 'emissive_glass');
      boxSafe(g, 19, 8, pz, 20, 9, pz + 1, PAL.moltenGold, 'emissive_glass');
    }
  }
}

/**
 * 6. North-west oak sand-and-soda-ash crucible shelf (x = 8..24, z = 10..44).
 */
function buildCrucibleShelf(g) {
  // Four oak corner posts & 3 horizontal shelves
  for (const [px, pz] of [[8, 10], [22, 10], [8, 42], [22, 42]]) {
    boxSafe(g, px, 6, pz, px + 1, 48, pz + 1, PAL.oakDark, 'timber');
  }
  for (const sy of [12, 26, 40]) {
    boxSafe(g, 8, sy, 10, 23, sy + 1, 43, PAL.oakMid, 'timber');
    boxSafe(g, 9, sy + 1, 11, 22, sy + 1, 42, PAL.oakLight, 'timber');
  }

  // Bottom shelf (y = 14): wooden tub of raw silica sand & barrel of white soda ash
  boxSafe(g, 10, 14, 13, 21, 22, 24, PAL.oakDark, 'timber');
  boxSafe(g, 11, 21, 14, 20, 23, 23, PAL.sandSilica, 'sand');
  boxSafe(g, 10, 14, 28, 21, 22, 39, PAL.oakDark, 'timber');
  boxSafe(g, 11, 21, 29, 20, 23, 38, PAL.sodaAsh, 'sand');

  // Middle shelf (y = 28): spare fireclay crucibles & cobalt-oxide mineral jars
  for (const cz of [15, 25]) {
    boxSafe(g, 11, 28, cz, 19, 36, cz + 7, PAL.crucibleClay, 'tile');
    boxSafe(g, 13, 35, cz + 2, 17, 36, cz + 5, PAL.brickSoot, 'tile');
  }
  boxSafe(g, 12, 28, 35, 18, 35, 40, PAL.cobaltJar, 'glaze');
  boxSafe(g, 14, 36, 36, 16, 37, 39, PAL.oakLight, 'timber');

  // Top shelf (y = 42): soda-ash ceramic canisters & finished aqua glass flasks
  boxSafe(g, 11, 42, 14, 19, 49, 22, PAL.sodaAsh, 'glaze');
  boxSafe(g, 12, 42, 26, 18, 48, 32, PAL.sandSilica, 'sand');
  boxSafe(g, 13, 42, 35, 17, 48, 39, PAL.glassAqua, 'emissive_glass');
}

export function buildHm01RedbrickGlassKiln(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Grounded workshop stone & firebrick plinth
  buildWorkshopPlinth(g);

  // 2. Domed refractory red-brick glassblowing furnace, glory-hole port & tall brick stack
  buildDomedFurnaceAndStack(g);

  // 3. East vaulted annealing lehr side chamber
  buildAnnealingLehr(g);

  // 4. South-east cast-iron marvering bench
  buildMarveringBench(g);

  // 5. West forged-iron blowpipe rack with long steel blowpipes
  buildBlowpipeRack(g);

  // 6. North-west oak sand-and-soda-ash crucible shelf
  buildCrucibleShelf(g);

  // 7. Strict unobstructed vertical flue enforcement (zero baked fire or smoke voxels)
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

export const build = buildHm01RedbrickGlassKiln;
export default buildHm01RedbrickGlassKiln;
