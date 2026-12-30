/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/p3a_furn_argal_iron_tea_hearth_brazier.js
 * Phase 3 Wave P3A07 (HM Hearth Rework):
 * `c4_sk_furn_argal_iron_tea_hearth_brazier` (雕花铜圈草原熬奶茶铁火撑灶 /
 * Chased-Brass Steppe Iron Tulga Milk-Tea Hearth Brazier).
 *
 * Rework upgrades over Phase 1:
 * - Fixes missing_glow with a thick (>= 2x2x2) emissive_lamp incandescent argal-charcoal
 *   ember mound and five multi-voxel leaping flame tongues licking beneath and around the
 *   bronze milk-tea cauldron through the open tulga iron rings (visible in LOD0 & LOD1).
 * - Preserves the unobstructed vertical hammered-copper smoke-hood chimney flue (y = 66..115)
 *   with flueTopPos metadata on interiorMeta.flueChannels and facilities.hearths.
 * - Removes non-v1 legacy specs and supports dual-signature build(idOrCtx, maybeCtx).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c4_sk_furn_argal_iron_tea_hearth_brazier';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 100; // 2.00m
const DIM_Y = 120; // 2.40m
const DIM_Z = 96; // 1.92m
const CX = 50;
const CZ = 48;

// Suspended conical hammered-copper smoke-hood unobstructed flue coordinates
const FLUE_X0 = 46;
const FLUE_X1 = 54;
const FLUE_Z0 = 44;
const FLUE_Z1 = 52;
const FLUE_BOTTOM_V = 66;
const FLUE_TOP_V = 115;

export const facadePlan = Object.freeze({
  a: 4,
  b: 96,
  c: 4,
  d: 92,
  grade: 0,
  plate: 66,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..95, z = 4..91, y = 0..115 -> center (50, 0, 48)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const FLUE_TOP_POS = localPos(CX, FLUE_TOP_V, CZ);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'steppe_tulga_copper_hood_flue',
  kind: 'yurt_smoke_hood_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(4.5 * VOXEL_SIZE),
  flueTopPos: FLUE_TOP_POS,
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
    r3(66 * VOXEL_SIZE),
    r3((FLUE_TOP_V - 66) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'steppe_tulga_milk_tea_hearth',
      kind: 'steppe_tulga_brazier',
      fireboxCenter: localPos(CX, 14, CZ),
      cauldronCenter: localPos(CX, 32, CZ),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      flueTopPos: FLUE_TOP_POS,
      topOutlet: FLUE_TOP_POS,
      supportsCooking: true,
      hasEmissiveFire: true,
    }),
  ]),
});

export const brazierSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'steppe_tulga_hearth_brazier',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  emissiveHearthGlow: true,
  materials: Object.freeze([
    'felt_slate_wood_wicker',
    'forged_iron_chased_brass_and_copper',
    'emissive_argal_embers_and_flames',
  ]),
});


