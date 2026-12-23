/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/at4_p2_c10_urb_bamboo_redfruit_stand.js
 * Phase 2 (S2_PHASE2) Wave P2A01 Seat neon01 Standalone Atomic Furnishing Module:
 * `c10_urb_bamboo_redfruit_stand` - 竹架红果摊 (Bamboo-Frame Orchard Red-Fruit Stand).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: four bluestone anti-damp foot pads resting flush on Y = 0,
 *     jointed green-bamboo corner uprights with raised node rings and hemp-rope cross-lashings,
 *     open slatted lower crate-storage shelf, two-tier slanted breathable golden-bamboo display
 *     racks with front retaining lips, rear level vendor tally/weighing board (`surfaceTopY = 0.816m`),
 *     front framed wooden price plaque, and a lightweight bamboo-rafter sun awning roof with a
 *     legal top-pinned `clothParts` front valance curtain.
 *  2. Strictly zero baked pickupable goods (no baked red fruit, fruit baskets, scales, weights,
 *     coin pouches, or oil-paper bags); all produce displays, counter tools, crate storage, and
 *     market vending bind dynamically via `atomicSpec` (`display`, `surface`, `storage`,
 *     `station`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'crate_shelf'` with
 *     `slots === 8`, single-mesh discipline (zero `articulations`, zero `socket.part`, zero
 *     `port.node`, `kineticParts: []`), flush floor grounding (`bufMinY === bounds.min.y === 0`,
 *     `groundOffsetY = 0`), and legal `clothParts` schema (`rotation: [rx, ry, rz]`, numeric `tint`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_bamboo_redfruit_stand';

const VS = 0.017; // 17mm market bamboo-joinery and hemp-lashing grain
const DIM_X = 112; // 1.904m width
const DIM_Y = 116; // 1.972m height
const DIM_Z = 78; // 1.326m depth

const CX = 56;
const SURFACE_TOP_Y = +(48 * VS).toFixed(4); // 0.816m rear vendor tally/packing counter top

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    position: Object.freeze([toLocalX(CX), toLocalY(91), toLocalZ(69)]),
    size: Object.freeze([1.58, 0.24]),
    rotation: Object.freeze([0, 0, 0]),
    tint: 0xc9422b,
    pin: 'top',
    amplitude: 0.06,
    phase: 0,
  }),
]);

const ARTICULATION_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '竹架红果摊',
  nameEn: 'Bamboo-Frame Orchard Red-Fruit Stand',
  lore: '青石防潮柱础托起四根带节青竹立柱与麻绳十字捆扎骨架，前设双层倾斜透气竹条空置陈列架与木框价目牌，下设镂空竹条储筐架，后附平直算盘记账台，顶搭轻盈竹竿遮阳篷。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.904,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'urban',
    'market_stall',
    'fruit_stand',
    'bamboo',
    'atomic_host',
    'p2a01',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'crate_shelf',
    slots: 8,
    capacityKg: 48,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_stall_front',
      role: 'customer_fruit_display',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(88) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(74) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(92) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_vendor_rear',
      role: 'vendor_market_station',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-10) }),
        facingRad: 0,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(4) }),
        facingRad: 0,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(-14) }),
        facingRad: 0,
      }),
    }),
    Object.freeze({
      id: 'sock_price_board_front',
      role: 'fruit_price_plaque',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(23), y: 0, z: toLocalZ(86) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(23), y: 0, z: toLocalZ(74) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(23), y: 0, z: toLocalZ(90) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(16),
      hx: +(34 * VS).toFixed(4),
      hz: +(6 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(50),
      hx: +(40 * VS).toFixed(4),
      hz: +(10 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_fruit_tier_lower',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(CX), toLocalY(47), toLocalZ(50)]),
      accepts: Object.freeze([
        'red_fruit',
        'orchard_apple',
        'fruit_basket',
        'citrus_tray',
        'berry_crate',
        'fruit',
        'basket',
        'wicker_basket',
        'produce_basket',
      ]),
      clearanceM: Object.freeze([1.44, 0.38, 0.42]),
    }),
    Object.freeze({
      id: 'display_fruit_tier_upper',
      kind: 'display',
      socket: 'sock_stall_front',
      at: Object.freeze([toLocalX(CX), toLocalY(59), toLocalZ(30)]),
      accepts: Object.freeze([
        'red_fruit',
        'orchard_apple',
        'fruit_basket',
        'grape_bunch',
        'pear_tray',
        'fruit',
        'grapes',
        'basket',
        'wicker_basket',
        'produce_basket',
      ]),
      clearanceM: Object.freeze([1.44, 0.42, 0.34]),
    }),
    Object.freeze({
      id: 'surface_vendor_tally_shelf',
      kind: 'surface',
      socket: 'sock_vendor_rear',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(16)]),
      accepts: Object.freeze([
        'abacus',
        'merchant_scale',
        'coin_pouch',
        'paper_bag',
        'tally_ledger',
      ]),
      clearanceM: Object.freeze([1.12, 0.42, 0.24]),
    }),
    Object.freeze({
      id: 'storage_lower_crate_shelf',
      kind: 'storage',
      socket: 'sock_vendor_rear',
      at: Object.freeze([toLocalX(CX), toLocalY(18), toLocalZ(38)]),
      accepts: Object.freeze([
        'fruit_basket',
        'orchard_crate',
        'red_fruit',
        'paper_bag',
        'hemp_twine',
      ]),
      slots: 8,
    }),
    Object.freeze({
      id: 'station_fruit_vending',
      kind: 'station',
      domain: 'market',
      socket: 'sock_vendor_rear',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(16)]),
    }),
    Object.freeze({
      id: 'text_fruit_price_board',
      kind: 'text',
      socket: 'sock_price_board_front',
      at: Object.freeze([toLocalX(23), toLocalY(60), toLocalZ(64)]),
    }),
  ]),
});

function setCell(g, x, y, z, col) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.nx || iy < 0 || iy >= g.ny || iz < 0 || iz >= g.nz) return;
  g.set(ix, iy, iz, col);
}

function stampStrand(g, pts, col, r) {
  const ri = Math.ceil(r);
  const r2 = r * r + 0.2;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0, z0] = pts[i];
    const [x1, y1, z1] = pts[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      const pz = z0 + (z1 - z0) * t;
      for (let dz = -ri; dz <= ri; dz++) {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy + dz * dz <= r2) {
              setCell(g, px + dx, py + dy, pz + dz, col);
            }
          }
        }
      }
    }
  }
}

function stampBambooPoleY(g, cx, cz, y0, y1, col, nodeCol) {
  g.box(cx - 2, y0, cz - 2, cx + 2, y1, cz + 2, col);
  for (let y = y0 + 8; y < y1 - 2; y += 11) {
    g.box(cx - 3, y, cz - 2, cx + 3, y + 1, cz + 2, nodeCol);
    g.box(cx - 2, y, cz - 3, cx + 2, y + 1, cz + 3, nodeCol);
  }
}

function stampRopeLashing(g, cx, cy, cz, ropeCol) {
  g.box(cx - 3, cy - 2, cz - 3, cx + 3, cy + 2, cz + 3, ropeCol);
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const bluestone = paint('ashlar', 0x5d6570);
  const bluestoneDark = paint('ashlar', 0x3e444d);
  const greenBamboo = paint('timber', 0x587a3d);
  const greenNode = paint('timber', 0x3d5929);
  const goldenBamboo = paint('timber', 0xc29e52);
  const darkBamboo = paint('timber', 0x8a692f);
  const pinePlank = paint('timber', 0xa67c4e);
  const cedarDark = paint('timber', 0x52341e);
  const hempRope = paint('thatch', 0xd1b379);
  const awningRed = paint('silk', 0xc9422b);
  const awningCream = paint('silk', 0xede2ca);
  const brass = paint('metal', 0xd6a13e);

  // 1. Four dressed bluestone foot pads resting strictly flush on Y = 0 & jointed bamboo uprights
  for (const px of [12, 100]) {
    for (const pz of [14, 62]) {
      g.box(px - 3, 0, pz - 3, px + 3, 2, pz + 3, bluestoneDark);
      g.box(px - 2, 2, pz - 2, px + 2, 4, pz + 2, bluestone);
      const topY = pz < 30 ? 109 : 95;
      stampBambooPoleY(g, px, pz, 4, topY, greenBamboo, greenNode);
      // Hemp-rope cross-lashing collars at key structural joints
      stampRopeLashing(g, px, 15, pz, hempRope);
      stampRopeLashing(g, px, 45, pz, hempRope);
      stampRopeLashing(g, px, topY - 3, pz, hempRope);
    }
    // Side horizontal rails & diagonal bamboo cross-bracing
    g.box(px - 1, 14, 15, px + 1, 17, 61, goldenBamboo);
    g.box(px - 1, 44, 15, px + 1, 47, 61, goldenBamboo);
    stampStrand(
      g,
      [
        [px, 8, 16],
        [px, 43, 60],
      ],
      darkBamboo,
      1.3
    );
    stampStrand(
      g,
      [
        [px, 8, 60],
        [px, 43, 16],
      ],
      darkBamboo,
      1.3
    );
  }
  // Front & rear longitudinal bamboo crossbars
  for (const pz of [14, 62]) {
    g.box(13, 14, pz - 1, 99, 17, pz + 1, goldenBamboo);
    g.box(13, 43, pz - 1, 99, 46, pz + 1, goldenBamboo);
  }
  // Center vertical bamboo support trestle under racks (x=56)
  for (const pz of [14, 62]) {
    g.box(CX - 1, 0, pz - 1, CX + 1, 4, pz + 1, bluestoneDark);
    stampBambooPoleY(g, CX, pz, 4, 46, greenBamboo, greenNode);
    stampRopeLashing(g, CX, 15, pz, hempRope);
    stampRopeLashing(g, CX, 45, pz, hempRope);
  }

  // 2. Empty lower breathable slatted bamboo crate shelf (`storage_lower_crate_shelf`, y=15..18)
  for (let z = 18; z <= 58; z += 5) {
    g.box(13, 16, z, 99, 18, z + 2, z % 10 === 8 ? goldenBamboo : darkBamboo);
  }
  // Perimeter lip rails keeping spare baskets from sliding off
  g.box(13, 18, 18, 99, 20, 19, darkBamboo);
  g.box(13, 18, 58, 99, 20, 59, darkBamboo);

  // 3. Two-tier slanted breathable golden-bamboo display racks (ZERO baked fruit or baskets!)
  // Side slanted rack stringers
  for (const rx of [14, CX, 98]) {
    stampStrand(
      g,
      [
        [rx, 43, 62],
        [rx, 50, 38],
      ],
      darkBamboo,
      1.5
    );
    stampStrand(
      g,
      [
        [rx, 53, 38],
        [rx, 61, 21],
      ],
      darkBamboo,
      1.5
    );
    // Vertical riser posts supporting rear of upper slanted rack
    g.box(rx - 1, 45, 20, rx + 1, 61, 22, greenBamboo);
    stampRopeLashing(g, rx, 58, 21, hempRope);
  }
  // Tier 1 (lower slanted breathable bamboo slats, z=39..61, y=44..50)
  for (let z = 39; z <= 60; z += 3) {
    const t = (z - 39) / 21;
    const sy = Math.round(50 - t * 6);
    g.box(15, sy, z, 97, sy + 1, z + 1, z % 6 === 0 ? goldenBamboo : pinePlank);
  }
  // Raised front stop-bar & side retaining lips on Tier 1
  g.box(14, 45, 61, 98, 48, 63, darkBamboo);
  g.box(14, 46, 39, 16, 52, 62, darkBamboo);
  g.box(96, 46, 39, 98, 52, 62, darkBamboo);

  // Tier 2 (upper slanted breathable bamboo slats, z=22..37, y=54..61)
  for (let z = 22; z <= 37; z += 3) {
    const t = (z - 22) / 15;
    const sy = Math.round(61 - t * 7);
    g.box(15, sy, z, 97, sy + 1, z + 1, z % 6 === 1 ? goldenBamboo : pinePlank);
  }
  // Raised front stop-bar & rear guard rail on Tier 2
  g.box(14, 55, 37, 98, 58, 39, darkBamboo);
  g.box(14, 62, 20, 98, 65, 22, darkBamboo);
  g.box(14, 55, 21, 16, 63, 38, darkBamboo);
  g.box(96, 55, 21, 98, 63, 38, darkBamboo);

  // 4. Rear level empty vendor abacus/tally & packing board (`SURFACE_TOP_Y = 48 * VS = 0.816m`)
  g.box(20, 45, 10, 92, 48, 22, pinePlank);
  g.box(19, 45, 9, 93, 47, 11, cedarDark);
  // Diagonal brackets bracing rear counter overhang
  for (const bx of [24, 88]) {
    stampStrand(
      g,
      [
        [bx, 34, 14],
        [bx, 45, 10],
      ],
      cedarDark,
      1.1
    );
  }

  // 5. Front framed wooden price plaque (`text_fruit_price_board`, x=14..32, y=52..68, z=62..64)
  g.box(14, 52, 62, 32, 68, 64, cedarDark);
  g.box(16, 54, 63, 30, 66, 65, pinePlank);
  // Relief-carved price header & tally strokes
  g.box(18, 63, 65, 28, 64, 66, cedarDark);
  g.box(18, 59, 65, 26, 60, 66, cedarDark);
  g.box(18, 56, 65, 24, 57, 66, cedarDark);
  setCell(g, 16, 67, 64, brass);
  setCell(g, 30, 67, 64, brass);

  // 6. Lightweight bamboo-rafter sun awning roof (y=93..112, x=8..104, z=8..69)
  // Perimeter bamboo eave poles
  g.box(8, 106, 12, 104, 109, 15, greenBamboo);
  g.box(8, 93, 62, 104, 96, 65, greenBamboo);
  // Sloped bamboo rafters connecting rear ridge to front eaves
  for (let rx = 12; rx <= 100; rx += 22) {
    stampStrand(
      g,
      [
        [rx, 110, 9],
        [rx, 94, 68],
      ],
      goldenBamboo,
      1.3
    );
    stampRopeLashing(g, rx, 108, 14, hempRope);
    stampRopeLashing(g, rx, 95, 62, hempRope);
  }
  // Sloped striped sun-cloth & bamboo-batten canopy deck
  for (let z = 9; z <= 68; z++) {
    const t = (z - 9) / 59;
    const ry = Math.round(111 - t * 17);
    const isBatten = z % 12 === 0;
    for (let x = 8; x <= 104; x++) {
      const stripe = Math.floor((x - 8) / 8) % 2 === 0;
      const col = isBatten ? goldenBamboo : stripe ? awningRed : awningCream;
      g.box(x, ry, z, x, ry + 1, z, col);
    }
  }

  ctx.inspectGrid?.(g, 'root');

  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, __w25bTagGrid(g, __W25B_RULES), effectiveCtx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: CLOTH_PARTS,
    kineticParts: [],
    articulationMetadata: ARTICULATION_METADATA,
  });

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.clothParts = CLOTH_PARTS;
  handle.kineticParts = [];
  handle.articulationMetadata = ARTICULATION_METADATA;
  return handle;
}




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }
function __w25bWrapHandle(buildFn, rules) {
  return function(...args) {
    let lastGrid = null;
    const ctxIdx = args.length >= 2 ? 1 : (args.length === 1 && args[0] && typeof args[0] === 'object' ? 0 : -1);
    if (ctxIdx >= 0 && args[ctxIdx] && typeof args[ctxIdx] === 'object') {
      const origInspect = args[ctxIdx].inspectGrid;
      args[ctxIdx] = {
        ...args[ctxIdx],
        inspectGrid: (g, name) => {
          __w25bTagGrid(g, rules);
          lastGrid = g;
          if (typeof origInspect === 'function') origInspect(g, name);
        },
      };
    }
    const res = buildFn(...args);
    if (res && res.object3D && lastGrid) {
      const mKeys = lastGrid.materialKeys;
      res.object3D.traverse?.((node) => {
        if (node && node.userData && node.userData.materialKey === 'matte_voxel') {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('fabric', (r,g,b,h,s,v) => (s > 0.45 && (h <= 20 || h >= 335)) || (v > 0.80 && s < 0.15)),
        __w25bRule('stone', (r,g,b,h,s,v) => s < 0.14 && v < 0.65),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 36 && h <= 58 && s > 0.50 && v > 0.55),
        __w25bRule('iron', (r,g,b,h,s,v) => v < 0.26 && s < 0.25),
      ]; rules.fallback = 'timber'; return rules;
    })();
