/**
 * @file src/content/packs/furnishings/isekai_slow_life_homestead/hm_03_brick_wood_pottery_kiln.js
 * HM-03 Seat 2 Mastercraft homestead furnishing module:
 * `c6_home_brick_wood_pottery_kiln`
 * (砖砌柴陶窑 / Vaulted Red-Firebrick Wood-Fired Pottery Kiln).
 *
 * Homestead vaulted red-firebrick wood-fired pottery kiln:
 * - Grounded at y = 0 on a dressed homestead stone flag pad with low stone curb.
 * - Coursed red-firebrick lower kiln base with arched front stoking firebox (ZERO baked
 *   fire or smoke voxels!) and stepped barrel-vault firing chamber bound by wrought-iron
 *   tension straps, vertical buckstays, and a hinged iron inspection door.
 * - Tall rear square red-brick chimney stack with iron reinforcement bands, damper plate,
 *   and corbeled brick crown enclosing a TRUE hollow unobstructed vertical chimney flue
 *   connected directly to the firing chamber (`interiorMeta.flueChannels`).
 * - Left-side 3-tier cedar drying rack displaying unfired raw clay amphorae, terracotta
 *   pitchers, and finished celadon, cobalt, and cream-ochre glazed ceramic bowls.
 * - Right-side stacked split oak and birch firewood crib plus leaning iron stoking rake.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c6_home_brick_wood_pottery_kiln';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // 0.02m (<= 0.02m V3 furnishings_and_interiors standard)
const DIM_X = 126; // 2.52m
const DIM_Y = 136; // 2.72m
const DIM_Z = 100; // 2.00m

const CX = 63;
const CZ = 50;

// True hollow unobstructed vertical chimney flue in the rear brick stack
// connected horizontally to the firing chamber (x = 56..70, z = 13..23, y = 18..131)
const FLUE_X0 = 56;
const FLUE_X1 = 70;
const FLUE_Z0 = 13;
const FLUE_Z1 = 23;
const FLUE_BOTTOM_V = 18;
const FLUE_TOP_V = 131;

export const facadePlan = Object.freeze({
  a: 2,
  b: 123,
  c: 2,
  d: 97,
  grade: 0,
  plate: 74,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const KILN_FLUE_CHANNEL = Object.freeze({
  id: 'pottery_kiln_rear_brick_flue',
  kind: 'kiln_chimney_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  radius: r4(6 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localNominal(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localNominal(FLUE_X1, FLUE_TOP_V, FLUE_Z1),
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([KILN_FLUE_CHANNEL]),
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'wood_fired_pottery_kiln_hearth',
      kind: 'pottery_kiln',
      fireboxCenter: localNominal(63, 12, 76),
      firingChamberCenter: localNominal(63, 42, 56),
      flueChannelId: KILN_FLUE_CHANNEL.id,
      topOutlet: localNominal(63, FLUE_TOP_V, 18),
      supportsPotteryFiring: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'wood_fired_pottery_kiln',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  bakedFireOrSmoke: false,
  materials: Object.freeze(['opaque_brick_stone_clay_wood', 'forged_metal', 'brass']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '砖砌柴陶窑',
  nameZh: '砖砌柴陶窑',
  nameEn: 'Vaulted Red-Firebrick Wood-Fired Pottery Kiln',
  lore: '田园工坊红耐火砖砌筑的拱顶柴烧陶窑，下部设拱形添柴炉口，筒拱窑身外束锻铁拉箍并装有铰链铁检视门，后接直立贯通砖砌方烟囱；左侧木晾胚架陈列素胚陶瓶与青釉、钴蓝釉陶碗，右侧码放劈好的窑柴。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(122 * VOXEL_SIZE),
  footprintD: r3(96 * VOXEL_SIZE),
  totalHeightM: r3(132 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['furnishing', 'homestead', 'kiln', 'pottery', 'brick', 'hearth', 'flue']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
  } else {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  }
}

function buildAmphora(g, cx, baseY, cz, bodyCol, rimCol) {
  for (let dy = 0; dy < 13; dy += 1) {
    const rad = dy <= 1 ? 2.2 : dy <= 7 ? 3.5 : dy <= 10 ? 1.8 : 2.4;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) <= rad) {
          g.set(cx + dx, baseY + dy, cz + dz, dy >= 11 ? rimCol : bodyCol, 1);
        }
      }
    }
  }
  // Twin vertical clay handles
  clampBox(g, cx - 4, baseY + 6, cz, cx - 3, baseY + 10, cz, rimCol);
  clampBox(g, cx + 3, baseY + 6, cz, cx + 4, baseY + 10, cz, rimCol);
  // Hollow amphora mouth
  g.clear(cx, baseY + 12, cz);
}

function buildGlazedBowl(g, cx, baseY, cz, bodyCol, rimCol) {
  for (let dy = 0; dy < 6; dy += 1) {
    const rad = dy === 0 ? 2.2 : dy <= 2 ? 3.2 : 4.0;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rad && (dy <= 1 || d >= rad - 1.4)) {
          g.set(cx + dx, baseY + dy, cz + dz, dy === 5 ? rimCol : bodyCol, 1);
        }
      }
    }
  }
}

export function build(options = {}) {
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE));

  // Rich 29-color homestead red-firebrick pottery kiln palette
  const P = {
    padStoneDark: 0x54595e,
    padStoneMid: 0x6e747a,
    padStoneLight: 0x898f94,
    mortarCream: 0xb8ad98,
    brickDark: 0x733224,
    brickMid: 0x944330,
    brickBright: 0xb0563c,
    brickSoot: 0x452822,
    sootBlack: 0x222326,
    ironDark: 0x262a2f,
    ironMid: 0x3e444c,
    ironLight: 0x626b76,
    brassDark: 0x8d6928,
    brassBright: 0xd4aa4a,
    cedarDark: 0x5c3e26,
    cedarMid: 0x7e5737,
    cedarLight: 0x9e724b,
    barkDark: 0x422d1e,
    birchBark: 0xc4baa6,
    splitWoodPale: 0xd2ae7b,
    splitWoodGold: 0xb5884f,
    rawClayDark: 0x756c62,
    rawClayLight: 0x94897c,
    biscuitTerra: 0xc27755,
    glazeCeladon: 0x6ea08c,
    glazeCobalt: 0x36598c,
    glazeCream: 0xe0d6c2,
    glazeOchre: 0xc88d3a,
    glazeTeal: 0x3e7a82,
  };

  // ---------------------------------------------------------------------------
  // 1. Dressed homestead stone kiln pad grounded at y = 0..4
  // ---------------------------------------------------------------------------
  clampBox(g, 2, 0, 2, 123, 2, 97, P.padStoneDark);
  for (let z = 4; z <= 94; z += 10) {
    for (let x = 4; x <= 120; x += 12) {
      const alt = ((Math.floor(x / 12) + Math.floor(z / 10)) % 2) === 0;
      clampBox(g, x, 3, z, Math.min(121, x + 10), 3, Math.min(95, z + 8), alt ? P.padStoneMid : P.padStoneLight);
    }
  }
  clampBox(g, 2, 3, 2, 123, 4, 3, P.padStoneLight);
  clampBox(g, 2, 3, 96, 123, 4, 97, P.padStoneLight);

  // ---------------------------------------------------------------------------
  // 2. Coursed red-firebrick kiln base & lower arched stoking firebox (y = 4..34)
  // ---------------------------------------------------------------------------
  for (let y = 4; y <= 34; y += 1) {
    const isMortar = (y - 4) % 4 === 0;
    const row = Math.floor((y - 4) / 4);
    const col = isMortar ? P.mortarCream : row % 3 === 0 ? P.brickDark : row % 3 === 1 ? P.brickMid : P.brickBright;
    clampBox(g, 34, y, 28, 92, y, 86, col);
  }
  // Stone plinth shoulder apron around lower kiln base
  clampBox(g, 33, 4, 27, 93, 8, 87, P.padStoneMid);

  // Carve lower arched stoking firebox opening on front (+Z) face (x = 51..75, y = 5..24, z = 64..88)
  const stokeCx = 63;
  const stokeCy = 14;
  for (let y = 5; y <= 25; y += 1) {
    for (let x = 50; x <= 76; x += 1) {
      const inRect = y <= stokeCy && x >= 52 && x <= 74;
      const inArch = y > stokeCy && Math.hypot(x - stokeCx, y - stokeCy) <= 11.2;
      if (inRect || inArch) {
        g.clearBox(x, y, 60, x, y, 88);
      }
    }
  }
  // Clean soot-darkened firebox floor (NO baked fire or smoke!)
  clampBox(g, 52, 4, 60, 74, 4, 86, P.sootBlack);
  // Soot-darkened voussoir arch rim around stoking mouth
  for (let y = 14; y <= 27; y += 1) {
    for (let x = 49; x <= 77; x += 1) {
      const d = Math.hypot(x - stokeCx, y - stokeCy);
      if (d >= 11.2 && d <= 14.2) {
        clampBox(g, x, y, 84, x, y, 87, P.brickSoot);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Stepped barrel-vault firing chamber & wrought-iron tension straps (y = 35..74)
  // ---------------------------------------------------------------------------
  const vaultCx = 63;
  const vaultBaseY = 34;
  const vaultOuterR = 29;
  const vaultInnerR = 20;
  for (let y = 35; y <= 72; y += 1) {
    const dy = y - vaultBaseY;
    // Quantize height into crisp stepped firebrick vault courses
    const stepDy = Math.floor(dy / 3) * 3;
    const outerHalfX = Math.floor(Math.sqrt(Math.max(0, vaultOuterR * vaultOuterR - stepDy * stepDy * 0.65)));
    const innerHalfX = Math.floor(Math.sqrt(Math.max(0, vaultInnerR * vaultInnerR - dy * dy * 0.65)));
    if (outerHalfX < 6) continue;
    const isMortar = (y - 35) % 4 === 0;
    const col = isMortar ? P.mortarCream : Math.floor((y - 35) / 4) % 2 === 0 ? P.brickMid : P.brickBright;
    // Barrel vault shell from z = 28..86
    clampBox(g, vaultCx - outerHalfX, y, 28, vaultCx + outerHalfX, y, 86, col);
    // Hollow vaulted firing chamber interior (z = 36..78)
    if (innerHalfX >= 4 && y <= 62) {
      g.clearBox(vaultCx - innerHalfX, y, 36, vaultCx + innerHalfX, y, 78);
    }
  }
  // Brick ridge cap running along barrel-vault crown (y = 70..73)
  clampBox(g, 56, 70, 28, 70, 73, 86, P.brickDark);
  // Connect firing chamber down to stoking firebox & rearward into chimney flue throat
  g.clearBox(52, 18, 38, 74, 38, 64);
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z1, FLUE_X1, 36, 40);

  // Wrought-iron tension straps & vertical buckstay beams binding the barrel vault
  for (const sz of [40, 57, 74]) {
    // Vertical buckstays on left & right kiln flanks (y = 4..44)
    clampBox(g, 33, 4, sz - 1, 34, 44, sz + 1, P.ironDark, 'forged_metal');
    clampBox(g, 92, 4, sz - 1, 93, 44, sz + 1, P.ironDark, 'forged_metal');
    // Curved iron tension arch strap hugging vault crown
    for (let y = 36; y <= 73; y += 1) {
      const dy = y - vaultBaseY;
      const stepDy = Math.floor(dy / 3) * 3;
      const halfX = Math.floor(Math.sqrt(Math.max(0, vaultOuterR * vaultOuterR - stepDy * stepDy * 0.65)));
      if (halfX < 5) continue;
      clampBox(g, vaultCx - halfX - 1, y, sz - 1, vaultCx - halfX, y, sz + 1, P.ironMid, 'forged_metal');
      clampBox(g, vaultCx + halfX, y, sz - 1, vaultCx + halfX + 1, y, sz + 1, P.ironMid, 'forged_metal');
      if (y >= 70) {
        clampBox(g, vaultCx - halfX, 73, sz - 1, vaultCx + halfX, 74, sz + 1, P.ironMid, 'forged_metal');
      }
    }
    // Brass turnbuckle tension bolts on flanks
    clampBox(g, 32, 34, sz - 1, 34, 36, sz + 1, P.brassBright, 'brass');
    clampBox(g, 92, 34, sz - 1, 94, 36, sz + 1, P.brassBright, 'brass');
  }

  // Hinged wrought-iron firing-chamber inspection door on upper front vault face (x = 53..73, y = 34..54, z = 85..88)
  clampBox(g, 52, 33, 85, 74, 55, 87, P.ironDark, 'forged_metal');
  clampBox(g, 54, 35, 87, 72, 53, 88, P.ironMid, 'forged_metal');
  clampBox(g, 55, 43, 88, 71, 45, 88, P.ironLight, 'forged_metal'); // cross brace
  // Brass strap hinges (left), latch bar (right) & kiln spy-hole plug (center)
  clampBox(g, 51, 37, 86, 56, 39, 89, P.brassBright, 'brass');
  clampBox(g, 51, 49, 86, 56, 51, 89, P.brassBright, 'brass');
  clampBox(g, 71, 42, 87, 75, 46, 89, P.brassBright, 'brass');
  clampBox(g, 62, 48, 88, 64, 50, 89, P.brassDark, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Tall rear square red-brick chimney stack & TRUE hollow flue (y = 4..131)
  // ---------------------------------------------------------------------------
  for (let y = 4; y <= FLUE_TOP_V; y += 1) {
    const isCrown = y >= 127;
    const pad = y >= 129 ? 2 : isCrown ? 1 : 0;
    const isMortar = (y - 4) % 4 === 0;
    const row = Math.floor((y - 4) / 4);
    const col = isCrown
      ? P.padStoneLight
      : isMortar
        ? P.mortarCream
        : row % 3 === 0
          ? P.brickDark
          : row % 3 === 1
            ? P.brickMid
            : P.brickBright;
    clampBox(g, 48 - pad, y, 6 - pad, 78 + pad, y, 30 + pad, col);
  }
  // Wrought-iron chimney tie bands & sliding damper plate
  for (const by of [66, 102]) {
    clampBox(g, 47, by, 5, 79, by + 2, 31, P.ironDark, 'forged_metal');
  }
  // External sliding iron chimney damper handle protruding right (outside hollow flue!)
  clampBox(g, 78, 76, 17, 86, 78, 19, P.ironLight, 'forged_metal');
  clampBox(g, 85, 75, 16, 87, 79, 20, P.brassBright, 'brass');

  // Final authoritative carve of TRUE hollow unobstructed vertical chimney flue
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  // ---------------------------------------------------------------------------
  // 5. Left-side 3-tier wooden drying rack with amphorae & glazed bowls (x = 6..28)
  // ---------------------------------------------------------------------------
  // Four cedar corner uprights grounded on stone pad (y = 4..62)
  for (const [rx, rz] of [[7, 28], [26, 28], [7, 82], [26, 82]]) {
    clampBox(g, rx, 4, rz, rx + 2, 62, rz + 2, P.cedarDark);
  }
  // Three slatted wooden drying shelves at y = 18, 36, 54
  for (const sy of [18, 36, 54]) {
    clampBox(g, 7, sy, 28, 28, sy + 1, 84, P.cedarMid);
    clampBox(g, 8, sy + 1, 29, 27, sy + 1, 83, P.cedarLight);
  }
  // Shelf 1 (y = 20): Unfired raw wet clay amphorae
  buildAmphora(g, 17, 20, 38, P.rawClayDark, P.rawClayLight);
  buildAmphora(g, 17, 20, 56, P.rawClayLight, P.rawClayDark);
  buildAmphora(g, 17, 20, 74, P.biscuitTerra, P.rawClayLight);

  // Shelf 2 (y = 38): Biscuit terracotta amphora & glazed ceramic bowls
  buildAmphora(g, 17, 38, 38, P.biscuitTerra, P.glazeCream);
  buildGlazedBowl(g, 17, 38, 54, P.glazeCeladon, P.glazeCream);
  buildGlazedBowl(g, 17, 38, 66, P.glazeCobalt, P.glazeCream);
  buildGlazedBowl(g, 17, 38, 77, P.glazeOchre, P.biscuitTerra);

  // Shelf 3 (y = 56): Finished glazed ceramic bowls
  buildGlazedBowl(g, 17, 56, 36, P.glazeTeal, P.glazeCream);
  buildGlazedBowl(g, 17, 56, 49, P.glazeCream, P.glazeCobalt);
  buildGlazedBowl(g, 17, 56, 62, P.glazeCeladon, P.glazeOchre);
  buildGlazedBowl(g, 17, 56, 75, P.glazeCobalt, P.glazeCream);

  // ---------------------------------------------------------------------------
  // 6. Right-side split firewood stack & leaning iron stoking rake (x = 96..120)
  // ---------------------------------------------------------------------------
  // Timber firewood rack end-posts (grounded on stone pad y = 4..34)
  for (const [fx, fz] of [[98, 34], [117, 34], [98, 76], [117, 76]]) {
    clampBox(g, fx, 4, fz, fx + 2, 34, fz + 2, P.cedarDark);
  }
  clampBox(g, 98, 5, 34, 119, 6, 78, P.cedarMid);

  // Stacked split oak & birch kiln firewood logs (y = 7..31)
  for (let row = 0; row < 4; row += 1) {
    const ly = 7 + row * 6;
    const count = row === 3 ? 4 : 5;
    for (let i = 0; i < count; i += 1) {
      const lz = 39 + i * 7 + (row === 3 ? 3 : 0);
      const isBirch = (i + row) % 3 === 1;
      const bark = isBirch ? P.birchBark : P.barkDark;
      const end = (i + row) % 2 === 0 ? P.splitWoodPale : P.splitWoodGold;
      clampBox(g, 99, ly, lz, 118, ly + 4, lz + 5, bark);
      clampBox(g, 118, ly + 1, lz + 1, 119, ly + 3, lz + 4, end);
      clampBox(g, 98, ly + 1, lz + 1, 99, ly + 3, lz + 4, end);
    }
  }

  // Long forged-iron kiln stoking rake leaning on right front kiln flank (x = 94..96, y = 4..56, z = 82..86)
  clampBox(g, 95, 6, 84, 96, 56, 85, P.ironDark, 'forged_metal');
  clampBox(g, 93, 4, 83, 98, 6, 86, P.ironLight, 'forged_metal'); // rake head

  measureOccupiedBounds(g);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts: [],
    groundOffsetY: 0,
  });
}

export default build;

function _w7CraftPaint(g, defaultPreset = 'ashlar') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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