export const furnishingMeta = Object.freeze({
  functionalSlotType: 'cooking_hearth',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'c4_sk_furn_argal_iron_tea_hearth_brazier_socket_brew_steppe_milk_tea',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.6, z: 0.42 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tea_hearth_station',
      kind: 'station',
      domain: 'tea_hearth',
      socket: 'c4_sk_furn_argal_iron_tea_hearth_brazier_socket_brew_steppe_milk_tea',
      at: Object.freeze([0, 0.6, 0]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '雕花铜圈草原熬奶茶铁火撑灶',
  nameZh: '雕花铜圈草原熬奶茶铁火撑灶',
  nameEn: 'Chased-Brass Steppe Iron Tulga Milk-Tea Hearth Brazier',
  archetype: 'PlaceableInteriorFurnishingBase',
  category: 'furnishing',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'furnishings_and_interiors',
  dimensionsMeters: Object.freeze({
    width: r3(92 * VOXEL_SIZE),
    height: r3(116 * VOXEL_SIZE),
    depth: r3(88 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  feltCream: 0xd9cbb0,
  feltCrimson: 0x8f2924,
  feltOchre: 0xc28a38,
  feltNavy: 0x2d3f59,
  slateDark: 0x363b40,
  slateMid: 0x4e555c,
  ashBed: 0x27292b,
  ironDark: 0x22262b,
  ironMid: 0x3a4048,
  ironLight: 0x57606b,
  brassDark: 0x8f6c27,
  brassMid: 0xb88e37,
  brassBright: 0xdeba59,
  copperDeep: 0x7d3d24,
  copperMid: 0xa85532,
  copperBright: 0xcc7245,
  bronzeDark: 0x5e4928,
  bronzeMid: 0x856838,
  milkTea: 0xe0c89d,
  milkTeaFoam: 0xede0c2,
  wickerDark: 0x6b4e2e,
  wickerLight: 0x947044,
  argalDark: 0x453525,
  argalMid: 0x5c4732,
  lacquerRed: 0xa62d26,
  woodCarved: 0x6b3b24,
  curdIvory: 0xf0e8d5,
  emberDeep: 0xff5a14,
  emberMid: 0xff7a20,
  emberGold: 0xffa830,
  emberHot: 0xffd260,
});

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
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
 * 1. Grounded octagonal steppe felt mat, dark slate hearth bed & hammered-copper tray lip.
 */
function buildHearthTrayBase(g) {
  for (let x = 4; x <= 95; x++) {
    for (let z = 4; z <= 91; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const od = octDist(dx, dz);

      if (od > 43.5) continue;

      // Grounded felt underlay at y = 0..2 with traditional steppe border pattern
      let feltCol = PAL.feltCream;
      if (od >= 40.5) feltCol = PAL.feltCrimson;
      else if (od >= 37.5) feltCol = ((x + z) & 4) === 0 ? PAL.feltOchre : PAL.feltNavy;
      else if (od >= 35.0) feltCol = PAL.feltCrimson;
      boxSafe(g, x, 0, z, x, 2, z, feltCol, 'fabric');

      // Recessed slate hearth slab (r <= 29, y = 3..4)
      if (dist <= 29.0) {
        const isAshPan = dist <= 14.5;
        const slateCol = isAshPan ? PAL.ashBed : ((x >> 3) + (z >> 3)) % 2 === 0 ? PAL.slateDark : PAL.slateMid;
        boxSafe(g, x, 3, z, x, 4, z, slateCol, isAshPan ? 'soil' : 'stone');
      }

      // Riveted hammered-copper raised hearth tray rim (r = 28.0..31.2, y = 3..6)
      if (dist >= 28.0 && dist <= 31.2) {
        boxSafe(g, x, 3, z, x, 5, z, PAL.copperMid, 'metal');
        setSafe(g, x, 6, z, dist > 29.6 ? PAL.brassMid : PAL.copperBright, 'metal');
      }
    }
  }
}

/**
 * 2. Circular iron tulga tripod hearth brazier with chased brass rings & glowing emissive_lamp fire.
 */
function buildTulgaTripodBrazier(g) {
  // Three concentric forged-iron & chased-brass rings at y = 11..13, y = 20..22, y = 29..31
  const rings = [
    { y0: 11, y1: 13, rInner: 18.2, rOuter: 21.4 },
    { y0: 20, y1: 22, rInner: 17.0, rOuter: 20.2 },
    { y0: 29, y1: 31, rInner: 15.8, rOuter: 19.2 },
  ];

  for (const ring of rings) {
    const rb = Math.ceil(ring.rOuter + 1);
    for (let x = CX - rb; x <= CX + rb; x++) {
      for (let z = CZ - rb; z <= CZ + rb; z++) {
        const dx = x - CX;
        const dz = z - CZ;
        const dist = Math.hypot(dx, dz);
        if (dist < ring.rInner || dist > ring.rOuter) continue;
        const angle = Math.atan2(dz, dx);
        const chasedBoss = Math.cos(angle * 6) > 0.55;

        for (let y = ring.y0; y <= ring.y1; y++) {
          let col;
          if (y === ring.y0 + 1 && dist > ring.rOuter - 1.3) {
            col = chasedBoss ? PAL.brassBright : PAL.brassMid;
          } else if (chasedBoss && dist > ring.rOuter - 1.0) {
            col = PAL.brassDark;
          } else {
            col = PAL.ironDark;
          }
          setSafe(g, x, y, z, col, 'metal');
        }
      }
    }
  }

  // Four heavy forged-iron tulga legs spaced symmetrically at 90 degrees with scrolled feet
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let y = 5; y <= 33; y++) {
      const t = (y - 5) / 28;
      const r = 21.5 - t * 4.5;
      const lx = Math.round(CX + ca * r);
      const lz = Math.round(CZ + sa * r);
      boxSafe(
        g,
        lx - 1,
        y,
        lz - 1,
        lx + 1,
        y,
        lz + 1,
        y === 12 || y === 21 || y === 30 ? PAL.brassBright : PAL.ironMid,
        'metal'
      );
    }
    // Decorative brass horn-scroll foot at y = 5..7
    const fx = Math.round(CX + ca * 23.0);
    const fz = Math.round(CZ + sa * 23.0);
    boxSafe(g, fx - 1, 5, fz - 1, fx + 1, 7, fz + 1, PAL.brassDark, 'metal');
  }

  // Iron hearth grate bars at y = 6..7
  for (let gx = CX - 12; gx <= CX + 12; gx += 4) {
    boxSafe(g, gx, 6, CZ - 12, gx + 1, 7, CZ + 12, PAL.ironDark, 'metal');
  }

  // Glowing incandescent argal-charcoal ember mound (`emissive_lamp` outer skirt + `emissive_glow` blazing core, >= 2x2x2 thick for LOD0 & LOD1)
  for (let x = CX - 14; x <= CX + 14; x++) {
    for (let z = CZ - 14; z <= CZ + 14; z++) {
      const dist = Math.hypot(x - CX, z - CZ);
      if (dist > 14.2) continue;
      if (dist > 12.6) {
        // Charred argal & ash outer collar
        boxSafe(g, x, 8, z, x, 10, z, dist > 13.4 ? PAL.ashBed : PAL.argalDark, 'soil');
      } else if (dist > 9.4) {
        // Deep incandescent crimson-orange embers (`emissive_lamp`)
        boxSafe(g, x, 8, z, x, 13, z, dist > 11.2 ? PAL.emberDeep : PAL.emberMid, 'emissive_lamp');
      } else if (dist > 5.4) {
        // Hot glowing orange coals (`emissive_glow` -> emissive_rune channel for vivid night luminance)
        boxSafe(g, x, 8, z, x, 15, z, dist > 7.4 ? PAL.emberMid : PAL.emberGold, 'emissive_glow');
      } else {
        // Bright golden-hot fire heart
        boxSafe(g, x, 8, z, x, 17, z, PAL.emberHot, 'emissive_glow');
      }
    }
  }

  // Central thick leaping flame core licking up to the cauldron underside (y = 16..24)
  boxSafe(g, CX - 4, 16, CZ - 4, CX + 4, 22, CZ + 4, PAL.emberMid, 'emissive_glow');
  boxSafe(g, CX - 3, 16, CZ - 3, CX + 3, 24, CZ + 3, PAL.emberGold, 'emissive_glow');
  boxSafe(g, CX - 2, 17, CZ - 2, CX + 2, 23, CZ + 2, PAL.emberHot, 'emissive_glow');

  // Four thick cardinal leaping flame tongues (N/S/E/W between the diagonal tulga legs)
  // Pushed slightly outward so vivid orange-gold flames shine clearly through the iron rings in night LOD0 & LOD1
  const flameOffsets = [
    [10, 0],
    [-10, 0],
    [0, 10],
    [0, -10],
  ];
  for (const [ox, oz] of flameOffsets) {
    const fx = CX + ox;
    const fz = CZ + oz;
    boxSafe(g, fx - 3, 12, fz - 3, fx + 3, 18, fz + 3, PAL.emberDeep, 'emissive_lamp');
    boxSafe(g, fx - 2, 13, fz - 2, fx + 2, 22, fz + 2, PAL.emberMid, 'emissive_glow');
    boxSafe(g, fx - 2, 15, fz - 2, fx + 2, 24, fz + 2, PAL.emberGold, 'emissive_glow');
    boxSafe(g, fx - 1, 16, fz - 1, fx + 1, 21, fz + 1, PAL.emberHot, 'emissive_glow');
  }

  // Outer perimeter ember pockets peeking beneath the lowest iron ring between legs
  const sideEmbers = [
    [13, 4], [-13, 4], [13, -4], [-13, -4],
    [4, 13], [-4, 13], [4, -13], [-4, -13],
  ];
  for (const [ox, oz] of sideEmbers) {
    boxSafe(g, CX + ox - 1, 9, CZ + oz - 1, CX + ox + 1, 15, CZ + oz + 1, PAL.emberMid, 'emissive_glow');
  }
}

/**
 * 3. Wide hammered-bronze milk-tea cauldron seated in the tulga with brass ladle.
 */
function buildMilkTeaCauldron(g) {
  for (let y = 24; y <= 38; y++) {
    const t = (y - 24) / 14;
    const outerR = 8.5 + Math.pow(t, 0.55) * 10.5; // Flared wide hemispherical cauldron
    const innerR = y <= 26 ? -1 : outerR - 2.0;
    const rb = Math.ceil(outerR + 2);

    for (let x = CX - rb; x <= CX + rb; x++) {
      for (let z = CZ - rb; z <= CZ + rb; z++) {
        const dist = Math.hypot(x - CX, z - CZ);
        if (dist > outerR) continue;

        if (innerR > 0 && dist < innerR) {
          // Simmering creamy salted milk-tea level inside cauldron at y = 33..34
          if (y === 33 || y === 34) {
            const col = dist < 5 ? PAL.milkTeaFoam : PAL.milkTea;
            setSafe(g, x, y, z, col, 'glaze');
          }
          continue;
        }

        const col = y >= 37 ? PAL.brassBright : y >= 31 ? PAL.bronzeMid : PAL.bronzeDark;
        setSafe(g, x, y, z, col, 'metal');
      }
    }
  }

  // Twin riveted bronze loop handles on east & west cauldron rims
  for (const side of [-1, 1]) {
    const hx = CX + side * 20;
    boxSafe(g, hx - 1, 35, CZ - 3, hx + 1, 37, CZ + 3, PAL.brassMid, 'metal');
    g.clearBox(hx, 36, CZ - 1, hx, 36, CZ + 1);
  }

  // Long-handled chased-brass milk-tea ladle hooked over the front-right cauldron rim
  for (let s = 0; s <= 18; s++) {
    const lx = CX + 4 + Math.round(s * 0.75);
    const ly = 34 + Math.round(s * 0.7);
    const lz = CZ + 4 + Math.round(s * 0.6);
    setSafe(g, lx, ly, lz, s > 15 ? PAL.brassBright : PAL.brassMid, 'metal');
    setSafe(g, lx, ly + 1, lz, PAL.brassDark, 'metal');
  }
  // Ladle scoop bowl dipped at the rim
  boxSafe(g, CX + 2, 33, CZ + 2, CX + 6, 35, CZ + 6, PAL.brassBright, 'metal');
}

/**
 * 4. Suspended conical hammered-copper yurt smoke-hood & unobstructed vertical flue collar.
 */
function buildSuspendedCopperSmokeHood(g) {
  // Three tall wrought-iron hearth frame uprights supporting the suspended smoke-hood (y = 6..70)
  const postAngles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];
  for (const ang of postAngles) {
    const px = Math.round(CX + Math.cos(ang) * 29.5);
    const pz = Math.round(CZ + Math.sin(ang) * 29.5);
    boxSafe(g, px - 1, 6, pz - 1, px + 1, 70, pz + 1, PAL.ironDark, 'metal');
    // Brass decorative collar rings along each upright
    boxSafe(g, px - 2, 34, pz - 2, px + 2, 35, pz + 2, PAL.brassMid, 'metal');
    boxSafe(g, px - 2, 66, pz - 2, px + 2, 68, pz + 2, PAL.brassBright, 'metal');

    // Horizontal iron suspension bracket connecting upright inward to the copper smoke-hood skirt
    for (let s = 0; s <= 8; s++) {
      const bx = Math.round(CX + Math.cos(ang) * (29.5 - s));
      const bz = Math.round(CZ + Math.sin(ang) * (29.5 - s));
      boxSafe(g, bx, 68, bz, bx, 69, bz, PAL.ironMid, 'metal');
    }
  }

  // Conical hammered-copper yurt smoke-hood (y = 66..88)
  for (let y = FLUE_BOTTOM_V; y <= 88; y++) {
    const t = (y - FLUE_BOTTOM_V) / (88 - FLUE_BOTTOM_V);
    const outerR = 23.0 - t * 14.5; // Tapers smoothly from 23.0 to 8.5
    const innerR = Math.max(5.2, outerR - 2.4);
    const rb = Math.ceil(outerR + 1);

    for (let x = CX - rb; x <= CX + rb; x++) {
      for (let z = CZ - rb; z <= CZ + rb; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        const dist = Math.hypot(x - CX, z - CZ);
        if (dist > outerR || dist < innerR) continue;

        let col;
        if (y === FLUE_BOTTOM_V || y === FLUE_BOTTOM_V + 1) col = PAL.brassBright;
        else if (y === 77) col = PAL.brassMid;
        else if (y === 88) col = PAL.brassBright;
        else col = y < 77 ? PAL.copperMid : PAL.copperBright;

        setSafe(g, x, y, z, col, 'metal');
      }
    }
  }

  // Vertical hammered-copper flue collar rising cleanly to y = 115
  for (let y = 89; y <= FLUE_TOP_V; y++) {
    const isTopCap = y >= 113;
    const outerR = isTopCap ? 9.6 : 8.2;
    const innerR = 5.2;
    const rb = Math.ceil(outerR + 1);
    for (let x = CX - rb; x <= CX + rb; x++) {
      for (let z = CZ - rb; z <= CZ + rb; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        const dist = Math.hypot(x - CX, z - CZ);
        if (dist > outerR || dist < innerR) continue;
        const col = isTopCap || y === 101 ? PAL.brassMid : y < 101 ? PAL.copperMid : PAL.copperDeep;
        setSafe(g, x, y, z, col, 'metal');
      }
    }
  }
}

/**
 * 5. South-west woven argal-fuel basket & iron fire tongs (x = 12..30, z = 58..76, y = 3..22).
 */
function buildArgalFuelBasket(g) {
  const bx = 21;
  const bz = 68;
  for (let y = 3; y <= 18; y++) {
    const outerR = 7.0 + ((y - 3) / 15) * 2.2;
    const innerR = y <= 5 ? -1 : outerR - 1.8;
    const rb = Math.ceil(outerR + 1);
    for (let x = bx - rb; x <= bx + rb; x++) {
      for (let z = bz - rb; z <= bz + rb; z++) {
        const dist = Math.hypot(x - bx, z - bz);
        if (dist > outerR) continue;
        if (innerR > 0 && dist < innerR) {
          // Stacked sun-dried argal fuel cakes inside the basket
          if (y <= 16) {
            const col = ((x >> 1) + (y >> 1) + (z >> 1)) % 2 === 0 ? PAL.argalDark : PAL.argalMid;
            setSafe(g, x, y, z, col, 'thatch');
          }
          continue;
        }
        const weave = ((x + y + z) & 2) === 0 ? PAL.wickerLight : PAL.wickerDark;
        setSafe(g, x, y, z, weave, 'timber');
      }
    }
  }
  // Mounded argal cakes peeking above basket rim
  boxSafe(g, bx - 4, 17, bz - 4, bx + 4, 20, bz + 4, PAL.argalMid, 'thatch');
  boxSafe(g, bx - 2, 21, bz - 2, bx + 2, 21, bz + 2, PAL.argalDark, 'thatch');

  // Forged-iron fire tongs leaning against the basket rim
  for (let s = 0; s <= 18; s++) {
    setSafe(g, bx + 7 + Math.round(s * 0.2), 3 + s, bz - 5, PAL.ironMid, 'metal');
    setSafe(g, bx + 9 + Math.round(s * 0.12), 3 + s, bz - 5, PAL.ironDark, 'metal');
  }
  boxSafe(g, bx + 10, 21, bz - 6, bx + 12, 22, bz - 4, PAL.brassMid, 'metal');
}

/**
 * 6. South-east low carved steppe tea tray with painted wooden tea bowls & tall copper ewer.
 */
function buildSideTeaTrayAndEwer(g) {
  // Low red-lacquered carved wooden steppe serving tray (x = 68..90, z = 58..80, y = 3..11)
  for (const [lx, lz] of [[70, 60], [87, 60], [70, 77], [87, 77]]) {
    boxSafe(g, lx, 3, lz, lx + 2, 8, lz + 2, PAL.woodCarved, 'timber');
  }
  boxSafe(g, 68, 9, 58, 90, 10, 80, PAL.lacquerRed, 'timber');
  // Gilt-ochre carved border rim on the tray
  boxSafe(g, 68, 11, 58, 90, 11, 59, PAL.feltOchre, 'timber');
  boxSafe(g, 68, 11, 79, 90, 11, 80, PAL.feltOchre, 'timber');
  boxSafe(g, 68, 11, 58, 69, 11, 80, PAL.feltOchre, 'timber');
  boxSafe(g, 89, 11, 58, 90, 11, 80, PAL.feltOchre, 'timber');

  // Tall hammered-copper steppe milk-tea ewer (dombo) at (82, 66, y = 11..32)
  const ex = 82;
  const ez = 66;
  for (let y = 11; y <= 32; y++) {
    const t = (y - 11) / 21;
    const r = y >= 29 ? 2.8 - (y - 29) * 0.6 : 4.2 - t * 1.4;
    const rb = Math.ceil(r + 1);
    for (let x = ex - rb; x <= ex + rb; x++) {
      for (let z = ez - rb; z <= ez + rb; z++) {
        if (Math.hypot(x - ex, z - ez) <= r) {
          const col = y === 12 || y === 20 || y === 28 ? PAL.brassBright : y % 3 === 0 ? PAL.copperDeep : PAL.copperMid;
          setSafe(g, x, y, z, col, 'metal');
        }
      }
    }
  }
  // Ewer curved pouring spout & S-handle
  boxSafe(g, ex - 6, 22, ez, ex - 3, 25, ez, PAL.brassMid, 'metal');
  boxSafe(g, ex + 3, 16, ez, ex + 6, 26, ez, PAL.brassDark, 'metal');
  g.clearBox(ex + 4, 18, ez, ex + 4, 24, ez);

  // Three painted wooden milk-tea bowls on the tray
  const bowls = [
    [74, 65],
    [74, 74],
    [83, 75],
  ];
  for (const [bx, bz] of bowls) {
    boxSafe(g, bx - 2, 11, bz - 2, bx + 2, 13, bz + 2, PAL.lacquerRed, 'timber');
    boxSafe(g, bx - 2, 14, bz - 2, bx + 2, 14, bz + 2, PAL.feltOchre, 'timber');
    boxSafe(g, bx - 1, 14, bz - 1, bx + 1, 14, bz + 1, PAL.milkTea, 'glaze');
  }

  // Small plate of dried steppe cheese curds (aaruul)
  boxSafe(g, 77, 11, 69, 81, 11, 72, PAL.brassMid, 'metal');
  boxSafe(g, 78, 12, 70, 80, 13, 71, PAL.curdIvory, 'plaster');
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Grounded felt-trimmed slate & hammered-copper hearth tray
  buildHearthTrayBase(g);

  // 2. Circular forged-iron tulga tripod hearth with chased brass rings & glowing fire
  buildTulgaTripodBrazier(g);

  // 3. Wide hammered-bronze milk-tea cauldron & brass ladle
  buildMilkTeaCauldron(g);

  // 4. Suspended conical hammered-copper yurt smoke-hood & vertical flue collar
  buildSuspendedCopperSmokeHood(g);

  // 5. Woven argal-fuel basket & iron fire tongs
  buildArgalFuelBasket(g);

  // 6. Low carved steppe tea tray with painted wooden bowls & copper ewer
  buildSideTeaTrayAndEwer(g);

  // 7. Strict unobstructed vertical flue enforcement through smoke-hood & collar
  g.clearBox(
    FLUE_X0,
    FLUE_BOTTOM_V,
    FLUE_Z0,
    FLUE_X1,
    FLUE_TOP_V,
    FLUE_Z1
  );

  const kineticParts = Object.freeze([]);

  return finish(ITEM_ID, g, { ...ctx, lodLevel: lod }, {
    spec,
    brazierSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const buildP3aArgalTeaHearthBrazier = build;
export default build;
