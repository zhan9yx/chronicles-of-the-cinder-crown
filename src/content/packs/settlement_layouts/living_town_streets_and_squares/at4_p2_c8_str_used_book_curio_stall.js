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
  };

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
  // Three genuinely hollowed empty lower book-crate storage bays (open from front +Z)
  for (const [bx0, bx1] of [[12, 35], [39, 61], [65, 88]]) {
    g.clearBox(bx0, 9, 14, bx1, 36, 43);
    // Clean timber floor inside each empty crate bay
    g.box(bx0, 8, 14, bx1, 9, 41, pal.woodLight);
  }
  // Decorative front vertical stiles & forged-iron corner brackets
  for (const sx0 of [8, 35, 61, 88]) {
    g.box(sx0, 5, 39, sx0 + 4, 39, 42, pal.woodDark);
  }
  g.box(8, 36, 39, 92, 39, 42, pal.woodDark);

  // 2. Front empty sloped book-browsing trough (gx = 10..70) + flat East appraisal ledge (gx = 70..90)
  // Flat East appraisal pad (`SURFACE_TOP_Y = 0.836m`, top at gy = 44)
  g.box(69, 39, 12, 92, 44, 43, pal.woodDark);
  g.box(70, 41, 13, 91, 44, 42, pal.woodLight);
  g.box(72, 43, 25, 89, 44, 40, pal.baizeGreen);

  // Sloped 3-compartment empty book-browsing trough (gx = 8..70, gz = 24..43)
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

  // 3. Four corner vertical awning posts & rear two-tier empty curio display shelves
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
  // Two cantilevered empty curio shelves (`gy = 56..58` and `gy = 74..76`, `gz = 12..22`)
  for (const sy of [56, 74]) {
    g.box(12, sy, 12, 88, sy + 2, 22, pal.woodLight);
    g.box(12, sy, 21, 88, sy + 2, 22, pal.woodDark);
    // Thin brass gallery guard-rail along front of each empty curio shelf
    g.box(13, sy + 3, 21, 87, sy + 4, 22, pal.brassGold);
    for (const postX of [14, 38, 62, 86]) {
      g.set(postX, sy + 2, 21, pal.brassDeep);
    }
    // Under-shelf wooden corbel brackets
    for (const cx0 of [16, 49, 82]) {
      g.box(cx0, sy - 4, 12, cx0 + 2, sy, 17, pal.woodDark);
    }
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
