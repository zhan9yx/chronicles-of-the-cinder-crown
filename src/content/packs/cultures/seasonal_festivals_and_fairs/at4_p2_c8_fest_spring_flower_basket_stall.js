/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/at4_p2_c8_fest_spring_flower_basket_stall.js
 * Phase 2 (S2_PHASE2) Wave P2A13 Seat 4 Standalone Atomic Furnishing Module:
 * `c8_fest_spring_flower_basket_stall` - 春日庆典花篮花摊宿主 (Spring Festival Flower Basket Stall).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: spring floral-fair whitewashed-pine and natural-ash
 *     tiered display stall with anti-damp timber feet resting flush on Y = 0, lower ventilated
 *     slatted flower-pot drainage rack, front two-tier empty stepped display benches with low
 *     guard rails (`surfaceTopY = 0.836m`), rear arched open diamond-trellis backboard, sloped
 *     coral-and-cream festive cloth canopy, overhead row of five empty brass hanging-basket
 *     J-hooks, and a centered pastel spring signboard.
 *  2. Strictly zero baked pickupable flowers or tools (no baked bouquets, woven flower baskets,
 *     pruning shears, watering cans, ribbon spools, or terracotta pots); all floral arrangement,
 *     hanging-basket display, bouquet staging, pot-rack storage, and signboard reading bind
 *     dynamically via `atomicSpec` (`station`, `display`, `surface`, `storage`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'flower_basket_stall'`
 *     with `slots === 14`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_spring_flower_basket_stall';

const VS = 0.019; // 19mm whitewashed pine, slatted drainage benches, diamond trellis & brass hooks
const DIM_X = 104; // 1.976m width
const DIM_Y = 114; // 2.166m height to rear awning ridge
const DIM_Z = 56; // 1.064m depth including stepped display tiers & front canopy overhang

const CX = 52;
const UPPER_TIER_TOP_GY = 44;
const SURFACE_TOP_Y = +(UPPER_TIER_TOP_GY * VS).toFixed(4); // 0.836m upper floral display & wrapping counter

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
  name: '春日庆典花篮花摊',
  nameEn: 'Spring Festival Flower Basket Market Stall',
  lore: '春日花祭街市专设的清新白漆与浅原木阶梯花摊，防潮木脚与下层通风条板花盆底架稳贴地面，前侧双阶护栏空置展台配后侧拱形藤格背板、珊瑚粉白彩布遮阳檐、五枚空置吊篮铜钩与春日花摊招牌。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 3,
  footprintD: 2,
  heightM: 2.128,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'culture',
    'festival',
    'spring_fair',
    'flower_stall',
    'atomic_host',
    'p2a13',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'flower_basket_stall',
    slots: 14,
    capacityKg: 70,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stall_front',
      role: 'flower_stall_front',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(70) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(58) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(74) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(27),
      hx: +(39 * VS).toFixed(4),
      hz: +(8 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(42),
      hx: +(39 * VS).toFixed(4),
      hz: +(6 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_flower_stall_market',
      kind: 'station',
      domain: 'festival',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(28)]),
    }),
    Object.freeze({
      id: 'display_flower_tier_low',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(CX), toLocalY(27), toLocalZ(42)]),
      accepts: Object.freeze([
        'herb_bundle',
        'basket',
        'wicker_basket',
        'chamomile',
        'elderflower',
      ]),
      clearanceM: Object.freeze([1.46, 0.36, 0.26]),
    }),
    Object.freeze({
      id: 'display_flower_tier_high',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(27)]),
      accepts: Object.freeze([
        'herb_bundle',
        'plum_blossom',
        'basket',
        'wicker_basket',
        'wildflower',
      ]),
      clearanceM: Object.freeze([1.46, 0.44, 0.32]),
    }),
    Object.freeze({
      id: 'display_hanging_basket_hooks',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(CX), toLocalY(89), toLocalZ(44)]),
      accepts: Object.freeze([
        'hanging_flower_basket',
        'floral_garland',
        'spring_lantern',
        'dried_flower_bundle',
        'lantern_small',
        'lantern',
        'produce_basket',
        'wicker_basket',
      ]),
      clearanceM: Object.freeze([1.42, 0.36, 0.26]),
    }),
    Object.freeze({
      id: 'surface_bouquet_counter',
      kind: 'surface',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(76), SURFACE_TOP_Y, toLocalZ(28)]),
      accepts: Object.freeze([
        'flower_bouquet',
        'pruning_shears',
        'watering_can',
        'ribbon_spool',
        'ceramic_vase',
        'shears',
        'tailor_shears',
        'tool',
      ]),
      clearanceM: Object.freeze([0.46, 0.40, 0.32]),
    }),
    Object.freeze({
      id: 'storage_slatted_pot_rack',
      kind: 'storage',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(CX), toLocalY(11), toLocalZ(30)]),
      accepts: Object.freeze([
        'flower_basket',
        'potted_blossom',
        'ceramic_vase',
        'ribbon_spool',
        'pruning_shears',
        'watering_can',
      ]),
      slots: 14,
    }),
    Object.freeze({
      id: 'text_flower_stall_sign',
      kind: 'text',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(CX), toLocalY(102), toLocalZ(50)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    ashDark: paint('timber', 0x8a6944),
    ashMain: paint('timber', 0xb69164),
    ashLight: paint('timber', 0xd1af82),
    whiteWash: paint('timber', 0xede6d8),
    whiteTrim: paint('timber', 0xd6cebe),
    sageMint: paint('glaze', 0x6ea388),
    sageDark: paint('glaze', 0x4c7a62),
    canopyCoral: paint('silk', 0xde7a70),
    canopyCream: paint('silk', 0xf4eee0),
    brassGold: paint('metal', 0xd9aa44),
    brassDeep: paint('metal', 0x997024),
    brassBright: paint('metal', 0xf2cc70),
  };

  // 1. Anti-damp natural-ash post feet grounded flush on Y = 0 & vertical whitewashed uprights
  // Rear tall posts (gx = 8..12 & 92..96, gz = 10..14, gy = 0..108)
  for (const px0 of [8, 92]) {
    g.box(px0, 0, 10, px0 + 4, 5, 14, pal.ashDark, 'timber');
    g.box(px0, 5, 10, px0 + 4, 108, 14, pal.whiteWash, 'timber');
    g.box(px0 + 1, 5, 11, px0 + 3, 108, 13, pal.whiteTrim, 'timber');
  }
  // Front awning posts (gx = 8..12 & 92..96, gz = 44..48, gy = 0..96)
  for (const px0 of [8, 92]) {
    g.box(px0, 0, 44, px0 + 4, 5, 48, pal.ashDark, 'timber');
    g.box(px0, 5, 44, px0 + 4, 96, 48, pal.whiteWash, 'timber');
    g.box(px0 + 1, 5, 45, px0 + 3, 96, 47, pal.whiteTrim, 'timber');
  }
  // Central support legs under stepped benches flush on Y = 0..42
  for (const lz0 of [12, 34, 46]) {
    g.box(50, 0, lz0, 54, 5, lz0 + 3, pal.ashDark, 'timber');
    const maxH = lz0 === 46 ? 26 : 42;
    g.box(50, 5, lz0, 54, maxH, lz0 + 3, pal.whiteTrim, 'timber');
  }

  // 2. Lower ventilated slatted flower-pot drainage rack (gy = 8..10, strictly empty!)
  g.box(10, 7, 12, 94, 9, 15, pal.whiteTrim, 'timber');
  g.box(10, 7, 45, 94, 9, 48, pal.whiteTrim, 'timber');
  g.box(10, 7, 29, 94, 9, 32, pal.whiteTrim, 'timber');
  for (let gx = 12; gx <= 90; gx += 4) {
    g.box(gx, 9, 13, gx + 3, 11, 47, (gx / 4) % 2 === 0 ? pal.ashMain : pal.ashLight, 'timber');
  }

  // 3. Front two-tier empty stepped floral display benches with guard rails
  // Lower stepped display tier (gy = 25..27, gz = 35..49)
  g.box(10, 23, 35, 94, 25, 49, pal.whiteWash, 'timber');
  for (let gx = 12; gx <= 90; gx += 3) {
    g.box(gx, 25, 36, gx + 2, 27, 48, pal.ashLight, 'timber');
  }
  // Whitewashed low retaining guard rail around lower tier
  g.box(10, 27, 48, 94, 30, 50, pal.whiteWash, 'timber');
  g.box(10, 29, 49, 94, 30, 50, pal.sageMint, 'glaze');
  g.box(8, 25, 35, 11, 30, 49, pal.whiteWash, 'timber');
  g.box(93, 25, 35, 96, 30, 49, pal.whiteWash, 'timber');

  // Upper stepped display tier & bouquet-wrapping deck (gy = 42..44 => SURFACE_TOP_Y = 0.836m)
  g.box(10, 40, 14, 94, 42, 36, pal.whiteWash, 'timber');
  g.box(11, 42, 15, 93, 44, 35, pal.ashMain, 'timber');
  g.box(12, 43, 16, 92, 44, 34, pal.ashLight, 'timber');
  // Retaining front guard rail on West & Center floral display zone (leaving East wrapping end flush)
  g.box(10, 44, 35, 66, 46, 37, pal.whiteWash, 'timber');
  g.box(11, 45, 36, 65, 46, 37, pal.brassGold, 'brass');
  // Side whitewashed cheeks for upper tier
  g.box(8, 40, 14, 11, 46, 36, pal.whiteWash, 'timber');
  g.box(93, 40, 14, 96, 46, 36, pal.whiteWash, 'timber');

  // 4. Rear arched open diamond-trellis backboard (`gy = 44..98`, `gz = 11..13`)
  // Arched top trellis border beam
  for (let gx = 12; gx <= 92; gx += 1) {
    const u = (gx - CX) / 40;
    const archY = Math.round(98 - u * u * 10);
    g.box(gx, archY - 2, 11, gx + 1, archY + 1, 13, pal.whiteWash, 'timber');
    // Open diagonal diamond-lattice laths beneath the arch
    for (let gy = 45; gy < archY - 2; gy += 1) {
      const diagA = (gx + gy) % 10 === 0;
      const diagB = (gx - gy + 200) % 10 === 0;
      if (diagA || diagB) {
        g.set(gx, gy, 12, pal.whiteTrim, 'timber');
      }
    }
  }
  // Horizontal mid-rail bracing the diamond trellis
  g.box(12, 70, 11, 92, 72, 13, pal.whiteWash, 'timber');

  // 5. Overhead timber awning frame, coral-and-cream festive cloth canopy & brass hook row
  function canopyY(gz) {
    const t = (gz - 7) / 45;
    return Math.round(110 - t * 15);
  }
  // Side & center awning rafters
  for (const rx0 of [9, 51, 93]) {
    for (let gz = 9; gz <= 50; gz += 1) {
      const cy = canopyY(gz);
      g.box(rx0, cy - 2, gz, rx0 + 2, cy, gz + 1, pal.whiteWash, 'timber');
    }
  }
  // Front & rear whitewashed header beams
  g.box(8, 107, 10, 96, 110, 14, pal.whiteWash, 'timber');
  g.box(8, 93, 44, 96, 96, 48, pal.whiteWash, 'timber');

  // Sloped coral-pink & cream striped festive spring canopy
  for (let gz = 7; gz <= 52; gz += 1) {
    const cy = canopyY(gz);
    for (let gx = 5; gx < 99; gx += 1) {
      const stripe = Math.floor((gx - 5) / 6) % 2;
      const col = stripe === 0 ? pal.canopyCoral : pal.canopyCream;
      g.set(gx, cy, gz, col, 'fabric');
      g.set(gx, cy + 1, gz, col, 'fabric');
    }
  }
  // Scalloped spring valance fringe with sage-mint trim along front eave (`gz = 52`)
  for (let gx = 5; gx < 99; gx += 1) {
    const stripe = Math.floor((gx - 5) / 6) % 2;
    const col = stripe === 0 ? pal.canopyCoral : pal.canopyCream;
    const wave = Math.abs(((gx - 5) % 6) - 2.5);
    const drop = wave <= 1.5 ? 4 : 2;
    for (let dy = 0; dy < drop; dy += 1) {
      g.set(gx, 95 - dy, 52, dy === drop - 1 ? pal.sageMint : col, 'fabric');
    }
  }

  // Front overhead brass hanging-basket rod & 5 empty forged-brass J-hooks (`gy = 87..93`, `gz = 44..45`)
  g.box(12, 91, 44, 92, 92, 46, pal.brassDeep, 'brass');
  for (const hx of [20, 36, 52, 68, 84]) {
    g.set(hx, 92, 44, pal.brassGold, 'brass');
    g.set(hx, 90, 44, pal.brassGold, 'brass');
    g.set(hx, 89, 44, pal.brassGold, 'brass');
    g.set(hx, 88, 44, pal.brassBright, 'brass');
    g.set(hx, 88, 45, pal.brassBright, 'brass');
    g.set(hx, 89, 45, pal.brassGold, 'brass');
  }

  // 6. Centered pastel spring flower-stall signboard (`text_flower_stall_sign`, gy = 98..107, gz = 47..50)
  g.box(32, 97, 47, 72, 106, 50, pal.whiteWash, 'timber');
  g.box(34, 98, 48, 70, 105, 50, pal.sageMint, 'glaze');
  // Subtle arched crest cap atop signboard
  g.box(38, 106, 47, 66, 108, 50, pal.whiteWash, 'timber');
  g.box(46, 107, 48, 58, 109, 50, pal.brassGold, 'brass');
  // Stylized golden blossom emblem centered on signboard face
  g.box(49, 100, 49, 55, 103, 51, pal.brassBright, 'brass');
  g.set(52, 104, 50, pal.canopyCoral, 'glaze');
  g.set(52, 99, 50, pal.canopyCoral, 'glaze');
  g.set(48, 101, 50, pal.canopyCoral, 'glaze');
  g.set(56, 101, 50, pal.canopyCoral, 'glaze');

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.76,
    metalness: 0.14,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
