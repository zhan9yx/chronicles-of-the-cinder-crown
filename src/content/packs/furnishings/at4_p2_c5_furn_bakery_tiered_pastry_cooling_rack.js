/**
 * @file src/content/packs/furnishings/at4_p2_c5_furn_bakery_tiered_pastry_cooling_rack.js
 * Phase 2 (S2_PHASE2) Wave P2A07 Seat 3 Standalone Atomic Furnishing Module:
 * `c5_furn_bakery_tiered_pastry_cooling_rack` - 面包坊多层糕点冷却架 (Bakery Tiered Pastry Cooling Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: classic European bakery wood-and-wrought-iron five-tier
 *     pastry cooling rack with four brass swivel casters in iron forks resting flush on Y = 0,
 *     four beechwood corner uprights with iron side X-braces and slide runners, five completely
 *     empty pull-out perforated wire-grid and beechwood cooling shelves (`surfaceTopY = 0.884m`),
 *     and a top arched bakery header sign beam with brass wheat-sheaf emblem.
 *  2. Strictly zero baked pickupable pastries or utensils (no baked bread loaves, croissants,
 *     berry pies, dough trays, flour sacks, or serving tongs); all tiered pastry display,
 *     surface staging, cooling storage, and sign inspection bind dynamically via `atomicSpec`
 *     (`display`, `surface`, `storage`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'pastry_cooling_rack'`
 *     with `slots === 15`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_furn_bakery_tiered_pastry_cooling_rack';

const VS = 0.017; // 17mm beechwood posts, brass casters, open wire cooling grids & arched header
const DIM_X = 84; // 1.428m width
const DIM_Y = 108; // 1.836m height including arched bakery shop-sign header
const DIM_Z = 38; // 0.646m depth

const CX = 42;
const CZ = 19;
const MID_SHELF_TOP_GY = 52;
const SURFACE_TOP_Y = +(MID_SHELF_TOP_GY * VS).toFixed(4); // 0.884m waist-level empty cooling shelf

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
    partKey: 'pullout_cooling_trays',
    motionKind: 'slide_z',
    note: 'Five perforated wire-and-beechwood cooling trays seated on inner iron L-runners; static host mesh in Phase 2.',
  }),
  Object.freeze({
    partKey: 'brass_swivel_casters',
    motionKind: 'revolve_y',
    note: 'Four corner brass caster wheels in forged-iron forks resting flush on Y = 0.',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '面包坊多层糕点冷却架',
  nameEn: 'Bakery Tiered Pastry Cooling Rack',
  lore: '经典欧式面包坊木铁结合五层糕点冷却架，四角黄铜小轮配锻铁叉脚稳贴地面，四根山毛榉与熟铁立柱间架设五层可抽拉式纯空镂空细铁丝木格冷却层板，顶饰拱形黄铜麦穗招牌横梁。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'display_shelf',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: 1.819,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'display_shelf',
    'bakery',
    'pastry_rack',
    'cooling_rack',
    'atomic_host',
    'p2a07',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'pastry_cooling_rack',
    slots: 15,
    capacityKg: 60,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rack_front',
      role: 'pastry_cooling_rack_front',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(52) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(40) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(56) }),
        facingRad: Math.PI,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(CZ),
      hx: +(30 * VS).toFixed(4),
      hz: +(11 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_pastry_tier_low',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(34), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'bread_loaf',
        'croissant',
        'fruit_pie',
        'pastry_tray',
        'sweet_roll',
      ]),
      clearanceM: Object.freeze([1.02, 0.28, 0.40]),
    }),
    Object.freeze({
      id: 'display_pastry_tier_mid',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(CZ)]),
      accepts: Object.freeze([
        'bread_loaf',
        'croissant',
        'fruit_pie',
        'pastry_tray',
        'sweet_roll',
      ]),
      clearanceM: Object.freeze([1.02, 0.28, 0.40]),
    }),
    Object.freeze({
      id: 'display_pastry_tier_high',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(70), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'bread_loaf',
        'croissant',
        'fruit_pie',
        'pastry_tray',
        'sweet_roll',
      ]),
      clearanceM: Object.freeze([1.02, 0.28, 0.40]),
    }),
    Object.freeze({
      id: 'display_pastry_tier_top',
      kind: 'display',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(88), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'bread_loaf',
        'croissant',
        'fruit_pie',
        'pastry_tray',
        'sweet_roll',
      ]),
      clearanceM: Object.freeze([1.02, 0.28, 0.40]),
    }),
    Object.freeze({
      id: 'surface_cooling_tray_mid',
      kind: 'surface',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(CZ)]),
      accepts: Object.freeze([
        'pastry_tray',
        'bread_loaf',
        'serving_tongs',
        'bread_basket',
        'flour_cloth', 'produce_basket', 'basket']),
      clearanceM: Object.freeze([1.02, 0.28, 0.40]),
    }),
    Object.freeze({
      id: 'storage_pastry_cooling_rack',
      kind: 'storage',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(16), toLocalZ(CZ)]),
      accepts: Object.freeze([
        'bread_loaf',
        'croissant',
        'fruit_pie',
        'pastry_tray',
        'sweet_roll',
        'flour_sack',
      ]),
      slots: 15,
    }),
    Object.freeze({
      id: 'text_bakery_header_sign',
      kind: 'text',
      socket: 'sock_rack_front',
      at: Object.freeze([toLocalX(CX), toLocalY(100), toLocalZ(22)]),
    }),
  ]),
});

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    beechMain: paint('timber', 0xa67a4c),
    beechLight: paint('timber', 0xc29563),
    beechDark: paint('timber', 0x6f4c2b),
    signWood: paint('timber', 0x4f331d),
    ironDark: paint('metal', 0x242932),
    ironMid: paint('metal', 0x434c5c),
    ironWire: paint('metal', 0x667285),
    brassGold: paint('metal', 0xd9aa46),
    brassDeep: paint('metal', 0x946b22),
    brassBright: paint('metal', 0xf0ca6e),
  };

  // 1. Four brass swivel casters in forged-iron forks resting flush on Y = 0
  const postCorners = [
    [7, 6],
    [73, 6],
    [7, 28],
    [73, 28],
  ];
  for (const [px0, pz0] of postCorners) {
    // Brass caster wheel resting flush on Y = 0..2
    g.box(px0 + 1, 0, pz0 + 1, px0 + 3, 3, pz0 + 3, pal.brassDeep);
    g.box(px0 + 1, 1, pz0, px0 + 3, 2, pz0 + 4, pal.brassGold);
    // Forged-iron caster U-fork & mounting plate (gy = 2..6)
    g.box(px0, 2, pz0 + 1, px0 + 4, 4, pz0 + 3, pal.ironDark);
    g.box(px0, 4, pz0, px0 + 4, 6, pz0 + 4, pal.ironMid);

    // 2. Tall beechwood corner upright post (gy = 6..94) with iron collar bands
    g.box(px0, 6, pz0, px0 + 4, 95, pz0 + 4, pal.beechMain);
    g.box(px0 + 1, 6, pz0 + 1, px0 + 3, 95, pz0 + 3, pal.beechLight);
    // Decorative iron shoe & top post ferrule + turned brass finial knob
    g.box(px0, 6, pz0, px0 + 4, 10, pz0 + 4, pal.ironDark);
    g.box(px0, 92, pz0, px0 + 4, 95, pz0 + 4, pal.ironDark);
    g.box(px0 + 1, 95, pz0 + 1, px0 + 3, 98, pz0 + 3, pal.brassGold);
    g.set(px0 + 1, 98, pz0 + 1, pal.brassBright);
    g.set(px0 + 2, 98, pz0 + 2, pal.brassBright);
  }

  // Lower & upper perimeter iron tie-bars connecting posts
  for (const ty of [11, 93]) {
    g.box(10, ty, 7, 74, ty + 2, 9, pal.ironDark);
    g.box(10, ty, 29, 74, ty + 2, 31, pal.ironDark);
    g.box(8, ty, 9, 10, ty + 2, 29, pal.ironDark);
    g.box(74, ty, 9, 76, ty + 2, 29, pal.ironDark);
  }

  // Wrought-iron diagonal side X-braces on West (gx = 8) & East (gx = 75) flanks
  for (const bx of [8, 75]) {
    for (const [yStart, yEnd] of [[16, 48], [52, 84]]) {
      const spanY = yEnd - yStart;
      for (let i = 0; i <= spanY; i += 1) {
        const gy = yStart + i;
        const t = i / spanY;
        const zA = Math.round(9 + t * 20);
        const zB = Math.round(29 - t * 20);
        g.set(bx, gy, zA, pal.ironMid);
        g.set(bx, gy, zB, pal.ironMid);
      }
      // Brass center cross rivet
      g.set(bx, Math.round((yStart + yEnd) * 0.5), CZ, pal.brassGold);
    }
  }

  // 3. Five completely empty pull-out perforated wire-grid & beechwood cooling shelves
  const shelfBaseYs = [14, 32, 50, 68, 86];
  for (const sy of shelfBaseYs) {
    // Forged-iron L-channel slide runners along inner West & East frames
    g.box(10, sy - 1, 8, 12, sy + 1, 30, pal.ironDark);
    g.box(72, sy - 1, 8, 74, sy + 1, 30, pal.ironDark);

    // Chamfered beechwood pull-out tray perimeter frame (gy = sy..sy+1, top at sy+2)
    g.box(11, sy, 7, 73, sy + 2, 9, pal.beechDark);
    g.box(11, sy, 29, 73, sy + 2, 31, pal.beechDark);
    g.box(11, sy, 7, 13, sy + 2, 31, pal.beechMain);
    g.box(71, sy, 7, 73, sy + 2, 31, pal.beechMain);
    // Warm bevel strip on front lip + centered brass pull handle
    g.box(13, sy + 1, 29, 71, sy + 2, 31, pal.beechLight);
    g.box(38, sy, 31, 46, sy + 2, 32, pal.brassDeep);
    g.box(39, sy, 32, 45, sy + 2, 33, pal.brassGold);
    g.clearBox(40, sy, 31, 44, sy + 1, 32);

    // Open perforated fine iron wire cooling grid inside tray frame (strictly empty!)
    for (let gx = 15; gx <= 69; gx += 3) {
      g.box(gx, sy + 1, 9, gx + 1, sy + 2, 29, pal.ironWire);
    }
    // Three longitudinal iron cross-wires bracing the cooling grate
    for (const wz of [13, 19, 25]) {
      g.box(13, sy, wz, 71, sy + 1, wz + 1, pal.ironMid);
    }
  }

  // 4. Top arched European bakery shop-sign header beam (`text` port target, gy = 93..107)
  // Wrought-iron arched outer frame & scrolled corner volutes
  for (let gx = 10; gx <= 74; gx += 1) {
    const dx = (gx - CX) / 32;
    const archTop = Math.round(106 - dx * dx * 9);
    for (let gy = 94; gy <= archTop; gy += 1) {
      const isBorder = gy === archTop || gy === 94 || gx === 10 || gx === 74;
      if (isBorder) {
        g.box(gx, gy, 17, gx + 1, gy + 1, 21, pal.ironDark);
      } else if (gy >= 95 && gy <= archTop - 1 && gx >= 12 && gx <= 72) {
        g.box(gx, gy, 18, gx + 1, gy + 1, 20, pal.signWood);
      }
    }
  }
  // Decorative scrolled iron side brackets anchoring header arch to front/rear posts
  for (const sx0 of [10, 72]) {
    g.box(sx0, 94, 9, sx0 + 2, 96, 29, pal.ironMid);
  }
  // Brass inner trim beading & central embossed wheat-sheaf bakery emblem on front face
  g.box(24, 96, 20, 60, 97, 21, pal.brassDeep);
  g.box(34, 97, 20, 50, 103, 21, pal.brassDeep);
  g.box(35, 98, 20, 49, 102, 21, pal.brassGold);
  // Stylized golden wheat sheaf glyph
  g.box(41, 97, 20, 43, 103, 22, pal.brassBright);
  g.set(39, 100, 21, pal.brassBright);
  g.set(40, 101, 21, pal.brassBright);
  g.set(44, 101, 21, pal.brassBright);
  g.set(45, 100, 21, pal.brassBright);
  // Top crown brass finial centered at arch apex
  g.box(40, 105, 18, 44, 107, 20, pal.brassGold);
  g.box(41, 106, 18, 43, 108, 20, pal.brassBright);

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, __w25bTagGrid(g, __W25B_RULES), effectiveCtx, {
    roughness: 0.72,
    metalness: 0.24,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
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
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 32 && h <= 58 && s > 0.38 && v > 0.48),
        __w25bRule('timber', (r,g,b,h,s,v) => h >= 15 && h <= 40 && s > 0.24 && v < 0.68),
        __w25bRule('iron', (r,g,b,h,s,v) => v < 0.32 && s < 0.24),
      ]; rules.fallback = 'metal'; return rules;
    })();
