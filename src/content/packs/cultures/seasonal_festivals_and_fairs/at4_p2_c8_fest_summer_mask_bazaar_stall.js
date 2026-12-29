/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/at4_p2_c8_fest_summer_mask_bazaar_stall.js
 * Phase 2 (S2_PHASE2) Wave P2A14 Seat 3 Standalone Atomic Furnishing Module:
 * `c8_fest_summer_mask_bazaar_stall` - 仲夏庆典面具集市摊宿主 (Midsummer Festival Mask Bazaar Stall).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: midsummer night-bazaar gilded dark-teak mask stall with
 *     anti-damp stepped wood plinth resting flush on Y = 0, lower dual-door stock cabinet with
 *     genuinely hollowed (`g.clearBox(...)`) interior, wide empty velvet-inlaid trying-on
 *     countertop (`surfaceTopY = 0.836m`), rear dark-teak backboard fitted with two rows of
 *     twelve bare angled wooden mounting pegs, crimson-and-gold striped festival awning canopy,
 *     and East-side hanging wooden mask-bazaar signboard.
 *  2. Strictly zero baked pickupable masks or props (no baked wooden masks, feather masks,
 *     paint bowls, brushes, hand mirrors, lanterns, or coin pouches); all mask display,
 *     trying-on counter staging, festival trade, stock storage, and signboard inspection bind
 *     dynamically via `atomicSpec` (`station`, `display`, `surface`, `storage`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'mask_bazaar_cabinet'`
 *     with `slots === 16`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_fest_summer_mask_bazaar_stall';

const VS = 0.019; // 19mm lacquered teak, gilded trim, angled display pegs & crimson-gold canopy
const DIM_X = 104; // 1.976m width including East hanging wooden signboard
const DIM_Y = 114; // 2.166m height to rear awning ridge
const DIM_Z = 52; // 0.988m depth including scalloped awning eave

const COUNTER_TOP_GY = 44;
const SURFACE_TOP_Y = +(COUNTER_TOP_GY * VS).toFixed(4); // 0.836m wide empty mask trying-on counter

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const ARTICULATION_METADATA = Object.freeze([
  Object.freeze({
    partKey: 'lower_stock_cabinet_doors',
    motionKind: 'hinge_y',
    note: 'Rear dual lacquered stock-cabinet doors with brass strap hinges; static host mesh in Phase 2.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '仲夏庆典面具集市摊',
  nameEn: 'Midsummer Festival Mask Bazaar Stall',
  lore: '仲夏夜集专设的彩饰柚木面具摊位，防潮木底座与下层双扇备货柜稳贴地面，前侧设宽敞空置红绒试戴台面，后侧深柚木背板排布两排十二枚斜向空置挂具木插钉，顶覆金红条纹庆典篷檐并侧悬面具集市木招牌。',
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
    'summer_night',
    'mask_bazaar',
    'atomic_host',
    'p2a14',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'mask_bazaar_cabinet',
    slots: 16,
    capacityKg: 65,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stall_front',
      role: 'mask_bazaar_front',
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
      id: 'sock_stall_rear',
      role: 'mask_bazaar_stock_cabinet',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(50), y: 0, z: toLocalZ(-8) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(50), y: 0, z: toLocalZ(4) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(50), y: 0, z: toLocalZ(-12) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_stall_east',
      role: 'mask_bazaar_signboard',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(116), y: 0, z: toLocalZ(40) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(106), y: 0, z: toLocalZ(40) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(120), y: 0, z: toLocalZ(40) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(32),
      z: toLocalZ(32),
      hx: +(16 * VS).toFixed(4),
      hz: +(10 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(68),
      z: toLocalZ(32),
      hx: +(16 * VS).toFixed(4),
      hz: +(10 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_mask_bazaar_trade',
      kind: 'station',
      domain: 'festival',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(50), SURFACE_TOP_Y, toLocalZ(32)]),
    }),
    Object.freeze({
      id: 'display_mask_pegs_lower',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(50), toLocalY(61), toLocalZ(16)]),
      accepts: Object.freeze([
        'wooden_mask',
        'feather_mask',
        'painted_mask',
        'festival_headdress',
        'ceremonial_visor',
        'ribbon',
        'emblem',
        'collectible',
      ]),
      clearanceM: Object.freeze([1.36, 0.30, 0.20]),
    }),
    Object.freeze({
      id: 'display_mask_pegs_upper',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(50), toLocalY(79), toLocalZ(16)]),
      accepts: Object.freeze([
        'wooden_mask',
        'feather_mask',
        'painted_mask',
        'festival_headdress',
        'ceremonial_visor',
        'ribbon',
        'emblem',
        'collectible',
      ]),
      clearanceM: Object.freeze([1.36, 0.30, 0.20]),
    }),
    Object.freeze({
      id: 'surface_tryon_counter_west',
      kind: 'surface',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(32), SURFACE_TOP_Y, toLocalZ(32)]),
      accepts: Object.freeze([
        'wooden_mask',
        'feather_mask',
        'hand_mirror',
        'paint_bowl',
        'paint_brush',
        'coin_pouch',
        'silvermirror',
        'bowl',
        'pouch',
        'magnifying_glass',
      ]),
      clearanceM: Object.freeze([0.64, 0.42, 0.38]),
    }),
    Object.freeze({
      id: 'surface_tryon_counter_east',
      kind: 'surface',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(68), SURFACE_TOP_Y, toLocalZ(32)]),
      accepts: Object.freeze([
        'wooden_mask',
        'feather_mask',
        'hand_mirror',
        'paint_bowl',
        'paint_brush',
        'coin_pouch',
        'silvermirror',
        'bowl',
        'pouch',
        'magnifying_glass',
      ]),
      clearanceM: Object.freeze([0.64, 0.42, 0.38]),
    }),
    Object.freeze({
      id: 'storage_lower_stock_cabinet',
      kind: 'storage',
      socket: 'sock_stall_rear',
      at: Object.freeze([toLocalX(50), toLocalY(22), toLocalZ(24)]),
      accepts: Object.freeze([
        'wooden_mask',
        'feather_mask',
        'painted_mask',
        'paint_bowl',
        'ribbon_spool',
        'festival_costume',
      ]),
      slots: 16,
    }),
    Object.freeze({
      id: 'text_mask_bazaar_signboard',
      kind: 'text',
      socket: 'sock_stall_east',
      at: Object.freeze([toLocalX(98), toLocalY(80), toLocalZ(40)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    teakDark: paint('timber', 0x3b2218),
    teakMain: paint('timber', 0x5c3626),
    teakLight: paint('timber', 0x7c4c36),
    lacquerRed: paint('glaze', 0x9c262d),
    velvetRed: paint('silk', 0x7a1e26),
    canopyRed: paint('silk', 0xb22b32),
    canopyGold: paint('silk', 0xe5b84b),
    goldBright: paint('metal', 0xf2cc6c),
    goldWarm: paint('metal', 0xd6a43e),
    goldDeep: paint('metal', 0x946b22),
    ironDark: paint('metal', 0x242830),
  };

  // 1. Anti-damp stepped wood plinth resting flush on Y = 0 & lower dual-door stock cabinet
  g.box(7, 0, 10, 93, 4, 42, pal.teakDark, 'timber');
  g.box(8, 3, 11, 92, 6, 41, pal.teakMain, 'timber');
  // Gilded brass front corner kick guards
  g.box(7, 1, 40, 12, 4, 43, pal.goldDeep, 'brass');
  g.box(88, 1, 40, 93, 4, 43, pal.goldDeep, 'brass');

  // Main lower cabinet body (gy = 6..41) with genuinely hollowed interior cavity
  g.box(8, 6, 10, 92, 41, 42, pal.teakMain, 'timber');
  g.clearBox(12, 8, 13, 88, 38, 38);
  // Internal empty stock shelf inside hollowed cabinet
  g.box(12, 22, 13, 88, 24, 38, pal.teakLight, 'timber');

  // Front festive lacquered wainscot panels with gilded sun-burst medallions
  for (const [px0, px1] of [[12, 46], [54, 88]]) {
    g.box(px0, 9, 41, px1, 37, 43, pal.teakDark, 'timber');
    g.box(px0 + 2, 11, 42, px1 - 2, 35, 43, pal.lacquerRed, 'glaze');
    const mx = Math.round((px0 + px1) * 0.5);
    const my = 23;
    // Gilded diamond sunburst festival medallion
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man <= 5) {
          g.set(mx + dx, my + dy, 42, man <= 2 ? pal.goldBright : pal.goldWarm, 'brass');
        }
      }
    }
  }
  // Center gilded vertical pilaster on front apron
  g.box(48, 6, 41, 52, 41, 43, pal.teakDark, 'timber');
  g.box(49, 10, 42, 51, 37, 43, pal.goldDeep, 'brass');

  // Rear vendor-facing dual stock cabinet doors with brass strap hinges & ring pulls
  for (const [dx0, dx1, isWest] of [[12, 47, true], [53, 88, false]]) {
    g.box(dx0, 8, 9, dx1, 38, 11, pal.teakDark, 'timber');
    g.box(dx0 + 2, 10, 9, dx1 - 2, 36, 10, pal.teakLight, 'timber');
    const hx = isWest ? dx0 : dx1 - 4;
    for (const hy of [13, 32]) {
      g.box(hx, hy, 9, hx + 4, hy + 2, 10, pal.goldDeep, 'brass');
    }
    const rx = isWest ? dx1 - 5 : dx0 + 3;
    g.box(rx, 21, 8, rx + 2, 24, 10, pal.goldWarm, 'brass');
  }

  // 2. Wide empty velvet-inlaid trying-on countertop (`SURFACE_TOP_Y = 0.836m`, gy = 41..44)
  g.box(6, 41, 9, 94, 44, 44, pal.teakDark, 'timber');
  g.box(7, 42, 10, 93, 44, 43, pal.teakLight, 'timber');
  // Gilded brass front counter trim edge
  g.box(7, 43, 43, 93, 44, 44, pal.goldWarm, 'brass');
  // Flush inlaid crimson-velvet trying-on display pad (strictly empty!)
  g.box(16, 43, 22, 84, 44, 40, pal.goldDeep, 'brass');
  g.box(17, 43, 23, 83, 44, 39, pal.velvetRed, 'silk');

  // 3. Four corner gilded-collar awning posts & rear empty angled-peg mask display backboard
  for (const px0 of [8, 88]) {
    // Rear tall posts (gy = 4..108)
    g.box(px0, 4, 10, px0 + 4, 108, 14, pal.teakDark, 'timber');
    g.box(px0 + 1, 4, 11, px0 + 3, 108, 13, pal.teakMain, 'timber');
    g.box(px0, 44, 10, px0 + 4, 46, 14, pal.goldWarm, 'brass');
    g.box(px0, 94, 10, px0 + 4, 96, 14, pal.goldWarm, 'brass');
    // Front awning posts (gy = 44..96)
    g.box(px0, 44, 39, px0 + 4, 96, 42, pal.teakDark, 'timber');
    g.box(px0 + 1, 44, 40, px0 + 3, 96, 41, pal.teakMain, 'timber');
    g.box(px0, 44, 39, px0 + 4, 46, 42, pal.goldWarm, 'brass');
    g.box(px0, 92, 39, px0 + 4, 94, 42, pal.goldWarm, 'brass');
  }

  // Rear dark-teak mask display backboard (gy = 44..94, gz = 10..12)
  g.box(12, 44, 10, 88, 94, 12, pal.teakDark, 'timber');
  g.box(14, 46, 11, 86, 92, 12, pal.teakMain, 'timber');
  // Gilded horizontal trim rails framing the two mask-peg rows
  g.box(14, 52, 12, 86, 53, 13, pal.goldDeep, 'brass');
  g.box(14, 70, 12, 86, 71, 13, pal.goldDeep, 'brass');
  g.box(14, 88, 12, 86, 89, 13, pal.goldWarm, 'brass');

  // Two rows of six bare angled wooden mounting pegs (12 empty pegs total, ZERO baked masks!)
  for (const pegY of [60, 78]) {
    for (const pegX of [18, 30, 42, 54, 66, 78]) {
      // Brass mounting rosette on backboard
      g.box(pegX - 1, pegY - 1, 12, pegX + 2, pegY + 2, 13, pal.goldDeep, 'brass');
      // Angled wooden peg jutting forward & slightly upward (gz = 13..16)
      g.set(pegX, pegY, 13, pal.teakLight, 'timber');
      g.set(pegX, pegY + 1, 14, pal.teakLight, 'timber');
      g.set(pegX, pegY + 1, 15, pal.goldBright, 'brass');
      g.set(pegX, pegY + 2, 16, pal.goldBright, 'brass');
    }
  }

  // 4. Crimson-and-gold striped midsummer festival canopy awning (gy = 90..112)
  function canopyY(gz) {
    const t = (gz - 7) / 41;
    return Math.round(110 - t * 16);
  }
  for (const rx0 of [9, 49, 89]) {
    for (let gz = 8; gz <= 46; gz += 1) {
      const cy = canopyY(gz);
      g.box(rx0, cy - 2, gz, rx0 + 2, cy, gz + 1, pal.teakDark, 'timber');
    }
  }
  g.box(8, 107, 10, 92, 110, 14, pal.teakDark, 'timber');
  g.box(8, 93, 39, 92, 96, 42, pal.teakDark, 'timber');

  // Sloped crimson-red & golden-yellow striped festival canopy
  for (let gz = 7; gz <= 47; gz += 1) {
    const cy = canopyY(gz);
    for (let gx = 5; gx < 95; gx += 1) {
      const stripe = Math.floor((gx - 5) / 6) % 2;
      const col = stripe === 0 ? pal.canopyRed : pal.canopyGold;
      g.set(gx, cy, gz, col, 'silk');
      g.set(gx, cy + 1, gz, col, 'silk');
    }
  }
  // Scalloped gold-trimmed front valance fringe (`gz = 47`, `gy = 90..94`)
  for (let gx = 5; gx < 95; gx += 1) {
    const stripe = Math.floor((gx - 5) / 6) % 2;
    const col = stripe === 0 ? pal.canopyRed : pal.canopyGold;
    const wave = Math.abs(((gx - 5) % 6) - 2.5);
    const drop = wave <= 1.5 ? 4 : 2;
    for (let dy = 0; dy < drop; dy += 1) {
      g.set(gx, 94 - dy, 47, dy === drop - 1 ? pal.goldBright : col, dy === drop - 1 ? 'brass' : 'silk');
    }
  }
  // Decorative gilded brass eave finials on front corners
  for (const fx of [9, 89]) {
    g.box(fx, 96, 40, fx + 2, 100, 42, pal.goldWarm, 'brass');
    g.set(fx, 100, 41, pal.goldBright, 'brass');
  }

  // 5. East-side gilded scroll bracket & hanging wooden Mask-Bazaar Signboard (`text_mask_bazaar_signboard`)
  g.box(92, 86, 39, 103, 88, 41, pal.ironDark, 'iron');
  g.box(92, 82, 39, 96, 86, 41, pal.goldDeep, 'brass');
  g.set(95, 85, 40, pal.goldWarm, 'brass');
  g.set(101, 85, 40, pal.goldWarm, 'brass');
  // Lacquered crimson-and-gold double-sided wooden signboard
  g.box(93, 74, 38, 103, 85, 42, pal.teakDark, 'timber');
  g.box(94, 75, 38, 102, 84, 42, pal.lacquerRed, 'glaze');
  // Abstract gilded sunburst festival emblem on signboard
  g.box(96, 77, 38, 100, 82, 42, pal.goldBright, 'brass');
  g.set(97, 79, 38, pal.lacquerRed, 'glaze');
  g.set(99, 79, 38, pal.lacquerRed, 'glaze');
  g.set(97, 79, 41, pal.lacquerRed, 'glaze');
  g.set(99, 79, 41, pal.lacquerRed, 'glaze');

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.2,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}
