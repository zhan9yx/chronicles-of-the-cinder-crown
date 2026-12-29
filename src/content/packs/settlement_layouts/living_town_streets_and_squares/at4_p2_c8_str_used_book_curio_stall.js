/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/at4_p2_c8_str_used_book_curio_stall.js
 * Phase 2 (S2_PHASE2) Wave P2A12 Seat 4 Standalone Atomic Furnishing Module:
 * `c8_str_used_book_curio_stall` - 市镇旧书古玩货摊宿主 (Oilcloth Canopy Used-Book & Curio Stall).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: scholar-alley bouquiniste timber book-and-curio stall
 *     with iron-shod anti-damp oak feet resting flush on Y = 0, genuinely hollowed
 *     (`g.clearBox(...)`) three-bay lower book-crate storage compartment, front empty sloped
 *     four-compartment book-browsing trough with wooden divider battens and flat appraisal pad
 *     (`surfaceTopY = 0.836m`), rear two-tier empty brass-railed curio display shelves, striped
 *     waterproof oilcloth rain canopy on timber awning posts, and East-side hanging wooden
 *     bookstall signboard.
 *  2. Strictly zero baked pickupable books or curios (no baked book stacks, parchment scrolls,
 *     antiques, brass bells, inkwells, candlesticks, or magnifying glasses); all book/curio
 *     browsing, trade bartering, shelf display, crate storage, and signboard reading bind
 *     dynamically via `atomicSpec` (`station`, `display`, `surface`, `storage`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'book_curio_stall'`
 *     with `slots === 18`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_used_book_curio_stall';

const VS = 0.019; // 19mm aged timber framing, divided book trough, curio shelves & oilcloth canopy
const DIM_X = 104; // 1.976m width including East hanging wooden signboard
const DIM_Y = 114; // 2.166m height to top of rear canopy ridge
const DIM_Z = 52; // 0.988m depth including overhanging scalloped awning eave

const COUNTER_TOP_GY = 44;
const SURFACE_TOP_Y = +(COUNTER_TOP_GY * VS).toFixed(4); // 0.836m book-trough & appraisal counter height

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '市镇旧书古玩货摊',
  nameEn: 'Oilcloth Canopy Used-Book and Curio Stall',
  lore: '市镇学士巷角常见的木构旧书古玩摊台，防潮铁靴木脚与下层三格空置书箱仓稳贴地面，前侧设带分隔木挡条的空置斜展书槽与验货台面，后侧架设双层铜栏空置古玩搁板与条纹帆布遮阳雨檐，侧悬旧书摊木牌。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 2.128,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'town_street',
    'dawn_market',
    'used_books',
    'curio_stall',
    'atomic_host',
    'p2a12',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'book_curio_stall',
    slots: 18,
    capacityKg: 95,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stall_front',
      role: 'book_curio_stall_front',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(50), y: 0, z: toLocalZ(66) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(50), y: 0, z: toLocalZ(54) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(50), y: 0, z: toLocalZ(70) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_stall_east',
      role: 'book_curio_signboard',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(116), y: 0, z: toLocalZ(42) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(106), y: 0, z: toLocalZ(42) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(120), y: 0, z: toLocalZ(42) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(80),
      z: toLocalZ(34),
      hx: +(10 * VS).toFixed(4),
      hz: +(9 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(50),
      z: toLocalZ(17),
      hx: +(35 * VS).toFixed(4),
      hz: +(5 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_book_curio_trade',
      kind: 'station',
      domain: 'trade',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(50), SURFACE_TOP_Y, toLocalZ(34)]),
    }),
    Object.freeze({
      id: 'display_book_trough_west',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(32), SURFACE_TOP_Y, toLocalZ(34)]),
      accepts: Object.freeze([
        'ledger_book',
        'scroll',
        'parchment',
        'document',
        'artisan_curio',
        'relic',
      ]),
      clearanceM: Object.freeze([0.68, 0.38, 0.34]),
    }),
    Object.freeze({
      id: 'display_curio_shelf_low',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(50), toLocalY(58), toLocalZ(17)]),
      accepts: Object.freeze([
        'antique_curio',
        'brass_bell',
        'candlestick',
        'inkwell',
        'magnifying_glass',
        'used_book',
      ]),
      clearanceM: Object.freeze([1.32, 0.30, 0.22]),
    }),
    Object.freeze({
      id: 'display_curio_shelf_high',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(50), toLocalY(76), toLocalZ(17)]),
      accepts: Object.freeze([
        'antique_curio',
        'brass_bell',
        'candlestick',
        'inkwell',
        'magnifying_glass',
        'used_book',
      ]),
      clearanceM: Object.freeze([1.32, 0.30, 0.22]),
    }),
    Object.freeze({
      id: 'surface_appraisal_ledge',
      kind: 'surface',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(80), SURFACE_TOP_Y, toLocalZ(34)]),
      accepts: Object.freeze([
        'used_book',
        'magnifying_glass',
        'inkwell',
        'coin_pouch',
        'antique_curio',
        'ledger_book',
      ]),
      clearanceM: Object.freeze([0.38, 0.36, 0.34]),
    }),
    Object.freeze({
      id: 'storage_lower_book_crates',
      kind: 'storage',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(50), toLocalY(20), toLocalZ(25)]),
      accepts: Object.freeze([
        'used_book',
        'parchment_scroll',
        'antique_curio',
        'book_crate',
        'curio_box',
      ]),
      slots: 18,
    }),
    Object.freeze({
      id: 'text_bookstall_signboard',
      kind: 'text',
      socket: 'sock_stall_east',
      at: Object.freeze([toLocalX(98), toLocalY(80), toLocalZ(40)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    woodMain: paint('timber', 0x7c5433),
    woodLight: paint('timber', 0x996d46),
    woodDark: paint('timber', 0x4f331d),
    baizeGreen: paint('silk', 0x2f5442),
    canopyRust: paint('silk', 0x8f4730),
    canopyCream: paint('silk', 0xcbb894),
    ironDark: paint('metal', 0x242830),
    ironMid: paint('metal', 0x444d5c),
    brassGold: paint('metal', 0xd6a642),
    brassDeep: paint('metal', 0x946b22),
    signCream: paint('plaster', 0xe2d6bc),
    bookCrimson: paint('plaster', 0x7d2b2b),
    bookNavy: paint('plaster', 0x263b5e),
    bookEmerald: paint('plaster', 0x2b5941),
    bookOchre: paint('plaster', 0xb08035),
    bookBrown: paint('timber', 0x5c3a21),
    bookPlum: paint('plaster', 0x59304f),
    pageCream: paint('silk', 0xe8dfc8),
    parchment: paint('silk', 0xd9c7a3),
    waxRed: paint('plaster', 0xa62626),
    jadeCeramic: paint('plaster', 0x457d72),
    porcelainBlue: paint('plaster', 0x3b6796),
    amberGlass: paint('plaster', 0xc98b2c),
    inkBlack: paint('silk', 0x1d2026),
    quillWhite: paint('plaster', 0xf0ece1),
  };

  const palMat = {
    woodMain: 'timber',
    woodLight: 'timber',
    woodDark: 'timber',
    baizeGreen: 'fabric',
    canopyRust: 'fabric',
    canopyCream: 'fabric',
    ironDark: 'forged_metal',
    ironMid: 'forged_metal',
    brassGold: 'brass',
    brassDeep: 'brass',
    signCream: 'plaster',
    bookCrimson: 'fur',
    bookNavy: 'fur',
    bookEmerald: 'fur',
    bookOchre: 'fur',
    bookBrown: 'fur',
    bookPlum: 'fur',
    pageCream: 'fabric',
    parchment: 'fabric',
    waxRed: 'glaze',
    jadeCeramic: 'glaze',
    porcelainBlue: 'glaze',
    amberGlass: 'glass',
    inkBlack: 'fabric',
    quillWhite: 'feather',
  };
  const matOf = new Map(Object.keys(pal).map((k) => [pal[k], palMat[k]]));
  const rawBox = g.box.bind(g);
  const rawSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mk) => rawBox(x0, y0, z0, x1, y1, z1, col, mk || matOf.get(col) || 'timber');
  g.set = (x, y, z, col, mk) => rawSet(x, y, z, col, mk || matOf.get(col) || 'timber');

  // 1. Iron-shod anti-damp oak feet grounded flush on Y = 0 & lower empty 3-bay crate cabinet
  for (const fx0 of [8, 48, 88]) {
    for (const fz0 of [10, 38]) {
      g.box(fx0, 0, fz0, fx0 + 4, 3, fz0 + 4, pal.ironDark);
      g.box(fx0, 3, fz0, fx0 + 4, 6, fz0 + 4, pal.woodDark);
    }
  }
  // Lower stall carcass (gy = 5..39, gx = 8..92, gz = 10..42)
  g.box(8, 5, 10, 92, 39, 42, pal.woodMain);
  g.box(8, 5, 10, 92, 8, 42, pal.woodDark);
  // Three genuinely hollowed lower book-crate storage bays (open from front +Z)
  for (const [bx0, bx1] of [[12, 35], [39, 61], [65, 88]]) {
    g.clearBox(bx0, 9, 14, bx1, 36, 43);
    // Clean timber floor inside each crate bay
    g.box(bx0, 8, 14, bx1, 9, 41, pal.woodLight);
  }
  // Decorative front vertical stiles & forged-iron corner brackets
  for (const sx0 of [8, 35, 61, 88]) {
    g.box(sx0, 5, 39, sx0 + 4, 39, 42, pal.woodDark);
  }
  g.box(8, 36, 39, 92, 39, 42, pal.woodDark);

  // 1b. Populate lower 3 cubby bays with book crates, standing tomes, scrolls & curio box (floor top y=9 -> props at y=10)
  const bookPalette = [pal.bookCrimson, pal.bookNavy, pal.bookEmerald, pal.bookOchre, pal.bookBrown, pal.bookPlum];
  // Left bay (x=12..35, z=14..41): wooden crate + upright & stacked tomes
  g.box(14, 10, 20, 33, 18, 37, pal.woodDark);
  g.clearBox(16, 12, 22, 31, 18, 35);
  for (let i = 0; i < 5; i++) {
    const bx = 16 + i * 3;
    const bh = 12 + (i % 3) * 2;
    const col = bookPalette[i % bookPalette.length];
    g.box(bx, 12, 24, bx + 2, 12 + bh, 33, col);
    g.box(bx, 12 + bh - 1, 24, bx + 2, 12 + bh - 1, 33, pal.pageCream);
    g.box(bx, 15, 33, bx + 2, 15, 33, pal.brassGold);
  }
  // Center bay (x=39..61, z=14..41): horizontal folio stack & rolled parchment scroll bundle
  for (let s = 0; s < 4; s++) {
    const sy = 10 + s * 3;
    g.box(41, sy, 21, 52, sy + 2, 33, bookPalette[(s + 2) % bookPalette.length]);
    g.box(42, sy + 1, 33, 51, sy + 1, 33, pal.pageCream);
  }
  for (const [sx, sy] of [[54, 10], [57, 10], [55, 13]]) {
    g.box(sx, sy, 20, sx + 2, sy + 2, 35, pal.parchment);
    g.box(sx, sy, 27, sx + 2, sy + 2, 28, pal.waxRed);
  }
  // Right bay (x=65..88, z=14..41): locked wooden curio chest + stacked encyclopedias + amber glass orb
  g.box(67, 10, 21, 80, 19, 34, pal.woodDark);
  g.box(68, 11, 22, 79, 18, 33, pal.bookBrown);
  g.box(73, 14, 34, 75, 16, 35, pal.brassGold);
  g.box(82, 10, 22, 86, 22, 34, pal.bookNavy);
  g.box(82, 10, 34, 86, 11, 34, pal.brassGold);
  g.box(71, 20, 25, 76, 21, 30, pal.brassDeep);
  g.box(72, 22, 26, 75, 25, 29, pal.amberGlass);

  // 2. Front sloped book-browsing trough (gx = 10..70) + flat East appraisal ledge (gx = 70..90)
  // Flat East appraisal pad (`SURFACE_TOP_Y = 0.836m`, top at gy = 44)
  g.box(69, 39, 12, 92, 44, 43, pal.woodDark);
  g.box(70, 41, 13, 91, 44, 42, pal.woodLight);
  g.box(72, 43, 25, 89, 44, 40, pal.baizeGreen);

  // East appraisal ledge props (top at gy = 44 -> props at gy = 45): open folio, inkwell & quill, brass bell
  g.box(73, 45, 28, 84, 45, 37, pal.bookCrimson);
  g.box(74, 46, 29, 78, 46, 36, pal.pageCream);
  g.box(79, 46, 29, 83, 46, 36, pal.pageCream);
  g.box(75, 46, 31, 77, 46, 31, pal.inkBlack);
  g.box(75, 46, 33, 77, 46, 33, pal.inkBlack);
  g.box(80, 46, 32, 82, 46, 32, pal.inkBlack);
  g.box(86, 45, 27, 88, 47, 29, pal.brassDeep);
  g.box(87, 48, 28, 88, 52, 29, pal.quillWhite);
  g.box(85, 45, 34, 88, 46, 37, pal.brassGold);
  g.set(86, 47, 35, pal.brassDeep);

  // Sloped 3-compartment book-browsing trough (gx = 8..70, gz = 24..43)
  // Floor slopes gently down from rear (gz = 24, gy = 45) to front lip (gz = 42, gy = 40)
  for (let gz = 24; gz <= 42; gz += 1) {
    const t = (gz - 24) / 18;
    const deckY = Math.round(45 - t * 5);
    g.box(8, 39, gz, 70, deckY, gz + 1, pal.woodMain);
    g.box(10, deckY, gz, 69, deckY + 1, gz + 1, pal.baizeGreen);
    // Raised side cheeks & two inner wooden divider battens (at gx = 29 and gx = 49)
    for (const dx0 of [8, 29, 49, 68]) {
      g.box(dx0, deckY, gz, dx0 + 2, deckY + 3, gz + 1, pal.woodDark);
    }
  }
  // Front wooden book-retaining lip & rear upper book-stop rail along trough
  g.box(8, 40, 42, 70, 43, 44, pal.woodDark);
  g.box(9, 42, 43, 69, 43, 44, pal.brassDeep);
  g.box(8, 45, 23, 70, 48, 25, pal.woodDark);
  // Flat rear ledge behind trough connecting to rear curio backboard
  g.box(8, 39, 10, 70, 44, 24, pal.woodMain);

  // Populate the 3 sloped green-baize book bays with angled resting volumes
  const troughBays = [
    [11, 27],
    [32, 47],
    [52, 66],
  ];
  for (let bIdx = 0; bIdx < troughBays.length; bIdx++) {
    const [x0, x1] = troughBays[bIdx];
    let bx = x0;
    let count = 0;
    while (bx + 4 <= x1) {
      const col = bookPalette[(bIdx * 2 + count) % bookPalette.length];
      for (let gz = 27; gz <= 40; gz++) {
        const t = (gz - 24) / 18;
        const deckY = Math.round(45 - t * 5);
        g.box(bx, deckY + 2, gz, bx + 3, deckY + 4, gz, gz >= 39 ? pal.pageCream : col);
        if (gz === 33) g.box(bx, deckY + 5, gz, bx + 3, deckY + 5, gz, pal.brassGold);
      }
      bx += 5;
      count += 1;
    }
  }

  // 3. Four corner vertical awning posts & rear two-tier curio display shelves
  // Rear tall posts (gy = 6..108) & front awning posts (gy = 6..96)
  for (const px0 of [8, 88]) {
    g.box(px0, 6, 10, px0 + 4, 108, 14, pal.woodDark);
    g.box(px0 + 1, 6, 11, px0 + 3, 108, 13, pal.woodMain);
    g.box(px0, 39, 39, px0 + 4, 96, 42, pal.woodDark);
    g.box(px0 + 1, 40, 40, px0 + 3, 96, 41, pal.woodMain);
  }
  // Rear timber backboard slats (gy = 44..94, gz = 10..12)
  for (let gy = 45; gy <= 92; gy += 6) {
    g.box(12, gy, 10, 88, gy + 5, 12, gy % 2 === 0 ? pal.woodMain : pal.woodLight);
  }
  // Two cantilevered curio shelves (`gy = 56..58` and `gy = 74..76`, `gz = 12..22`)
  for (const sy of [56, 74]) {
    g.box(12, sy, 12, 88, sy + 2, 22, pal.woodLight);
    g.box(12, sy, 21, 88, sy + 2, 22, pal.woodDark);
    // Thin brass gallery guard-rail along front of each curio shelf
    g.box(13, sy + 3, 21, 87, sy + 4, 22, pal.brassGold);
    for (const postX of [14, 38, 62, 86]) {
      g.set(postX, sy + 2, 21, pal.brassDeep);
    }
    // Under-shelf wooden corbel brackets
    for (const cx0 of [16, 49, 82]) {
      g.box(cx0, sy - 4, 12, cx0 + 2, sy, 17, pal.woodDark);
    }
  }

  // 3b. Populate Lower Curio Shelf (top at gy=58 -> props at gy=59, gz=13..20)
  // Row of standing bound books on left (x=14..38)
  for (let i = 0; i < 7; i++) {
    const bx = 15 + i * 3;
    const bh = 8 + (i % 3) * 2;
    const col = bookPalette[i % bookPalette.length];
    g.box(bx, 59, 13, bx + 2, 59 + bh, 19, col);
    g.box(bx, 59 + bh - 2, 19, bx + 2, 59 + bh - 2, 19, pal.brassGold);
  }
  // Brass bookend & candlestick
  g.box(37, 59, 14, 38, 65, 19, pal.brassGold);
  g.box(44, 59, 15, 48, 61, 19, pal.brassDeep);
  g.box(45, 62, 16, 47, 67, 18, pal.brassGold);
  g.box(46, 68, 17, 46, 71, 17, pal.pageCream);
  // Jade ceramic vase
  g.box(55, 59, 14, 61, 61, 20, pal.jadeCeramic);
  g.box(54, 62, 13, 62, 66, 20, pal.jadeCeramic);
  g.box(56, 67, 15, 60, 70, 19, pal.pageCream);
  // Stacked folios on right
  for (let s = 0; s < 3; s++) {
    const y = 59 + s * 3;
    g.box(68, y, 13, 84, y + 2, 20, bookPalette[(s + 3) % bookPalette.length]);
    g.box(69, y + 1, 20, 83, y + 1, 20, pal.pageCream);
  }

  // 3c. Populate Upper Curio Shelf (top at gy=76 -> props at gy=77, gz=13..20)
  // Brass hourglass
  g.box(17, 77, 14, 23, 78, 19, pal.brassDeep);
  g.box(18, 79, 15, 22, 81, 18, pal.amberGlass);
  g.box(19, 82, 16, 21, 82, 17, pal.brassGold);
  g.box(18, 83, 15, 22, 85, 18, pal.amberGlass);
  g.box(17, 86, 14, 23, 87, 19, pal.brassDeep);
  // Rolled scrolls stack
  for (const [sx, sy] of [[29, 77], [33, 77], [31, 80]]) {
    g.box(sx, sy, 13, sx + 2, sy + 2, 20, pal.parchment);
    g.box(sx, sy, 16, sx + 2, sy + 2, 17, pal.waxRed);
  }
  // Blue-and-cream porcelain jar
  g.box(43, 77, 14, 49, 84, 20, pal.porcelainBlue);
  g.box(44, 79, 14, 48, 82, 20, pal.pageCream);
  g.box(45, 85, 16, 47, 87, 18, pal.porcelainBlue);
  // Dark-wood reliquary / curio box
  g.box(55, 77, 13, 66, 84, 20, pal.woodDark);
  g.box(56, 78, 14, 65, 83, 19, pal.bookCrimson);
  g.box(60, 80, 20, 61, 82, 20, pal.brassGold);
  // Slim upright poetry volumes on right
  for (let i = 0; i < 5; i++) {
    const bx = 70 + i * 3;
    const bh = 7 + (i % 2) * 3;
    g.box(bx, 77, 13, bx + 2, 77 + bh, 19, bookPalette[(i + 1) % bookPalette.length]);
    g.box(bx, 79, 19, bx + 2, 79, 19, pal.brassGold);
  }

  // 4. Overhead timber awning frame & sloped striped oilcloth rain canopy (gy = 90..112)
  function canopyY(gz) {
    const t = (gz - 6) / 42;
    return Math.round(110 - t * 16);
  }
  // Side & center awning rafters
  for (const rx0 of [9, 49, 89]) {
    for (let gz = 8; gz <= 46; gz += 1) {
      const cy = canopyY(gz);
      g.box(rx0, cy - 2, gz, rx0 + 2, cy, gz + 1, pal.woodDark);
    }
  }
  // Front & rear horizontal awning purlins
  g.box(8, 107, 10, 92, 110, 14, pal.woodDark);
  g.box(8, 94, 39, 92, 97, 42, pal.woodDark);

  // Sloped rust-ochre & weathered-cream striped waterproof oilcloth canopy
  for (let gz = 6; gz <= 47; gz += 1) {
    const cy = canopyY(gz);
    for (let gx = 5; gx < 95; gx += 1) {
      const stripe = Math.floor((gx - 5) / 6) % 2;
      const col = stripe === 0 ? pal.canopyRust : pal.canopyCream;
      g.set(gx, cy, gz, col);
      g.set(gx, cy + 1, gz, col);
    }
  }
  // Scalloped front valance fringe hanging from front eave (`gz = 47`, `gy = 90..94`)
  for (let gx = 5; gx < 95; gx += 1) {
    const stripe = Math.floor((gx - 5) / 6) % 2;
    const col = stripe === 0 ? pal.canopyRust : pal.canopyCream;
    const wave = Math.abs(((gx - 5) % 6) - 2.5);
    const drop = wave <= 1.5 ? 4 : 2;
    for (let dy = 0; dy < drop; dy += 1) {
      g.set(gx, 94 - dy, 47, col);
    }
  }

  // 5. East-side forged-iron bracket & hanging wooden Used-Book Stall Signboard (`text_bookstall_signboard`)
  g.box(92, 86, 39, 103, 88, 41, pal.ironDark);
  g.box(92, 82, 39, 96, 86, 41, pal.ironMid);
  // Two short hanging iron chains
  g.set(95, 85, 40, pal.ironMid);
  g.set(101, 85, 40, pal.ironMid);
  // Double-sided weathered timber signboard with embossed open-book emblem
  g.box(93, 74, 38, 103, 85, 42, pal.woodDark);
  g.box(94, 75, 38, 102, 84, 42, pal.woodLight);
  // Embossed cream open-book glyph on front & rear faces
  g.box(95, 77, 38, 98, 82, 42, pal.signCream);
  g.box(99, 77, 38, 101, 82, 42, pal.signCream);
  g.box(98, 77, 38, 99, 82, 42, pal.brassDeep);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.14,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
