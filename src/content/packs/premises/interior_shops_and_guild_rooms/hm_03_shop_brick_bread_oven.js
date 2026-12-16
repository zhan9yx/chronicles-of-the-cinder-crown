/**
 * @file src/content/packs/premises/interior_shops_and_guild_rooms/hm_03_shop_brick_bread_oven.js
 * Skill 15 Mastercraft Hearth & Metallurgy module (HM-03 Seat 8):
 * `c8_shop_furn_brick_bread_oven` (面包砖烤炉 / Masonry Arch Bread Hearth Oven).
 *
 * Commercial bakery-shop double-deck masonry arch brick bread oven:
 * - Grounded stone-flagged bakery plinth at y = 0.
 * - Heavy red-brick and bluestone masonry oven body with arched under-hearth firewood vault,
 *   recessed ash-cleanout chamber with iron ash door, and wrought-iron tie-rod wall anchors.
 * - Stacked double-deck hollow baking chambers with twin fireclay-voussoir arched baking
 *   mouths and hinged cast-iron damper doors (clean unlit ash bed, zero baked fire or smoke).
 * - Cantilevered stone-and-oak cooling shelf holding crusty sourdough boules and braided loaves,
 *   flanking two-tier flour-dusted proofing tray rack, upright wooden bread peels, and a tall
 *   front-throat square red-brick chimney stack housing a TRUE hollow unobstructed vertical
 *   flue (`interiorMeta.flueChannels`).
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c8_shop_furn_brick_bread_oven';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.02; // <= 0.02m furnishings_and_interiors standard
const DIM_X = 124; // 2.48m wide
const DIM_Y = 136; // 2.72m tall
const DIM_Z = 92; // 1.84m deep

const CX = 62;
const CZ = 46;

// Main oven centerline and front-throat square brick chimney flue coordinates
const OCX = 50;
const FLUE_X0 = 46;
const FLUE_X1 = 54;
const FLUE_Z0 = 58;
const FLUE_Z1 = 64;
const FLUE_BOTTOM_V = 40;
const FLUE_TOP_V = 135;

export const facadePlan = Object.freeze({
  a: 4,
  b: 119,
  c: 4,
  d: 87,
  grade: 0,
  plate: 88,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..119 (cx = 62), z = 4..87 (cz = 46), y = 0..131 (minY = 0)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'shop_bread_oven_front_throat_flue',
  kind: 'front_throat_chimney_flue',
  x: r4((OCX - CX) * VOXEL_SIZE),
  z: r4((61 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(131 * VOXEL_SIZE),
  radius: r4(4.0 * VOXEL_SIZE),
  hearthBoundsVoxels: Object.freeze({ x0: 22, y0: 39, z0: 16, x1: 78, y1: 78, z1: 62 }),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localPos(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localPos(FLUE_X1 + 1, 132, FLUE_Z1 + 1),
  hollow: true,
  openTop: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(38 * VOXEL_SIZE),
    r3((88 - 38) * VOXEL_SIZE),
    r3((132 - 88) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  hasHollowChimneyFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'commercial_double_deck_bread_oven',
      kind: 'double_deck_masonry_bread_oven',
      lowerDeckCenter: localPos(OCX, 44, 38),
      upperDeckCenter: localPos(OCX, 68, 38),
      coolingShelf: localPos(OCX, 38, 74),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      topOutlet: localPos(OCX, 131, 61),
      deckCount: 2,
      supportsCommercialBaking: true,
      liveShaderFire: true,
      liveShaderSmoke: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  seat: 'HM-03-S8',
  kind: 'double_deck_masonry_bread_oven',
  nameZh: '面包砖烤炉',
  nameEn: 'Masonry Arch Bread Hearth Oven',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  flueCount: 1,
  hearthCount: 1,
  deckCount: 2,
  bakedFireOrSmoke: false,
  materials: Object.freeze([
    'kiln_red_brick',
    'bluestone_plinth',
    'cast_iron_damper_doors',
    'bakery_oak_and_loaves',
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '面包砖烤炉',
  nameZh: '面包砖烤炉',
  nameEn: 'Masonry Arch Bread Hearth Oven',
  lore: '面包铺双层拱券红砖商业烤炉，下承青石地坪、拱形储柴洞与清灰铁门室，双层拱形炉口配铸铁控风炉门，悬挑凉面包架摆满酥脆酸面团圆包与编织辫子面包，旁置撒粉醒发木架、长柄木烤铲与前喉直通方砖烟囱。',
  category: 'furnishing',
  archetype: 'PlaceableInteriorFurnishingBase',
  baseClass: 'PlaceableInteriorFurnishingBase',
  polityId: 'guild_bakers_and_millers',
  grade: 0,
  footprintW: r3(116 * VOXEL_SIZE),
  footprintD: r3(84 * VOXEL_SIZE),
  totalHeightM: r3(132 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['bakery', 'shop', 'bread_oven', 'double_deck', 'hearth', 'furnishing']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addSourdoughBoule(g, cx, baseY, cz, r, h, P) {
  for (let y = 0; y <= h; y += 1) {
    const ny = y / Math.max(1, h);
    const rad = Math.sqrt(Math.max(0, 1 - ny * ny * 0.9)) * r;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= rad) {
          const isScore = y >= h - 1 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && Math.hypot(dx, dz) <= rad - 1;
          const col = isScore
            ? P.flourDust
            : y >= h - 1
              ? P.crustDark
              : y >= 2
                ? P.crustGolden
                : P.crustBase;
          g.set(Math.round(cx + dx), baseY + y, Math.round(cz + dz), col, 1);
        }
      }
    }
  }
}

function addBraidedLoaf(g, cx, baseY, cz, halfLenX, P) {
  // Golden braided loaf with alternating diagonal woven crown ridges
  for (let dx = -halfLenX; dx <= halfLenX; dx += 1) {
    const taper = Math.max(0.4, 1 - Math.pow(dx / (halfLenX + 1), 2) * 0.65);
    const halfZ = Math.max(1, Math.round(3.2 * taper));
    const h = Math.max(2, Math.round(4.4 * taper));
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      const braidBump = ((dx + dz + 20) % 4 === 0) ? 1 : 0;
      const topY = baseY + h + braidBump;
      clampBox(g, cx + dx, baseY, cz + dz, cx + dx, topY - 1, cz + dz, P.crustGolden);
      g.set(cx + dx, topY, cz + dz, braidBump ? P.crustBright : P.crustDark, 1);
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    plinthDark: coarsePaint('ashlar', 0x4c5158, 6),
    plinthFlag: coarsePaint('ashlar', 0x737880, 6),
    plinthLight: 0x91979e,
    stoneShelf: coarsePaint('ashlar', 0xb6b0a2, 4),
    stoneShelfEdge: 0x979184,
    brickDark: coarsePaint('ashlar', 0x743126, 4),
    brickBody: coarsePaint('ashlar', 0x9b4433, 4),
    brickBright: 0xb65842,
    fireclay: 0xccb894,
    sootDark: 0x24262b,
    ashPale: 0xa6a39a,
    ironDark: 0x252930,
    ironMid: 0x3d434d,
    ironLight: 0x575f6b,
    brass: 0xd0a246,
    oakDark: coarsePaint('timber', 0x543720, 4),
    oakMid: coarsePaint('timber', 0x7e5532, 4),
    oakLight: 0xa6774b,
    peelWood: 0xc59a66,
    logBark: 0x503522,
    logSplit: 0xbc905c,
    logEndgrain: 0xd6b07e,
    crustBase: 0xa66a2c,
    crustGolden: 0xd5933c,
    crustBright: 0xe6ad52,
    crustDark: 0x8a4b1b,
    doughPale: 0xe8d9b5,
    flourDust: 0xf0ece2,
  };

  // =========================================================================
  // 1. GROUNDED STONE-FLAGGED BAKERY PLINTH (y = 0..4)
  // =========================================================================
  clampBox(g, 4, 0, 4, 119, 2, 87, P.plinthDark);
  clampBox(g, 6, 3, 6, 117, 4, 85, P.plinthFlag);
  clampBox(g, 4, 3, 4, 119, 3, 6, P.plinthLight);
  clampBox(g, 4, 3, 85, 119, 3, 87, P.plinthLight);

  // =========================================================================
  // 2. LOWER UNDER-HEARTH WOOD & ASH CHAMBER (y = 5..34)
  // =========================================================================
  // Main oven base masonry block (x = 12..88, z = 10..66, y = 5..34)
  clampBox(g, 12, 5, 10, 88, 10, 66, P.plinthDark);
  clampBox(g, 12, 11, 10, 88, 34, 66, P.brickBody);
  // Corner masonry brick pilasters & horizontal stringcourse
  for (const px of [12, 84]) {
    for (const pz of [10, 62]) {
      clampBox(g, px, 5, pz, px + 4, 86, pz + 4, P.brickDark);
    }
  }
  clampBox(g, 11, 33, 9, 89, 34, 67, P.brickDark);

  // West Under-Hearth Arched Firewood Storage Niche (x = 20..52, y = 6..27, z = 20..67)
  for (let x = 20; x <= 52; x += 1) {
    const dx = x - 36;
    const archTop = 20 + Math.round(Math.sqrt(Math.max(0, 256 - dx * dx)) * 0.45);
    g.clearBox(x, 6, 20, x, archTop, 68);
    clampBox(g, x, archTop + 1, 64, x, archTop + 3, 67, Math.abs(dx) % 2 === 0 ? P.brickBright : P.fireclay);
  }
  // Stacked seasoned firewood logs inside the west wood vault
  for (let row = 0; row < 3; row += 1) {
    const ly = 6 + row * 5;
    for (let lx = 23 + row * 2; lx <= 47 - row * 2; lx += 5) {
      clampBox(g, lx, ly, 24, lx + 4, ly + 4, 61, P.logBark);
      clampBox(g, lx + 1, ly + 4, 25, lx + 3, ly + 4, 60, P.logSplit);
      clampBox(g, lx + 1, ly + 1, 61, lx + 3, ly + 3, 61, P.logEndgrain);
    }
  }

  // East Under-Hearth Ash Chamber with Cast-Iron Ash Cleanout Door (x = 60..80, y = 6..24, z = 24..67)
  for (let x = 61; x <= 79; x += 1) {
    const dx = x - 70;
    const archTop = 18 + Math.round(Math.sqrt(Math.max(0, 81 - dx * dx)) * 0.55);
    g.clearBox(x, 6, 26, x, archTop, 68);
    clampBox(g, x, archTop + 1, 64, x, archTop + 2, 67, P.fireclay);
  }
  // Pale wood ash bed & recessed iron ash-box inside the chamber
  clampBox(g, 62, 6, 28, 78, 7, 60, P.ashPale);
  // Half-open cast-iron ash cleanout door hinged on the east jamb
  clampBox(g, 77, 7, 65, 79, 19, 75, P.ironDark, 'forged_metal');
  clampBox(g, 76, 12, 72, 80, 14, 74, P.brass, 'forged_metal');

  // =========================================================================
  // 3. DOUBLE-DECK MASONRY ARCH OVEN BODY & TWIN BAKING MOUTHS (y = 35..88)
  // =========================================================================
  // Cantilevered Stone-and-Oak Cooling Shelf & Lower Hearth Deck (y = 35..38, z = 10..81)
  clampBox(g, 10, 35, 10, 90, 38, 69, P.stoneShelf);
  // Cantilevered front cooling shelf (z = 69..81) with wrought-iron scroll brackets
  clampBox(g, 11, 36, 69, 89, 38, 81, P.oakMid);
  clampBox(g, 10, 38, 69, 90, 38, 82, P.oakLight);
  for (const bx of [16, 40, 60, 84]) {
    clampBox(g, bx - 1, 28, 67, bx + 1, 35, 70, P.ironDark, 'forged_metal');
    clampBox(g, bx - 1, 33, 70, bx + 1, 35, 78, P.ironMid, 'forged_metal');
    strand(g, [[bx, 28, 69], [bx, 34, 77]], P.ironDark, 0.7, 'forged_metal');
  }

  // Main Double-Deck Red-Brick Oven Superstructure (x = 12..88, z = 10..66, y = 39..84)
  clampBox(g, 12, 39, 10, 88, 84, 66, P.brickBody);
  // Molded limestone belt course separating lower and upper baking decks (y = 58..60)
  clampBox(g, 10, 58, 9, 90, 60, 68, P.stoneShelf);
  clampBox(g, 11, 60, 9, 89, 60, 69, P.stoneShelfEdge);
  // Corbelled brick & limestone upper cornice crown (y = 85..90)
  clampBox(g, 10, 85, 9, 90, 87, 68, P.brickDark);
  clampBox(g, 9, 88, 8, 91, 90, 69, P.stoneShelf);

  // Forged-iron structural tie-rod plates on West & East brick walls
  for (const sy of [48, 72]) {
    for (const sx of [11, 89]) {
      clampBox(g, sx, sy - 4, 24, sx, sy + 4, 26, P.ironDark, 'forged_metal');
      clampBox(g, sx, sy - 4, 48, sx, sy + 4, 50, P.ironDark, 'forged_metal');
      clampBox(g, sx, sy - 1, 22, sx, sy + 1, 52, P.ironMid, 'forged_metal');
    }
  }

  // --- DECK 1 (LOWER BAKING MOUTH & HOLLOW VAULT, y = 39..56) ---
  clampBox(g, 20, 39, 18, 80, 40, 62, P.fireclay); // Firebrick baking floor
  for (let x = 22; x <= 78; x += 1) {
    const dx = x - OCX;
    const vaultH = 51 + Math.round(Math.sqrt(Math.max(0, 784 - dx * dx)) * 0.22);
    g.clearBox(x, 40, 20, x, vaultH, 60);
  }
  // Lower Front Arched Baking Mouth (x = 34..66, y = 39..54, z = 56..68)
  for (let x = 34; x <= 66; x += 1) {
    const dx = x - OCX;
    const archTop = 48 + Math.round(Math.sqrt(Math.max(0, 256 - dx * dx)) * 0.42);
    g.clearBox(x, 39, 54, x, archTop, 68);
    clampBox(g, x, archTop + 1, 64, x, archTop + 3, 67, Math.abs(dx) % 2 === 0 ? P.fireclay : P.brickBright);
  }
  // Clean unlit ash sweep at rear of lower baking deck (ZERO static fire or smoke voxels!)
  clampBox(g, 34, 40, 22, 66, 40, 30, P.ashPale);
  clampBox(g, 24, 41, 18, 76, 52, 19, P.sootDark);
  // Lower Cast-Iron Damper Door (hinged on west side of mouth, swung open for loading)
  clampBox(g, 31, 40, 66, 33, 52, 78, P.ironDark, 'forged_metal');
  clampBox(g, 30, 43, 68, 34, 44, 76, P.ironLight, 'forged_metal');
  clampBox(g, 30, 48, 68, 34, 49, 76, P.ironLight, 'forged_metal');
  clampBox(g, 31, 45, 77, 33, 47, 79, P.brass, 'forged_metal');

  // --- DECK 2 (UPPER BAKING MOUTH & HOLLOW VAULT, y = 61..78) ---
  clampBox(g, 22, 61, 18, 78, 62, 62, P.fireclay);
  for (let x = 24; x <= 76; x += 1) {
    const dx = x - OCX;
    const vaultH = 73 + Math.round(Math.sqrt(Math.max(0, 676 - dx * dx)) * 0.22);
    g.clearBox(x, 62, 20, x, vaultH, 60);
  }
  // Upper Front Arched Baking Mouth (x = 36..64, y = 61..76, z = 54..68)
  for (let x = 36; x <= 64; x += 1) {
    const dx = x - OCX;
    const archTop = 70 + Math.round(Math.sqrt(Math.max(0, 196 - dx * dx)) * 0.42);
    g.clearBox(x, 61, 54, x, archTop, 68);
    clampBox(g, x, archTop + 1, 64, x, archTop + 3, 67, Math.abs(dx) % 2 === 0 ? P.fireclay : P.brickBright);
  }
  clampBox(g, 26, 63, 18, 74, 74, 19, P.sootDark);
  // Upper Cast-Iron Damper Door (half-closed on east side with brass draft wheel & oak handle)
  clampBox(g, 52, 62, 66, 65, 73, 68, P.ironDark, 'forged_metal');
  clampBox(g, 55, 65, 68, 61, 69, 69, P.brass, 'forged_metal');
  clampBox(g, 52, 66, 69, 54, 68, 71, P.oakLight);
  // Mounted brass oven thermometer dial beside upper baking mouth
  clampBox(g, 74, 68, 66, 78, 72, 68, P.brass, 'forged_metal');
  clampBox(g, 75, 69, 68, 77, 71, 68, P.flourDust);

  // =========================================================================
  // 4. TALL SQUARE FRONT-THROAT BRICK CHIMNEY STACK (y = 85..131)
  // =========================================================================
  // Square red-brick chimney stack rising from front throat (x = 42..58, z = 54..68, y = 85..131)
  clampBox(g, 42, 85, 54, 58, 123, 68, P.brickBody);
  for (let cy = 92; cy <= 120; cy += 8) {
    clampBox(g, 41, cy, 53, 59, cy + 1, 69, P.brickDark);
  }
  // Forged-iron chimney reinforcement collar band at y = 104..106
  clampBox(g, 41, 104, 53, 59, 106, 69, P.ironDark, 'forged_metal');
  // Corbelled brick chimney crown & open terracotta flue collar (y = 124..131)
  clampBox(g, 40, 124, 52, 60, 126, 70, P.brickBright);
  clampBox(g, 41, 127, 53, 59, 129, 69, P.fireclay);
  clampBox(g, 43, 130, 55, 57, 131, 67, P.brickDark);

  // =========================================================================
  // 5. COOLING SHELF LOAVES, PROOFING TRAY RACK & WOODEN BREAD PEELS
  // =========================================================================
  // Crusty sourdough boules & braided loaves on the cantilevered cooling shelf (y = 39..45)
  addSourdoughBoule(g, 20, 39, 75, 5, 5, P);
  addBraidedLoaf(g, 74, 39, 75, 8, P);

  // East Two-Tier Flour-Dusted Proofing Tray Rack (x = 92..116, z = 14..52, y = 5..46)
  for (const lx of [94, 113]) {
    for (const lz of [16, 49]) {
      clampBox(g, lx, 5, lz, lx + 2, 45, lz + 2, P.oakDark);
    }
  }
  // Lower proofing tray (y = 22..25) with pale rising sourdough rounds dusted in flour
  clampBox(g, 92, 22, 14, 116, 24, 52, P.oakMid);
  clampBox(g, 94, 24, 16, 114, 24, 50, P.flourDust);
  for (const [dx, dz] of [
    [100, 23],
    [109, 23],
    [100, 34],
    [109, 34],
    [100, 44],
    [109, 44],
  ]) {
    clampBox(g, dx - 3, 25, dz - 3, dx + 3, 27, dz + 3, P.doughPale);
    clampBox(g, dx - 2, 28, dz - 2, dx + 2, 28, dz + 2, P.flourDust);
  }
  // Upper cooling & display tray (y = 42..45) with sourdough boules & braided loaves
  clampBox(g, 92, 42, 14, 116, 44, 52, P.oakLight);
  clampBox(g, 94, 44, 16, 114, 44, 50, P.flourDust);
  addSourdoughBoule(g, 100, 45, 23, 5, 5, P);
  addSourdoughBoule(g, 109, 45, 34, 5, 5, P);
  addBraidedLoaf(g, 104, 45, 45, 8, P);

  // Upright Wooden Bread Peels in Oak & Iron Floor Peel Stand (x = 95..114, z = 58..80, y = 5..91)
  clampBox(g, 96, 5, 60, 114, 8, 78, P.oakDark);
  clampBox(g, 98, 9, 62, 112, 11, 76, P.ironDark, 'forged_metal');
  g.clearBox(100, 9, 64, 110, 11, 74);
  // Peel 1: Wide square baker's loaf peel
  clampBox(g, 99, 9, 65, 106, 24, 67, P.peelWood);
  clampBox(g, 100, 11, 65, 105, 22, 67, P.oakLight);
  strand(g, [[102, 24, 66], [102, 88, 66]], P.peelWood, 1.0);
  // Peel 2: Round hearth peel standing beside Peel 1
  clampBox(g, 106, 9, 71, 113, 22, 73, P.peelWood);
  strand(g, [[109, 22, 72], [109, 84, 72]], P.oakLight, 1.0);

  // =========================================================================
  // 6. FINAL SAFETY PASS: CARVE TRUE HOLLOW UNOBSTRUCTED VERTICAL CHIMNEY FLUE
  // =========================================================================
  // Unobstructed hollow flue rising straight from oven front throat (y = 40) through stack crown (y = 135)
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V, FLUE_Z1);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;
